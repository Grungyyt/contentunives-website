import type { NextRequest } from "next/server";
import { SESSION_COOKIE, STATE_COOKIE, redirectTo, sessionCookieOptions, stateCookieOptions } from "@/lib/session";

function logout(request: NextRequest) {
  const host = request.headers.get("host");
  const response = redirectTo("/login");
  // Mêmes attributs qu'à la création, sinon le cookie partagé reste en place.
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(host), maxAge: 0 });
  response.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions(host), maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  return logout(request);
}

export async function GET(request: NextRequest) {
  return logout(request);
}
