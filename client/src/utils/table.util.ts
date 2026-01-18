import type { GridColDef, GridRowsProp } from '@mui/x-data-grid';
import type { ReportDetails, TestResult } from '../interface/labreport.interface';

/**
 * Build DataGrid columns for lab report tests
 */
export const buildColumns = (): GridColDef[] => {
  return [
    { field: 'testName', headerName: 'Test Name', flex: 1.5, editable: false },
    { field: 'referenceRange', headerName: 'Reference Range', flex: 1, editable: false },
    { field: 'value', headerName: 'Value', flex: 0.8, editable: true },
    { field: 'unit', headerName: 'Unit', flex: 0.8, editable: false },
  ];
};

/**
 * Convert tests array into DataGrid rows. Ensures each row has an `id`.
 */
export const buildRows = (tests: TestResult[] = [], reportId?: string): GridRowsProp => {
  return tests.map((t, idx) => ({
    id: (t as any).id ?? `test-${reportId ?? 'last'}-${idx}`,
    loincCode: t.loincCode ?? '',
    referenceRange: t.referenceRange ?? '',
    testKey: t.testKey ?? '',
    status: t.status ?? 'Unknown',
    testName: t.testName ?? t.testName ?? '',
    unit: t.unit ?? '',
    value: t.value ?? '',
  }));
};

/**
 * Convenience: build columns and rows from a ReportDetails object
 */
export const buildTableFromReport = (report?: ReportDetails) => {
  console.log('Building table from report:', report);
  const columns = buildColumns();
  const rows = buildRows(report?.tests ?? [], report?.reportId);
  return { columns, rows };
};

export default buildTableFromReport;
