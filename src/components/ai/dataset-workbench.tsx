"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ChevronRight, Database, FlaskConical, Loader2, Plus, Search, Trash2, TrendingUp } from "lucide-react";
import { aiGet, aiPost, getAiSessionKey } from "@/lib/ai/client";
import { AiEmpty, AiLoading, AiMetric } from "@/components/ai/ai-ui";
import { cn } from "@/lib/cn";

type DatasetRow = { id: string; text: string; label: string; source: string; createdAt: string };
type Evaluation = {
  accuracy: number; trainCount: number; testCount: number; labels: string[]; vocabularySize: number;
  confusion: Record<string, Record<string, number>>;
  perLabel: Array<{ label: string; precision: number; recall: number; f1: number; support: number }>;
  predictions: Array<{ id: string; text: string; actual: string; predicted: string; probabilities: Record<string, number> }>;
};

export function DatasetWorkbench() {
  const [examples, setExamples] = useState<DatasetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [label, setLabel] = useState("positive");
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [training, setTraining] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [trainError, setTrainError] = useState("");
  const [deleting, setDeleting] = useState("");
  const sessionKey = useMemo(() => getAiSessionKey(), []);

  const load = useCallback(async () => {
    setLoading(true);
    try { const data = await aiGet<{ ok: boolean; examples: DatasetRow[] }>("/api/ai/datasets"); setExamples(data.examples ?? []); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load examples"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const addExample = async () => {
    if (text.trim().length < 4) { setError("Write a little more text for the training example."); return; }
    setAdding(true); setError("");
    try { const data = await aiPost<{ ok: boolean; example: DatasetRow }>("/api/ai/datasets", { text, label }); setExamples((previous) => [data.example, ...previous]); setText(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not add example"); }
    finally { setAdding(false); }
  };
  const removeExample = async (id: string) => {
    setDeleting(id);
    try { const response = await fetch(`/api/ai/datasets?id=${encodeURIComponent(id)}`, { method: "DELETE" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setExamples((previous) => previous.filter((example) => example.id !== id)); setEvaluation(null); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not delete example"); }
    finally { setDeleting(""); }
  };
  const train = async () => {
    setTraining(true); setTrainError("");
    try { const data = await aiPost<{ ok: boolean; evaluation: Evaluation }>("/api/ai/train", { sessionKey }); setEvaluation(data.evaluation); setTimeout(() => document.getElementById("evaluation")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100); }
    catch (err) { setTrainError(err instanceof Error ? err.message : "Training failed"); }
    finally { setTraining(false); }
  };
  const labels = useMemo(() => Array.from(new Set(examples.map((example) => example.label))).sort(), [examples]);
  const filtered = examples.filter((example) => (filter === "all" || example.label === filter) && (!query || example.text.toLowerCase().includes(query.toLowerCase())));
  const positive = examples.filter((example) => example.label === "positive").length;
  const negative = examples.filter((example) => example.label === "negative").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><AiMetric label="total examples" value={examples.length} detail="editable PostgreSQL rows" accent="violet" /><AiMetric label="positive class" value={positive} detail={`${examples.length ? Math.round((positive / examples.length) * 100) : 0}% of dataset`} accent="lime" /><AiMetric label="negative class" value={negative} detail={`${examples.length ? Math.round((negative / examples.length) * 100) : 0}% of dataset`} accent="cyan" /><AiMetric label="class labels" value={labels.length} detail={labels.join(" · ") || "add examples to begin"} accent="amber" /></div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_370px]">
        <section className="ai-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-slate-300"><Database className="h-4 w-4 text-violet-300" /> training examples</div><span className="ai-chip">{filtered.length} visible</span></div>
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="ai-input !py-2.5 !pl-9 !text-xs" placeholder="Filter examples…" aria-label="Filter dataset examples" /></div><div className="flex gap-1 rounded-xl border border-white/10 bg-black/20 p-1">{["all", ...labels].map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={cn("rounded-lg px-3 py-1.5 font-mono text-[0.62rem] font-bold capitalize", filter === item ? "bg-violet-400/20 text-violet-100" : "text-slate-600 hover:text-white")}>{item}</button>)}</div></div>
          {error && <div className="mx-5 mt-4 flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-xs text-amber-100"><AlertTriangle className="h-4 w-4 shrink-0" />{error}</div>}
          <div className="max-h-[650px] overflow-y-auto ai-scrollbar p-4">{loading ? <AiLoading label="Loading labeled examples…" /> : filtered.length === 0 ? <AiEmpty title="No examples match" description="Clear the filter or add a new labeled example to expand the training set." /> : <div className="space-y-2">{filtered.map((example) => <div key={example.id} className="group flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 transition hover:border-violet-300/25"><span className={cn("mt-0.5 rounded-md px-2 py-1 font-mono text-[0.58rem] font-bold uppercase", example.label === "positive" ? "bg-lime-300/10 text-lime-200" : example.label === "negative" ? "bg-rose-300/10 text-rose-200" : "bg-amber-300/10 text-amber-200")}>{example.label}</span><div className="min-w-0 flex-1"><p className="text-xs leading-5 text-slate-300">{example.text}</p><p className="mt-1.5 font-mono text-[0.55rem] text-slate-600">{example.source} · {example.id.slice(0, 18)}</p></div><button type="button" onClick={() => void removeExample(example.id)} disabled={deleting === example.id} className="rounded-lg p-2 text-slate-700 opacity-0 transition hover:bg-rose-300/10 hover:text-rose-300 group-hover:opacity-100" aria-label={`Delete example ${example.id}`}>{deleting === example.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}</button></div>)}</div>}</div>
        </section>
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="ai-panel p-5"><div className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-slate-300"><Plus className="h-4 w-4 text-cyan-300" /> add labeled example</div><label htmlFor="new-example" className="ai-label mt-5">text</label><textarea id="new-example" value={text} onChange={(event) => setText(event.target.value)} rows={4} maxLength={2000} className="ai-input mt-2 resize-none !text-xs" placeholder="e.g. The new update is fast and reliable…" /><label htmlFor="new-label" className="ai-label mt-4">class label</label><div className="mt-2 flex gap-2"><input id="new-label" value={label} onChange={(event) => setLabel(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))} className="ai-input !py-2.5 !text-xs" placeholder="positive" /><button type="button" onClick={addExample} disabled={adding || text.trim().length < 4} className="ai-button ai-button-primary !px-4 !py-2.5 !text-xs">{adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add</button></div><p className="mt-3 text-[0.68rem] leading-5 text-slate-600">New rows are persisted immediately. Retrain after editing to see how the holdout metrics change.</p></div>
          <div className="ai-panel ai-panel-glow p-5"><div className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-violet-200"><FlaskConical className="h-4 w-4" /> train classifier</div><p className="mt-3 text-xs leading-6 text-slate-400">Fit a multinomial Naive Bayes model on 80% of each class and evaluate on a deterministic 20% holdout.</p><div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 font-mono text-[0.6rem] leading-5 text-slate-500"><p>algorithm <span className="float-right text-violet-200">Naive Bayes</span></p><p>features <span className="float-right text-cyan-200">token frequency</span></p><p>smoothing <span className="float-right text-lime-200">Laplace α = 1</span></p></div>{trainError && <p className="mt-3 rounded-lg bg-rose-300/10 p-3 text-xs leading-5 text-rose-200">{trainError}</p>}<button type="button" onClick={train} disabled={training || examples.length < 4} className="ai-button ai-button-primary mt-4 w-full !py-3">{training ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}{training ? "Fitting & evaluating…" : "Train & evaluate"}</button>{evaluation && <a href="#evaluation" className="mt-3 flex items-center justify-center gap-1 font-mono text-[0.62rem] text-cyan-200">view evaluation <ChevronRight className="h-3 w-3" /></a>}</div>
        </aside>
      </div>
      {evaluation && <section id="evaluation" className="scroll-mt-28 space-y-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><span className="ai-eyebrow">Holdout report</span><h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">Model evaluation</h2></div><span className="ai-chip !border-lime-300/25 !text-lime-200"><Check className="h-3.5 w-3.5" /> experiment saved</span></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><AiMetric label="holdout accuracy" value={`${(evaluation.accuracy * 100).toFixed(1)}%`} detail={`${evaluation.testCount} unseen examples`} accent="lime" /><AiMetric label="training rows" value={evaluation.trainCount} detail="used to fit likelihoods" accent="violet" /><AiMetric label="vocabulary" value={evaluation.vocabularySize} detail="unique token features" accent="cyan" /><AiMetric label="test rows" value={evaluation.testCount} detail="deterministic stratified split" accent="amber" /></div><div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]"><div className="ai-panel p-5"><h3 className="font-display text-lg font-bold text-white">Confusion matrix</h3><p className="mt-1 text-xs text-slate-500">rows = actual · columns = predicted</p><div className="mt-5 overflow-x-auto"><table className="w-full min-w-64 border-separate border-spacing-1 text-center font-mono text-xs"><thead><tr><th className="p-2 text-left text-[0.58rem] text-slate-600">actual \ predicted</th>{evaluation.labels.map((item) => <th key={item} className="p-2 text-[0.6rem] capitalize text-slate-400">{item}</th>)}</tr></thead><tbody>{evaluation.labels.map((actual) => <tr key={actual}><th className="p-2 text-left text-[0.6rem] capitalize text-slate-400">{actual}</th>{evaluation.labels.map((predicted) => { const value = evaluation.confusion[actual]?.[predicted] ?? 0; const correct = actual === predicted; return <td key={predicted} className={cn("rounded-lg p-3 font-bold", correct ? "bg-lime-300/10 text-lime-200" : value > 0 ? "bg-rose-300/10 text-rose-200" : "bg-white/[0.03] text-slate-600")}>{value}</td>; })}</tr>)}</tbody></table></div></div><div className="ai-panel p-5"><h3 className="font-display text-lg font-bold text-white">Per-class metrics</h3><div className="mt-4 space-y-3">{evaluation.perLabel.map((item) => <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.025] p-3"><div className="flex items-center justify-between"><span className="font-mono text-xs font-bold capitalize text-violet-200">{item.label}</span><span className="font-mono text-[0.6rem] text-slate-600">support {item.support}</span></div><div className="mt-3 grid grid-cols-3 gap-2">{[["precision", item.precision], ["recall", item.recall], ["F1", item.f1]].map(([name, value]) => <div key={name as string}><p className="font-mono text-[0.55rem] uppercase text-slate-600">{name}</p><p className="stat-number mt-1 text-lg font-bold text-white">{((value as number) * 100).toFixed(0)}%</p></div>)}</div></div>)}</div></div></div><div className="ai-panel overflow-hidden"><div className="border-b border-white/10 px-5 py-4 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-slate-300">holdout predictions</div><div className="divide-y divide-white/[0.07]">{evaluation.predictions.map((prediction) => { const correct = prediction.actual === prediction.predicted; return <div key={prediction.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center"><span className={cn("w-20 shrink-0 font-mono text-[0.6rem] font-bold", correct ? "text-lime-300" : "text-rose-300")}>{correct ? "✓ correct" : "✕ miss"}</span><p className="min-w-0 flex-1 text-xs leading-5 text-slate-400">{prediction.text}</p><span className="font-mono text-[0.6rem] text-slate-500">{prediction.actual} → <span className={correct ? "text-lime-200" : "text-rose-200"}>{prediction.predicted}</span></span></div>; })}</div></div></section>}
    </div>
  );
}
