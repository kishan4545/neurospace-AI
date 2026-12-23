"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, BrainCircuit, Check, ChevronRight, Clock, Copy, FileText, Loader2, Search, Sparkles, RotateCcw, ScanLine, Tag } from "lucide-react";
import { AI_SAMPLES } from "@/lib/ai/content";
import { analyzeText, type SearchResult, type TextAnalysis } from "@/lib/ai/engine";
import { aiGet, aiPost, aiDate, getAiSessionKey } from "@/lib/ai/client";
import { AiEmpty, AiLoading, AiMetric } from "@/components/ai/ai-ui";
import { cn } from "@/lib/cn";

type AnalysisRecord = { id: string; sessionKey: string; mode: string; inputText: string; result: unknown; createdAt: string };
type AnalyzeResponse = { ok: boolean; result: TextAnalysis; analysis: AnalysisRecord };
type SearchResponse = { ok: boolean; results: SearchResult[]; engine: string };
const modes = ["all", "sentiment", "summary", "keywords", "entities"] as const;
type Mode = typeof modes[number];

export function StudioWorkspace() {
  const [text, setText] = useState(AI_SAMPLES[0].text);
  const [sampleId, setSampleId] = useState(AI_SAMPLES[0].id);
  const [mode, setMode] = useState<Mode>("all");
  const [result, setResult] = useState<TextAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [recent, setRecent] = useState<AnalysisRecord[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [query, setQuery] = useState("how do neural networks learn?");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [copied, setCopied] = useState(false);
  const sessionKey = useMemo(() => getAiSessionKey(), []);

  const loadRecent = useCallback(async () => {
    setRecentLoading(true);
    try { const data = await aiGet<{ ok: boolean; analyses: AnalysisRecord[] }>(`/api/ai/analyze?sessionKey=${encodeURIComponent(sessionKey)}`); setRecent(data.analyses ?? []); }
    catch { /* The studio remains usable with local inference if history is unavailable. */ }
    finally { setRecentLoading(false); }
  }, [sessionKey]);
  useEffect(() => { void loadRecent(); }, [loadRecent]);

  const runAnalysis = async () => {
    if (text.trim().length < 12) { setError("Enter at least 12 characters so the engine has enough signal."); return; }
    setLoading(true); setError(""); setSaved(false);
    const localResult = analyzeText(text);
    setResult(localResult);
    try {
      const data = await aiPost<AnalyzeResponse>("/api/ai/analyze", { text, mode, sessionKey });
      setResult(data.result); setSaved(true); void loadRecent();
    } catch (err) { setError(`${err instanceof Error ? err.message : "Persistence unavailable"} · showing local inference only`); }
    finally { setLoading(false); }
  };

  const runSearch = async () => {
    if (query.trim().length < 2) { setSearchError("Enter a concept to search the knowledge base."); return; }
    setSearching(true); setSearchError("");
    try { const data = await aiPost<SearchResponse>("/api/ai/search", { query, limit: 5 }); setSearchResults(data.results); }
    catch (err) { setSearchError(err instanceof Error ? err.message : "Search failed"); }
    finally { setSearching(false); }
  };
  useEffect(() => { void runSearch(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseSample = (id: string) => { const sample = AI_SAMPLES.find((item) => item.id === id); if (!sample) return; setSampleId(id); setText(sample.text); setResult(null); setError(""); };
  const restore = (record: AnalysisRecord) => { setText(record.inputText); setResult(record.result as TextAnalysis); setMode(record.mode as Mode); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const copyResult = async () => { if (!result) return; try { await navigator.clipboard.writeText(JSON.stringify(result, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard can be unavailable in preview */ } };
  const show = (section: Mode) => mode === "all" || mode === section;

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <section className="ai-panel overflow-hidden xl:sticky xl:top-24">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-300"><FileText className="h-4 w-4 text-violet-300" /> input / raw language</div><span className="font-mono text-[0.62rem] text-slate-600">{text.length.toLocaleString()} / 12,000</span></div>
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap gap-2">{AI_SAMPLES.map((sample) => <button key={sample.id} type="button" onClick={() => chooseSample(sample.id)} className={cn("rounded-lg border px-3 py-1.5 text-[0.7rem] font-semibold transition", sampleId === sample.id ? "ai-tab-active" : "border-white/10 text-slate-500 hover:border-white/25 hover:text-white")}>{sample.label}</button>)}</div>
            <textarea value={text} onChange={(event) => { setText(event.target.value); setSampleId(""); setResult(null); }} maxLength={12000} rows={11} className="ai-input mt-4 min-h-64 resize-y font-mono !text-[0.8rem] !leading-6" placeholder="Paste a review, research abstract, support ticket, or any text…" aria-label="Text for AI analysis" />
            <div className="mt-4"><p className="mb-2 font-mono text-[0.63rem] font-bold uppercase tracking-[0.15em] text-slate-500">analysis lens</p><div className="flex flex-wrap gap-2">{modes.map((item) => <button key={item} type="button" onClick={() => setMode(item)} className={cn("rounded-lg border px-3 py-2 font-mono text-[0.66rem] font-semibold capitalize transition", mode === item ? "ai-tab-active" : "border-white/10 text-slate-500 hover:border-white/25 hover:text-white")}>{item === "all" ? "Full spectrum" : item}</button>)}</div></div>
            {error && <div className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-3 py-2.5 text-xs leading-5 text-amber-100">{error}</div>}
            <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={runAnalysis} disabled={loading || text.trim().length < 12} className="ai-button ai-button-primary flex-1 !py-3">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{loading ? "Running inference…" : "Run analysis"}<ArrowRight className="h-4 w-4" /></button><button type="button" onClick={() => { setText(""); setResult(null); setSampleId(""); setError(""); }} className="ai-button ai-button-secondary !px-3 !py-3" title="Clear text"><RotateCcw className="h-4 w-4" /></button></div>
            <div className="mt-4 flex items-center justify-between font-mono text-[0.62rem] text-slate-600"><span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> deterministic engine v1.0</span><span>{saved ? "saved to postgres" : "local + postgres"}</span></div>
          </div>
        </section>

        <section className="ai-panel min-h-[560px] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-300"><ScanLine className="h-4 w-4 text-cyan-300" /> inference / structured output</div>{result && <button type="button" onClick={copyResult} className="ai-chip transition hover:border-violet-300/40 hover:text-white">{copied ? <Check className="h-3.5 w-3.5 text-lime-300" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "copied" : "copy JSON"}</button>}</div>
          {!result && !loading ? <div className="flex min-h-[500px] flex-col items-center justify-center p-8 text-center"><span className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-300/25 bg-violet-400/10 text-violet-200"><BrainCircuit className="h-8 w-8" /><span className="absolute inset-0 animate-ping rounded-3xl border border-violet-300/20 [animation-duration:2.5s]" /></span><h2 className="mt-6 font-display text-2xl font-bold text-white">Ready for a signal</h2><p className="mt-3 max-w-sm text-sm leading-7 text-slate-500">Run the engine to see sentiment, concepts, entities, readability, and a normalized embedding preview.</p><div className="mt-6 flex flex-wrap justify-center gap-2"><span className="ai-chip">lexicon scoring</span><span className="ai-chip">TF weighting</span><span className="ai-chip">R^96 vectors</span></div></div> : loading && !result ? <AiLoading /> : result ? <div className="space-y-5 p-5 sm:p-6">
            {show("sentiment") && <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-500">01 / sentiment polarity</p><div className="mt-2 flex items-baseline gap-3"><span className="stat-number text-4xl font-bold text-white">{result.sentiment.score > 0 ? "+" : ""}{result.sentiment.score}</span><span className={cn("ai-chip capitalize", result.sentiment.label === "positive" ? "!border-lime-300/25 !bg-lime-300/10 !text-lime-200" : result.sentiment.label === "negative" ? "!border-rose-300/25 !bg-rose-300/10 !text-rose-200" : "!border-amber-300/25 !bg-amber-300/10 !text-amber-200")}>{result.sentiment.label}</span></div></div><div className="text-right"><p className="font-mono text-[0.62rem] text-slate-500">confidence</p><p className="stat-number mt-1 text-xl font-bold text-violet-200">{Math.round(result.sentiment.confidence * 100)}%</p></div></div><div className="ai-sentiment-track mt-6"><span style={{ left: `${50 + result.sentiment.score * 45}%` }} /></div><div className="mt-2 flex justify-between font-mono text-[0.58rem] text-slate-600"><span>−1 negative</span><span>0 neutral</span><span>+1 positive</span></div>{result.sentiment.matchedTerms.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{result.sentiment.matchedTerms.map((term) => <span key={term} className="rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[0.62rem] text-slate-400">{term}</span>)}</div>}</div>}
            {show("keywords") && <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-500">02 / ranked concepts</p><div className="mt-4 flex flex-wrap gap-2">{result.keywords.length ? result.keywords.map((keyword, index) => <span key={keyword.term} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/15 bg-cyan-300/[0.055] px-3 py-2 font-mono text-xs text-cyan-100"><span className="text-slate-600">{String(index + 1).padStart(2, "0")}</span>{keyword.term}<span className="text-slate-500">{keyword.count}×</span></span>) : <span className="text-sm text-slate-500">No significant keywords detected.</span>}</div></div>}
            {show("summary") && <div className="rounded-2xl border border-violet-300/15 bg-violet-400/[0.055] p-5"><p className="flex items-center gap-2 font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-violet-200"><BookOpen className="h-3.5 w-3.5" /> 03 / extractive summary</p><p className="mt-3 text-sm leading-7 text-slate-200">{result.summary}</p><p className="mt-3 font-mono text-[0.6rem] text-slate-600">selected by sentence frequency + position + length prior</p></div>}
            {show("entities") && <div className="grid gap-5 sm:grid-cols-2"><div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-500">04 / entity candidates</p><div className="mt-3 space-y-2">{result.entities.length ? result.entities.map((entity) => <div key={entity.name} className="flex items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2"><span className="truncate text-xs font-semibold text-slate-200">{entity.name}</span><span className="font-mono text-[0.55rem] text-violet-300">{entity.type}</span></div>) : <p className="text-xs leading-5 text-slate-500">No capitalized entity candidates detected. This heuristic is intentionally conservative.</p>}</div></div><div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-500">05 / readability</p><div className="mt-3 grid grid-cols-2 gap-2"><MiniRead label="words" value={result.readability.words} /><MiniRead label="sentences" value={result.readability.sentences} /><MiniRead label="grade" value={result.readability.gradeLevel} /><MiniRead label="diversity" value={result.readability.lexicalDiversity} /></div></div></div>}
            {mode === "all" && <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><div className="flex items-center justify-between"><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-500">06 / embedding preview</p><span className="ai-chip">{result.embedding.dimensions} dimensions</span></div><div className="mt-4 flex h-16 items-end gap-1.5">{Array.from({ length: 32 }, (_, index) => { const value = result.embedding.preview[index % result.embedding.preview.length] ?? 0; const height = 12 + Math.abs(value) * 70 + ((index * 17) % 20); return <span key={index} className="flex-1 rounded-t-sm bg-gradient-to-t from-violet-600/50 to-cyan-300/80" style={{ height: `${Math.min(100, height)}%`, opacity: 0.45 + (index % 5) * 0.1 }} />; })}</div><div className="mt-3 flex justify-between font-mono text-[0.6rem] text-slate-600"><span>normalized vector · ‖v‖ {result.embedding.norm}</span><span>first 8 values: [{result.embedding.preview.slice(0, 4).join(", ")}…]</span></div></div>}
            <div className="grid grid-cols-3 gap-2"><AiMetric label="tokens" value={result.tokenCount} accent="violet" /><AiMetric label="reading time" value={`${result.readability.readingSeconds}s`} accent="cyan" /><AiMetric label="avg sentence" value={result.readability.averageSentenceLength} accent="lime" /></div>
          </div> : null}
        </section>
      </div>

      <section id="knowledge-search" className="scroll-mt-28 ai-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-300"><Search className="h-4 w-4 text-cyan-300" /> semantic knowledge search</div><span className="ai-chip">cosine similarity · R^96</span></div>
        <div className="p-5 sm:p-6"><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" /><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void runSearch(); }} className="ai-input !pl-10" placeholder="Search concepts, e.g. overfitting or attention…" aria-label="Semantic knowledge search" /></div><button type="button" onClick={runSearch} disabled={searching} className="ai-button ai-button-secondary !py-3">{searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Search meaning</button></div>{searchError && <p className="mt-3 text-xs text-rose-200">{searchError}</p>}
          <div className="mt-5 space-y-3">{searching && !searchResults.length ? <AiLoading label="Comparing query and document vectors…" /> : searchResults.map((document, index) => <article key={document.id} className="group rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-violet-300/30 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-400/10 font-mono text-[0.65rem] font-bold text-violet-200">{String(index + 1).padStart(2, "0")}</span><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-[1.02rem] font-bold text-white transition group-hover:text-violet-200">{document.title}</h3><span className="ai-chip !py-1 !text-[0.56rem]">{document.category}</span></div><p className="mt-2 max-w-3xl text-xs leading-6 text-slate-400">{document.excerpt}</p>{document.matchedTerms.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{document.matchedTerms.slice(0, 5).map((term) => <span key={term} className="font-mono text-[0.58rem] text-cyan-200/70">#{term}</span>)}</div>}</div></div><div className="min-w-28 text-right"><p className="stat-number text-xl font-bold text-cyan-200">{(document.score * 100).toFixed(1)}<span className="text-xs text-slate-500">%</span></p><p className="font-mono text-[0.55rem] uppercase tracking-wider text-slate-600">similarity</p><div className="ai-progress mt-2 w-28"><span style={{ width: `${document.score * 100}%` }} /></div></div></div></article>)}</div>
        </div>
      </section>

      <section className="ai-panel overflow-hidden"><div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-300"><Clock className="h-4 w-4 text-violet-300" /> recent analyses</div><button type="button" onClick={() => void loadRecent()} className="font-mono text-[0.62rem] text-slate-500 transition hover:text-cyan-200">refresh ↻</button></div><div className="p-5 sm:p-6">{recentLoading ? <AiLoading label="Loading your analysis history…" /> : recent.length === 0 ? <AiEmpty title="No saved analyses yet" description="Run your first analysis above. Results are scoped to this browser and stored in PostgreSQL." /> : <div className="grid gap-3 md:grid-cols-2">{recent.slice(0, 6).map((record) => { const recordResult = record.result as TextAnalysis; return <button key={record.id} type="button" onClick={() => restore(record)} className="group rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-left transition hover:border-violet-300/35 hover:bg-violet-400/[0.05]"><div className="flex items-center justify-between gap-3"><span className={cn("ai-chip capitalize", recordResult?.sentiment?.label === "positive" ? "!text-lime-200" : recordResult?.sentiment?.label === "negative" ? "!text-rose-200" : "!text-amber-200")}>{recordResult?.sentiment?.label ?? record.mode}</span><span className="font-mono text-[0.58rem] text-slate-600">{aiDate(record.createdAt)}</span></div><p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-300">{record.inputText}</p><div className="mt-3 flex items-center justify-between font-mono text-[0.6rem] text-slate-600"><span>{recordResult?.tokenCount ?? "—"} tokens · {recordResult?.keywords?.length ?? 0} concepts</span><span className="flex items-center gap-1 text-violet-300 opacity-0 transition group-hover:opacity-100">restore <ChevronRight className="h-3 w-3" /></span></div></button>; })}</div>}</div></section>
    </div>
  );
}

function MiniRead({ label, value }: { label: string; value: number }) {
  return <div className="rounded-lg bg-black/20 p-2.5"><p className="font-mono text-[0.55rem] uppercase tracking-wider text-slate-600">{label}</p><p className="stat-number mt-1 text-lg font-bold text-slate-100">{value}</p></div>;
}
