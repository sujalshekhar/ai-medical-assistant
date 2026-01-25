import { Button } from "../components/ui/button";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReportReviewTable from "../components/ReportReviewTable";
import "./ReportDetails.scss";
import Insights from "../components/Insights";
import { useGetLabReportDetails, useGetLabReportStatus } from "@/hooks/useLabreport";
import { useReGenerateFailedInsights } from "@/hooks/useInsight";
import Loader from "../components/Loader";
import { Alert, Snackbar } from "@mui/material";
import { REPORT_STATUS } from "../constants/reportStatus";
import * as Sentry from "@sentry/react";
import type { 
    AnalysisFailureViewProps, 
    ProcessingStatusViewProps, 
    ReportReviewViewProps, 
    ToastState 
} from "../interface/reportDetails.interface";

// ---------- Sub-components ----------

const AnalysisFailureView: React.FC<AnalysisFailureViewProps> = ({ handleRetry, isPending, labReportId, data }) => (
    <div className="upload-page">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6 text-center">
            <h3 className="text-lg font-semibold text-red-700 mb-2">Analysis Failed</h3>
            <p className="text-red-600 mb-4">
                We encountered an error while generating insights for this report.
            </p>
            <Button
                variant="destructive"
                onClick={handleRetry}
                disabled={isPending}
            >
                {isPending ? "Starting..." : "Retry Analysis"}
            </Button>
        </div>
        <ReportReviewView 
            data={data?.reportDetailsId} 
            labReportId={labReportId} 
            subtitle="You can verify the extracted data below." 
        />
    </div>
);

const ProcessingStatusView: React.FC<ProcessingStatusViewProps> = ({ statusPayload }) => {
    if (!statusPayload) return null;
    return (
        <div style={{ marginBottom: '0.5rem' }}>
            <strong>Status:</strong> <span style={{ marginLeft: 8 }}>{statusPayload.status}</span>
            <span style={{ marginLeft: 12, color: 'var(--muted-foreground)' }}>{statusPayload.message}</span>
            {statusPayload.shouldRefetch && (
                <span style={{ marginLeft: 12 }}>
                    <Loader size="sm" centered={false} message="Processing…" />
                </span>
            )}
        </div>
    );
};

const ReportReviewView: React.FC<ReportReviewViewProps> = ({ data, labReportId, title = "Review report details", subtitle = "Edit any field then click Update to save." }) => (
    <>
        <header className="dashboard-header">
            <h1>{title}</h1>
        </header>
        <p className="page-intro">{subtitle}</p>
        <div className="review-card">
            <ReportReviewTable data={data} labReportId={labReportId} />
        </div>
    </>
);

// ---------- Main Component ----------

const ReportDetails = () => {
    const labReportId = useParams().id;
    const navigate = useNavigate();

    const [toastState, setToastState] = useState<ToastState>({
        open: false,
        message: "",
        severity: 'success'
    });

    useEffect(() => {
        if (!labReportId) {
            navigate('/report');
        }
    }, [labReportId, navigate]);

    const getLabReportDetails = useGetLabReportDetails(labReportId || "");
    const statusQuery = useGetLabReportStatus(labReportId || "");
    const reGenerateMutation = useReGenerateFailedInsights();

    const handleRetry = async () => {
        if (!labReportId) return;
        try {
            await reGenerateMutation.mutateAsync(labReportId);
            setToastState({ open: true, message: "Re-generation started in background", severity: 'success' });
        } catch (error) {
            Sentry.captureException(error);
            setToastState({ open: true, message: "Failed to start re-generation", severity: 'error' });
        }
    };

    useEffect(() => {
        if (getLabReportDetails.error) {
            Sentry.captureException(getLabReportDetails.error);
        }
    }, [getLabReportDetails.error]);

    if (!labReportId) return null;
    if (getLabReportDetails.isLoading) return <Loader message="Loading report details..." />;

    const data = getLabReportDetails.data as any;
    const status = data?.status ?? data?.reviewStatus ?? REPORT_STATUS.UNREVIEWED;
    const statusPayload = statusQuery.data ?? null;
    const normalizedStatus = String(status).toLowerCase();

    const renderContent = () => {
        if ([REPORT_STATUS.INSIGHTS_READY, REPORT_STATUS.REVIEWED, REPORT_STATUS.INSIGHTS_PARTIALLY_READY].includes(normalizedStatus as any)) {
            return <Insights labReportId={labReportId} status={normalizedStatus} />;
        }

        if (normalizedStatus === REPORT_STATUS.FAILED) {
            return (
                <AnalysisFailureView 
                    handleRetry={handleRetry} 
                    isPending={reGenerateMutation.isPending} 
                    labReportId={labReportId}
                    data={data}
                />
            );
        }

        return (
            <>
                <ProcessingStatusView statusPayload={statusPayload} />
                <ReportReviewView data={data?.reportDetailsId} labReportId={labReportId} />
            </>
        );
    };

    return (
        <div className="upload-page-wrapper">
            <div className="upload-page">
                {renderContent()}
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