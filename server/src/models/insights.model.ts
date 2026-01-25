import mongoose, { Schema } from "mongoose";
import { InsightLevel, Insights, InsightsStatus } from "../types/model.type";

const InsightMessageSchema = new Schema(
  {
    message: { type: String, required: true },
    correspondingNumbers: [
      {
        testName: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
  },
  { _id: false }, // since this is a subdocument schema
);

const InsightsSchema = new Schema<Insights>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reportIds: [
      { type: Schema.Types.ObjectId, ref: "LabReport", required: true },
    ],
    level: {
      type: String,
      enum: Object.values(InsightLevel),
      required: true,
    },
    reportType: { type: String },
    insights: {
      type: [InsightMessageSchema],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(InsightsStatus),
      default: InsightsStatus.PENDING,
    },
  },
  { timestamps: true }, // auto-manages createdAt & updatedAt
);

export const InsightsModel = mongoose.model<Insights>(
  "Insights",
  InsightsSchema,
);
