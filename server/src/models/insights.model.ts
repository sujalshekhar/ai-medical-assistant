import mongoose, { Schema } from "mongoose";
import { Insights } from "../types/model.type";

const InsightsSchema = new Schema<Insights>(
	{
		userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
		reportIds: [
			{ type: Schema.Types.ObjectId, ref: "LabReport", required: true },
		],
		level: {
			type: String,
			enum: ["perTest", "reportOverall", "crossReport", "multiReport"],
			required: true,
		},
		insights: {
			type: [{ message: { type: String, required: true } }],
			default: [],
		},
	},
	{ timestamps: true } // auto-manages createdAt & updatedAt
);

export const InsightsModel = mongoose.model<Insights>(
	"Insights",
	InsightsSchema
);
