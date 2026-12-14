import { Overview } from "@/components/dashboard/overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { currentSession } from "@/lib/current-session";

export default async function DashboardPage() {
  const session = await currentSession();

  return (
    <>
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

      <PageHeader
        title="Vue d'ensemble"
        description="Tes chiffres et un raccourci vers chaque outil."
      />

      <Overview userId={session.userId} />
    </>
  );
}
