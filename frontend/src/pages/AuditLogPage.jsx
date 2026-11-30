import React, { useEffect, useState, useCallback } from "react";
import { ChevronRight, RefreshCw, ScrollText } from "lucide-react";
import { fetchAuditLogs, fetchAuditLog, errorMessage } from "../api/client";
import { Card, PageHeader, RiskPill, Button, Spinner, EmptyState } from "../components/ui";
import { workflowLabel, formatDateTime, FLAG_TYPES } from "../lib/labels";

function LogDetail({ logId }) {
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetchAuditLog(logId).then(setEntry).catch((e) => setError(errorMessage(e)));
  }, [logId]);

  if (error) return <p className="px-5 pb-5 text-sm text-risk-high">{error}</p>;
  if (!entry) return <p className="flex items-center gap-2 px-5 pb-5 text-sm text-ink-muted"><Spinner /> Loading</p>;

  const titles = Object.fromEntries((entry.input?.documents || []).map((d) => [d.id, d.title]));
  return (
    <div className="grid gap-5 px-5 pb-5 pl-12 lg:grid-cols-2">
      <div>
        <h3 className="text-sm font-medium text-ink">Summary</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{entry.output?.summary}</p>
        <h3 className="mt-4 text-sm font-medium text-ink">Recommended action</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{entry.output?.recommendation}</p>
      </div>
      <div>
        <h3 className="text-sm font-medium text-ink">Risk flags</h3>
        {entry.risk_flags?.length ? (
          <ul className="mt-1 flex flex-col gap-2">
            {entry.risk_flags.map((f, i) => (
              <li key={i} className="text-sm">
                <span className="flex items-center gap-2">
                  <RiskPill level={f.severity} />
                  <span className="text-ink">{f.title}</span>
                </span>
                <span className="mt-0.5 block text-xs text-ink-muted">
                  {FLAG_TYPES[f.flag_type] || f.flag_type}, {titles[f.doc_id] || `document ${f.doc_id}`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-muted">None</p>
        )}
        {entry.document_scores?.length > 0 && (
          <>
            <h3 className="mt-4 text-sm font-medium text-ink">Document scores</h3>
            <ul className="mt-1 flex flex-col gap-1">
              {[...entry.document_scores].sort((a, b) => b.risk_score - a.risk_score).map((d) => (
                <li key={d.doc_id} className="flex items-center gap-2 text-sm">
                  <span className="w-12 shrink-0 tabular text-ink">{d.risk_score}<span className="text-ink-muted">/100</span></span>
                  <span className="truncate text-ink-soft">{d.title}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default function AuditLogPage({ analysis, llm }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);

  const backend = llm?.log_backend || "local";

  const load = useCallback(async () => {
    if (backend !== "local") { setLoading(false); return; }
    setLoading(true);
    try { setData(await fetchAuditLogs(100)); setError(null); }
    catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [backend]);

  useEffect(() => { load(); }, [load, analysis.finishedAt]);

  const logs = data?.logs || [];

  let body;
  if (backend === "s3") body = (
    <EmptyState icon={ScrollText} title="Logs are going to S3">
      LOG_BACKEND is set to s3, so entries are stored in your bucket. Browse them in the AWS console, or set LOG_BACKEND=local to view them here.
    </EmptyState>
  );
  else if (backend === "none") body = (
    <EmptyState icon={ScrollText} title="Audit logging is off">
      Set LOG_BACKEND=local in backend/.env and restart the backend to record each analysis.
    </EmptyState>
  );
  else if (error) body = <p className="px-5 py-8 text-sm text-risk-high">Couldn't load the audit log. {error}</p>;
  else if (loading && !data) body = <p className="flex items-center gap-2 px-5 py-8 text-sm text-ink-muted"><Spinner /> Loading</p>;
  else if (!logs.length) body = (
    <EmptyState icon={ScrollText} title="No entries yet">
      Every analysis you run is recorded here with its model, inputs and results.
    </EmptyState>
  );
  else body = (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="text-left text-xs text-ink-muted">
            <th className="py-2.5 pl-12 pr-3 font-medium">Time</th>
            <th className="px-3 py-2.5 font-medium">Workflow</th>
            <th className="px-3 py-2.5 font-medium">Model</th>
            <th className="px-3 py-2.5 text-right font-medium">Documents</th>
            <th className="px-3 py-2.5 text-right font-medium">Flags</th>
            <th className="px-5 py-2.5 text-right font-medium">Confidence</th>
          </tr>
        </thead>
        {logs.map((l) => {
          const isOpen = open === l.log_id;
          return (
            <tbody key={l.log_id} className="border-t border-line">
              <tr
                tabIndex={0}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : l.log_id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(isOpen ? null : l.log_id))}
                className="cursor-pointer hover:bg-slate-50/70"
              >
                <td className="whitespace-nowrap py-3 pl-5 pr-3 text-ink">
                  <ChevronRight size={16} className={`mr-3 inline text-ink-faint transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  {formatDateTime(l.timestamp)}
                </td>
                <td className="px-3 py-3 text-ink-soft">{workflowLabel(l.workflow)}</td>
                <td className="px-3 py-3 text-ink-soft">{l.model}</td>
                <td className="px-3 py-3 text-right tabular text-ink-soft">{l.document_count}</td>
                <td className="px-3 py-3 text-right tabular text-ink-soft">
                  {l.flag_count}
                  {l.high_count > 0 && <span className="text-risk-high">, {l.high_count} high</span>}
                </td>
                <td className="px-5 py-3 text-right tabular text-ink-soft">
                  {l.confidence != null ? `${Math.round(l.confidence * 100)}%` : "–"}
                </td>
              </tr>
              {isOpen && (
                <tr><td colSpan={6}>
                  <LogDetail logId={l.log_id} />
                </td></tr>
              )}
            </tbody>
          );
        })}
      </table>
    </div>
  );

  return (
    <>
      <PageHeader title="Audit log" subtitle="A record of every analysis: which model ran, what it saw and what it returned.">
        <Button onClick={load} disabled={loading}>{loading ? <Spinner /> : <RefreshCw size={14} />} Refresh</Button>
      </PageHeader>
      <Card bodyClass="">{body}</Card>
    </>
  );
}
