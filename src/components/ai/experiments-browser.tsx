"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownToLine, BrainCircuit, Check, ChevronRight, Clock, Database, FlaskConical, Network, RefreshCw, Search, Sparkles, X } from "lucide-react";
import { aiGet, aiDate } from "@/lib/ai/client";
import { AiEmpty, AiLoading, AiMetric } from "@/components/ai/ai-ui";
import { cn } from "@/lib/cn";

type Experiment = { id: string; sessionKey: string; name: string; kind: string; config: unknown; metrics: unknown; status: string; createdAt: string };
type Stats = { documents: number; analyses: number; examples: number; experiments: number; averageAccuracy: number | null };
const kindMeta: Record<string, { label: string; icon: typeof BrainCircuit; color: string }> = {
  "neural-network": { label: "Neural network", icon: Network, color: "text-violet-200 bg-violet-400/10 border-violet-300/20" },
  "naive-bayes": { label: "Naive Bayes", icon: FlaskConical, color: "text-cyan-200 bg-cyan-300/10 border-cyan-300/20" },
  "semantic-search": { label: "Semantic search", icon: Search, color: "text-lime-200 bg-lime-300/10 border-lime-300/20" },
  "nlp-analysis": { label: "NLP analysis", icon: BrainCircuit, color: "text-amber-200 bg-amber-300/10 border-amber-300/20" },
};

function metricValue(metrics: unknown, key: string): number | string | null {
  if (!metrics || typeof metrics !== "object") return null;
  const value = (metrics as Record<string, unknown>)[key];
  return typeof value === "number" || typeof value === "string" ? value : null;
}
function formatMetric(key: string, value: number | string | null) {
  if (value === null) return "—";
  if (typeof value === "string") return value;
  if (["accuracy", "meanReciprocalRank", "recallAt3"].includes(key)) return `${(value * 100).toFixed(1)}%`;
  if (key === "loss") return value.toFixed(4);
  return value.toLocaleString();
}

export function ExperimentsBrowser() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Experiment | null>(null);
  const [exported, setExported] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [experimentData, statsData] = await Promise.all([
        aiGet<{ ok: boolean; experiments: Experiment[] }>("/api/ai/experiments"),
        aiGet<{ ok: boolean; stats: Stats }>("/api/ai/stats"),
      ]);
      setExperiments(experimentData.experiments ?? []); setStats(statsData.stats ?? null);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load experiment registry"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => experiments.filter((experiment) => (filter === "all" || experiment.kind === filter) && (!query || `${experiment.name} ${experiment.kind}`.toLowerCase().includes(query.toLowerCase()))), [experiments, filter, query]);
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), experiments: filtered }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `neurascope-experiments-${new Date().toISOString().slice(0, 10)}.json`; anchor.click(); URL.revokeObjectURL(url); setExported(true); setTimeout(() => setExported(false), 1800);
  };
  const kinds = Array.from(new Set(experiments.map((experiment) => experiment.kind)));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><AiMetric label="registered runs" value={stats?.experiments ?? experiments.length} detail="persisted in PostgreSQL" accent="violet" /><AiMetric label="knowledge documents" value={stats?.documents ?? "—"} detail="semantic search corpus" accent="cyan" /><AiMetric label="dataset examples" value={stats?.examples ?? "—"} detail="editable labeled rows" accent="lime" /><AiMetric label="mean accuracy" value={stats?.averageAccuracy == null ? "—" : `${(stats.averageAccuracy * 100).toFixed(1)}%`} detail="recent classification runs" accent="amber" /></div>
      <section className="ai-panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-slate-300"><Activity className="h-4 w-4 text-violet-300" /> experiment registry <span className="ai-chip ml-2">{filtered.length} runs</span></div><div className="flex flex-wrap gap-2"><div className="relative"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="ai-input !w-44 !py-2 !pl-8 !text-[0.7rem]" placeholder="Find a run…" aria-label="Search experiments" /></div><button type="button" onClick={() => void load()} className="ai-button ai-button-secondary !px-3 !py-2 !text-[0.7rem]" title="Refresh registry"><RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} /></button><button type="button" onClick={exportJson} disabled={!filtered.length} className="ai-button ai-button-secondary !px-3 !py-2 !text-[0.7rem]">{exported ? <Check className="h-3.5 w-3.5 text-lime-300" /> : <ArrowDownToLine className="h-3.5 w-3.5" />}{exported ? "Exported" : "Export JSON"}</button></div></div>
        <div className="flex flex-wrap gap-2 border-b border-white/10 px-4 py-3">{["all", ...kinds].map((kind) => <button key={kind} type="button" onClick={() => setFilter(kind)} className={cn("rounded-lg border px-3 py-1.5 font-mono text-[0.62rem] font-bold capitalize transition", filter === kind ? "ai-tab-active" : "border-white/10 text-slate-600 hover:border-white/25 hover:text-white")}>{kind === "all" ? "All experiments" : kindMeta[kind]?.label ?? kind}</button>)}</div>
        {error && <div className="m-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-4 text-sm text-rose-200">{error}<button type="button" onClick={() => void load()} className="ml-3 font-bold underline">Retry</button></div>}
        <div className="p-4 sm:p-5">{loading && !experiments.length ? <AiLoading label="Loading experiment registry…" /> : filtered.length === 0 ? <AiEmpty title="No experiments found" description="Train a network or classifier, or change the current filter to see saved runs." actionHref="/neural-lab" actionLabel="Open Neural Lab" /> : <div className="space-y-3">{filtered.map((experiment) => { const meta = kindMeta[experiment.kind] ?? kindMeta["nlp-analysis"]; const Icon = meta.icon; const accuracy = metricValue(experiment.metrics, "accuracy"); const loss = metricValue(experiment.metrics, "loss"); const epochs = metricValue(experiment.metrics, "epochs"); return <button key={experiment.id} type="button" onClick={() => setSelected(experiment)} className="group grid w-full gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-left transition hover:border-violet-300/35 hover:bg-violet-400/[0.045] sm:p-5 lg:grid-cols-[minmax(0,1fr)_140px_140px_110px_24px] lg:items-center"><div className="flex min-w-0 items-start gap-3"><span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border", meta.color)}><Icon className="h-4.5 w-4.5" /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate font-display text-[0.98rem] font-bold text-white transition group-hover:text-violet-200">{experiment.name}</h3><span className={cn("h-1.5 w-1.5 rounded-full", experiment.status === "completed" ? "bg-lime-300" : "bg-amber-300")} /></div><div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[0.58rem] text-slate-600"><span>{meta.label}</span><span>·</span><span className="flex items-center gap-1"><Clock className="h-3 w-3" />{aiDate(experiment.createdAt)}</span></div></div></div><MetricCell label="accuracy" value={formatMetric("accuracy", accuracy)} accent="lime" /><MetricCell label={loss !== null ? "loss" : "primary metric"} value={loss !== null ? formatMetric("loss", loss) : formatMetric("meanReciprocalRank", metricValue(experiment.metrics, "meanReciprocalRank"))} accent="cyan" /><MetricCell label={epochs !== null ? "epochs" : "status"} value={epochs !== null ? formatMetric("epochs", epochs) : experiment.status} accent="violet" /><ChevronRight className="hidden h-4 w-4 text-slate-700 transition group-hover:translate-x-1 group-hover:text-violet-300 lg:block" /></button>; })}</div>}</div>
      </section>
      <div className="grid gap-4 md:grid-cols-3">{[{ icon: Database, title: "Durable by default", text: "Every saved run stores its configuration, metrics, status, and timestamp in PostgreSQL—not just in browser state." },{ icon: Sparkles, title: "Compare the signal", text: "Filter by algorithm or search by name. Open any row to inspect the raw configuration and metrics JSON." },{ icon: ArrowDownToLine, title: "Take the evidence", text: "Export the current filtered registry as formatted JSON for a report, notebook, or further analysis." }].map((item) => <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><item.icon className="h-5 w-5 text-violet-300" /><h3 className="mt-3 font-display text-lg font-bold text-white">{item.title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{item.text}</p></div>)}</div>
      {selected && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><div role="dialog" aria-modal="true" aria-label="Experiment details" className="ai-panel max-h-[88vh] w-full max-w-3xl overflow-y-auto ai-scrollbar rounded-b-none p-5 sm:rounded-b-[1.25rem] sm:p-7"><div className="flex items-start justify-between gap-4"><div><span className="ai-chip">{kindMeta[selected.kind]?.label ?? selected.kind}</span><h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white">{selected.name}</h2><p className="mt-2 font-mono text-[0.62rem] text-slate-500">{selected.id} · {aiDate(selected.createdAt)}</p></div><button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-white/10 p-2 text-slate-500 transition hover:bg-white/5 hover:text-white" aria-label="Close experiment details"><X className="h-5 w-5" /></button></div><div className="ai-divider my-6" /><div className="grid gap-5 md:grid-cols-2"><JsonPanel title="configuration" value={selected.config} /><JsonPanel title="metrics" value={selected.metrics} /></div><div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 p-4"><span className="font-mono text-[0.62rem] text-slate-500">status <span className="ml-2 text-lime-200">{selected.status}</span></span><button type="button" onClick={() => setSelected(null)} className="ai-button ai-button-secondary !py-2 !text-xs">Close inspector</button></div></div></div>}
    </div>
  );
}

function MetricCell({ label, value, accent }: { label: string; value: string; accent: "lime" | "cyan" | "violet" }) {
  return <div className="flex items-center justify-between gap-2 lg:block"><span className="font-mono text-[0.56rem] uppercase tracking-wider text-slate-600 lg:block">{label}</span><span className={cn("stat-number text-sm font-bold lg:mt-1 lg:block", accent === "lime" ? "text-lime-200" : accent === "cyan" ? "text-cyan-200" : "text-violet-200")}>{value}</span></div>;
}
function JsonPanel({ title, value }: { title: string; value: unknown }) {
  return <div className="min-w-0"><p className="mb-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-slate-400">{title}</p><pre className="ai-code max-h-72 overflow-auto rounded-xl border border-white/10 bg-black/30 p-4 ai-scrollbar">{JSON.stringify(value, null, 2)}</pre></div>;
}
