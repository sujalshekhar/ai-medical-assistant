import { updateReportDetailsService } from "../services/reportdetail.service";
import { ReportDetails } from "../types/model.type";
import { Request, Response } from "express";
import { successResponse, errorResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";

const updateReportDetailController = async (req: Request, res: Response) => {
    try {
        const userId = req.user.id;
        const reportDetailId = req.params.id as string;
        const updateData: ReportDetails = req.body;
        console.log('Updating report detail with ID: ', reportDetailId, ' with data: ', updateData);
        const updatedReportDetail = await updateReportDetailsService(userId, reportDetailId, updateData);
        return res.status(200).json(successResponse(updatedReportDetail, 'Report detail updated successfully', 200));
    } catch (error) {
        console.error('Error updating report detail: ', error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json(errorResponse(error, error.message, error.statusCode));
        }
        return res.status(500).json(errorResponse(new ApiError(500, 'Internal Server Error'), 'Failed to update report detail', 500));
    }
}

export { updateReportDetailController };