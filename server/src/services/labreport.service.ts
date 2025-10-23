import { Types } from "mongoose";
import {
	createLabReport,
	updateLabReport,
} from "../repositories/labreport.repository";
import { parseFile } from "../utils/parse.util";
import { parseLabReport } from "../llm";
import { createReportDetailsRepository } from "../repositories/reportdetails.repository";
import { loincMapper } from "..";
import {
	generateCrossReportInsights,
	generatePerTestInsights,
	generateReportOverallInsights,
} from "../llm/medicalInsights";

const uploadLabReportService = async (
	userId: string,
	file: Express.Multer.File,
	requestBody: { reportType: string }
) => {
	const labReportData = {
		filePath: file.path,
		fileType: file.mimetype,
		userId: new Types.ObjectId(userId),
		uploadedDate: new Date(),
		reportType: requestBody.reportType,
	};
	const labReport = await createLabReport(labReportData);
	console.log("Lab report created successfully:", labReport);
	// now parse the file for any additional processing if needed
	const parsedText = await parseFile(file.path);
	console.log("Parsed text from lab report:", parsedText);
	const extractedDataFromLLM = await parseLabReport(parsedText);
	console.log("Extracted data from LLM:", extractedDataFromLLM);
	const normalizedTests = loincMapper.normalizeTests(extractedDataFromLLM);
	console.log("Normalized tests:", normalizedTests);
	if (!labReport._id) {
		throw new Error("Lab report ID is undefined.");
	}
	const reportDetails = await createReportDetailsRepository({
		reportId: labReport._id,
		createdAt: new Date(),
		tests: normalizedTests,
		rawText: parsedText,
	});
	await updateLabReport(labReport._id.toString(), {
		reportDetailsId: reportDetails._id,
	});
	const perTestInsightsData = await generatePerTestInsights(
		new Types.ObjectId(userId),
		labReport._id as Types.ObjectId,
		normalizedTests
	);
	console.log(
		"Per-test insights generated successfully:",
		perTestInsightsData
	);
	const perTestOverallInsightsData = await generateReportOverallInsights(
		new Types.ObjectId(userId),
		labReport._id as Types.ObjectId,
		labReport.reportType,
		normalizedTests
	);
	console.log(
		"Overall report insights generated successfully:",
		perTestOverallInsightsData
	);
	const crossReportInsights = await generateCrossReportInsights(
		new Types.ObjectId(userId),
		[labReport._id as Types.ObjectId],
		[normalizedTests]
	);
	console.log(
		"Cross-report insights generated successfully:",
		crossReportInsights
	);
	return labReport;
};

export { uploadLabReportService };
