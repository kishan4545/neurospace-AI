import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AiHeader } from "@/components/ai/ai-header";
import { AiFooter } from "@/components/ai/ai-footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://neurascope.ai"),
  title: { default: "NeuraScope AI · Transparent Machine Intelligence Lab", template: "%s · NeuraScope AI" },
  description: "A local-first AI workbench for deterministic NLP, semantic embeddings, neural-network training, dataset experiments, and transparent model evaluation—powered by Next.js and PostgreSQL.",
  keywords: ["AI workbench", "machine learning", "neural network trainer", "NLP", "semantic search", "embeddings", "Naive Bayes", "model evaluation", "NeuraScope"],
  openGraph: { title: "NeuraScope AI · Machine intelligence, made inspectable", description: "Run real NLP inference, semantic search, neural-network training, and model evaluation in a transparent local-first AI lab.", type: "website" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-[#070812] font-sans text-slate-200 antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-violet-300 focus:px-4 focus:py-2 focus:font-semibold focus:text-[#070812]">Skip to content</a>
        <AiHeader />
        <main id="main" className="min-h-screen">{children}</main>
        <AiFooter />
      </body>
    </html>
  );
}
