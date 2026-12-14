import { TodoTool } from "@/components/dashboard/to-do";
import { currentSession } from "@/lib/current-session";

export default async function TodoPage() {
  const session = await currentSession();

  return <TodoTool userId={session.userId} />;
}
