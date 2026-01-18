import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UploadFormState } from "../interface/upload.interface";
import {
  getLabReportDetails,
  reviewLabReport,
  updateReportDetails,
  uploadLabReport,
  getLabReports,
  getLabReportStatus,
  getRecentLabReports,
} from "../api/report.api";
import type {
  LabReport,
  ReportDetails,
} from "../interface/labreport.interface";

export const useUploadLabreport = () => {
  const queryCleint = useQueryClient();
  return useMutation({
    mutationFn: (data: UploadFormState) =>
      uploadLabReport(data.file, data.reportType),
    onSuccess: (data: ReportDetails) => {
      console.log("File uploaded successfully:", data);
      queryCleint.setQueryData(["labreports", "last"], data);
    },
    onError: (error) => {
      console.error("File upload failed:", error);
    },
  });
};

export const useUpdateReportDetails = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      reportDetailId: string;
      updateData: Partial<ReportDetails>;
    }) => updateReportDetails(data.reportDetailId, data.updateData),
    onSuccess: (data: ReportDetails) => {
      console.log("Report details updated successfully:", data);
      // ✅ Refetch report details
      queryClient.invalidateQueries({
        queryKey: ["labReportDetails", data.reportId],
      });
    },
    onError: (error) => {
      console.error("Report details update failed:", error);
    },
  });
};

export const useReviewLabreport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reportDetailId: string) => reviewLabReport(reportDetailId),
    onSuccess: (data: LabReport) => {
      console.log("Report marked as reviewed:", data);
      // update cached report details so UI can react
      if (data && (data as any)._id) {
        qc.setQueryData(["labReportDetails", (data as any)._id], data);
      }
      // optionally invalidate lists
      qc.invalidateQueries({ queryKey: ["labreports"] });
    },
    onError: (err) => console.error("Review failed", err),
  });
};

export const useGetLabReportDetails = (labReportDetailsId: string) => {
  return useQuery({
    queryKey: ["labReportDetails", labReportDetailsId],
    queryFn: async () => {
      return getLabReportDetails(labReportDetailsId);
    },
  });
};

export const useGetLabReports = () => {
  return useQuery({
    queryKey: ["labreports"],
    queryFn: async () => {
      return getLabReports();
    },
  });
};

export const useGetRecentLabReports = () => {
  return useQuery({
    queryKey: ["recentLabReports"],
    queryFn: async () => {
      return getRecentLabReports();
    },
  });
};

/**
 * Polls the server for a lab report's processing status.
 * The server returns { status, shouldRefetch, message }.
 * We use react-query's refetchInterval as a function so polling stops when shouldRefetch === false.
 */
export const useGetLabReportStatus = (labReportId?: string) => {
  return useQuery({
    queryKey: ["labReportStatus", labReportId],
    queryFn: async () => {
      if (!labReportId) throw new Error("labReportId is required");
      return getLabReportStatus(labReportId);
    },
    enabled: !!labReportId,

    refetchInterval: (query: any) => {
      if (!query) return 2000;
      const data = query.state.data;
      if (data && data.shouldRefetch === false) {
        return false; // stop polling
      }

      return 2000;
    },
  });
};
