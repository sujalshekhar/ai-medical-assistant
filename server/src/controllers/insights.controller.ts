import { Types } from "mongoose";
import { getInsightsByLabReportIdService, reGenerateFailedInsights } from "../services/insights.service";

const getInsightsByLabReportIdController = async (req: any, res: any) => {
    try {
        const userId = req.user.id;
        const labReportId = req.params.id;
        const insights = await getInsightsByLabReportIdService(new Types.ObjectId(userId), new Types.ObjectId(labReportId));
        return res
            .status(200)
            .json({
                success: true,
                message: "Insights fetched successfully by lab report ID",
                data: insights,
            });
    } catch (error) {
        console.error("Error fetching insights by report ID:", error);
        return res
            .status(500)
            .json({
                success: false,
                message: "Failed to fetch insights by report ID",
                data: null,
            });
    }
}

const reGenerateFailedInsightsController = async (req: any, res: any) => {
    try {
        const userId = req.user.id;
        const labReportId = req.params.id;
        const insights = await reGenerateFailedInsights(new Types.ObjectId(userId), new Types.ObjectId(labReportId));
        return res
            .status(200)
            .json({
                success: true,
                message: "Failed insights re-generated successfully",
                data: insights,
            });
    } catch (error) {
        console.error("Error re-generating failed insights:", error);
        return res
            .status(500)
            .json({
                success: false,
                message: "Failed to fetch insights by report ID",
                data: null,
            });
    }
}

export { getInsightsByLabReportIdController, reGenerateFailedInsightsController };