import React, { useEffect, useState } from 'react';
import Table from './Table';
import buildTableFromReport from '../utils/table.util';
import { useUpdateReportDetails, useReviewLabreport } from '../hooks/useLabreport';
import { Button } from '@/components/ui/button';
import type { ReportDetails } from '../interface/labreport.interface';
import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import { Alert, Snackbar } from '@mui/material';
import { useNavigate } from 'react-router-dom';

type Props = { data: ReportDetails; labReportId?: string };

const ReportReviewTable: React.FC<Props> = ({ data, labReportId }) => {
  const { columns: initialCols, rows: initialRows } = buildTableFromReport(data);
  const [tableRows, setTableRows] = useState<GridRowsProp>(initialRows);
  const [columns, setColumns] = useState<GridColDef[]>(initialCols);

  const updateReportDetailsMutation = useUpdateReportDetails();
  const reviewMutation = useReviewLabreport();

  useEffect(() => {
    const { columns: cols, rows } = buildTableFromReport(data);
    setColumns(cols);
    setTableRows(rows as GridRowsProp);
  }, [data]);

  const onSubmitUpdate = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    if (!data) return;
    const reportDetailsId = (data as any)._id;
    updateReportDetailsMutation.mutate({
      reportDetailId: reportDetailsId,
      updateData: {
        tests: (tableRows as any[]).map((row) => ({
          testKey: row.testKey,
          testName: row.testName,
          referenceRange: row.referenceRange,
          value: row.value,
          unit: row.unit,
          status: row.status,
          loincCode: row.loincCode,
        })),
      },
    });
  };

  return (
    <>
      <Snackbar
        open={updateReportDetailsMutation.isError}
        autoHideDuration={6000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="error" sx={{ width: '100%' }}>
          {updateReportDetailsMutation.error instanceof Error
            ? updateReportDetailsMutation.error.message
            : 'Failed to update report details'}
        </Alert>
      </Snackbar>

      <Snackbar
        open={updateReportDetailsMutation.isSuccess}
        autoHideDuration={4000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          Report details updated successfully!
        </Alert>
      </Snackbar>

      <div className="review-table">
        <Table tableRows={tableRows} cols={columns} setTableRows={setTableRows as any} />
      </div>

      <div className="review-actions">
        <Button variant="secondary" onClick={onSubmitUpdate} disabled={updateReportDetailsMutation.isPending || reviewMutation.isSuccess}>
          Update
        </Button>

        {/* Mark Reviewed button: calls PATCH /:id/review and shows REVIEWED when done */}
        {(() => {
          const reportDetailsId = (data as any)?._id;
          const isReviewed = reviewMutation.isSuccess || String((data as any)?.status ?? (data as any)?.reviewStatus ?? '').toLowerCase() === 'reviewed';
          const reviewId = (labReportId ?? reportDetailsId) as string | undefined;
          return (
            <Button
              variant={isReviewed ? 'outline' : 'default'}
              onClick={() => reviewId && reviewMutation.mutate(reviewId)}
              disabled={isReviewed || reviewMutation.isPending || !reviewId}
            >
              {isReviewed ? 'REVIEWED' : reviewMutation.isPending ? 'Marking...' : 'Mark Reviewed'}
            </Button>
          );
        })()}
      </div>
    </>
  );
};

export default ReportReviewTable;
