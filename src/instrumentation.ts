export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { seedAiDatabase } = await import("@/db/ai-seed");
      const result = await seedAiDatabase();
      console.log(`[neurascope] AI knowledge base ready — ${result.documents} documents, ${result.examples} examples`);
    } catch (error) {
      console.error("[neurascope] AI auto-seed failed; /api/seed can retry", error);
    }
  }
}
