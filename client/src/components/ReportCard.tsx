import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { LabReport } from '../interface/labreport.interface';
import './ReportCard.scss';

type Props = {
    report: LabReport;
};

const ReportCard: React.FC<Props> = ({ report }) => {
    const navigate = useNavigate();
    const r = report as any;

    const status = String(r.status ?? r.reviewStatus ?? "").toLowerCase();
    const isReviewed = status === "reviewed";
    const statusClass = `status status-${status}`;

    return (
        <div className="report-card">
            <div className="meta">
                <div className="type">{r.reportTypeMessage ?? r.reportType ?? 'Medical Report'}</div>
                <div className="details-row">
                    <div className="date">{r.uploadedDate ?? new Date(r.createdAt).toLocaleDateString()}</div>
                    <div className={statusClass}>{r.statusMessage ?? r.status ?? 'Unknown'}</div>
                </div>
            </div>
            <div className="actions">
                <button className="btn" onClick={() => navigate(`/report/${r._id}`)}>
                    {r.buttonText ?? (isReviewed ? 'View Report' : 'Open Report')}
                </button>
            </div>
        </div>
    );
};

export default ReportCard;
