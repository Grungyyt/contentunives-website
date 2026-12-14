import type { NextRequest } from "next/server";
import { STATE_COOKIE, newState, redirectTo, stateCookieOptions } from "@/lib/session";
import { buildAuthorizeUrl, hasVthConfig } from "@/lib/vth";

export async function GET(request: NextRequest) {
  if (!hasVthConfig()) {
    return redirectTo("/login?error=config");
  }

  const state = newState();
  const response = redirectTo(buildAuthorizeUrl(state), 302);
  // Cookie partagé par les sous-domaines : le retour OAuth peut arriver sur un autre hôte.
  response.cookies.set(STATE_COOKIE, state, stateCookieOptions(request.headers.get("host")));
  return response;
}
