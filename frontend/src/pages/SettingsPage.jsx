import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Card, PageHeader, Select, Button, Spinner } from "../components/ui";
import { WORKFLOWS } from "../lib/labels";

function Row({ label, hint, children }) {
  return (
    <div className="flex flex-col gap-2 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        {hint && <p className="mt-0.5 max-w-md text-sm text-ink-muted">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-accent" : "bg-slate-300"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );
}

const Code = ({ children }) => <code className="rounded bg-canvas px-1.5 py-0.5 text-[13px] text-ink">{children}</code>;

export default function SettingsPage({ llm, loadModels, model, setModel, workflow, setWorkflow, live, setLive }) {
  const [checking, setChecking] = useState(false);
  const recheck = async () => { setChecking(true); await loadModels(); setTimeout(() => setChecking(false), 300); };
  const models = Array.from(new Set([model, ...(llm?.models || [])].filter(Boolean)));
  const ollama = llm?.provider === "ollama";

  return (
    <>
      <PageHeader title="Settings" subtitle="Choices here apply to this browser session. Server settings live in backend/.env." />

      <div className="grid max-w-3xl gap-4">
        <Card title="Model" action={
          <Button onClick={recheck} disabled={checking}>{checking ? <Spinner /> : <RefreshCw size={14} />} Check again</Button>
        }>
          <Row label="Model server" hint={llm?.server}>
            <span className="flex items-center gap-2 text-sm">
              <span className={`h-2 w-2 rounded-full ${llm?.reachable ? "bg-emerald-500" : "bg-risk-high"}`} />
              {llm ? (llm.reachable ? `${ollama ? "Ollama" : llm.provider} connected` : "Not reachable") : "Checking"}
            </span>
          </Row>
          <Row label="Model for analysis" hint={`Server default is ${llm?.default_model || "unknown"}.`}>
            {models.length > 0 && (
              <Select label="Model for analysis" value={model} onChange={setModel}
                      options={models.map((m) => ({ value: m, label: m }))} />
            )}
          </Row>
          {ollama && (
            <Row label="Add a model" hint={<>Run <Code>ollama pull qwen2.5:7b</Code> in a terminal, then choose Check again. Any model you pull appears in the list.</>} />
          )}
          {llm && !llm.reachable && ollama && (
            <p className="mt-4 rounded-lg bg-risk-high-bg px-3 py-2 text-sm text-risk-high">
              Start the Ollama app, or run <Code>ollama serve</Code>, then choose Check again.
            </p>
          )}
        </Card>

        <Card title="Analysis">
          <Row label="Workflow" hint="Tells the model what kind of review to focus on.">
            <Select label="Workflow" value={workflow} onChange={setWorkflow} options={WORKFLOWS} />
          </Row>
        </Card>

        <Card title="Document feed">
          <Row label="Live updates" hint="Check the sources for new documents every 30 seconds.">
            <Toggle checked={live} onChange={setLive} label="Live updates" />
          </Row>
        </Card>

        <Card title="Audit logging">
          <Row label="Where logs are saved"
               hint={llm?.log_backend === "s3" ? "Each analysis is written to your S3 bucket."
                    : llm?.log_backend === "none" ? "Logging is turned off."
                    : <>Each analysis is written as a JSON file in <Code>backend/logs</Code>.</>}>
            <span className="text-sm text-ink">{{ local: "Local disk", s3: "AWS S3", none: "Off" }[llm?.log_backend] || "–"}</span>
          </Row>
          <p className="mt-4 text-sm text-ink-muted">
            Change it with <Code>LOG_BACKEND</Code> in backend/.env, then restart the backend.
          </p>
        </Card>
      </div>
    </>
  );
}
