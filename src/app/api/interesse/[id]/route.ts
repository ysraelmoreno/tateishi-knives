import { getDb } from "@/lib/env";
import { isBot, registerInterest } from "@/lib/interests";

// GET /api/interesse/<id|geral>?origem=… → grava o interesse e 302 para o wa.me (origens em lib/interests.ts).
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const location = await registerInterest(getDb(), id, url.searchParams.get("origem"), url.origin, !isBot(req.headers.get("user-agent")));
  return new Response(null, {
    status: 302,
    headers: { Location: location, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
