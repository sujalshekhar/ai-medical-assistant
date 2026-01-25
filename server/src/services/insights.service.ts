import { getInsightsByLabReportId } from "../repositories/insights.repository";
import { Types } from "mongoose";
import { getReportDetailsByLabReportId } from "../repositories/reportdetails.repository";
import { mapInsightsWithReportDetails, resolveFinalInsightsStatus } from "../utils";
import { InsightLevel, Insights, InsightsStatus, LabReportStatus, ReportDetails } from "../types/model.type";
import { getLabReportById, updateLabReportStatus } from "../repositories/labreport.repository";
import { ApiError } from "../utils/apiError";
import { TestResult } from "../types/model.type";
import { generateCrossReportInsights, generateMultiReportInsights, generatePerTestInsights, generateReportOverallInsights } from "../llm/medicalInsights";

const getInsightsByLabReportIdService = async (userId: Types.ObjectId, labReportId: Types.ObjectId) => {
    const insights: Insights[] = await getInsightsByLabReportId(userId, labReportId);
    const reportDetails: ReportDetails | null = await getReportDetailsByLabReportId(labReportId.toString());
    if (!reportDetails) {
        return insights;
    }
    return mapInsightsWithReportDetails(insights, reportDetails);
}

const reGenerateFailedInsights = async (userId: Types.ObjectId, labReportId: Types.ObjectId) => {
    const labReport = await getLabReportById(labReportId.toString());
    if (!labReport) {
        throw new ApiError(404, "Lab report not found");
    }
    if (labReport.status?.includes(LabReportStatus.INSIGHTS_READY)) {
        throw new ApiError(400, "Insights are already generated");
    }
    const insights: Insights[] = await getInsightsByLabReportId(userId, labReportId);
    const failedInsights = insights.filter((insight) => insight.status === InsightsStatus.FAILED);
    const reportDetails: ReportDetails | null = await getReportDetailsByLabReportId(labReportId.toString());
    if (!reportDetails) {
        throw new ApiError(404, "Report details not found");
    }
    if (failedInsights.length === 0) {
        throw new ApiError(400, "No failed insights found");
    }
    reGenerateInsightsAsynchronously(userId, labReportId, labReport.reportType, reportDetails.tests, failedInsights);
}

const reGenerateInsightsAsynchronously = async (userId: Types.ObjectId, labReportId: Types.ObjectId, reportType: string, tests: TestResult[], failedInsights: Insights[]) => {
    for (const insight of failedInsights) {
        // Trigger background processing (fire-and-forget)
        if (insight.level == InsightLevel.PER_TEST) {
            await generatePerTestInsights(userId, labReportId, tests, insight._id);
        }
        if (insight.level == InsightLevel.REPORT_OVERALL) {
            await generateReportOverallInsights(userId, labReportId, reportType, tests, insight._id);
        }
    }

    const insights = await getInsightsByLabReportId(userId, labReportId);
    const perTestInsights = insights.filter((insight) => insight.level == InsightLevel.PER_TEST);
    const reportOverallInsights = insights.filter((insight) => insight.level == InsightLevel.REPORT_OVERALL);
    const finalStatus = resolveFinalInsightsStatus(perTestInsights[0], reportOverallInsights[0]);
    await updateLabReportStatus(labReportId.toString(), finalStatus);
}

export { getInsightsByLabReportIdService, reGenerateFailedInsights };