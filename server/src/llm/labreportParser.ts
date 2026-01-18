import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "langchain/output_parsers";
import { InteropZodType } from "@langchain/core/utils/types";
import { LabReportSchema } from "../validations/labreport.schema";
import { TEST_STATUS } from "../constants";
import { updateLabReport, updateLabReportStatus } from "../repositories/labreport.repository";
import { LabReport, LabReportStatus } from "../types/model.type";
import { config } from "../config/config";

// 1️⃣ Create parser from Zod schema
const parser = StructuredOutputParser.fromZodSchema(
  LabReportSchema as unknown as InteropZodType
);

// 2️⃣ Define system prompt
const prompt = ChatPromptTemplate.fromTemplate(`
You are an expert medical data extractor.
Given the raw text from a lab report, extract all lab test results.

Follow this JSON schema exactly:
{format_instructions}

IMPORTANT:
- Return ONLY valid JSON.
- Do NOT include triple backticks, markdown, or extra text.
- status should be one of: Normal, High, Low, Critical, Unknown.

Raw Lab Report Text:
"{text}"
`);

const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0,
  apiKey: config.openaiApiKey,
});

const cleanLLMOutput = (output: string) => {
  // Remove code block markers
  const cleaned = output.replace(/```json/g, "").replace(/```/g, "").trim();
  return cleaned;
}

const sanitizeStatus = (status: string) => {
  if(TEST_STATUS.includes(status)) return status;
  if(status.toLowerCase() === "borderline") return "High";
  return "Unknown";
}

const postProcessParsedData = (data: any) => {
  return data.tests.map((test: any) => ({...test, status: sanitizeStatus(test.status)}));
}

export async function parseLabReport(labReport: LabReport, rawText: string) {
  try {
    const formattedPrompt = await prompt.format({
      format_instructions: parser.getFormatInstructions(),
      text: rawText,
    });

    const response = await llm.invoke(formattedPrompt);

    const cleaned = cleanLLMOutput(response.content as string);
    const parsed = await parser.parse(cleaned);

    const data = postProcessParsedData(parsed);

    await updateLabReportStatus(
      labReport._id!.toString(),
      LabReportStatus.LLM_EXTRACTED
    );

    return data;
  } catch (error: any) {
    console.error("Error parsing lab report with LLM:", error);

    await updateLabReportStatus(
      labReport._id!.toString(),
      LabReportStatus.FAILED,
      "LLM parsing failed"
    );

    throw error;
  }
}
