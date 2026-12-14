import crypto from "node:crypto";
import { NextResponse } from "next/server";

/** Données de session VTH, chiffrées dans un cookie httpOnly. */
export type Session = {
  userId: string;
  accessToken: string;
  refreshToken: string;
  /** Expiration de l'access token (epoch ms). */
  expiresAt: number;
  createdAt: number;
};

export const SESSION_COOKIE = "cv_session";
export const STATE_COOKIE = "cv_oauth_state";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

/** Domaine du site principal. */
const SITE_DOMAIN = "contentunivers.fr";
/** Le tableau de bord vit uniquement sur ce domaine. */
export const DASHBOARD_HOST = `app.${SITE_DOMAIN}`;

/** Nom d'hôte sans port, en minuscules. */
export function hostOf(host: string | null | undefined): string {
  return (host ?? "").split(":")[0].trim().toLowerCase();
}

/** true si l'hôte appartient au site principal (contentunivers.fr). */
export function isSiteHost(host: string | null | undefined): boolean {
  const name = hostOf(host);
  return name === SITE_DOMAIN || name.endsWith(`.${SITE_DOMAIN}`);
}

/** Cookie partagé entre les sous-domaines du site, sinon cookie de l'hôte. */
function cookieDomain(host: string | null | undefined): string | undefined {
  return isSiteHost(host) ? `.${SITE_DOMAIN}` : undefined;
}

const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function secretKey(): Buffer {
  const secret = process.env.VTH_API_KEY;
  if (!secret) throw new Error("VTH_API_KEY manquant");
  return crypto
    .createHash("sha256")
    .update(`contentunivers/session:v1:${secret}`)
    .digest();
}

/** Chiffre la session (AES-256-GCM) pour un cookie. */
export function seal(session: Session): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", secretKey(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(session), "utf8"),
    cipher.final(),
  ]);
  return [
    "v1",
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    data.toString("base64url"),
  ].join(".");
}

/** Lit un cookie de session. Renvoie null si absent, invalide ou altéré. */
export function unseal(value: string | undefined | null): Session | null {
  if (!value) return null;
  try {
    const [version, ivPart, tagPart, dataPart] = value.split(".");
    if (version !== "v1" || !ivPart || !tagPart || !dataPart) return null;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      secretKey(),
      Buffer.from(ivPart, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
    const clear = Buffer.concat([
      decipher.update(Buffer.from(dataPart, "base64url")),
      decipher.final(),
    ]);
    const parsed = JSON.parse(clear.toString("utf8")) as Session;
    if (typeof parsed?.userId !== "string" || !parsed.userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** State OAuth aléatoire (32 caractères CSPRNG). */
export function newState(len = 32): string {
  const bytes = crypto.randomBytes(32);
  let s = "";
  for (let i = 0; i < bytes.length && s.length < len; i++) {
    s += ALPHABET[bytes[i] % 62];
  }
  return s;
}

/** Redirection avec un Location relatif (fiable derrière un reverse proxy). */
export function redirectTo(path: string, status: 302 | 303 = 303): NextResponse {
  const response = new NextResponse(null, { status, headers: { location: path } });
  return response;
}

export function sessionCookieOptions(
  host?: string | null,
  maxAge: number = SESSION_MAX_AGE,
) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
    domain: cookieDomain(host),
  };
}

export function stateCookieOptions(host?: string | null) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
    domain: cookieDomain(host),
  };
}
