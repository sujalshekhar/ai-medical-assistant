import { InsightsStatus, LabReportStatus, type Insights, type TestStatus } from "../types/model.type";
import { CRITICAL_THRESHOLDS } from "../constants";

export function parseNumeric(value: string | number): number | null {
    const num =
        typeof value === 'string'
            ? parseFloat(value.replace(/,/g, '').replace(/[^\d.-]/g, ''))
            : value;

    return isNaN(num) ? null : num;
}

export function calculateStatus(
    value: number | string,
    referenceRange?: string,
    testName?: string
): TestStatus {
    const numericValue = parseNumeric(value);
    if (numericValue === null) return 'Unknown';

    // 1️⃣ Critical override (deterministic only)
    if (testName && CRITICAL_THRESHOLDS[testName]) {
        const { low, high } = CRITICAL_THRESHOLDS[testName];
        if (low !== undefined && numericValue < low) return 'Critical';
        if (high !== undefined && numericValue > high) return 'Critical';
    }

    // 2️⃣ Reference range logic
    if (!referenceRange) return 'Unknown';

    const range = referenceRange.toLowerCase().trim();

    // ✅ FIXED: commas allowed
    const rangeMatch = range.match(/([\d.,]+)\s*[-–]\s*([\d.,]+)/);
    if (rangeMatch) {
        const min = parseNumeric(rangeMatch[1]);
        const max = parseNumeric(rangeMatch[2]);

        if (min === null || max === null) return 'Unknown';

        if (numericValue < min) return 'Low';
        if (numericValue > max) return 'High';
        return 'Normal';
    }

    const gtMatch = range.match(/>=?\s*([\d.,]+)/);
    if (gtMatch) {
        const min = parseNumeric(gtMatch[1]);
        if (min === null) return 'Unknown';
        return numericValue < min ? 'Low' : 'Normal';
    }

    const ltMatch = range.match(/<=?\s*([\d.,]+)/);
    if (ltMatch) {
        const max = parseNumeric(ltMatch[1]);
        if (max === null) return 'Unknown';
        return numericValue > max ? 'High' : 'Normal';
    }

    return 'Unknown';
}

export function resolveFinalStatus({
    llmStatus,
    calculatedStatus,
    isCriticalDeterministic,
}: {
    llmStatus: TestStatus;
    calculatedStatus: TestStatus;
    isCriticalDeterministic: boolean;
}): TestStatus {
    // Deterministic Critical always wins
    if (isCriticalDeterministic) {
        return 'Critical';
    }

    // Preserve LLM Critical if we can't disprove it
    if (llmStatus === 'Critical') {
        return 'Critical';
    }

    // Otherwise trust deterministic result
    return calculatedStatus;
}

export function resolveFinalInsightsStatus(perTestInsights: Insights | null, reportOverallInsights: Insights | null): LabReportStatus {
    let statusToBeUpdated = LabReportStatus.INSIGHTS_READY;
    if (perTestInsights?.status === 'failed' && reportOverallInsights?.status === 'completed') {
        statusToBeUpdated = LabReportStatus.INSIGHTS_PARTIALLY_READY;
    } else if (reportOverallInsights?.status === 'failed' || !reportOverallInsights) {
        statusToBeUpdated = LabReportStatus.FAILED;
    }
    return statusToBeUpdated;
}
