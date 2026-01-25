import { Types } from "mongoose";

// ---------- Shared Types ----------
type TestStatus = "Normal" | "High" | "Low" | "Critical" | "Unknown";

export interface CriticalThreshold {
  low?: number;
  high?: number;
}

interface TestResult {
  testName: string;
  value: number | string;
  unit?: string;
  referenceRange?: string;
  status: TestStatus;
  loincCode?: string;
  testKey?: string; // normalized identifier / standard name fallback
}

export enum LabReportStatus {
  UPLOADED = "UPLOADED", // file uploaded, extraction not started
  EXTRACTED = "EXTRACTED", // extraction done, awaiting user review
  LLM_EXTRACTED = "LLM_EXTRACTED", // LLM extraction done
  LOINC_CODES_MAPPED = "LOINC_CODES_MAPPED", // LOINC codes mapped
  NEEDS_REVIEW = "NEEDS_REVIEW", // extracted but user not confirmed
  REVIEWED = "REVIEWED", // user confirmed data
  INSIGHTS_READY = "INSIGHTS_READY", // insights generated
  INSIGHTS_PARTIALLY_READY = "INSIGHTS_PARTIALLY_READY", // insights generated
  FAILED = "FAILED", // extraction/processing failed
}

export enum InsightsStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  FAILED = "failed",
}

export enum InsightLevel {
  PER_TEST = "perTest",
  REPORT_OVERALL = "reportOverall",
  CROSS_REPORT = "crossReport",
  MULTI_REPORT = "multiReport",
}

// ---------- User ----------
interface User {
  _id?: Types.ObjectId;
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
  limits: {
    reportsPer24hr: number;
  }
}

interface Prescription {
  userId: Types.ObjectId;
  filePath: string;
  fileType: string;
  uploadedDate: Date;
  doctorName: string;
  ocrExtractedText?: string;
}

// ---------- Lab Report ----------
interface LabReport {
  _id?: Types.ObjectId;
  userId: Types.ObjectId;
  filePath: string;
  fileType: string;
  uploadedDate: Date;
  reportType: string; // e.g., "blood", "urine"
  extractedText?: string;
  reportDetailsId?: Types.ObjectId | ReportDetails;
  status?: LabReportStatus;
  errorMessage?: string;
}

// ---------- Report Details ----------
interface ReportDetails {
  _id?: Types.ObjectId;
  reportId: Types.ObjectId;
  createdAt: Date;
  tests: TestResult[];
  rawText: string;
}

// --------- Insights ----------
interface InsightMessage {
  message: string;
  correspondingNumbers: {
    testName: string;
    testKey?: string;
    value: string;
  }[];
}

interface Insights {
  _id?: Types.ObjectId;
  userId: Types.ObjectId;
  reportIds: Types.ObjectId[];
  level: InsightLevel;
  reportType?: string;
  insights: InsightMessage[];
  status: InsightsStatus;
  createdAt: Date;
  updatedAt: Date;
}

export {
  User,
  Prescription,
  LabReport,
  ReportDetails,
  TestResult,
  TestStatus,
  Insights,
};
