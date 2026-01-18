import { useGetDashboardData } from "../hooks/useDashboard";
import { Link } from "react-router-dom";
import ReportCard from "../components/ReportCard";
import Loader from "../components/Loader";
import { Button } from "../components/ui/button";
import "./Dashboard.scss";

const Dashboard = () => {
    const { data, isLoading, isError } = useGetDashboardData();

    if (isLoading) return <div className="p-8"><Loader message="Loading dashboard..." /></div>;

    if (isError || !data) {
        return (
            <div className="dashboard-page">
                <div className="p-8 text-center text-red-500">
                    Failed to load dashboard data. Please try refreshing.
                </div>
            </div>
        );
    }

    const { pendingActions, insightsGettingGenerated, insightsReady, failed, recentReports } = data;

    return (
        <div className="dashboard-page">
            <header className="flex justify-between items-center mb-8">
                <h1>Dashboard</h1>
                <Button asChild>
                    <Link to="/upload">Upload New Report</Link>
                </Button>
            </header>

            <div className="stats-grid">
                <div className="stat-card pending">
                    <span className="stat-label">Pending Action</span>
                    <span className="stat-value">{pendingActions.length}</span>
                </div>
                <div className="stat-card processing">
                    <span className="stat-label">Processing</span>
                    <span className="stat-value">{insightsGettingGenerated.length}</span>
                </div>
                <div className="stat-card completed">
                    <span className="stat-label">Insights Ready</span>
                    <span className="stat-value">{insightsReady.length}</span>
                </div>
                <div className="stat-card failed">
                    <span className="stat-label">Failed</span>
                    <span className="stat-value">{failed.length}</span>
                </div>
            </div>

            <section className="recent-reports-section">
                <div className="flex justify-between items-center mb-6">
                    <h2>Recent Reports</h2>
                    {recentReports.length > 0 && (
                        <Link to="/reports" className="text-primary hover:underline text-sm font-medium">
                            View All Reports →
                        </Link>
                    )}
                </div>

                {recentReports.length === 0 ? (
                    <div className="empty-state">
                        <p>No reports found. Upload your first lab report to get started.</p>
                        <Button asChild variant="secondary">
                            <Link to="/upload">Upload Report</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {recentReports.map((report) => (
                            <ReportCard key={report._id} report={report} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Dashboard;
