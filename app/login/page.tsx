import Link from "next/link";
import { cookies } from "next/headers";
import { BrandImage } from "@/components/brand-image";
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
        {/* Bannière de marque (fond noir retiré par le filtre) */}
        <BrandImage
          src="/banner.png"
          alt="Content Univers"
          width={1280}
          height={720}
          containerClassName="mb-6 aspect-[16/9] w-full"
          className="h-full w-full object-cover invert mix-blend-multiply"
        />

        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Connexion
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Cet espace est réservé aux membres. Connecte-toi avec ton compte VTH
            pour continuer.
          </p>

          {message && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {message}
            </p>
          )}

          {session ? (
            <Link
              href="/dashboard"
              className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-zinc-900 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              Continuer vers le tableau de bord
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

          <p className="mt-6 text-center text-xs text-zinc-400">
            Tu seras redirigé vers auth.vth-mc.fr
          </p>
        </div>
      </div>
    </main>
  );
}
