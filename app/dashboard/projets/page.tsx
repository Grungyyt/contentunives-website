import { ProjectsTool } from "@/components/dashboard/projects";
import { currentSession } from "@/lib/current-session";

export default async function ProjectsPage() {
  const session = await currentSession();

  return <ProjectsTool userId={session.userId} />;
}
