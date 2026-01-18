import { useGetLabReports } from "@/hooks/useLabreport";
import type { LabReport } from "../interface/labreport.interface";
import "./ReportDetails.scss";
import Loader from "../components/Loader";

import ReportCard from "../components/ReportCard";

const ReportList = () => {
  const listQuery = useGetLabReports();

  if (listQuery.isLoading) return <div style={{ padding: '2rem' }}><Loader message="Loading reports…" /></div>;
  if (listQuery.error) return <div style={{ padding: '2rem' }}><span style={{ color: 'var(--muted-foreground)' }}>Error loading reports.</span></div>;

  const reports = listQuery.data as LabReport[] | undefined;

  return (
    <div className="upload-page-wrapper">
      <div className="upload-page">
        <div className="report-list-header" style={{ maxWidth: 840, margin: '0 auto 2rem' }}>
          <h3>Your Medical Reports</h3>
          <p className="muted-text" style={{ color: 'hsl(var(--muted-foreground))', marginTop: '0.5rem' }}>
            Here is a history of all your uploaded lab reports. You can review extracted data, check insights, and track your health metrics over time.
          </p>
        </div>

        <div className="recent-reports" style={{ maxWidth: 840, margin: '0 auto' }}>
          <div className="recent-list">
            {(!reports || reports.length === 0) && (
              <div style={{ textAlign: 'center', padding: '3rem', border: '1px dashed hsl(var(--border))', borderRadius: 'var(--radius)' }}>
                <p style={{ color: 'hsl(var(--muted-foreground))' }}>No reports found. Upload your first report to get started.</p>
              </div>
            )}
            {reports && reports.map((r) => (
              <ReportCard key={r._id} report={r} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportList;
