import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiDatasetExamples } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.select().from(aiDatasetExamples).orderBy(desc(aiDatasetExamples.createdAt));
    return Response.json({ ok: true, examples: rows });
  } catch (error) {
    console.error("GET /api/ai/datasets", error);
    return Response.json({ ok: false, error: "Could not load dataset examples" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: { text?: string; label?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }
  const text = String(body.text ?? "").trim();
  const label = String(body.label ?? "").trim().toLowerCase();
  if (text.length < 4 || text.length > 2000) return Response.json({ ok: false, error: "Example text must be between 4 and 2,000 characters." }, { status: 400 });
  if (!/^[a-z][a-z0-9_-]{1,31}$/.test(label)) return Response.json({ ok: false, error: "Use a label such as positive, negative, or neutral." }, { status: 400 });
  try {
    const id = `example-${crypto.randomUUID()}`;
    const [example] = await db.insert(aiDatasetExamples).values({ id, text, label, source: "user" }).returning();
    return Response.json({ ok: true, example }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai/datasets", error);
    return Response.json({ ok: false, error: "Could not add the example" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  if (!id) return Response.json({ ok: false, error: "An example id is required." }, { status: 400 });
  try {
    await db.delete(aiDatasetExamples).where(eq(aiDatasetExamples.id, id));
    return Response.json({ ok: true, id });
  } catch (error) {
    console.error("DELETE /api/ai/datasets", error);
    return Response.json({ ok: false, error: "Could not delete the example" }, { status: 500 });
  }
}
