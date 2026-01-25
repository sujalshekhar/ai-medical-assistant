import { z } from "zod";
import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "langchain/output_parsers";
import { ChatPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
import { Types } from "mongoose";
import { InteropZodType } from "@langchain/core/utils/types";
import { InsightsModel } from "../models/insights.model";
import { InsightLevel, Insights, InsightsStatus } from "../types/model.type";
import { updateInsightsById } from "../repositories/insights.repository";
import { config } from "../config/config";

/**
 * Zod schema for validating AI response
 * 
 */
const InsightMessageSchema = z.object({
  message: z.string(),
  correspondingNumbers: z.array(z.object({ testName: z.string(), testKey: z.string(), value: z.union([z.string(), z.number()]) }))
});

const InsightsArraySchema = z.array(InsightMessageSchema);

const parser = StructuredOutputParser.fromZodSchema(InsightsArraySchema as unknown as InteropZodType);

// Init LLM
const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0,
  apiKey: config.openaiApiKey,
});

function stripMarkdownCodeBlock(text: string): string {
  return text
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim();
}

function normalizeInsights(insights: any[]) {
  return insights.map((item) => ({
    ...item,
    correspondingNumbers: item.correspondingNumbers.map((num: any) => ({
      ...num,
      value: String(num.value), // normalize here
    })),
  }));
}

/**
 * Helper function to run AI with schema validation
 */
async function runInsightsPrompt(prompt: string, data: any) {
  const formatInstructions = parser.getFormatInstructions();

  const template = new PromptTemplate({
    template: `${prompt}\n\nData:\n{data}\n\n{format_instructions}`,
    inputVariables: ["data"],
    partialVariables: { format_instructions: formatInstructions }
  });

  const input = await template.format({ data: JSON.stringify(data) });
  const response = await llm.invoke(input);

  try {
    const parsedValue = await parser.parse(stripMarkdownCodeBlock(response.content as string));
    return normalizeInsights(parsedValue);
  } catch (err) {
    console.error("Parsing error:", err);
    throw new Error("Failed to generate insights." + err);
  }
}

/**
 * Generic helper to create or update insights
 */
async function upsertInsight(params: {
  userId: Types.ObjectId;
  reportIds: Types.ObjectId[];
  level: InsightLevel;
  insights: any[];
  status: InsightsStatus;
  reportType?: string;
  insightId?: Types.ObjectId;
}) {
  const { insightId, ...data } = params;

  if (insightId) {
    return updateInsightsById(insightId, data as Partial<Insights>);
  }
  return InsightsModel.create(data);
}

/**
 * 1. Per-test insights
 */
export async function generatePerTestInsights(
  userId: Types.ObjectId,
  reportId: Types.ObjectId,
  tests: any[],
  insightId?: Types.ObjectId
) {
  const prompt = `Generate insights for each lab test individually.

    IMPORTANT RULES:
    - Each test has a field called "testKey".
    - You MUST copy the SAME testKey into the output.
    - Do NOT invent or modify testKey values.
    - Use testKey only from the input data.
    - testKey must be present along with testName and value in correspondingNumbers.

    Do not diagnose.
    Be factual and patient-friendly.`;

  try {
    const insights = await runInsightsPrompt(prompt, tests);
    return upsertInsight({
      userId,
      reportIds: [reportId],
      level: InsightLevel.PER_TEST,
      insights,
      status: InsightsStatus.COMPLETED,
      insightId
    });
  } catch (error) {
    console.error("Error generating per-test insights:", error);
    return upsertInsight({
      userId,
      reportIds: [reportId],
      level: InsightLevel.PER_TEST,
      insights: [],
      status: InsightsStatus.FAILED,
      insightId
    });
  }
}

/**
 * 2. Overall single report insights
 */
export async function generateReportOverallInsights(
  userId: Types.ObjectId,
  reportId: Types.ObjectId,
  reportType: string,
  tests: any[],
  insightId?: Types.ObjectId
) {
  const prompt = `This is a ${reportType} report. Generate 2-3 overall insights 
  summarizing the whole report. Do not repeat 'normal' results.`;

  try {
    const insights = await runInsightsPrompt(prompt, tests);
    return upsertInsight({
      userId,
      reportIds: [reportId],
      level: InsightLevel.REPORT_OVERALL,
      insights,
      status: InsightsStatus.COMPLETED,
      insightId
    });
  } catch (error) {
    console.error("Error generating report overall insights:", error);
    return upsertInsight({
      userId,
      reportIds: [reportId],
      level: InsightLevel.REPORT_OVERALL,
      insights: [],
      status: InsightsStatus.FAILED,
      insightId
    });
  }
}

/**
 * 3. Cross-report (trend) insights
 */
export async function generateCrossReportInsights(
  userId: Types.ObjectId,
  reportIds: Types.ObjectId[],
  reports: any[],
  reportType: string
) {
  const prompt = `Compare these reports over time. Highlight significant trends 
  (improving, worsening, stable). Provide 2-3 insights.`;

  try {
    const insights = await runInsightsPrompt(prompt, reports);
    return upsertInsight({
      userId,
      reportIds,
      level: InsightLevel.CROSS_REPORT,
      reportType,
      insights,
      status: InsightsStatus.COMPLETED
    });
  } catch (error) {
    console.error("Error generating cross-report insights:", error);
    return upsertInsight({
      userId,
      reportIds,
      level: InsightLevel.CROSS_REPORT,
      reportType,
      insights: [],
      status: InsightsStatus.FAILED
    });
  }
}

/**
 * 4. Multi-report (holistic) insights
 */
export async function generateMultiReportInsights(
  userId: Types.ObjectId,
  reportIds: Types.ObjectId[],
  reports: any[]
) {
  const prompt = `These are reports of different types (CBC, Vitamin, Urine, etc.). 
  Look for combined patterns across all reports. Be cautious and factual.`;

  try {
    const insights = await runInsightsPrompt(prompt, reports);
    return upsertInsight({
      userId,
      reportIds,
      level: InsightLevel.MULTI_REPORT,
      insights,
      status: InsightsStatus.COMPLETED
    });
  } catch (error) {
    console.error("Error generating multi-report insights:", error);
    return upsertInsight({
      userId,
      reportIds,
      level: InsightLevel.MULTI_REPORT,
      insights: [],
      status: InsightsStatus.FAILED
    });
  }
}
