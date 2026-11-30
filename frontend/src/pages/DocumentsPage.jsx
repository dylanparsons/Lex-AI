import React, { useRef, useState } from "react";
import { ChevronRight, RefreshCw, Upload, Trash2, X } from "lucide-react";
import { Card, PageHeader, RiskPill, Button, Spinner } from "../components/ui";
import { SOURCES, formatDateTime, timeAgo, formatChars } from "../lib/labels";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "upload", label: "Uploaded" },
  { value: "newswire", label: "Newswire" },
  { value: "case-law-db", label: "Case law" },
  { value: "regulatory-library", label: "Regulatory" },
];

function meta(doc) {
  if (doc.source === "upload") {
    const bits = [doc.doc_type?.toUpperCase()];
    if (doc.pages) bits.push(`${doc.pages} page${doc.pages === 1 ? "" : "s"}`);
    if (doc.char_count) bits.push(formatChars(doc.char_count));
    return bits.filter(Boolean).join(", ");
  }
  const bits = [SOURCES[doc.source]?.label];
  if (doc.jurisdiction) bits.push(doc.jurisdiction);
  return bits.join(", ") + (doc.tags?.length ? ` / ${doc.tags.join(", ")}` : "");
}

function DocumentRow({ doc, score, onDelete }) {
  const [open, setOpen] = useState(false);
  const uploaded = doc.source === "upload";
  const excerpt = doc.body.length > 1500 ? `${doc.body.slice(0, 1500)}…` : doc.body;

  return (
    <li className="border-t border-line first:border-t-0">
      <div className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50/70">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
        >
          <ChevronRight size={16} className={`mt-0.5 shrink-0 text-ink-faint transition-transform ${open ? "rotate-90" : ""}`} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
              <span className="truncate font-medium text-ink">{doc.title}</span>
              {uploaded && <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-medium text-accent">Uploaded</span>}
            </span>
            <span className="mt-1 block truncate text-xs text-ink-muted">{meta(doc)}</span>
          </span>
        </button>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          <RiskPill level={score?.risk_level} />
          <span className="text-xs text-ink-muted" title={formatDateTime(doc.published_at)}>
            {uploaded ? `Added ${timeAgo(doc.published_at)}` : timeAgo(doc.published_at)}
          </span>
        </span>
        {uploaded && (
          <button
            onClick={() => window.confirm(`Delete ${doc.title}?`) && onDelete(doc.id)}
            aria-label={`Delete ${doc.title}`}
            className="rounded-md p-1.5 text-ink-faint hover:bg-risk-high-bg hover:text-risk-high"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
      {open && (
        <div className="px-5 pb-5 pl-12">
          <p className="max-w-[72ch] whitespace-pre-line text-sm leading-relaxed text-ink-soft">{excerpt}</p>
          {score && (
            <p className="mt-3 max-w-[72ch] rounded-lg bg-canvas px-3 py-2 text-sm text-ink-soft">
              <span className="font-medium text-ink">Risk score {score.risk_score}/100.</span> {score.summary}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function UploadZone({ uploading, uploadErrors, setUploadErrors, addFiles }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="mb-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-7 text-center sm:flex-row sm:text-left ${
          dragging ? "border-accent bg-accent-soft" : "border-line bg-white"
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          {uploading ? <Spinner size={18} /> : <Upload size={18} />}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-ink">
            {uploading ? "Reading files" : "Drop contracts, policies or filings here"}
          </p>
          <p className="mt-0.5 text-sm text-ink-muted">PDF, Word, TXT or Markdown, up to 15 MB each. Text is extracted on your machine.</p>
        </div>
        <Button variant="primary" onClick={() => input.current?.click()} disabled={uploading}>Choose files</Button>
        <input
          ref={input}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
        />
      </div>
      {uploadErrors.length > 0 && (
        <div role="alert" className="mt-3 flex items-start gap-3 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
          <ul className="flex-1 space-y-1">
            {uploadErrors.map((e, i) => (
              <li key={i}><span className="font-medium">{e.filename}:</span> {e.error}</li>
            ))}
          </ul>
          <button onClick={() => setUploadErrors([])} aria-label="Dismiss" className="shrink-0 rounded p-0.5 hover:bg-white/60">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function DocumentsPage(props) {
  const { documents, feedLoading, feedError, loadFeed, scores, removeUpload } = props;
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const shown = filter === "all" ? documents : documents.filter((d) => d.source === filter);

  const refresh = async () => { setRefreshing(true); await loadFeed(); setRefreshing(false); };

  return (
    <>
      <PageHeader title="Documents" subtitle="Your uploaded files and the latest documents from the source feed.">
        <Button onClick={refresh} disabled={refreshing}>
          {refreshing ? <Spinner /> : <RefreshCw size={14} />} Refresh feed
        </Button>
      </PageHeader>

      <UploadZone {...props} />

      <div role="tablist" aria-label="Filter by source" className="mb-4 inline-flex flex-wrap gap-1 rounded-lg border border-line bg-white p-1">
        {FILTERS.map((f) => {
          const n = f.value === "all" ? documents.length : documents.filter((d) => d.source === f.value).length;
          return (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-md px-3 py-1.5 text-sm ${
                filter === f.value ? "bg-navy-900 text-white" : "text-ink-soft hover:bg-slate-100"
              }`}
            >
              {f.label} <span className={`tabular ${filter === f.value ? "text-navy-200" : "text-ink-faint"}`}>{n}</span>
            </button>
          );
        })}
      </div>

      <Card bodyClass="">
        {feedError && <p className="border-b border-line px-5 py-3 text-sm text-risk-high">Couldn't load the source feed. {feedError}</p>}
        {feedLoading ? (
          <p className="flex items-center gap-2 px-5 py-8 text-sm text-ink-muted"><Spinner /> Loading documents</p>
        ) : shown.length ? (
          <ul>
            {shown.map((d) => <DocumentRow key={d.id} doc={d} score={scores[d.id]} onDelete={removeUpload} />)}
          </ul>
        ) : (
          <p className="px-5 py-8 text-sm text-ink-muted">
            {filter === "upload" ? "No uploaded files yet. Add one above." : "No documents here."}
          </p>
        )}
      </Card>
    </>
  );
}
