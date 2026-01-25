import type { ReportType } from '../interface/reportType.interface';

export const REPORT_TYPES: ReportType[] = [
  { value: 'blood', label: 'Blood' },
  { value: 'urine', label: 'Urine' },
  { value: 'stool', label: 'Stool' },
  { value: 'imaging', label: 'Imaging' },
  { value: 'biopsy', label: 'Biopsy' },
];

export default REPORT_TYPES;
