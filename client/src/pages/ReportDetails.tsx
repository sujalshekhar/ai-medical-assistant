import { Button } from "../components/ui/button";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReportReviewTable from "../components/ReportReviewTable";
import "./ReportDetails.scss";
import type { ReportDetails } from "../interface/labreport.interface";
import Insights from "../components/Insights";
import { useGetLabReportDetails, useGetLabReportStatus } from "@/hooks/useLabreport";
import { useReGenerateFailedInsights } from "@/hooks/useInsight";
import Loader from "../components/Loader";
import { Alert, Snackbar } from "@mui/material";

const ReportDetails = () => {
    const labReportId = useParams().id;
    const navigate = useNavigate();

    useEffect(() => {
        if (!labReportId) {
            // if no id in params, redirect to the reports list page
            navigate('/report');
        }
    }, [labReportId, navigate]);

    if (!labReportId) return null;

    const getLabReportDetails = useGetLabReportDetails(labReportId);
    const statusQuery = useGetLabReportStatus(labReportId);
    const reGenerateMutation = useReGenerateFailedInsights();

    const [toastState, setToastState] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: "",
        severity: 'success'
    });

    const handleRetry = async () => {
        try {
            await reGenerateMutation.mutateAsync(labReportId);
            setToastState({ open: true, message: "Re-generation started in background", severity: 'success' });
        } catch (error) {
            console.error("Failed to re-generate insights:", error);
            setToastState({ open: true, message: "Failed to start re-generation", severity: 'error' });
        }
    };

    useEffect(() => {
        if (getLabReportDetails.data) {
            console.log("Lab report details fetched successfully:", getLabReportDetails.data);
        }
        if (getLabReportDetails.error) {
            console.error("Failed to fetch lab report details:", getLabReportDetails.error);
        }
    }, [getLabReportDetails.data, getLabReportDetails.error]);

    const data = getLabReportDetails.data as any;
    const status = data?.status ?? data?.reviewStatus ?? 'unreviewed';
    const statusPayload = statusQuery.data ?? null;
    const normalizedStatus = String(status).toLowerCase();

    if (status && ['insights_ready', 'reviewed', 'insights_partially_ready'].includes(normalizedStatus)) {
        return (
            <div className="upload-page-wrapper">
                <div className="upload-page">
                    <Insights labReportId={labReportId} status={normalizedStatus} />
                </div>
            </div>
        );
    }

    if (status && normalizedStatus === 'failed') {
        return (
            <div className="upload-page-wrapper">
                <div className="upload-page">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6 text-center">
                        <h3 className="text-lg font-semibold text-red-700 mb-2">Analysis Failed</h3>
                        <p className="text-red-600 mb-4">
                            We encountered an error while generating insights for this report.
                        </p>
                        <Button
                            variant="destructive"
                            onClick={handleRetry}
                            disabled={reGenerateMutation.isPending}
                        >
                            {reGenerateMutation.isPending ? "Starting..." : "Retry Analysis"}
                        </Button>
                    </div>

                    <div className="review-card">
                        <div className="review-header">
                            <h3>Review report details</h3>
                            <p className="muted">You can verify the extracted data below.</p>
                        </div>
                        <ReportReviewTable data={data?.reportDetailsId} labReportId={labReportId} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="upload-page-wrapper">
            <div className="upload-page">
                {statusPayload && (
                    <div style={{ marginBottom: '0.5rem' }}>
                        <strong>Status:</strong> <span style={{ marginLeft: 8 }}>{statusPayload.status}</span>
                        <span style={{ marginLeft: 12, color: 'var(--muted-foreground)' }}>{statusPayload.message}</span>
                        {statusPayload.shouldRefetch && <span style={{ marginLeft: 12 }}><Loader size="sm" centered={false} message="Processing…" /></span>}
                    </div>
                )}
                <div className="review-card">
                    <div className="review-header">
                        <h3>Review report details</h3>
                        <p className="muted">Edit any field then click Update to save.</p>
                    </div>

                    <ReportReviewTable data={data?.reportDetailsId} labReportId={labReportId} />
                </div>
            </div>

            <Snackbar
                open={toastState.open}
                autoHideDuration={6000}
                onClose={() => setToastState((prev) => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert
                    onClose={() => setToastState((prev) => ({ ...prev, open: false }))}
                    severity={toastState.severity}
                    sx={{ width: "100%" }}
                >
                    {toastState.message}
                </Alert>
            </Snackbar>
        </div>
    );
}

export default ReportDetails;