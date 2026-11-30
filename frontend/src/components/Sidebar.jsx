import React from "react";
import { Home, FileText, BrainCircuit, ScrollText, Settings, Sparkles } from "lucide-react";

export const NAV = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "analysis", label: "Analysis", icon: BrainCircuit },
  { id: "audit", label: "Audit log", icon: ScrollText },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Logo({ size = "md" }) {
  const big = size === "md";
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative text-accent">
        <FileText size={big ? 28 : 22} strokeWidth={2.2} />
        <Sparkles size={big ? 12 : 10} strokeWidth={2.4} className="absolute -bottom-1 -right-1.5 fill-accent" />
      </span>
      <span className={`${big ? "text-xl" : "text-lg"} font-bold tracking-tight text-white`}>
        Lex-<span className="text-accent">AI</span>
      </span>
    </span>
  );
}

function ModelStatus({ llm, model }) {
  if (!llm) return null;
  const ok = llm.reachable;
  return (
    <a href="#settings" className="block rounded-lg border border-navy-800 px-3 py-2.5 hover:bg-navy-800/60">
      <span className="flex items-center gap-2 text-xs text-navy-300">
        <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-400" : "bg-red-400"}`} />
        {ok ? `${llm.provider === "ollama" ? "Ollama" : "Model server"} connected` : "Model server offline"}
      </span>
      <span className="mt-0.5 block truncate text-sm font-medium text-white">{model || llm.default_model}</span>
    </a>
  );
}

export default function Sidebar({ page, llm, model }) {
  return (
    <>
      {/* desktop */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col bg-navy-900 px-4 py-6 md:flex">
        <a href="#dashboard" className="mb-8 px-2"><Logo /></a>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = page === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active ? "bg-navy-800 text-white" : "text-navy-200 hover:bg-navy-800/60 hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </a>
            );
          })}
        </nav>
        <div className="mt-auto"><ModelStatus llm={llm} model={model} /></div>
      </aside>

      {/* mobile */}
      <header className="sticky top-0 z-20 bg-navy-900 md:hidden">
        <div className="px-4 pb-2 pt-4"><Logo size="sm" /></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label="Main">
          {NAV.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={page === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                page === id ? "bg-navy-800 text-white" : "text-navy-200"
              }`}
            >
              <Icon size={16} /> {label}
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}
