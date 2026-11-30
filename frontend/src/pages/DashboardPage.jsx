import React from "react";
import { FileText, AlertTriangle, CheckCircle2, BrainCircuit, Pause, Play } from "lucide-react";
import { Card, PageHeader, RiskPill, StatusPill, EmptyState, Button } from "../components/ui";
import RiskDonut from "../components/RiskDonut";
import RunButton from "../components/RunButton";
import AnalysisBanner from "../components/AnalysisBanner";
import ScopeSelect from "../components/ScopeSelect";
import { SOURCES, formatDateTime, formatTime, timeAgo } from "../lib/labels";

function StatCard({ icon: Icon, tone, label, value, note }) {
  const tones = {
    accent: "bg-accent-soft text-accent",
    high: "bg-risk-high-bg text-risk-high",
    medium: "bg-risk-medium-bg text-risk-medium-dot",
    low: "bg-risk-low-bg text-risk-low-dot",
  };
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-card sm:p-5">
      <div className={`mb-4 flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="mt-1 text-[28px] font-semibold leading-none tracking-tight text-ink tabular">{value}</p>
      <p className="mt-2.5 text-xs text-ink-muted">{note}</p>
    </div>
  );
}

export default function DashboardPage(props) {
  const { documents, feedLoading, feedError, lastUpdate, live, setLive, analysis, runAnalysis, scores, model, scopeDocs } = props;
  const analyzed = Object.keys(scores).length > 0;

  const counts = { high: 0, medium: 0, low: 0 };
  Object.values(scores).forEach((a) => { counts[a.risk_level] += 1; });
  const total = counts.high + counts.medium + counts.low;
  const share = (n) => (analyzed ? `${Math.round((n / total) * 100)}% of scored documents` : "Run an analysis to classify");

  const bySource = documents.reduce((acc, d) => ({ ...acc, [d.source]: (acc[d.source] || 0) + 1 }), {});
  const sourceNote = Object.entries(bySource).map(([s, n]) => `${n} ${SOURCES[s]?.short.toLowerCase() || s}`).join(", ");

  const recent = [...documents].sort((a, b) => b.published_at.localeCompare(a.published_at)).slice(0, 6);
  const results = [...(analysis.result?.document_scores || [])].sort((a, b) => b.risk_score - a.risk_score);
  const unscored = Object.keys(analysis.batch).length - results.length;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Risk overview for the latest documents from your sources.">
        <span className="mr-1 flex items-center gap-2 text-sm text-ink-muted">
          <span className={`h-2 w-2 rounded-full ${live ? "bg-emerald-500" : "bg-slate-300"}`} />
          {live ? "Live" : "Paused"}{lastUpdate && `, updated ${formatTime(lastUpdate)}`}
        </span>
        <Button onClick={() => setLive((v) => !v)} aria-label={live ? "Pause live updates" : "Resume live updates"}>
          {live ? <Pause size={14} /> : <Play size={14} />} {live ? "Pause" : "Resume"}
        </Button>
        <ScopeSelect {...props} />
        <RunButton analysis={analysis} onRun={runAnalysis} disabled={!scopeDocs.length} />
      </PageHeader>

      <AnalysisBanner analysis={analysis} model={model} count={scopeDocs.length} />
      {feedError && (
        <p role="alert" className="mb-6 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
          Couldn't load documents. {feedError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={FileText} tone="accent" label="Total documents" value={feedLoading ? "–" : documents.length} note={sourceNote || "Waiting for the feed"} />
        <StatCard icon={AlertTriangle} tone="high" label="High risk" value={analyzed ? counts.high : "–"} note={share(counts.high)} />
        <StatCard icon={AlertTriangle} tone="medium" label="Medium risk" value={analyzed ? counts.medium : "–"} note={share(counts.medium)} />
        <StatCard icon={CheckCircle2} tone="low" label="Low risk" value={analyzed ? counts.low : "–"} note={share(counts.low)} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card title="Risk breakdown" className="lg:col-span-5">
          {analyzed ? (
            <RiskDonut counts={counts} />
          ) : (
            <EmptyState icon={BrainCircuit} title="No analysis yet">
              Run an analysis to classify each document as high, medium or low risk.
            </EmptyState>
          )}
        </Card>

        <Card title="Recent documents" className="lg:col-span-7" bodyClass="overflow-x-auto"
              action={<a href="#documents" className="text-sm font-medium text-accent hover:underline">View all</a>}>
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-muted">
                <th className="w-full px-5 py-2.5 font-medium">Document</th>
                <th className="px-3 py-2.5 font-medium">Risk level</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="whitespace-nowrap px-5 py-2.5 text-right font-medium">Published</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((d) => (
                <tr key={d.id} className="border-t border-line">
                  <td className="max-w-0 px-5 py-2.5">
                    <p className="truncate text-ink">{d.title}</p>
                    <p className="text-xs text-ink-muted">{SOURCES[d.source]?.label}</p>
                  </td>
                  <td className="px-3 py-2.5"><RiskPill level={scores[d.id]?.risk_level} /></td>
                  <td className="px-3 py-2.5"><StatusPill analyzed={!!analysis.batch[d.id]} scored={!!scores[d.id]} /></td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-right text-ink-muted" title={formatDateTime(d.published_at)}>{timeAgo(d.published_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Card title="Analysis results" className="mt-4" bodyClass="overflow-x-auto"
            action={analysis.result && <a href="#analysis" className="text-sm font-medium text-accent hover:underline">Full analysis</a>}>
        {results.length ? (
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Document</th>
                <th className="px-3 py-2.5 font-medium">Classification</th>
                <th className="px-3 py-2.5 font-medium">Risk score</th>
                <th className="px-5 py-2.5 font-medium">Summary</th>
              </tr>
            </thead>
            <tbody>
              {results.map((a) => (
                <tr key={a.doc_id} className="border-t border-line align-top">
                  <td className="w-[34%] px-5 py-3 text-ink">{a.title}</td>
                  <td className="px-3 py-3"><RiskPill level={a.risk_level} long /></td>
                  <td className="whitespace-nowrap px-3 py-3 tabular text-ink">
                    {a.risk_score}<span className="text-ink-muted">/100</span>
                  </td>
                  <td className="px-5 py-3 text-ink-soft">{a.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="Nothing analyzed yet"
                      action={<RunButton analysis={analysis} onRun={runAnalysis} disabled={!scopeDocs.length} />}>
            Each document gets a classification, a 0–100 risk score and a one-line summary.
          </EmptyState>
        )}
        {results.length > 0 && unscored > 0 && (
          <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">
            The model didn't score {unscored} of the {Object.keys(analysis.batch).length} documents it was given. Run again, or try a larger model.
          </p>
        )}
      </Card>
    </>
  );
}
