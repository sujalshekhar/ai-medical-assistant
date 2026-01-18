import { getLabReportsByUserId } from "../repositories/labreport.repository"
import { getRecentLabReportsService } from "./labreport.service";

const getDashboardData = async (userId: string) => {
    const labReports = await getLabReportsByUserId(userId);
    const pendingActions = labReports.filter((report) => report.status === "LOINC_CODES_MAPPED" || report.status === "NEEDS_REVIEW");
    const insightsGettingGenerated = labReports.filter((report) => report.status === "REVIEWED");
    const insightsReady = labReports.filter((report) => report.status === "INSIGHTS_READY");
    const failed = labReports.filter((report) => report.status === "FAILED");
    const recentReports = await getRecentLabReportsService(userId, 5);
    return {
        pendingActions,
        insightsGettingGenerated,
        insightsReady,
        failed,
        recentReports
    }
}

export {
    getDashboardData
}
