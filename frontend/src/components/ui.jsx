import React from "react";
import { Loader2 } from "lucide-react";

const PILL = {
  high: "bg-risk-high-bg text-risk-high",
  medium: "bg-risk-medium-bg text-risk-medium",
  low: "bg-risk-low-bg text-risk-low",
};
const LEVEL_TEXT = { high: "High", medium: "Medium", low: "Low" };

export function RiskPill({ level, long = false }) {
  if (!level) return <span className="whitespace-nowrap text-xs text-ink-faint">Not analyzed</span>;
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${PILL[level]}`}>
      {LEVEL_TEXT[level]}{long ? " risk" : ""}
    </span>
  );
}

export function StatusPill({ analyzed, scored = true }) {
  if (analyzed && !scored) {
    return <span className="inline-flex whitespace-nowrap rounded-md bg-risk-medium-bg px-2 py-0.5 text-xs font-medium text-risk-medium">Not scored</span>;
  }
  return analyzed ? (
    <span className="inline-flex rounded-md bg-risk-low-bg px-2 py-0.5 text-xs font-medium text-risk-low">Analyzed</span>
  ) : (
    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-ink-muted">Pending</span>
  );
}

export function Card({ title, action, children, className = "", bodyClass = "p-5" }) {
  return (
    <section className={`rounded-xl border border-line bg-white shadow-card ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{children}</div>}
    </div>
  );
}

export function Button({ variant = "secondary", className = "", children, ...props }) {
  const styles = {
    primary: "bg-accent text-white hover:bg-accent-hover disabled:bg-accent/60",
    secondary: "border border-line bg-white text-ink-soft hover:bg-slate-50 disabled:text-ink-faint",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Select({ label, value, onChange, options, className = "" }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-lg border border-line bg-white py-2 pl-3 pr-8 text-sm text-ink-soft hover:border-slate-300 ${className}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function Spinner({ size = 14 }) {
  return <Loader2 size={size} className="animate-spin" aria-hidden="true" />;
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <Icon size={20} />
        </div>
      )}
      <p className="text-sm font-medium text-ink">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-ink-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
