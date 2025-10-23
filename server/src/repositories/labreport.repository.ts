import { LabReportModel } from "../models"
import { LabReport } from "../types/model.type";

const createLabReport = async (labReportData: LabReport): Promise<LabReport> => {
    const labReport = await LabReportModel.create(labReportData);
    return labReport;
}

const updateLabReport = async (id: string, labReportData: Partial<LabReport>): Promise<LabReport | null> => {
    const updatedLabReport = await LabReportModel.findByIdAndUpdate(id, labReportData, { new: true });
    return updatedLabReport;
}

export {createLabReport, updateLabReport};