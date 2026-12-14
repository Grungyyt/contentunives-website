import { BrandImage } from "@/components/brand-image";
import { Overview } from "@/components/dashboard/overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { currentSession } from "@/lib/current-session";

export default async function DashboardPage() {
  const session = await currentSession();

  return (
    <>
      <BrandImage
        src="/banner.png"
        alt="Content Univers"
        width={1280}
        height={720}
        containerClassName="h-36 w-full rounded-2xl border border-zinc-200"
        className="h-full w-full object-cover invert mix-blend-multiply"
      />

      <PageHeader
        title="Vue d'ensemble"
        description="Tes chiffres et un raccourci vers chaque outil."
      />

      <Overview userId={session.userId} />
    </>
  );
}
