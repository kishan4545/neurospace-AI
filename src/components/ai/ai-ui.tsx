import type { ReactNode } from "react";
import { ArrowRight, Inbox } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/cn";

export function AiPageHero({ eyebrow, title, description, children, aside }: { eyebrow: string; title: ReactNode; description: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-12 pt-[132px] sm:pb-16 sm:pt-[154px]">
      <div className="ai-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(75%_65%_at_50%_0%,black,transparent)]" />
      <div className="ai-hero-glow absolute inset-0" />
      <div className="container-x relative grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="max-w-3xl">
          <Reveal><span className="ai-eyebrow">{eyebrow}</span></Reveal>
          <Reveal delay={80}><h1 className="mt-5 font-display text-[2.55rem] font-bold leading-[1.06] tracking-[-0.055em] text-white sm:text-6xl">{title}</h1></Reveal>
          <Reveal delay={150}><div className="mt-5 max-w-2xl text-[1rem] leading-8 text-slate-400 sm:text-[1.08rem]">{description}</div></Reveal>
          {children && <Reveal delay={220}><div className="mt-7">{children}</div></Reveal>}
        </div>
        {aside && <Reveal delay={260} className="hidden lg:block">{aside}</Reveal>}
      </div>
    </section>
  );
}

export function AiSectionHeading({ eyebrow, title, description, align = "left" }: { eyebrow: string; title: ReactNode; description?: ReactNode; align?: "left" | "center" }) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <span className={cn("ai-eyebrow", align === "center" && "justify-center")}>{eyebrow}</span>
      <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.04em] text-white sm:text-[2.65rem]">{title}</h2>
      {description && <div className="mt-4 text-[0.98rem] leading-7 text-slate-400">{description}</div>}
    </Reveal>
  );
}

export function AiMetric({ label, value, detail, accent = "violet" }: { label: string; value: ReactNode; detail?: string; accent?: "violet" | "cyan" | "lime" | "amber" }) {
  const colors = { violet: "text-violet-200 border-violet-400/20 bg-violet-400/[0.07]", cyan: "text-cyan-200 border-cyan-400/20 bg-cyan-400/[0.07]", lime: "text-lime-200 border-lime-300/20 bg-lime-300/[0.07]", amber: "text-amber-200 border-amber-300/20 bg-amber-300/[0.07]" };
  return <div className={cn("rounded-2xl border p-4", colors[accent])}><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-500">{label}</p><p className="stat-number mt-2 text-2xl font-bold tracking-tight text-white">{value}</p>{detail && <p className="mt-1 text-[0.72rem] text-slate-500">{detail}</p>}</div>;
}

export function AiEmpty({ title, description, actionHref, actionLabel }: { title: string; description: string; actionHref?: string; actionLabel?: string }) {
  return <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-slate-500"><Inbox className="h-5 w-5" /></span><h3 className="mt-4 font-display text-lg font-bold text-white">{title}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{description}</p>{actionHref && <Link href={actionHref} className="ai-button ai-button-secondary mt-5 !py-2.5 !text-xs">{actionLabel ?? "Get started"}<ArrowRight className="h-4 w-4" /></Link>}</div>;
}

export function AiLoading({ label = "Running inference…" }: { label?: string }) {
  return <div className="flex items-center justify-center gap-3 py-10 font-mono text-xs text-slate-400"><span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-300/30 border-t-violet-300" />{label}</div>;
}
