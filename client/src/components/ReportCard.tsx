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

    return (
        <div className="report-card">
            <div className="meta">
                <div className="type">{r.reportTypeMessage ?? r.reportType ?? 'Medical Report'}</div>
                <div className="date">{r.uploadedDate ?? new Date(r.createdAt).toLocaleString()}</div>
                <div className="status">{r.statusMessage ?? r.status ?? 'Unknown'}</div>
            </div>
            <div className="actions">
                <button className="btn" onClick={() => navigate(`/report/${r._id}`)}>
                    {r.buttonText ?? (isReviewed ? 'View' : 'Open')}
                </button>
            </div>
        </div>
    );
};

export default ReportCard;
