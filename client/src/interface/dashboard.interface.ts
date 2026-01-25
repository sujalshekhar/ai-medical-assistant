import type { LabReport } from "./labreport.interface";

export interface DashboardData {
    pendingActions: LabReport[];
    insightsGettingGenerated: LabReport[];
    insightsReady: LabReport[];
    failed: LabReport[];
    recentReports: LabReport[];
}
