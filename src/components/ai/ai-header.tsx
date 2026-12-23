"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X, Zap } from "lucide-react";
import { AiLogo } from "@/components/ai/ai-logo";
import { AI_NAV } from "@/lib/ai/content";
import { cn } from "@/lib/cn";

export function AiHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const listener = () => setScrolled(window.scrollY > 16);
    listener();
    window.addEventListener("scroll", listener, { passive: true });
    return () => window.removeEventListener("scroll", listener);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const active = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "border-b border-white/10 bg-[#070812]/90 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl" : "border-b border-transparent bg-gradient-to-b from-[#070812]/80 to-transparent")}>
      <div className="container-x flex h-[76px] items-center justify-between gap-4">
        <AiLogo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {AI_NAV.map((item) => (
            <Link key={item.href} href={item.href} className={cn("relative rounded-lg px-3.5 py-2 text-[0.86rem] font-medium transition-colors", active(item.href) ? "text-white" : "text-slate-400 hover:text-white")}>
              {item.label}
              {active(item.href) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-violet-400 via-cyan-300 to-lime-300 shadow-[0_0_12px_rgba(103,232,249,0.8)]" />}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/[0.07] px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-lime-200 md:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" /> local inference
          </span>
          <Link href="/studio" className="ai-button ai-button-primary hidden !px-4 !py-2.5 !text-[0.8rem] sm:inline-flex">
            <Zap className="h-3.5 w-3.5" /> Launch studio <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white lg:hidden" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div className={cn("overflow-hidden border-t border-white/10 bg-[#070812]/97 backdrop-blur-2xl transition-[max-height,opacity] duration-300 lg:hidden", open ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0")}>
        <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile navigation">
          {AI_NAV.map((item) => <Link key={item.href} href={item.href} className={cn("flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold", active(item.href) ? "border-violet-400/30 bg-violet-400/10 text-violet-200" : "border-transparent text-slate-300 hover:bg-white/5")}>{item.label}<ArrowUpRight className="h-4 w-4 opacity-60" /></Link>)}
          <Link href="/studio" className="ai-button ai-button-primary mt-3"><Zap className="h-4 w-4" /> Launch AI Studio</Link>
        </nav>
      </div>
    </header>
  );
}
