import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, unseal, type Session } from "@/lib/session";

/** Session courante ; redirige vers /login si absente. */
export async function currentSession(): Promise<Session> {
  const session = unseal((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect("/login");
  return session;
}
