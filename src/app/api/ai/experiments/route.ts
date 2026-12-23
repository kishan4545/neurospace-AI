import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiExperiments } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionKey = searchParams.get("sessionKey");
  try {
    const rows = sessionKey
      ? await db.select().from(aiExperiments).where(eq(aiExperiments.sessionKey, sessionKey)).orderBy(desc(aiExperiments.createdAt)).limit(50)
      : await db.select().from(aiExperiments).orderBy(desc(aiExperiments.createdAt)).limit(50);
    return Response.json({ ok: true, experiments: rows });
  } catch (error) {
    console.error("GET /api/ai/experiments", error);
    return Response.json({ ok: false, error: "Could not load experiments" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: { sessionKey?: string; name?: string; kind?: string; config?: unknown; metrics?: unknown; status?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }
  const name = String(body.name ?? "").trim();
  const kind = String(body.kind ?? "neural-network").trim();
  if (name.length < 3 || name.length > 160) return Response.json({ ok: false, error: "Experiment name must be between 3 and 160 characters." }, { status: 400 });
  if (!["neural-network", "naive-bayes", "semantic-search", "nlp-analysis"].includes(kind)) {
    return Response.json({ ok: false, error: "Unsupported experiment kind." }, { status: 400 });
  }
  try {
    const id = `experiment-${crypto.randomUUID()}`;
    const [experiment] = await db
      .insert(aiExperiments)
      .values({
        id,
        sessionKey: String(body.sessionKey ?? "anonymous").slice(0, 100) || "anonymous",
        name,
        kind,
        config: body.config ?? {},
        metrics: body.metrics ?? {},
        status: String(body.status ?? "completed").slice(0, 32),
      })
      .returning();
    return Response.json({ ok: true, experiment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai/experiments", error);
    return Response.json({ ok: false, error: "Could not save experiment" }, { status: 500 });
  }
}
