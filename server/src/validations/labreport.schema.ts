import { z } from "zod";
import { TEST_STATUS } from "../constants";

export const LabTestSchema = z.object({
	testName: z.string(),
	value: z.union([z.string(), z.number()]),
	unit: z.string().optional(),
	referenceRange: z.string().optional(),
	status: z
		.string()
		.transform((val) => {
			if (TEST_STATUS.includes(val)) return val;
			if (val.toLowerCase() === "borderline") return "High";
			return "Unknown";
		})
		.pipe(z.enum(TEST_STATUS)),
});

export const LabReportSchema = z.object({
	tests: z.array(LabTestSchema),
});
