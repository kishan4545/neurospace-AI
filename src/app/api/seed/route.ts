import { seedAiDatabase } from "@/db/ai-seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await seedAiDatabase();
    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error("GET /api/seed failed", error);
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Seed failed" }, { status: 500 });
  }
}

export async function POST() { return GET(); }
