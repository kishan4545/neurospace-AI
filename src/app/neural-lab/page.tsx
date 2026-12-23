import type { Metadata } from "next";
import { AiPageHero } from "@/components/ai/ai-ui";
import { NeuralLab } from "@/components/ai/neural-lab";
import { BrainCircuit, Network, Zap } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Neural Lab", description: "Train a real feed-forward neural network in your browser and inspect its live decision boundary." };

export default function NeuralLabPage() {
  return <><AiPageHero eyebrow="Workbench / 02" title={<>Watch intelligence<br/><span className="ai-text-gradient">take shape.</span></>} description="This is a real neural network, not an animation. Change the architecture, learning rate, activation, and dataset; then watch backpropagation optimize the decision surface." aside={<div className="w-64 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.05] p-4 font-mono text-[0.65rem] leading-6 text-slate-400"><p className="flex items-center gap-2 text-cyan-200"><Network className="h-4 w-4" /> live computation</p><p className="mt-2">forward pass → BCE loss</p><p>backprop → SGD update</p><p className="flex items-center gap-2 text-lime-200"><Zap className="h-3.5 w-3.5" /> runs in your browser</p></div>}><div className="flex flex-wrap gap-2"><span className="ai-chip"><BrainCircuit className="h-3.5 w-3.5" /> feed-forward network</span><span className="ai-chip">binary cross-entropy</span><span className="ai-chip">stochastic gradient descent</span></div></AiPageHero><div className="container-x pb-20"><NeuralLab /></div></>;
}
