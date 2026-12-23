import type { Metadata } from "next";
import { AiPageHero } from "@/components/ai/ai-ui";
import { ExperimentsBrowser } from "@/components/ai/experiments-browser";
import { Activity, Database, FlaskConical } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Experiment Registry", description: "Inspect, filter, compare, and export NeuraScope AI experiments persisted in PostgreSQL." };

export default function ExperimentsPage() {
  return <><AiPageHero eyebrow="Workbench / 04" title={<>Every run leaves<br/><span className="ai-text-gradient">a trace.</span></>} description="A living registry of neural-network training, classifier evaluation, and semantic retrieval experiments. Inspect the raw metrics, compare runs, and export the evidence." aside={<div className="w-64 rounded-2xl border border-violet-300/20 bg-violet-400/[0.06] p-4 font-mono text-[0.65rem] leading-6 text-slate-400"><p className="flex items-center gap-2 text-violet-200"><Activity className="h-4 w-4" /> registry status</p><p className="mt-2 text-lime-200">stored in postgres</p><p className="flex items-center gap-2"><Database className="h-3.5 w-3.5" /> durable experiment log</p><p className="flex items-center gap-2"><FlaskConical className="h-3.5 w-3.5" /> reproducible configs</p></div>}><div className="flex flex-wrap gap-2"><span className="ai-chip">run history</span><span className="ai-chip">raw metrics JSON</span><span className="ai-chip">JSON export</span></div></AiPageHero><div className="container-x pb-20"><ExperimentsBrowser /></div></>;
}
