import { useMemo, useState } from "react";
import { useGetInsightByLabReportId, useReGenerateFailedInsights } from "@/hooks/useInsight";
import { Button } from "./ui/button";
import { Alert, Snackbar } from "@mui/material";
import "./Insights.scss";
import Loader from './Loader';

type CorrespondingNumber = {
  testName: string;
  testKey?: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  status?: string;
};

type InsightMessage = {
  message: string;
  correspondingNumbers?: CorrespondingNumber[];
};

type InsightEntry = {
  _id?: string;
  userId?: string;
  reportIds?: string[];
  level?: string;
  reportType?: string;
  insights?: InsightMessage[];
  createdAt?: string;
};

const Insights = ({ labReportId, status }: { labReportId: string; status?: string }) => {
  const query = useGetInsightByLabReportId(labReportId);
  const reGenerateMutation = useReGenerateFailedInsights();

  const [toastState, setToastState] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: "",
    severity: 'success'
  });

  const handleRetry = async () => {
    try {
      await reGenerateMutation.mutateAsync(labReportId);
      setToastState({ open: true, message: "Re-generation started in background", severity: 'success' });
    } catch (error) {
      console.error("Failed to re-generate insights:", error);
      setToastState({ open: true, message: "Failed to start re-generation", severity: 'error' });
    }
  };

  if (query.isLoading) return <Loader message="Loading insights…" />;
  if (query.isError) return <div className="insights__error">Error: {(query.error as any)?.message ?? "Unknown"}</div>;

  // API may return { success, message, data } or directly an array — handle both shapes.
  const payload = query.data as any;
  const insights: InsightEntry[] = Array.isArray(payload)
    ? payload
    : payload?.data ?? [];

  return (
    <section className="insights">
      <header className="insights__header">
        <div>
          <h2 className="insights__title">AI-Powered Health Analysis</h2>
          <p className="insights__subtitle">
            Below is a breakdown of your lab results. Our AI has analyzed each test to provide context,
            flagging potential concerns and offering simple explanations.
          </p>
        </div>
        <div className="insights__meta">
          <div>Report ID: <code>{labReportId}</code></div>
          {status === 'insights_partially_ready' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              disabled={reGenerateMutation.isPending}
              style={{ marginTop: '0.5rem' }}
            >
              {reGenerateMutation.isPending ? "Retrying..." : "Retry Missing Insights"}
            </Button>
          )}
        </div>
      </header>

      <SummarySection insights={insights} />
      <PerTestSection insights={insights} />

      <Snackbar
        open={toastState.open}
        autoHideDuration={6000}
        onClose={() => setToastState((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToastState((prev) => ({ ...prev, open: false }))}
          severity={toastState.severity}
          sx={{ width: "100%" }}
        >
          {toastState.message}
        </Alert>
      </Snackbar>
    </section>
  );
};

const SummarySection = ({ insights }: { insights: InsightEntry[] }) => {
  const overall = useMemo(
    () => insights.filter((i) => i.level === "reportOverall"),
    [insights]
  );

  if (!overall || overall.length === 0) return null;

  const messages = overall[0].insights ?? [];

  return (
    <div className="insights__section insights__summary">
      <h3 className="insights__section-title">Summary</h3>
      <div className="insights__cards">
        {messages.map((m, idx) => (
          <article className="insight-card" key={idx}>
            <p className="insight-card__message">{m.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
};

const PerTestSection = ({ insights }: { insights: InsightEntry[] }) => {
  const perTest = useMemo(
    () => insights.filter((i) => i.level === "perTest"),
    [insights]
  );

  if (!perTest || perTest.length === 0) return null;

  // Flatten messages across per-test insights
  const messages: InsightMessage[] = perTest.flatMap((p) => p.insights ?? []);

  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    const next = new Set(expanded);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setExpanded(next);
  };

  const statusColor = (s?: string) => {
    switch ((s || "").toLowerCase()) {
      case "normal":
      case "negative":
        return "var(--success)"; // Green
      case "high":
      case "positive":
        return "#e11d48"; // red-600
      case "low":
        return "#f59e0b"; // amber-500
      case "critical":
        return "#7f1d1d"; // red-800
      case "abnormal":
        return "#9333ea"; // purple-600
      default:
        return "var(--muted-foreground)";
    }
  };

  return (
    <div className="insights__section insights__per-test">
      <h3 className="insights__section-title">Per-test insights</h3>
      <div className="insights__cards insights__cards--list">
        {messages.map((m, idx) => {
          const isOpen = expanded.has(idx);
          const title = (() => {
            const first = m.correspondingNumbers?.[0];
            if (first?.testName) return first.testName;
            if (first?.testKey) return first.testKey;
            const words = (m.message || "").split(/\s+/).filter(Boolean);
            return words.slice(0, 6).join(" ") + (words.length > 6 ? "…" : "");
          })();

          // Determine the "worst" status for card coloring
          const cardStatusClass = (() => {
            const statuses = (m.correspondingNumbers ?? []).map(n => (n.status || "").toLowerCase());
            if (statuses.includes("critical")) return "status-critical";
            if (statuses.includes("high")) return "status-high";
            if (statuses.includes("low")) return "status-low";
            return "";
          })();

          return (
            <article
              className={`insight-card ${isOpen ? "is-open" : ""} ${cardStatusClass}`}
              key={idx}
              onClick={() => toggle(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") toggle(idx);
              }}
            >
              <div className="insight-card__head">
                <p className="insight-card__title">{title}</p>
                <div className="insight-card__chev">{isOpen ? "−" : "+"}</div>
              </div>

              {isOpen && (
                <div className="insight-card__message-full">{m.message}</div>
              )}

              {isOpen && m.correspondingNumbers && (
                <div className="insight-card__details">
                  {m.correspondingNumbers.map((n, i) => (
                    <div className="insight-detail" key={i}>
                      <div className="insight-detail__left">
                        {n.testName !== title && <div className="insight-detail__name">{n.testName}</div>}
                        <div className="insight-detail__value">{n.value}</div>
                      </div>
                      <div className="insight-detail__meta">
                        <span className="insight-detail__meta-item">{n.unit ?? "—"}</span>
                        <span className="insight-detail__meta-item">{n.referenceRange ?? "—"}</span>
                        <span className="insight-badge" style={{ background: statusColor(n.status) }}>{n.status ?? "Unknown"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Insights;
