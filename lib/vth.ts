/** Client serveur de l'API VTH (auth.vth-mc.fr). La clé privée ne sort jamais d'ici. */


export const AUTH_BASE = process.env.VTH_AUTH_BASE ?? "https://auth.vth-mc.fr";

export type VthBadge = {
  id: string;
  label: string;
  color: string;
  iconColor: string;
  icon: string[];
};

export type VthUser = {
  userid: string;
  email?: string;
  displayName?: string;
  handle?: string;
  avatarUrl?: string;
  badges?: VthBadge[];
  serviceRoles?: { id: string; name: string; color: string }[];
};

type ServiceTokens = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
};

export function hasVthConfig(): boolean {
  return Boolean(process.env.VTH_PUBLIC_ID && process.env.VTH_API_KEY);
}

function apiKey(): string {
  const key = process.env.VTH_API_KEY;
  if (!key) throw new Error("VTH_API_KEY manquant");
  return key;
}

/** URL /authorize avec le state lié à la session. */
export function buildAuthorizeUrl(state: string): string {
  const publicId = process.env.VTH_PUBLIC_ID;
  if (!publicId) throw new Error("VTH_PUBLIC_ID manquant");
  const url = new URL("/authorize", AUTH_BASE);
  url.searchParams.set("public_token", publicId);
  url.searchParams.set("state", state);
  return url.toString();
}

export function avatarUrl(userId: string): string {
  return new URL(`/user/${encodeURIComponent(userId)}/logo`, AUTH_BASE).toString();
}

async function servicePost<T>(path: string, body: unknown) {
  const response = await fetch(new URL(path, AUTH_BASE), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  let data: T | null = null;
  try {
    data = (await response.json()) as T;
  } catch {
    data = null;
  }

  return { status: response.status, ok: response.ok && Boolean(data), data };
}

/** Échange le secretCode de la callback contre une paire de tokens. */
export async function exchangeCode(code: string) {
  return servicePost<ServiceTokens & { ok: boolean }>("/api/serviceWithCode", {
    code,
  });
}

/** Renouvelle la paire de tokens (rotation : l'ancienne est invalidée). */
export async function refreshTokens(refreshToken: string) {
  return servicePost<ServiceTokens & { ok: boolean }>("/api/service/refresh", {
    refresh_token: refreshToken,
  });
}

/** Infos du membre pour un access token de service. */
export async function serviceUser(accessToken: string) {
  const result = await servicePost<{
    ok: boolean;
    user: VthUser;
    service?: { id: string; publicId: string; name: string };
  }>("/api/service/user", { service_token: accessToken });

  return {
    status: result.status,
    ok: result.ok && Boolean(result.data?.user?.userid),
    user: result.data?.user ?? null,
  };
}

/** Profil public (pseudo, handle, photo, badges) — sans permission ni consentement. */
export async function publicProfile(userId: string) {
  try {
    const response = await fetch(
      new URL(`/api/user/${encodeURIComponent(userId)}`, AUTH_BASE),
      { next: { revalidate: 300 } },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as { user?: VthUser };
    return data?.user ?? null;
  } catch {
    return null;
  }
}
