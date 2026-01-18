import fs from "fs";
import axios from "axios";
import FormData from "form-data";
import https from "https";
import pdfParse from "pdf-parse";
import Tesseract from "tesseract.js";
import { updateLabReportStatus } from "../repositories/labreport.repository";
import { Types } from "mongoose";
import { LabReport, LabReportStatus } from "../types/model.type";

const agent = new https.Agent({
	rejectUnauthorized: false, // 👈 ignore self-signed certs
});

const parsePdf = async (pdfPath: string): Promise<string> => {
	try {
		const dataBuffer = fs.readFileSync(pdfPath);
		const pdfData = await pdfParse(dataBuffer);
		if (pdfData && pdfData.text) {
			return pdfData.text;
		}
		return await performOCR(pdfPath);
	} catch (error) {
		console.error("Error parsing PDF:", error);
		throw new Error("Failed to parse PDF");
	}
};

const performOCR = async (imagePath: string): Promise<string> => {
	try {
		const { data: { text } } = await Tesseract.recognize(imagePath, "eng");
		console.log("Extracted text:", text);
		return text.trim();
	} catch (error) {
		console.error("Tesseract OCR Error:", error);
		throw new Error("Failed to extract text from image using Tesseract");
	}
};

export const parseFile = async (labReport: LabReport, filePath: string): Promise<string> => {
	if(!labReport._id){
		throw new Error("Lab report ID is undefined.");
	}
	let parsedText = "";
	if (filePath.endsWith(".pdf")) {
		parsedText = await parsePdf(filePath);
	} else if (
		filePath.endsWith(".jpg") ||
		filePath.endsWith(".jpeg") ||
		filePath.endsWith(".png")
	) {
		parsedText = await performOCR(filePath);
	} else {
		await updateLabReportStatus(labReport._id.toString(), LabReportStatus.FAILED, "Unsupported file type for parsing");
		throw new Error("Unsupported file type for parsing");
	}
	await updateLabReportStatus(labReport._id.toString(), LabReportStatus.EXTRACTED);
	return parsedText;
};
