import React from "react";
import { AlertTriangle } from "lucide-react";
import { Spinner } from "./ui";

export default function AnalysisBanner({ analysis, model, count }) {
  if (analysis.loading) {
    return (
      <div role="status" className="mb-6 flex items-center gap-3 rounded-xl border border-accent/20 bg-accent-soft px-4 py-3 text-sm text-ink-soft">
        <span className="text-accent"><Spinner size={16} /></span>
        <span>
          Analyzing {count} documents with <span className="font-medium text-ink">{model}</span>.
          Local models can take a minute or two on the first run.
        </span>
        <span className="ml-auto tabular text-ink-muted">{analysis.elapsed}s</span>
      </div>
    );
  }
  if (analysis.error) {
    return (
      <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        <span><span className="font-medium">Analysis failed.</span> {analysis.error}</span>
      </div>
    );
  }
  return null;
}
