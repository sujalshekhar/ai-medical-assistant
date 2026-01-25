import { Request, Response } from "express";
import { ApiError } from "../utils/apiError";
import { errorResponse, successResponse } from "../utils/apiResponse";
import {
  getAllLabReportsService,
  getLabReportDetailsService,
  getLabReportStatusService,
  getRecentLabReportsService,
  markLabReportAsReviewedService,
  uploadLabReportService,
} from "../services/labreport.service";

const uploadLabReportController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const file = req.file;
    if (!file) {
      console.error("No file uploaded");
      return res
        .status(400)
        .json(
          errorResponse(
            new ApiError(400, "No file uploaded"),
            "File upload failed",
            400
          )
        );
    }
    console.log("File uploaded successfully:", file.filename);
    const labReport = await uploadLabReportService(userId, file, req.body);
    return res
      .status(200)
      .json(
        successResponse(labReport, "Lab report uploaded successfully", 200)
      );
  } catch (error) {
    console.error("Error creating lab report: ", error);
    if (error instanceof ApiError) {
      return res
        .status(error.statusCode)
        .json(errorResponse(error, error.message, error.statusCode));
    }
    return res
      .status(500)
      .json(
        errorResponse(
          new ApiError(500, "Internal Server Error"),
          "Failed to create lab report",
          500
        )
      );
  }
};

const updateLabReportStatusToReviewed = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const labReportId = req.params.id as string;
    const labReport = await markLabReportAsReviewedService(userId, labReportId);
    return res
      .status(200)
      .json(
        successResponse(labReport, "Lab report status updated to reviewed", 200)
      );
  } catch (error) {
    console.error("Error updating lab report status:", error);
    return res
      .status(500)
      .json(
        errorResponse(
          new ApiError(500, "Internal Server Error"),
          "Failed to update lab report status",
          500
        )
      );
  }
};

const getLabReportDetailsController = async (req: Request, res: Response) => {
  try {
    const labReportId = req.params.id as string;
    console.log("Fetching lab report details for ID:", labReportId);
    const labReport = await getLabReportDetailsService(labReportId);
    console.log("Lab report details fetched successfully:", labReport);
    return res
      .status(200)
      .json(
        successResponse(
          labReport,
          "Lab report details fetched successfully",
          200
        )
      );
  } catch (error) {
    console.error("Error fetching lab report details:", error);
    return res
      .status(500)
      .json(
        errorResponse(
          new ApiError(500, "Internal Server Error"),
          "Failed to fetch lab report details",
          500
        )
      );
  }
};

const getAllLabReportsController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    console.log("Fetching all lab reports for user ID:", userId);
    const labReports = await getAllLabReportsService(userId);
    console.log("All lab reports fetched successfully:", labReports);
    return res
      .status(200)
      .json(
        successResponse(labReports, "All lab reports fetched successfully", 200)
      );
  } catch (error) {
    console.error("Error fetching all lab reports:", error);
    return res
      .status(500)
      .json(
        errorResponse(
          new ApiError(500, "Internal Server Error"),
          "Failed to fetch all lab reports",
          500
        )
      );
  }
};

const getLabReportStatusController = async (req: Request, res: Response) => {
  try {
    const labReportId = req.params.id as string;
    const status = await getLabReportStatusService(labReportId);
    return res
      .status(200)
      .json(
        successResponse(status, "Lab report status fetched successfully", 200)
      );
  } catch (error) {
    console.error("Error fetching lab report status:", error);
    return res
      .status(500)
      .json(
        errorResponse(
          new ApiError(500, "Internal Server Error"),
          "Failed to fetch status",
          500
        )
      );
  }
};

const getRecentLabReportController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const labReports = await getRecentLabReportsService(userId, 5); // Fetch 5 most recent lab reports
    return res
      .status(200)
      .json(
        successResponse(labReports, "Recent lab reports fetched successfully", 200)
      );
  } catch (error) {
    console.error("Error fetching recent lab reports:", error);
    return res
      .status(500)
      .json(
        errorResponse(
          new ApiError(500, "Internal Server Error"),
          "Failed to fetch recent lab reports",
          500
        )
      );
  }
}

export {
  uploadLabReportController,
  updateLabReportStatusToReviewed,
  getLabReportDetailsController,
  getAllLabReportsController,
  getLabReportStatusController,
  getRecentLabReportController,
};
