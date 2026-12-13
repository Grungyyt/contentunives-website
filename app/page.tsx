import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, unseal } from "@/lib/session";

export default async function RootPage() {
  const session = unseal((await cookies()).get(SESSION_COOKIE)?.value);

  // Pas de session : on passe par la page de connexion.
  redirect(session ? "/dashboard" : "/login");
}
