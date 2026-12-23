import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiAnalyses } from "@/db/schema";
import { analyzeText } from "@/lib/ai/engine";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { text?: string; mode?: string; sessionKey?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }
  const text = String(body.text ?? "").trim();
  const sessionKey = String(body.sessionKey ?? "anonymous").slice(0, 100) || "anonymous";
  const mode = String(body.mode ?? "all").slice(0, 32);
  if (text.length < 12) return Response.json({ ok: false, error: "Enter at least 12 characters for meaningful analysis." }, { status: 400 });
  if (text.length > 12000) return Response.json({ ok: false, error: "Text is limited to 12,000 characters." }, { status: 400 });
  try {
    const result = analyzeText(text);
    const id = `analysis-${crypto.randomUUID()}`;
    const [record] = await db
      .insert(aiAnalyses)
      .values({ id, sessionKey, mode, inputText: text, result })
      .returning();
    return Response.json({ ok: true, analysis: record, result, engine: "NeuraScope deterministic NLP · v1.0" }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai/analyze", error);
    return Response.json({ ok: false, error: "The analysis could not be saved. Please try again." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionKey = searchParams.get("sessionKey");
  try {
    const rows = sessionKey
      ? await db.select().from(aiAnalyses).where(eq(aiAnalyses.sessionKey, sessionKey)).orderBy(desc(aiAnalyses.createdAt)).limit(12)
      : await db.select().from(aiAnalyses).orderBy(desc(aiAnalyses.createdAt)).limit(12);
    return Response.json({ ok: true, analyses: rows });
  } catch (error) {
    console.error("GET /api/ai/analyze", error);
    return Response.json({ ok: false, error: "Could not load recent analyses" }, { status: 500 });
  }
}
