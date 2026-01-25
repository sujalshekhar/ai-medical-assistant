import { Types } from "mongoose";
import { InsightsModel } from "../models/insights.model";
import { LabReportModel } from "../models";
import { Insights } from "../types/model.type";

const getLatestInsightsByReportType = async (userId: Types.ObjectId, reportType: string) => {
    return InsightsModel.find({ userId, reportType })
}

const getInsightsByLabReportId = async (userId: Types.ObjectId, labReportId: Types.ObjectId): Promise<Insights[]> => {
    return InsightsModel.find({
        userId,
        level: { $in: ["perTest", "reportOverall"] },
        reportIds: new Types.ObjectId(labReportId),
    }).sort({ createdAt: 1 }).lean();
}

const updateInsightsById = async (id: Types.ObjectId, data: Partial<Insights>): Promise<Insights | null> => {
    return InsightsModel.findByIdAndUpdate(id, data, { new: true }).lean();
}

const createInsight = async (data: Insights): Promise<Insights> => {
    return InsightsModel.create(data);
}

export { getLatestInsightsByReportType, getInsightsByLabReportId, updateInsightsById, createInsight };