import axiosClient from "./axiosClient"

const getInsightsByLabReportId = async (labReportId: string) => {
    const response = await axiosClient.get(`/insights/${labReportId}`);
    console.log("Fetched insights:", response);
    return response.data;
}

const reGenerateFailedInsights = async (labReportId: string) => {
    const response = await axiosClient.post(`/insights/${labReportId}`);
    return response.data;
}

export { getInsightsByLabReportId, reGenerateFailedInsights };