import React from "react";

const COLORS = { high: "#e5484d", medium: "#f59e0b", low: "#22a35a" };
const LABELS = { high: "High risk", medium: "Medium risk", low: "Low risk" };

export default function RiskDonut({ counts }) {
  const total = counts.high + counts.medium + counts.low;
  const r = 52;
  const C = 2 * Math.PI * r;
  let offset = 0;
  const gap = total > 1 ? 2 : 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
      <svg viewBox="0 0 140 140" className="h-40 w-40 shrink-0" role="img"
           aria-label={`${counts.high} high, ${counts.medium} medium, ${counts.low} low risk`}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#eef1f6" strokeWidth="22" />
        <g transform="rotate(-90 70 70)">
        {total > 0 &&
          ["high", "medium", "low"].map((k) => {
            const len = (counts[k] / total) * C;
            if (!len) return null;
            const seg = (
              <circle key={k} cx="70" cy="70" r={r} fill="none" stroke={COLORS[k]} strokeWidth="22"
                      strokeDasharray={`${Math.max(len - gap, 0.5)} ${C}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return seg;
          })}
        </g>
        <text x="70" y="72" textAnchor="middle" className="fill-ink text-[26px] font-semibold tabular">{total}</text>
        <text x="70" y="90" textAnchor="middle" className="fill-ink-muted text-[11px]">Scored</text>
      </svg>
      <ul className="flex w-full max-w-[220px] flex-col gap-3 text-sm">
        {["high", "medium", "low"].map((k) => (
          <li key={k} className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[k] }} />
            <span className="flex-1 text-ink-soft">{LABELS[k]}</span>
            <span className="tabular font-medium text-ink">{counts[k]}</span>
            <span className="tabular w-11 text-right text-ink-muted">
              {total ? Math.round((counts[k] / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
