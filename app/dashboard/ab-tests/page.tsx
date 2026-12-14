import { AbTestsTool } from "@/components/dashboard/ab-tests";
import { currentSession } from "@/lib/current-session";

export default async function AbTestsPage() {
  const session = await currentSession();

  return <AbTestsTool userId={session.userId} />;
}
