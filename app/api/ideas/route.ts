import { NextResponse, type NextRequest } from "next/server";
import { suggestIdeas } from "@/lib/ai";
import { SESSION_COOKIE, unseal } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = unseal(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { brief?: unknown } | null;
  const brief = typeof body?.brief === "string" ? body.brief.trim().slice(0, 500) : "";

  const result = await suggestIdeas(brief);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }

  return NextResponse.json({ ideas: result.ideas });
}
