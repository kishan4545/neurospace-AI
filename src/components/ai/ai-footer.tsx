import Link from "next/link";
import { ArrowUpRight, Braces, Database, ShieldCheck } from "lucide-react";
import { AiLogo } from "@/components/ai/ai-logo";
import { AI_NAV } from "@/lib/ai/content";

export function AiFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/10 bg-[#05060d]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent" />
      <div className="pointer-events-none absolute -top-52 left-1/3 h-96 w-96 rounded-full bg-violet-700/15 blur-[120px]" />
      <div className="container-x relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div>
          <AiLogo />
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">A transparent machine-intelligence workbench for exploring NLP, embeddings, neural networks, and model evaluation—without hiding the math behind a black box.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="ai-chip"><Braces className="h-3.5 w-3.5" /> deterministic inference</span>
            <span className="ai-chip"><ShieldCheck className="h-3.5 w-3.5" /> local-first</span>
          </div>
        </div>
        <div>
          <h3 className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.22em] text-slate-300">Workbench</h3>
          <ul className="mt-5 space-y-3">{AI_NAV.slice(1).map((item) => <li key={item.href}><Link href={item.href} className="group inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-cyan-200">{item.label}<ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" /></Link></li>)}</ul>
        </div>
        <div>
          <h3 className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.22em] text-slate-300">Engines</h3>
          <ul className="mt-5 space-y-3 text-sm text-slate-500"><li>Deterministic NLP</li><li>96-d hashed embeddings</li><li>Backpropagation</li><li>Multinomial Naive Bayes</li><li>Cosine similarity</li></ul>
        </div>
        <div>
          <h3 className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.22em] text-slate-300">Runtime</h3>
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4 font-mono text-[0.72rem] leading-6 text-slate-500">
            <p className="flex items-center gap-2 text-lime-200"><span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> inference: local</p>
            <p className="flex items-center gap-2"><Database className="h-3.5 w-3.5 text-violet-300" /> persistence: postgresql</p>
            <p className="flex items-center gap-2"><Braces className="h-3.5 w-3.5 text-cyan-300" /> external llm: not required</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/[0.07]"><div className="container-x flex flex-col justify-between gap-2 py-5 font-mono text-[0.66rem] tracking-wide text-slate-600 sm:flex-row"><span>© {new Date().getFullYear()} NeuraScope AI · transparent machine intelligence</span><span>built for curious minds · no black boxes</span></div></div>
    </footer>
  );
}
