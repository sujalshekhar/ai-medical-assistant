import { Types } from "mongoose";
import { parseLabReport } from "./labreportParser";
import { generateCrossReportInsights, generatePerTestInsights, generateReportOverallInsights } from "./medicalInsights";
import { Insights, LabReport, LabReportStatus, TestResult } from "../types/model.type";
import { getLatestInsightsByReportType } from "../repositories/insights.repository";
import { updateLabReportStatus } from "../repositories/labreport.repository";
import { resolveFinalInsightsStatus } from "../utils";

const extractInsightsFromLabReport = async (userId: string, labReport: LabReport, normalizedTests: TestResult[]) => {
  try {
    const perTestInsightsData = await generatePerTestInsights(
      new Types.ObjectId(userId),
      labReport._id as Types.ObjectId,
      normalizedTests
    );
    console.log(
      "Per-test insights generated successfully:",
      perTestInsightsData
    );
    const perTestOverallInsightsData = await generateReportOverallInsights(
      new Types.ObjectId(userId),
      labReport._id as Types.ObjectId,
      labReport.reportType,
      normalizedTests
    );
    console.log(
      "Overall report insights generated successfully:",
      perTestOverallInsightsData
    );
    const statusToBeUpdated = resolveFinalInsightsStatus(perTestInsightsData, perTestOverallInsightsData);
    await updateLabReportStatus(labReport._id!.toString(), statusToBeUpdated);
    const pastInsights = await getLatestInsightsByReportType(
      new Types.ObjectId(userId),
      labReport.reportType
    );
    console.log("Fetched past insights for comparison:", pastInsights);

    const crossReportInsights = await generateCrossReportInsights(
      new Types.ObjectId(userId),
      [labReport._id as Types.ObjectId],
      [normalizedTests, ...pastInsights],
      labReport.reportType
    );
    console.log(
      "Cross-report insights generated successfully:",
      crossReportInsights
    );
  } catch (error) {
    console.error("Failed to extract insights from lab report:", error);
    await updateLabReportStatus(labReport._id!.toString(), LabReportStatus.FAILED);
  }
};

export { parseLabReport, extractInsightsFromLabReport };
