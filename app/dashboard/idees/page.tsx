import { IdeasTool } from "@/components/dashboard/ideas";
import { currentSession } from "@/lib/current-session";

export default async function IdeasPage() {
  const session = await currentSession();

  return <IdeasTool userId={session.userId} />;
}
