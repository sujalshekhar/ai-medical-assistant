import { LabReportModel } from "../models";
import { LabReport, LabReportStatus } from "../types/model.type";

const createLabReport = async (
  labReportData: LabReport
): Promise<LabReport> => {
  const labReport = await LabReportModel.create(labReportData);
  return labReport;
};

const updateLabReport = async (
  id: string,
  labReportData: Partial<LabReport>
): Promise<LabReport | null> => {
  const updatedLabReport = await LabReportModel.findByIdAndUpdate(
    id,
    labReportData,
    { new: true }
  );
  return updatedLabReport;
};

const updateLabReportStatus = async (
  id: string,
  status: LabReportStatus,
  errorMessage?: string
): Promise<LabReport | null> => {
  const updateData: Partial<LabReport> = { status };
  if (errorMessage) {
    updateData.errorMessage = errorMessage;
  }
  const updatedLabReport = await LabReportModel.findByIdAndUpdate(
    id,
    updateData,
    { new: true }
  );
  return updatedLabReport;
};

const getLabReportStatusById = async (
  id: string
): Promise<LabReportStatus | null> => {
  const labReport = await LabReportModel.findById(id).select("status");
  return labReport?.status ?? null;
};

const getLabReportById = async (id: string): Promise<LabReport | null> => {
  const labReport = await LabReportModel.findById(id).populate(
    "reportDetailsId"
  );

  return labReport;
};

const getLabReportsByUserId = async (userId: string): Promise<LabReport[]> => {
  const labReports = await LabReportModel.find({ userId })
    .populate("reportDetailsId")
    .sort({ createdAt: -1 }).lean();

  return labReports;
};

const getCountOfLabReportsInLast24Hours = async (userId: string): Promise<number> => {
  const count = await LabReportModel.countDocuments({
    userId,
    uploadedDate: {
      $gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  });
  return count;
};

export {
  createLabReport,
  updateLabReport,
  updateLabReportStatus,
  getLabReportById,
  getLabReportsByUserId,
  getLabReportStatusById,
  getCountOfLabReportsInLast24Hours,
};
