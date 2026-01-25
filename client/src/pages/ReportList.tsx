import { useGetLabReports } from "@/hooks/useLabreport";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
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
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h1>Your Medical Reports</h1>
        <Button asChild>
          <Link to="/upload">Upload New Report</Link>
        </Button>
      </header>

      <section className="recent-reports-section">
        <p className="page-intro">
          Here is a history of all your uploaded lab reports. You can review extracted data, check insights, and track your health metrics over time.
        </p>

        {(!reports || reports.length === 0) && (
          <div className="empty-state">
            <p>No reports found. Upload your first report to get started.</p>
          </div>
        )}

        <div className="reports-grid">
          {reports && reports.map((r) => (
            <ReportCard key={r._id} report={r} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default ReportList;
