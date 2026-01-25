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
import * as Sentry from "@sentry/react";

export const useUploadLabreport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UploadFormState) =>
      uploadLabReport(data.file, data.reportType),
    onSuccess: (data: ReportDetails) => {
      queryClient.setQueryData(["labReports", "last"], data);
    },
    onError: (error) => {
      Sentry.captureException(error);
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
      // ✅ Refetch report details
      queryClient.invalidateQueries({
        queryKey: ["labReports", "detail", data.reportId],
      });
    },
    onError: (error) => {
      Sentry.captureException(error);
    },
  });
};

export const useReviewLabreport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reportDetailId: string) => reviewLabReport(reportDetailId),
    onSuccess: (data: LabReport) => {
      // update cached report details so UI can react
      if (data && (data as any)._id) {
        qc.setQueryData(["labReports", "detail", (data as any)._id], data);
      }
      // optionally invalidate lists
      qc.invalidateQueries({ queryKey: ["labReports", "list"] });
      qc.invalidateQueries({ queryKey: ["labReports", "status", (data as any)._id] });
    },
    onError: (err) => Sentry.captureException(err),
  });
};

export const useGetLabReportDetails = (labReportDetailsId: string) => {
  return useQuery({
    queryKey: ["labReports", "detail", labReportDetailsId],
    queryFn: async () => {
      return getLabReportDetails(labReportDetailsId);
    },
  });
};

export const useGetLabReports = () => {
  return useQuery({
    queryKey: ["labReports", "list"],
    queryFn: async () => {
      return getLabReports();
    },
  });
};

export const useGetRecentLabReports = () => {
  return useQuery({
    queryKey: ["labReports", "recent"],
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
    queryKey: ["labReports", "status", labReportId],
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
