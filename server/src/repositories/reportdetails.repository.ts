import { extractInsightsFromLabReport } from "../llm";
import { LabReportModel, ReportDetailsSchema } from "../models";
import { ReportDetails } from "../types/model.type";
import { ApiError } from "../utils/apiError";

const createReportDetailsRepository = async (reportDetails: ReportDetails) => {
  const data = await ReportDetailsSchema.create(reportDetails);
  return data;
};

const updateReportDetailsRepository = async (
  reportDetailsId: string,
  updateData: Partial<ReportDetails>
): Promise<ReportDetails> => {
  console.log(
    "Updating ReportDetails with ID:",
    reportDetailsId,
    " with data:----",
    updateData
  );
  const updatedReportDetails: ReportDetails | null =
    await ReportDetailsSchema.findByIdAndUpdate(reportDetailsId, updateData, {
      new: true,
    });
  console.log("Updated ReportDetails from DB:", updatedReportDetails);
  if (!updatedReportDetails) {
    throw new ApiError(404, "ReportDetails not found");
  }
  return updatedReportDetails;
};

const getReportDetailsByLabReportId = async (
  labReportId: string
): Promise<ReportDetails | null> => {
  const labReport = await LabReportModel.findById(labReportId).populate(
    "reportDetailsId"
  ).lean();

  if (!labReport || !labReport.reportDetailsId) {
    return null;
  }

  // Type narrowing
  if (typeof labReport.reportDetailsId === "object") {
    return labReport.reportDetailsId as ReportDetails;
  }

  return null;
};

export {
  createReportDetailsRepository,
  updateReportDetailsRepository,
  getReportDetailsByLabReportId,
};
