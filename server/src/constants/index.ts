export const TEST_STATUS = ["Normal", "High", "Low", "Critical", "Unknown"]

export const UPLOADING_STATUSES = [
    "UPLOADED",
    "EXTRACTED",
    "LLM_EXTRACTED",
    // "LOINC_CODES_MAPPED",
    // "NEEDS_REVIEW",
]

export const STATUS_TO_MESSAGE = {
    UPLOADED: "File uploaded. Extraction pending.",
    EXTRACTED: "Text extracted. LLM processing pending.",
    LLM_EXTRACTED: "LLM extraction done. LOINC mapping pending.",
    LOINC_CODES_MAPPED: "LOINC codes mapped. Awaiting your review.",
    NEEDS_REVIEW: "Please review the extracted report details.",
    REVIEWED: "Report reviewed. Generating insights.",
    INSIGHTS_READY: "Insights generated. Report complete.",
    INSIGHTS_PARTIALLY_READY: "Insights generated partially. Report not complete.",
    FAILED: "Processing failed. Please re-upload.",
}

export const STATUS_TO_HUMAN_READABLE = {
    UPLOADED: "Uploaded",
    EXTRACTED: "Text Extracted",
    LLM_EXTRACTED: "LLM Extracted",
    LOINC_CODES_MAPPED: "LOINC Mapped",
    NEEDS_REVIEW: "Needs Review",
    REVIEWED: "Reviewed",
    INSIGHTS_READY: "Insights Ready",
    INSIGHTS_PARTIALLY_READY: "Insights Partially Ready",
    FAILED: "Failed",
    DEFAULT: "Unknown Status",
}

export const REPORT_TYPE_TO_HUMAN_READABLE = {
    "blood": "Blood Test",
    "urine": "Urine Test",
    "lipid": "Lipid Profile",
    "metabolic": "Metabolic Panel",
    "thyroid": "Thyroid Panel",
    "liver": "Liver Function Test",
    "kidney": "Kidney Function Test",
    "covid": "COVID-19 Test",
    "hormone": "Hormone Test",
    "vitamin": "Vitamin Test",
    "allergy": "Allergy Test",
    "genetic": "Genetic Test",
    "other": "Other Test",
}

export const STATUS_TO_BUTTON_TEXT = {
    UPLOADED: "View Report",
    EXTRACTED: "View Report",
    LLM_EXTRACTED: "View Report",
    LOINC_CODES_MAPPED: "Review Report",
    NEEDS_REVIEW: "Review Report",
    REVIEWED: "View Insights",
    INSIGHTS_READY: "View Insights",
    INSIGHTS_PARTIALLY_READY: "View Insights",
    FAILED: "Re-upload",
    DEFAULT: "View Report",
}

import { CriticalThreshold } from "../types/model.type";

export const CRITICAL_THRESHOLDS: Record<string, CriticalThreshold> = {
    Hemoglobin: { low: 7, high: 20 },
    Platelet: { low: 20, high: 1000 },
    WBC: { low: 2000, high: 30000 },
    Glucose: { low: 40, high: 400 },
};