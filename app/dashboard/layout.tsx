import { BrandImage } from "@/components/brand-image";
import { MobileNav, SidebarNav } from "@/components/sidebar";
import { Badge } from "@/components/vth-badge";
import { currentSession } from "@/lib/current-session";
import { avatarUrl, publicProfile } from "@/lib/vth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await currentSession();
  const profile = await publicProfile(session.userId);
  const displayName = profile?.displayName ?? "Membre";
  const handle = profile?.handle ? `@${profile.handle}` : null;
  const badges = profile?.badges ?? [];
  const initial = displayName.slice(0, 1).toUpperCase();

  const avatar = profile ? (
    // Photo de profil VTH, toujours à jour via /user/<id>/logo
    <BrandImage
      src={avatarUrl(session.userId)}
      alt={displayName}
      width={36}
      height={36}
      containerClassName="h-9 w-9 shrink-0 rounded-full"
      className="h-full w-full rounded-full border border-zinc-200 bg-zinc-100 object-cover"
    />
  ) : (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-600">
      {initial}
    </span>
  );

  const logout = (
    <form action="/api/auth/logout" method="post">
      <button
        type="submit"
        className="h-9 w-full rounded-lg border border-zinc-300 px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-900"
      >
        Se déconnecter
      </button>
    </form>
  );

  return (
    <div className="flex flex-1 flex-col sm:flex-row">
      {/* Barre latérale (bureau) */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-zinc-200 bg-white sm:flex lg:w-60">
        <SidebarNav />

        <div className="mt-auto border-t border-zinc-200 p-4">
          <div className="flex items-center gap-2.5">
            {avatar}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-900">{displayName}</p>
              {handle && <p className="truncate text-xs text-zinc-500">{handle}</p>}
            </div>
          </div>
          {badges.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {badges.map((badge) => (
                <Badge key={badge.id} badge={badge} />
              ))}
            </div>
          )}
          <div className="mt-3">{logout}</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre du haut (mobile) */}
        <header className="flex h-16 items-center justify-between gap-4 border-b border-zinc-200 px-6 sm:hidden">
          <div className="flex items-center gap-2.5">
            <BrandImage
              src="/logo.png"
              alt=""
              width={800}
              height={800}
              containerClassName="h-8 w-8 shrink-0"
              className="h-full w-full invert mix-blend-multiply"
            />
            <span className="text-sm font-semibold text-zinc-900">Content Univers</span>
          </div>
          <div className="w-32">{logout}</div>
        </header>
        <MobileNav />

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
