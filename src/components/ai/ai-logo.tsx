import Link from "next/link";
import { cn } from "@/lib/cn";

export function AiLogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={cn("shrink-0", className)} aria-hidden="true">
      <defs>
        <linearGradient id="ai-logo-bg" x1="5" y1="4" x2="43" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7c3aed" />
          <stop offset="0.52" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#0891b2" />
        </linearGradient>
        <linearGradient id="ai-logo-line" x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e9d5ff" />
          <stop offset="0.5" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#bef264" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#ai-logo-bg)" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="13.25" stroke="#c4b5fd" strokeOpacity="0.5" strokeWidth="1.5" />
      <path d="M13 17.5 24 11l11 6.5v13L24 37l-11-6.5v-13Z" stroke="url(#ai-logo-line)" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m13 17.5 11 6.7 11-6.7M24 24.2V37M13 30.5l11-6.3 11 6.3" stroke="url(#ai-logo-line)" strokeOpacity="0.75" strokeWidth="1.4" />
      <circle cx="24" cy="11" r="2.6" fill="#bef264" />
      <circle cx="13" cy="17.5" r="2.3" fill="#67e8f9" />
      <circle cx="35" cy="17.5" r="2.3" fill="#c4b5fd" />
      <circle cx="24" cy="24.2" r="3" fill="#fff" fillOpacity="0.95" />
      <circle cx="13" cy="30.5" r="2" fill="#a5b4fc" />
      <circle cx="35" cy="30.5" r="2" fill="#67e8f9" />
      <circle cx="24" cy="37" r="2.2" fill="#bef264" />
    </svg>
  );
}

export function AiLogo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={cn("group flex items-center gap-3", className)} aria-label="NeuraScope AI home">
      <AiLogoMark className="transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.22rem] font-bold tracking-[-0.04em] text-white">
          neura<span className="text-violet-300">scope</span>
          <span className="ml-2 rounded-md border border-lime-300/25 bg-lime-300/10 px-1.5 py-0.5 align-middle font-mono text-[0.58rem] font-bold tracking-[0.16em] text-lime-200">AI</span>
        </span>
        <span className="mt-1.5 font-mono text-[0.57rem] font-medium uppercase tracking-[0.25em] text-slate-500">machine intelligence lab</span>
      </span>
    </Link>
  );
}
