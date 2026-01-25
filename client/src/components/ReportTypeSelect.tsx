import React from 'react';
import REPORT_TYPES from '@/constants/reportTypes';
import type { ReportType } from '@/interface/reportType.interface';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

const ReportTypeSelect: React.FC<Props> = ({ value, onChange, className }) => {
  return (
    <div className={className}>
      <label className="sr-only">Report Type</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select report type" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {REPORT_TYPES.map((r: ReportType) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export default ReportTypeSelect;
