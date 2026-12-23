import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { aiAnalyses, aiDatasetExamples, aiDocuments, aiExperiments } from "@/db/schema";

export const dynamic = "force-dynamic";

async function count(table: typeof aiDocuments | typeof aiAnalyses | typeof aiDatasetExamples | typeof aiExperiments) {
  const rows = await db.select({ value: sql<number>`count(*)::int` }).from(table);
  return rows[0]?.value ?? 0;
}

export async function GET() {
  try {
    const [documents, analyses, examples, experiments, recent] = await Promise.all([
      count(aiDocuments),
      count(aiAnalyses),
      count(aiDatasetExamples),
      count(aiExperiments),
      db.select().from(aiExperiments).orderBy(desc(aiExperiments.createdAt)).limit(20),
    ]);
    const accuracies = recent
      .map((experiment) => (experiment.metrics as { accuracy?: number } | null)?.accuracy)
      .filter((value): value is number => typeof value === "number");
    return Response.json({
      ok: true,
      stats: {
        documents,
        analyses,
        examples,
        experiments,
        averageAccuracy: accuracies.length ? accuracies.reduce((sum, value) => sum + value, 0) / accuracies.length : null,
        recentExperiments: recent.slice(0, 5),
      },
    });
  } catch (error) {
    console.error("GET /api/ai/stats", error);
    return Response.json({ ok: false, error: "Could not calculate AI workspace stats" }, { status: 500 });
  }
}
