import type { Metadata } from "next";
import { AiPageHero } from "@/components/ai/ai-ui";
import { DatasetWorkbench } from "@/components/ai/dataset-workbench";
import { Database, FlaskConical, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Datasets & Model Training", description: "Edit labeled examples, train a Naive Bayes text classifier, and inspect holdout evaluation metrics." };

export default function DatasetsPage() {
  return <><AiPageHero eyebrow="Workbench / 03" title={<>Data in.<br/><span className="ai-text-gradient">Evidence out.</span></>} description="Build a tiny text-classification dataset, fit a real probabilistic model, and inspect its mistakes. Every edit and evaluation is persisted in PostgreSQL." aside={<div className="w-64 rounded-2xl border border-lime-300/20 bg-lime-300/[0.05] p-4 font-mono text-[0.65rem] leading-6 text-slate-400"><p className="flex items-center gap-2 text-lime-200"><FlaskConical className="h-4 w-4" /> experiment protocol</p><p className="mt-2">80% fit / 20% holdout</p><p>stratified by class label</p><p className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5" /> no test leakage</p></div>}><div className="flex flex-wrap gap-2"><span className="ai-chip"><Database className="h-3.5 w-3.5" /> editable rows</span><span className="ai-chip">Laplace smoothing</span><span className="ai-chip">confusion matrix</span><span className="ai-chip">precision · recall · F1</span></div></AiPageHero><div className="container-x pb-20"><DatasetWorkbench /></div></>;
}
