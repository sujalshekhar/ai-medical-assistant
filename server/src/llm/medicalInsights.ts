import { z } from "zod";
import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "langchain/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";
import { InsightsModel } from "../models/insights.model";
import { Types } from "mongoose";
import { InteropZodType } from "@langchain/core/utils/types";

/**
 * Zod schema for validating AI response
 */
const InsightMessageSchema = z.object({
  message: z.string()
});

const InsightsArraySchema = z.array(InsightMessageSchema);

const parser = StructuredOutputParser.fromZodSchema(InsightsArraySchema as unknown as InteropZodType);

// Init LLM
const llm = new ChatOpenAI({
  modelName: "gpt-4o-mini",
  temperature: 0,
  apiKey: process.env.OPENAI_API_KEY
});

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
    return await parser.parse(response.content as string);
  } catch (err) {
    console.error("Parsing error:", err);
    return [{ message: "Unable to generate insights." }];
  }
}

/**
 * 1. Per-test insights
 */
export async function generatePerTestInsights(
  userId: Types.ObjectId,
  reportId: Types.ObjectId,
  tests: any[]
) {
  const prompt = `Generate insights for each lab test individually. 
  Do not diagnose. Be factual and patient-friendly.`;

  const insights = await runInsightsPrompt(prompt, tests);

  return InsightsModel.create({
    userId,
    reportIds: [reportId],
    level: "perTest",
    insights
  });
}

/**
 * 2. Overall single report insights
 */
export async function generateReportOverallInsights(
  userId: Types.ObjectId,
  reportId: Types.ObjectId,
  reportType: string,
  tests: any[]
) {
  const prompt = `This is a ${reportType} report. Generate 2-3 overall insights 
  summarizing the whole report. Do not repeat 'normal' results.`;

  const insights = await runInsightsPrompt(prompt, tests);

  return InsightsModel.create({
    userId,
    reportIds: [reportId],
    level: "reportOverall",
    insights
  });
}

/**
 * 3. Cross-report (trend) insights
 */
export async function generateCrossReportInsights(
  userId: Types.ObjectId,
  reportIds: Types.ObjectId[],
  reports: any[]
) {
  const prompt = `Compare these reports over time. Highlight significant trends 
  (improving, worsening, stable). Provide 2-3 insights.`;

  const insights = await runInsightsPrompt(prompt, reports);

  return InsightsModel.create({
    userId,
    reportIds,
    level: "crossReport",
    insights
  });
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

  const insights = await runInsightsPrompt(prompt, reports);

  return InsightsModel.create({
    userId,
    reportIds,
    level: "multiReport",
    insights
  });
}
