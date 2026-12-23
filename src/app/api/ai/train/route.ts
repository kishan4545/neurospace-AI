import { db } from "@/db";
import { aiDatasetExamples, aiExperiments } from "@/db/schema";
import { evaluateNaiveBayes, type DatasetExample } from "@/lib/ai/engine";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { sessionKey?: string } = {};
  try {
    body = await request.json();
  } catch {
    // An empty body is valid for this endpoint.
  }
  const sessionKey = String(body.sessionKey ?? "anonymous").slice(0, 100) || "anonymous";
  try {
    const rows = await db.select().from(aiDatasetExamples);
    const examples: DatasetExample[] = rows.map((row) => ({ id: row.id, text: row.text, label: row.label }));
    const evaluation = evaluateNaiveBayes(examples);
    const id = `experiment-${crypto.randomUUID()}`;
    const [experiment] = await db
      .insert(aiExperiments)
      .values({
        id,
        sessionKey,
        name: "Sentiment classifier · holdout evaluation",
        kind: "naive-bayes",
        config: { algorithm: "Multinomial Naive Bayes", split: "20% stratified holdout", examples: examples.length },
        metrics: evaluation,
        status: "completed",
      })
      .returning();
    return Response.json({ ok: true, evaluation, experiment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai/train", error);
    const message = error instanceof Error ? error.message : "Training failed";
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
}
