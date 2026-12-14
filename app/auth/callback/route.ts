import type { NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  STATE_COOKIE,
  redirectTo,
  seal,
  sessionCookieOptions,
  stateCookieOptions,
  type Session,
} from "@/lib/session";
import { exchangeCode, serviceUser } from "@/lib/vth";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const state = url.searchParams.get("state");
  const secretCode = url.searchParams.get("secretCode");
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;

  const fail = (reason: string) => {
    const response = redirectTo(`/login?error=${reason}`);
    response.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions(host), maxAge: 0 });
    response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(host), maxAge: 0 });
    return response;
  };

  // Le state doit être identique à celui posé au départ (usage unique).
  if (!state || !expectedState || state !== expectedState) {
    return fail("state");
  }
  if (!secretCode) {
    return fail("code");
  }

  try {
    const exchanged = await exchangeCode(secretCode);
    if (!exchanged.ok || !exchanged.data?.access_token) {
      return fail(exchanged.status === 403 ? "access" : "exchange");
    }

    const { access_token, refresh_token, expires_in } = exchanged.data;
    const { user, status } = await serviceUser(access_token);
    if (!user) {
      return fail(status === 403 ? "access" : "user");
    }

    const session: Session = {
      userId: user.userid,
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresAt: Date.now() + (expires_in ?? 900) * 1000,
      createdAt: Date.now(),
    };

    // Le proxy envoie ensuite le tableau de bord sur app.contentunivers.fr.
    const response = redirectTo("/dashboard");
    response.cookies.set(SESSION_COOKIE, seal(session), sessionCookieOptions(host));
    response.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions(host), maxAge: 0 });
    return response;
  } catch {
    return fail("unknown");
  }
}
