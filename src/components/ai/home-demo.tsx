"use client";

import { useState } from "react";
import { ArrowRight, BrainCircuit, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { AI_SAMPLES } from "@/lib/ai/content";
import { analyzeText, type TextAnalysis } from "@/lib/ai/engine";
import { getAiSessionKey, aiPost } from "@/lib/ai/client";
import { cn } from "@/lib/cn";

export function HomeAiDemo() {
  const [sampleId, setSampleId] = useState(AI_SAMPLES[0].id);
  const [text, setText] = useState(AI_SAMPLES[0].text);
  const [result, setResult] = useState<TextAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sample = AI_SAMPLES.find((item) => item.id === sampleId) ?? AI_SAMPLES[0];

  const run = async () => {
    setLoading(true); setError("");
    // Show the local engine immediately, then persist the same result through the API.
    setResult(analyzeText(text));
    try { await aiPost("/api/ai/analyze", { text, mode: "all", sessionKey: getAiSessionKey() }); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not save this analysis"); }
    finally { setLoading(false); }
  };

  return (
    <div className="ai-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-300"><BrainCircuit className="h-4 w-4 text-violet-300" /> live inference preview</div><span className="ai-chip !border-lime-300/20 !bg-lime-300/[0.06] !text-lime-200"><span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> runs in your browser</span></div>
      <div className="grid lg:grid-cols-[1fr_0.85fr]">
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">{AI_SAMPLES.map((item) => <button key={item.id} type="button" onClick={() => { setSampleId(item.id); setText(item.text); setResult(null); }} className={cn("rounded-lg border px-3 py-1.5 text-[0.7rem] font-semibold transition", sampleId === item.id ? "border-violet-400/50 bg-violet-400/15 text-violet-200" : "border-white/10 text-slate-500 hover:border-white/25 hover:text-white")}>{item.label}</button>)}</div>
          <textarea value={text} onChange={(event) => setText(event.target.value)} rows={6} className="ai-input mt-4 min-h-36 resize-none font-mono !text-[0.78rem] !leading-6" aria-label="Text to analyze" />
          <div className="mt-3 flex items-center justify-between gap-3"><span className="font-mono text-[0.65rem] text-slate-600">{text.length} characters · local NLP</span><button type="button" onClick={run} disabled={loading || text.trim().length < 12} className="ai-button ai-button-primary !px-4 !py-2.5 !text-xs">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Analyze text</button></div>
          {error && <p className="mt-3 text-xs text-amber-200">{error} · result shown locally</p>}
        </div>
        <div className="border-t border-white/10 bg-white/[0.018] p-5 sm:p-6 lg:border-l lg:border-t-0">
          {!result ? <div className="flex h-full min-h-56 flex-col items-center justify-center text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-300"><BrainCircuit className="h-6 w-6" /></span><p className="mt-4 font-display text-lg font-bold text-white">See the signals</p><p className="mt-2 max-w-xs text-xs leading-6 text-slate-500">Run the engine to reveal sentiment, key concepts, readability, and an extractive summary.</p></div> : <div className="space-y-4">
            <div className="flex items-center justify-between"><span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-slate-500">sentiment signal</span><span className={cn("ai-chip", result.sentiment.label === "positive" ? "!border-lime-300/25 !bg-lime-300/10 !text-lime-200" : result.sentiment.label === "negative" ? "!border-rose-300/25 !bg-rose-300/10 !text-rose-200" : "!border-amber-300/25 !bg-amber-300/10 !text-amber-200")}>{result.sentiment.label}</span></div>
            <div><div className="flex items-end justify-between"><span className="stat-number text-3xl font-bold text-white">{result.sentiment.score > 0 ? "+" : ""}{result.sentiment.score}</span><span className="font-mono text-[0.65rem] text-slate-500">confidence {Math.round(result.sentiment.confidence * 100)}%</span></div><div className="ai-sentiment-track mt-3"><span style={{ left: `${50 + result.sentiment.score * 45}%` }} /></div><div className="mt-1 flex justify-between font-mono text-[0.58rem] text-slate-600"><span>negative</span><span>neutral</span><span>positive</span></div></div>
            <div><p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-slate-500">top concepts</p><div className="mt-2 flex flex-wrap gap-1.5">{result.keywords.slice(0, 5).map((keyword) => <span key={keyword.term} className="rounded-md border border-cyan-300/15 bg-cyan-300/[0.06] px-2 py-1 font-mono text-[0.65rem] text-cyan-100">{keyword.term}<span className="ml-1 text-slate-600">{keyword.count}×</span></span>)}</div></div>
            <div className="rounded-xl border border-white/10 bg-black/20 p-3"><p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-slate-500">extractive summary</p><p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-300">{result.summary}</p></div>
            <Link href="/studio" className="inline-flex items-center gap-2 text-xs font-bold text-violet-200 transition hover:text-cyan-200">Open the full AI Studio <ArrowRight className="h-4 w-4" /></Link>
          </div>}
        </div>
      </div>
    </div>
  );
}
