import { PlanningTool } from "@/components/dashboard/planning";
import { currentSession } from "@/lib/current-session";

export default async function PlanningPage() {
  const session = await currentSession();

  return <PlanningTool userId={session.userId} />;
}
