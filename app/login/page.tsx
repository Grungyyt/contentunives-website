import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, unseal } from "@/lib/session";

const ERRORS: Record<string, string> = {
  state: "Session expirée pendant la connexion. Réessaie.",
  code: "Code d'autorisation manquant. Réessaie.",
  access: "L'accès a été retiré par VTH. Contacte un administrateur.",
  exchange: "L'échange du code a échoué. Réessaie.",
  user: "Impossible de lire ton profil VTH. Réessaie.",
  config: "Le service n'est pas configuré (variables VTH manquantes).",
  unknown: "La connexion a échoué. Réessaie.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const session = unseal((await cookies()).get(SESSION_COOKIE)?.value);
  const message = error ? ERRORS[error] ?? ERRORS.unknown : null;

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/40 backdrop-blur">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C15F3C] to-[#EAB308] text-sm font-bold text-white">
              CU
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-white">Content Univers</p>
              <p className="text-xs text-zinc-400">Espace membres</p>
            </div>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Connexion
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Cet espace est réservé aux membres. Connecte-toi avec ton compte VTH
            pour continuer.
          </p>

          {message && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
            >
              {message}
            </p>
          )}

          {session ? (
            <Link
              href="/"
              className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-white text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
            >
              Continuer vers l&apos;accueil
            </Link>
          ) : (
            <a
              href="/api/auth/login"
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#C15F3C] text-sm font-semibold text-white transition-colors hover:bg-[#a94f30]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M12 3a4 4 0 0 1 4 4v2" />
                <rect x="4" y="9" width="16" height="12" rx="2" />
                <path d="M12 14v3" />
              </svg>
              Se connecter avec VTH
            </a>
          )}

          <p className="mt-6 text-center text-xs text-zinc-500">
            Tu seras redirigé vers auth.vth-mc.fr
          </p>
        </div>
      </div>
    </main>
  );
}
