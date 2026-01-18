import type { LabReport, ReportDetails } from "../interface/labreport.interface";
import axiosClient from "./axiosClient";

const uploadLabReport = async (file: File | null, reportType: string): Promise<ReportDetails> => {
    if (!file) {
        throw new Error("No file provided for upload");
    }
    const formData = new FormData();
    formData.append("lab-report", file);
    formData.append("reportType", reportType);

    const response = await axiosClient.post("/labreports/upload", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
    return response.data;
}

const updateReportDetails = async (reportDetailId: string, updateData: Partial<ReportDetails>): Promise<ReportDetails> => {
    const response = await axiosClient.put(`/reportdetails/${reportDetailId}`, updateData);
    return response.data;
}

const getLabReportDetails = async (labReportDetailsId: string): Promise<LabReport> => {
    const response = await axiosClient.get(`/labreports/${labReportDetailsId}`);
    console.log("Fetched lab report details:", response);
    return response.data;
}

const reviewLabReport = async (labReportDetailsId: string): Promise<LabReport> => {
    const response = await axiosClient.patch(`/labreports/${labReportDetailsId}/review`);
    return response.data;
}

const getLabReports = async (): Promise<LabReport[]> => {
    const response = await axiosClient.get('/labreports');
    return response.data;
}

const getRecentLabReports = async (): Promise<LabReport[]> => {
    const response = await axiosClient.get('/labreports/recent');
    return response.data;
}

const getLabReportStatus = async (labReportId: string) => {
    const response = await axiosClient.get(`/labreports/${labReportId}/status`);
    // expected response: { status: string, shouldRefetch: boolean, message: string }
    return response.data;
}

export { uploadLabReport, updateReportDetails, getLabReportDetails, reviewLabReport, getLabReports, getLabReportStatus, getRecentLabReports };