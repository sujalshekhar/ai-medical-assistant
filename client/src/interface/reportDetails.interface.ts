

export interface AnalysisFailureViewProps {
    handleRetry: () => Promise<void>;
    isPending: boolean;
    labReportId: string;
    data: any;
}

export interface ProcessingStatusViewProps {
    statusPayload: {
        status: string;
        message: string;
        shouldRefetch: boolean;
    } | null;
}

export interface ReportReviewViewProps {
    data: any;
    labReportId: string;
    title?: string;
    subtitle?: string;
}

export interface ToastState {
    open: boolean;
    message: string;
    severity: 'success' | 'error';
}
