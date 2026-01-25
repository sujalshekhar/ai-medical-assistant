import { Types } from "mongoose";
import fs from "fs";
import {
  createLabReport,
  getCountOfLabReportsInLast24Hours,
  getLabReportById,
  getLabReportsByUserId,
  updateLabReport,
  updateLabReportStatus,
} from "../repositories/labreport.repository";
import { parseFile } from "../utils/parse.util";
import { extractInsightsFromLabReport, parseLabReport } from "../llm";
import {
  createReportDetailsRepository,
  getReportDetailsByLabReportId,
} from "../repositories/reportdetails.repository";
import { loincMapper } from "..";
import { LabReport, LabReportStatus, ReportDetails } from "../types/model.type";
import {
  REPORT_TYPE_TO_HUMAN_READABLE,
  STATUS_TO_BUTTON_TEXT,
  STATUS_TO_HUMAN_READABLE,
  STATUS_TO_MESSAGE,
  UPLOADING_STATUSES,
} from "../constants";
import { formatHumanDate } from "../utils";
import { getUserById } from "../repositories/user.repository";
import { ApiError } from "../utils/apiError";
import { checkUploadRateLimit, checkUploadRateLimitInLast24Hours } from "./rateLimit.service";

const uploadLabReportService = async (
  userId: string,
  file: Express.Multer.File,
  requestBody: { reportType: string }
) => {
  const labReportData = {
    filePath: file.path,
    fileType: file.mimetype,
    userId: new Types.ObjectId(userId),
    uploadedDate: new Date(),
    reportType: requestBody.reportType,
  };

  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  await checkUploadRateLimit(userId);
  await checkUploadRateLimitInLast24Hours(userId, user.limits.reportsPer24hr);
  const labReport: LabReport = await createLabReport(labReportData);
  console.log("Lab report created successfully:", labReport);
  // Kick off background processing (fire-and-forget). We intentionally do
  // not await this work so the upload endpoint can return quickly.
  // Errors are caught and logged and will update the lab report status.
  if (!labReport._id) {
    throw new ApiError(500, "Lab report ID is undefined.");
  }

  void (async () => {
    try {
      // now parse the file for any additional processing if needed
      const parsedText = await parseFile(labReport, file.path);
      console.log("Parsed text from lab report:", parsedText);

      const extractedDataFromLLM = await parseLabReport(labReport, parsedText);
      console.log("Extracted data from LLM:", extractedDataFromLLM);

      const normalizedTests = await loincMapper.normalizeTests(
        extractedDataFromLLM,
        labReport._id!.toString()
      );
      console.log("Normalized tests:", normalizedTests);

      const reportDetails = await createReportDetailsRepository({
        reportId: labReport._id!,
        createdAt: new Date(),
        tests: normalizedTests,
        rawText: parsedText,
      });

      await updateLabReport(labReport._id!.toString(), {
        reportDetailsId: reportDetails._id,
      });

      // Cleanup: delete the file after successful processing
      try {
        fs.unlinkSync(file.path);
        console.log(`Successfully deleted processed report file: ${file.path}`);
      } catch (delErr) {
        console.error(`Failed to delete report file: ${file.path}`, delErr);
      }

      console.log(
        `Background processing completed for labReport ${labReport._id}`
      );
    } catch (err) {
      console.error(
        `Background processing failed for labReport ${labReport._id}:`,
        err
      );
      try {
        // mark the lab report as failed to surface the error to clients
        await updateLabReport(labReport._id!.toString(), {
          status: LabReportStatus.FAILED,
        });
      } catch (uErr) {
        console.error(
          "Failed to update lab report status after background error:",
          uErr
        );
      }
    }
  })();
  return { _id: labReport._id, reportType: labReport.reportType };
};

const getLabReportDetailsService = async (labReportId: string) => {
  // Implementation for fetching lab report details
  const labReport: LabReport | null = await getLabReportById(labReportId);
  return labReport;
};

const getAllLabReportsService = async (userId: string) => {
  // Implementation for fetching all lab reports for a user
  const labReports: LabReport[] = await getLabReportsByUserId(userId);
  return labReports.map((report) => {
    console.log(report);
    return {
      ...report,
      uploadedDate: formatHumanDate(report.uploadedDate),
      statusMessage: STATUS_TO_HUMAN_READABLE[report?.status || "DEFAULT"],
      reportTypeMessage:
        REPORT_TYPE_TO_HUMAN_READABLE[
        (report?.reportType as keyof typeof REPORT_TYPE_TO_HUMAN_READABLE) ??
        "other"
        ],
      buttonText: STATUS_TO_BUTTON_TEXT[report?.status || "DEFAULT"],
    };
  });
};

const markLabReportAsReviewedService = async (
  userId: string,
  labReportId: string
) => {
  const updatedReport = await updateLabReportStatus(
    labReportId,
    LabReportStatus.REVIEWED
  );
  if (!updatedReport) {
    throw new ApiError(404, "Lab report not found");
  }

  // After marking as reviewed, trigger insights extraction (fire-and-forget)
  void (async () => {
    try {
      const labReport = await getLabReportById(labReportId);
      if (!labReport) {
        console.error(
          `Lab report not found for insight extraction: ${labReportId}`
        );
        return;
      }
      const reportDetails = await getReportDetailsByLabReportId(labReportId);
      if (!reportDetails) {
        console.error(
          `Report details not found for insight extraction: ${labReportId}`
        );
        return;
      }
      await extractInsightsFromLabReport(userId, labReport, reportDetails.tests);
      console.log(`Insights extraction triggered for labReport ${labReportId}`);
    } catch (err) {
      console.error(
        `Fire-and-forget insight extraction failed for labReport ${labReportId}:`,
        err
      );
    }
  })();

  return updatedReport;
};

const getLabReportStatusService = async (labReportId: string) => {
  // Implementation for fetching lab report status
  const labReport: LabReport | null = await getLabReportById(labReportId);
  const status = labReport?.status;
  if (!status) {
    return null;
  }
  const shouldRefetch =
    status && UPLOADING_STATUSES.includes(status) ? true : false;
  return {
    status: status,
    shouldRefetch: shouldRefetch,
    message: STATUS_TO_MESSAGE[status],
  };
};

const getRecentLabReportsService = async (userId: string, limit: number) => {
  const labReports: LabReport[] = await getLabReportsByUserId(userId);

  labReports.sort(
    (a, b) => b.uploadedDate.getTime() - a.uploadedDate.getTime()
  );

  return labReports.slice(0, limit).map((report) => {
    console.log(report);
    return {
      ...report,
      uploadedDate: formatHumanDate(report.uploadedDate),
      statusMessage: STATUS_TO_HUMAN_READABLE[report?.status || "DEFAULT"],
      reportTypeMessage:
        REPORT_TYPE_TO_HUMAN_READABLE[
        (report?.reportType as keyof typeof REPORT_TYPE_TO_HUMAN_READABLE) ??
        "other"
        ],
      buttonText: STATUS_TO_BUTTON_TEXT[report?.status || "DEFAULT"],
    };
  });
};

export {
  uploadLabReportService,
  getLabReportDetailsService,
  getAllLabReportsService,
  markLabReportAsReviewedService,
  getLabReportStatusService,
  getRecentLabReportsService,
};
