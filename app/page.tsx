import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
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
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2.5">
            {/* Logo de marque (fond noir retiré par le filtre) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt=""
              width={800}
              height={800}
              className="h-9 w-9 invert mix-blend-multiply"
            />
            <span className="text-sm font-semibold text-zinc-900">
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
                className="h-9 rounded-lg border border-zinc-300 px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-900"
              >
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
        {/* Bannière de marque */}
        <div className="overflow-hidden rounded-2xl border border-zinc-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/banner.png"
            alt="Content Univers"
            width={1280}
            height={720}
            className="h-36 w-full object-cover invert mix-blend-multiply"
          />
        </div>

        <section className="flex items-center gap-4">
          {/* Photo de profil VTH, toujours à jour via /user/<id>/logo */}
          {profile ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl(session.userId)}
              alt={displayName}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-full border border-zinc-200 bg-zinc-100 object-cover"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-base font-semibold text-zinc-600">
              {initial}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">
              Tableau de bord
            </h1>
            <p className="truncate text-sm text-zinc-500">
              {displayName}
              {handle ? ` · ${handle}` : ""}
            </p>
          </div>
        </section>

        <Dashboard userId={session.userId} />
      </main>
    </div>
  );
}
