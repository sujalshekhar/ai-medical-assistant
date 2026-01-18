import FileUpload from "../components/FileUpload";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useGetUserProfile } from "../hooks/useUser";
import { Button } from "@/components/ui/button";
import REPORT_TYPES from "../constants/reportTypes";
import type { UploadFormState } from "../interface/upload.interface";
import "./Upload.scss";
import {
  useUpdateReportDetails,
  useUploadLabreport,
  useGetLabReportStatus,
  useGetRecentLabReports,
} from "../hooks/useLabreport";
import { useQueryClient } from "@tanstack/react-query";
import type { ReportDetails } from "../interface/labreport.interface";
import Table from "../components/Table";
import buildTableFromReport from "../utils/table.util";
import ReportTypeSelect from "../components/ReportTypeSelect";
import Loader from "../components/Loader";
import { useNavigate } from "react-router-dom";
import { Alert, Snackbar } from "@mui/material";

const Upload = () => {
  useGetUserProfile();
  return (
    <div className="upload-page-wrapper">
      <UploadMode />
    </div>
  );
};

const UploadMode: React.FC = () => {
  const uploadReport = useUploadLabreport();
  const [uploadedId, setUploadedId] = useState<string | null>(null);
  const [form, setForm] = useState<UploadFormState>({
    file: null,
    reportType: REPORT_TYPES[0]?.value ?? "",
  });
  const [errorToast, setErrorToast] = useState<{ open: boolean; message: string }>({
    open: false,
    message: "",
  });
  const navigate = useNavigate();

  // When an upload completes, start polling the labreport status using the
  // returned id. We navigate to the report page only when the server tells
  // us to stop polling (shouldRefetch === false).
  useEffect(() => {
    if (uploadReport.isPending) {
      console.log("Upload in progress...");
    }
    if (uploadReport.data) {
      console.log("File uploaded successfully:", uploadReport.data);
      setUploadedId(uploadReport.data._id);
    }
    if (uploadReport.error) {
      console.error("File upload failed:", uploadReport.error);
      let message = "An error occurred during upload. Please try again.";
      if (axios.isAxiosError(uploadReport.error)) {
        message = uploadReport.error.response?.data?.message ?? message;
      }
      setErrorToast({ open: true, message });
    }
  }, [uploadReport.data, uploadReport.error, uploadReport.isPending]);

  const statusQuery = useGetLabReportStatus(uploadedId ?? "");

  useEffect(() => {
    if (!uploadedId) return;
    const statusPayload = statusQuery.data;
    console.log("Lab report status payload:", statusPayload);
    // When the server indicates we should stop refetching, navigate to the
    // report details page (processing finished / moved to next step).
    if (statusPayload && statusPayload.shouldRefetch === false) {
      navigate(`/report/${uploadedId}`);
    }
  }, [uploadedId, statusQuery.data]);

  useEffect(() => {
    console.log("Upload form state:", form);
  }, [form]);

  const handleReportTypeChange = (value: string) => {
    setForm((prev) => ({ ...prev, reportType: value }));
  };

  const handleUploadSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    console.log("Uploading file... via form submit");
    e.preventDefault();
    uploadReport.mutate(form);
  };

  if (uploadReport.isPending) {
    return <div style={{ padding: "2rem" }}><Loader message="Uploading file, please wait…" /></div>;
  }

  // Show processing status after upload completes and before navigation.
  if (uploadedId) {
    const statusPayload = statusQuery.data;
    const message = statusPayload?.message ?? "Processing report, please wait…";
    return (
      <div style={{ padding: "2rem" }}>
        <Loader message={message} />
      </div>
    );
  }

  return (
    <div className="upload-page">
      <form className="upload-container" onSubmit={handleUploadSubmit}>
        <div className="file-row">
          <FileUpload
            onFileSelect={(file) => setForm((prev) => ({ ...prev, file: file }))}
          />

          <div className="controls-row">
            <ReportTypeSelect
              value={form.reportType}
              onChange={handleReportTypeChange}
              className="select-wrapper"
            />
          </div>
        </div>

        <div className="submit-row">
          <Button type="submit" disabled={!form.file}>
            Upload
          </Button>
        </div>
        <div className="upload-steps">
          <h4>What happens after upload?</h4>
          <ol>
            <li>We extract values from your report</li>
            <li>You’ll review &amp; correct data (if needed)</li>
            <li>We generate insights &amp; recommendations</li>
          </ol>
        </div>
      </form>
      {/* recent reports list placed after the upload card */}
      <RecentReports />

      <Snackbar
        open={errorToast.open}
        autoHideDuration={6000}
        onClose={() => setErrorToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setErrorToast((prev) => ({ ...prev, open: false }))}
          severity="error"
          sx={{ width: "100%" }}
        >
          {errorToast.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

import ReportCard from "../components/ReportCard";

const RecentReports: React.FC = () => {
  const { data, isLoading, error } = useGetRecentLabReports();

  if (isLoading) return null;
  if (error) return null;

  const reports = data ?? [];

  return (
    <div className="recent-reports" style={{ maxWidth: 840, margin: '1rem auto' }}>
      <h4>Recent reports</h4>
      <div className="recent-list">
        {reports.length === 0 && <p className="muted">No recent reports</p>}
        {reports.map((r) => (
          <ReportCard key={r._id} report={r} />
        ))}
      </div>
    </div>
  );
};

export const ReviewMode = () => {
  const queryClient = useQueryClient();
  const updateReportDetailsMutation = useUpdateReportDetails();
  const labreport = queryClient.getQueryData<ReportDetails>([
    "labreports",
    "last",
  ]);
  console.log("Last uploaded labreport:", labreport);
  if (!labreport) {
    return <div>No lab report data available for review.</div>;
  }
  const { columns, rows } = buildTableFromReport(labreport);
  const [tableRows, setTableRows] = useState(rows);

  useEffect(() => {
    console.log("Table rows updated:", tableRows);
  }, [tableRows]);

  const onSubmitUpdate = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log("Submitting updated report details:", tableRows);
    updateReportDetailsMutation.mutate({
      reportDetailId: labreport._id,
      updateData: {
        tests: tableRows.map((row) => ({
          testKey: row.testKey,
          testName: row.testName,
          referenceRange: row.referenceRange,
          value: row.value,
          unit: row.unit,
          status: row.status,
          loincCode: row.loincCode,
        })),
      },
    });
  };

  return (
    <div className="upload-page">
      <div className="review-card">
        <div className="review-header">
          <h3>Review extracted report</h3>
          <p className="muted">Please verify the parsed values before saving.</p>
        </div>

        <div className="review-table">
          <Table tableRows={tableRows} cols={columns} setTableRows={setTableRows} />
        </div>

        <div className="review-actions">
          <Button variant="secondary" onClick={onSubmitUpdate}>
            Update
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Upload;
