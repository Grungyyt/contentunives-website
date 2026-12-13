import { STATE_COOKIE, newState, redirectTo, stateCookieOptions } from "@/lib/session";
import { buildAuthorizeUrl, hasVthConfig } from "@/lib/vth";

export async function GET() {
  if (!hasVthConfig()) {
    return redirectTo("/login?error=config");
  }

  const state = newState();
  const response = redirectTo(buildAuthorizeUrl(state), 302);
  response.cookies.set(STATE_COOKIE, state, stateCookieOptions());
  return response;
}
