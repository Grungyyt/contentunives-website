import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
import { Badge } from "@/components/vth-badge";
import { SESSION_COOKIE, unseal } from "@/lib/session";
import { avatarUrl, publicProfile } from "@/lib/vth";

const NAV = [
  { href: "#vue", label: "Vue d'ensemble" },
  { href: "#todos", label: "To do list" },
  { href: "#projets", label: "Projets" },
  { href: "#ab-tests", label: "A/B tests" },
  { href: "#planning", label: "Planning" },
];

export default async function DashboardPage() {
  const session = unseal((await cookies()).get(SESSION_COOKIE)?.value);

  if (!session) {
    redirect("/login");
  }

  const profile = await publicProfile(session.userId);
  const displayName = profile?.displayName ?? "Membre";
  const handle = profile?.handle ? `@${profile.handle}` : null;
  const badges = profile?.badges ?? [];
  const initial = displayName.slice(0, 1).toUpperCase();

  const avatar = profile ? (
    // Photo de profil VTH, toujours à jour via /user/<id>/logo
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={avatarUrl(session.userId)}
      alt={displayName}
      width={36}
      height={36}
      className="h-9 w-9 shrink-0 rounded-full border border-zinc-200 bg-zinc-100 object-cover"
    />
  ) : (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-600">
      {initial}
    </span>
  );

  return (
    <div className="flex flex-1 flex-col sm:flex-row">
      {/* Barre latérale (bureau) */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-zinc-200 bg-white sm:flex lg:w-60">
        <div className="flex h-16 items-center gap-2.5 border-b border-zinc-200 px-5">
          {/* Logo de marque (fond noir retiré par le filtre) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt=""
            width={800}
            height={800}
            className="h-8 w-8 invert mix-blend-multiply"
          />
          <span className="text-sm font-semibold text-zinc-900">
            Content Univers
          </span>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto border-t border-zinc-200 p-4">
          <div className="flex items-center gap-2.5">
            {avatar}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-900">
                {displayName}
              </p>
              {handle && (
                <p className="truncate text-xs text-zinc-500">{handle}</p>
              )}
            </div>
          </div>
          {badges.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {badges.map((badge) => (
                <Badge key={badge.id} badge={badge} />
              ))}
            </div>
          )}
          <form action="/api/auth/logout" method="post" className="mt-3">
            <button
              type="submit"
              className="h-9 w-full rounded-lg border border-zinc-300 px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-900"
            >
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre du haut (mobile) */}
        <header className="flex h-16 items-center justify-between gap-4 border-b border-zinc-200 px-6 sm:hidden">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt=""
              width={800}
              height={800}
              className="h-8 w-8 invert mix-blend-multiply"
            />
            <span className="text-sm font-semibold text-zinc-900">
              Content Univers
            </span>
          </div>
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="h-9 rounded-lg border border-zinc-300 px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-900"
            >
              Se déconnecter
            </button>
          </form>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
          <div id="vue" className="scroll-mt-6 flex flex-col gap-6">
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
              {avatar}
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
          </div>

          <Dashboard userId={session.userId} />
        </main>
      </div>
    </div>
  );
}
