export const SOURCES = {
  newswire: { label: "Newswire", short: "News" },
  "case-law-db": { label: "Case law", short: "Case law" },
  "regulatory-library": { label: "Regulatory library", short: "Regulatory" },
  upload: { label: "Uploaded file", short: "Uploaded" },
};

export const FLAG_TYPES = {
  "regulatory-change": "Regulatory change",
  "litigation-risk": "Litigation risk",
  "breaking-news": "Breaking news",
  compliance: "Compliance",
};

export const WORKFLOWS = [
  { value: "legal-risk-review", label: "Legal risk review" },
  { value: "regulatory-compliance", label: "Regulatory compliance" },
  { value: "litigation-monitoring", label: "Litigation monitoring" },
  { value: "daily-briefing", label: "Daily news briefing" },
];

export const workflowLabel = (v) => WORKFLOWS.find((w) => w.value === v)?.label || v;

export const LEVELS = ["high", "medium", "low"];

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export const formatTime = (d) =>
  d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export const timeAgo = (iso) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs} h ago` : formatDate(iso);
};

export const formatChars = (chars) =>
  chars >= 1000 ? `${Math.round(chars / 1000).toLocaleString()}k characters` : `${chars} characters`;
