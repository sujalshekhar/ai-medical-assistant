// ---------- Shared Types ----------
type TestStatus = "Normal" | "High" | "Low" | "Critical" | "Unknown";

export interface TestResult {
    testName: string;
    value: number | string;
    unit?: string;
    referenceRange?: string;
    status: TestStatus;
    loincCode?: string;
  testKey?: string;
}

export interface LabReport {
  _id: string;
  reportId: string;
  createdAt: Date;
  // server uses `uploadedDate` for the upload timestamp; keep both for compatibility
  uploadedDate?: Date | string;
  // server may return human-friendly display fields for recent lists
  statusMessage?: string;
  reportTypeMessage?: string;
  buttonText?: string;
  tests: TestResult[];
  rawText: string;
  reportDetailsId: ReportDetails | string;
}

export interface ReportDetails {
  _id: string;
  reportId: string;
  createdAt: Date;
  tests: TestResult[];
  rawText: string;
}

