import Link from "next/link";
import { ArrowRight, BrainCircuit, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative grid min-h-[100svh] place-items-center overflow-hidden px-6 pt-20">
      <div className="ai-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]" />
      <div className="ai-hero-glow absolute inset-0" />
      <div className="relative max-w-xl text-center">
        <p className="stat-number ai-text-gradient text-[7rem] font-bold leading-none sm:text-[10rem]">404</p>
        <span className="mx-auto -mt-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/25 bg-violet-400/10 text-violet-200"><BrainCircuit className="h-8 w-8" /></span>
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Signal not found</h1>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-slate-400">This route is outside the current knowledge graph. Return to the workbench and run a new inference.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="ai-button ai-button-primary"><Home className="h-4.5 w-4.5" /> Back to Overview</Link>
          <Link href="/studio" className="ai-button ai-button-secondary"><Search className="h-4.5 w-4.5" /> Open AI Studio <ArrowRight className="h-4.5 w-4.5" /></Link>
        </div>
      </div>
    </section>
  );
}
