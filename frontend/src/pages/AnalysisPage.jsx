import React from "react";
import { BrainCircuit } from "lucide-react";
import { Card, PageHeader, RiskPill, Select, EmptyState } from "../components/ui";
import RunButton from "../components/RunButton";
import AnalysisBanner from "../components/AnalysisBanner";
import ScopeSelect from "../components/ScopeSelect";
import { FLAG_TYPES, WORKFLOWS, workflowLabel, formatTime } from "../lib/labels";

const ORDER = { high: 0, medium: 1, low: 2 };

function Detail({ label, children }) {
  return (
    <div className="flex justify-between gap-4 border-t border-line py-2.5 text-sm first:border-t-0 first:pt-0">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right text-ink" title={typeof children === "string" ? children : undefined}>{children}</dd>
    </div>
  );
}

export default function AnalysisPage(props) {
  const { scopeDocs, llm, model, setModel, workflow, setWorkflow, analysis, runAnalysis } = props;
  const { result, batch } = analysis;
  const models = Array.from(new Set([model, ...(llm?.models || [])].filter(Boolean)));
  const flags = [...(result?.risk_flags || [])].sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);

  return (
    <>
      <PageHeader title="Analysis" subtitle="Summary, risk flags and recommended next step for the document batch.">
        {models.length > 0 && (
          <Select label="Model" value={model} onChange={setModel} options={models.map((m) => ({ value: m, label: m }))} />
        )}
        <Select label="Workflow" value={workflow} onChange={setWorkflow} options={WORKFLOWS} />
        <ScopeSelect {...props} />
        <RunButton analysis={analysis} onRun={runAnalysis} disabled={!scopeDocs.length} />
      </PageHeader>

      <AnalysisBanner analysis={analysis} model={model} count={scopeDocs.length} />

      {!result ? (
        <Card>
          <EmptyState icon={BrainCircuit} title="No analysis yet">
            {scopeDocs.length
              ? `Pick a model and workflow, then run the analysis on ${scopeDocs.length} document${scopeDocs.length === 1 ? "" : "s"}.`
              : "There's nothing to analyze in this selection. Upload a file on the Documents page or switch to all documents."}
          </EmptyState>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <Card title="Summary">
              <p className="max-w-[75ch] text-[15px] leading-relaxed text-ink-soft">{result.summary}</p>
            </Card>

            <Card title={`Risk flags (${flags.length})`} bodyClass="">
              {flags.length ? (
                <ul>
                  {flags.map((f, i) => (
                    <li key={i} className="border-t border-line px-5 py-4 first:border-t-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <RiskPill level={f.severity} />
                        <span className="text-xs text-ink-muted">{FLAG_TYPES[f.flag_type] || f.flag_type}</span>
                      </div>
                      <p className="mt-2 font-medium text-ink">{f.title}</p>
                      <p className="mt-1 max-w-[75ch] text-sm text-ink-soft">{f.rationale}</p>
                      <p className="mt-2 text-xs text-ink-muted">
                        Source: <span className="text-ink-soft">{batch[f.doc_id]?.title || "Unknown document"}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-sm text-ink-muted">No documents in this batch were flagged.</p>
              )}
            </Card>

            <Card title="Recommended action">
              <p className="max-w-[75ch] text-[15px] leading-relaxed text-ink-soft">{result.recommended_action}</p>
            </Card>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-4">
            <Card title="Run details">
              <dl>
                <Detail label="Model">{result.model_used}</Detail>
                <Detail label="Provider">{result.provider}</Detail>
                <Detail label="Workflow">{workflowLabel(workflow)}</Detail>
                <Detail label="Documents">{Object.keys(batch).length}</Detail>
                <Detail label="Finished">{analysis.finishedAt ? formatTime(analysis.finishedAt) : "–"}</Detail>
                <Detail label="Model confidence">{Math.round(result.confidence * 100)}%</Detail>
                <Detail label="Audit log">
                  {result.logged ? (
                    <a href="#audit" className="text-accent hover:underline">{result.logged_to_s3 ? "Saved to S3" : "Saved locally"}</a>
                  ) : "Not saved"}
                </Detail>
              </dl>
              <p className="mt-3 text-xs text-ink-muted">Confidence is the model's own estimate, not a measured accuracy.</p>
            </Card>

            {result.topics?.length > 0 && (
              <Card title="Topics">
                <div className="flex flex-wrap gap-1.5">
                  {result.topics.map((t) => (
                    <span key={t} className="rounded-md bg-canvas px-2 py-1 text-sm text-ink-soft">{t}</span>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}
