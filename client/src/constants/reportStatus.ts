export const REPORT_STATUS = {
  INSIGHTS_READY: 'insights_ready',
  REVIEWED: 'reviewed',
  INSIGHTS_PARTIALLY_READY: 'insights_partially_ready',
  FAILED: 'failed',
  UNREVIEWED: 'unreviewed',
} as const;

export type ReportStatusType = typeof REPORT_STATUS[keyof typeof REPORT_STATUS];
