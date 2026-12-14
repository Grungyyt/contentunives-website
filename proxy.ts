import { NextResponse, type NextRequest } from "next/server";
import {
  DASHBOARD_HOST,
  SESSION_COOKIE,
  hostOf,
  isSiteHost,
  seal,
  sessionCookieOptions,
  unseal,
  type Session,
} from "@/lib/session";
import { refreshTokens } from "@/lib/vth";

const PUBLIC_PATHS = [
  "/login",
  "/auth/callback",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/ideas",
];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = hostOf(request.headers.get("host"));

  // Le tableau de bord n'existe que sur app.contentunivers.fr.
  if (
    host !== DASHBOARD_HOST &&
    isSiteHost(host) &&
    (pathname === "/dashboard" || pathname.startsWith("/dashboard/"))
  ) {
    const target = new URL(request.url);
    target.protocol = "https:";
    target.host = DASHBOARD_HOST;
    target.port = "";
    return NextResponse.redirect(target, 308);
  }

  const raw = request.cookies.get(SESSION_COOKIE)?.value;
  let session = unseal(raw);
  let renewed: Session | null = null;

  // Access token expiré (15 min) : on renouvelle la paire (rotation).
  if (session && pathname !== "/api/auth/logout" && session.expiresAt <= Date.now() + 30_000) {
    try {
      const result = await refreshTokens(session.refreshToken);
      if (result.ok && result.data?.access_token && result.data?.refresh_token) {
        session = {
          ...session,
          accessToken: result.data.access_token,
          refreshToken: result.data.refresh_token,
          expiresAt: Date.now() + (result.data.expires_in ?? 900) * 1000,
        };
        renewed = session;
      } else if (result.status === 400 || result.status === 401 || result.status === 403) {
        // Accès retiré ou refresh invalidé : on déconnecte.
        session = null;
      }
    } catch {
      // Erreur réseau : on garde la session et on réessaie au prochain appel.
    }
  }

  // Déjà connecté : /login renvoie à l'accueil.
  if (session && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  let response: NextResponse;
  if (session || isPublic(pathname)) {
    response = NextResponse.next();
  } else {
    response = NextResponse.redirect(new URL("/login", request.url));
  }

  if (renewed) {
    response.cookies.set(SESSION_COOKIE, seal(renewed), sessionCookieOptions(host));
  } else if (!session && raw) {
    response.cookies.delete(SESSION_COOKIE);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
