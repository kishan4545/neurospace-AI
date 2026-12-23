import { db } from "@/db";
import { aiAnalyses, aiDatasetExamples, aiDocuments } from "@/db/schema";
import { AI_DATASET_SEED, AI_DOCUMENTS, AI_SAMPLES } from "@/lib/ai/content";
import { analyzeText } from "@/lib/ai/engine";

/** Idempotent seed for the NeuraScope knowledge base, starter dataset and sample analyses. */
export async function seedAiDatabase() {
  for (const document of AI_DOCUMENTS) {
    await db.insert(aiDocuments).values(document).onConflictDoNothing();
  }
  for (const example of AI_DATASET_SEED) {
    await db
      .insert(aiDatasetExamples)
      .values({ id: example.id, text: example.text, label: example.label, source: "seed" })
      .onConflictDoNothing();
  }

  for (const [index, sample] of AI_SAMPLES.slice(0, 2).entries()) {
    await db
      .insert(aiAnalyses)
      .values({
        id: `analysis-demo-${index + 1}`,
        sessionKey: "neurascope-demo",
        mode: "all",
        inputText: sample.text,
        result: analyzeText(sample.text),
      })
      .onConflictDoNothing();
  }

  return { documents: AI_DOCUMENTS.length, examples: AI_DATASET_SEED.length };
}
