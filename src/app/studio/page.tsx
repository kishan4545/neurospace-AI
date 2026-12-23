import type { Metadata } from "next";
import { AiPageHero } from "@/components/ai/ai-ui";
import { StudioWorkspace } from "@/components/ai/studio-workspace";
import { BrainCircuit, ScanLine, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "AI Studio", description: "Run deterministic NLP inference and semantic vector search in the NeuraScope AI Studio." };

export default function StudioPage() {
  return <><AiPageHero eyebrow="Workbench / 01" title={<>Language, <span className="ai-text-gradient">under the lens.</span></>} description="Run transparent NLP inference on your own text, then search a knowledge base by meaning. Every score is calculated locally and every saved result is inspectable." aside={<div className="w-64 rounded-2xl border border-violet-300/20 bg-violet-400/[0.06] p-4 font-mono text-[0.65rem] leading-6 text-slate-400"><p className="flex items-center gap-2 text-violet-200"><BrainCircuit className="h-4 w-4" /> engine status</p><p className="mt-2 text-lime-200">● online / local</p><p className="flex items-center gap-2"><ScanLine className="h-3.5 w-3.5" /> 96-d vector space</p><p className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5" /> no external LLM</p></div>}><div className="flex flex-wrap gap-2"><span className="ai-chip">sentiment</span><span className="ai-chip">keyword ranking</span><span className="ai-chip">extractive summary</span><span className="ai-chip">semantic search</span></div></AiPageHero><div className="container-x pb-20"><StudioWorkspace /></div></>;
}
