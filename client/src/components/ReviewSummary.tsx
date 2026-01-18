import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import type { ReportDetails } from '../interface/labreport.interface';

type Props = { data: ReportDetails };

const ReviewSummary: React.FC<Props> = ({ data }) => {
  return (
    <div className="review-card">
      <div className="review-header">
        <h3>Report already reviewed</h3>
        <p className="muted">This report was marked as reviewed on the server.</p>
      </div>

      <div>
        <p>
          <strong>Report ID:</strong> {data.reportId ?? data._id}
        </p>
        <p>
          <strong>Reviewed At:</strong> {String((data as any).reviewedAt ?? (data as any).updatedAt ?? '')}
        </p>
      </div>

      <div className="review-actions">
        <Button variant="secondary">
          <Link to="/">Back</Link>
        </Button>
      </div>
    </div>
  );
};

export default ReviewSummary;
