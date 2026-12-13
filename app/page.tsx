import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Badge } from "@/components/vth-badge";
import { SESSION_COOKIE, unseal } from "@/lib/session";
import { avatarUrl, publicProfile } from "@/lib/vth";

export default async function HomePage() {
  const session = unseal((await cookies()).get(SESSION_COOKIE)?.value);

  if (!session) {
    redirect("/login");
  }

  const profile = await publicProfile(session.userId);
  const displayName = profile?.displayName ?? "Membre";
  const handle = profile?.handle ? `@${profile.handle}` : null;
  const badges = profile?.badges ?? [];
  const initial = displayName.slice(0, 1).toUpperCase();

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-white/10 bg-black/20">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#C15F3C] to-[#EAB308] text-xs font-bold text-white">
              CU
            </span>
            <span className="text-sm font-semibold text-white">
              Content Univers
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              {badges.map((badge) => (
                <Badge key={badge.id} badge={badge} />
              ))}
            </div>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="h-9 rounded-lg border border-white/15 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
              >
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
        <section className="flex flex-col items-start gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-8 sm:flex-row sm:items-center">
          {/* Photo de profil VTH, toujours à jour via /user/<id>/logo */}
          {profile ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl(session.userId)}
              alt={displayName}
              width={80}
              height={80}
              className="h-20 w-20 shrink-0 rounded-full border border-white/10 bg-zinc-800 object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-2xl font-semibold text-zinc-300">
              {initial}
            </span>
          )}

          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[#EAB308]">
              Connecté avec VTH
            </p>
            <h1 className="truncate text-2xl font-semibold tracking-tight text-white">
              {displayName}
            </h1>
            {handle && <p className="text-sm text-zinc-400">{handle}</p>}
            {badges.length > 0 && (
              <div className="mt-1 flex flex-wrap items-center gap-2 sm:hidden">
                {badges.map((badge) => (
                  <Badge key={badge.id} badge={badge} />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <h2 className="text-lg font-semibold text-white">
            Bienvenue sur Content Univers
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
            Tu es connecté avec ton compte VTH. Ton identifiant public est{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs text-zinc-300">
              {session.userId}
            </code>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
