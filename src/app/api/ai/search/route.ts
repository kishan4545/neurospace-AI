import { db } from "@/db";
import { aiDocuments } from "@/db/schema";
import { AI_DOCUMENTS } from "@/lib/ai/content";
import { searchDocuments, type SearchDocument } from "@/lib/ai/engine";

export const dynamic = "force-dynamic";

async function runSearch(query: string, limit: number) {
  let documents: SearchDocument[] = AI_DOCUMENTS;
  try {
    const rows = await db.select().from(aiDocuments);
    if (rows.length) documents = rows.map((row) => ({ ...row, tags: row.tags ?? [] }));
  } catch (error) {
    console.error("Search document lookup failed; using bundled knowledge base", error);
  }
  return searchDocuments(query, documents, limit);
}

export async function POST(request: Request) {
  let body: { query?: string; limit?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }
  const query = String(body.query ?? "").trim();
  if (query.length < 2) return Response.json({ ok: false, error: "Enter a search query with at least 2 characters." }, { status: 400 });
  if (query.length > 500) return Response.json({ ok: false, error: "Search query is too long." }, { status: 400 });
  const results = await runSearch(query, Number(body.limit ?? 5));
  return Response.json({ ok: true, query, results, engine: "96-dimensional hashed embeddings · cosine similarity" });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();
  if (query.length < 2) return Response.json({ ok: false, error: "Use ?q= to provide a search query." }, { status: 400 });
  const results = await runSearch(query, Number(searchParams.get("limit") ?? 5));
  return Response.json({ ok: true, query, results });
}
