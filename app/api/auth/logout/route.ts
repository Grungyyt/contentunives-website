import { SESSION_COOKIE, STATE_COOKIE, redirectTo } from "@/lib/session";

function logout() {
  const response = redirectTo("/login");
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(STATE_COOKIE);
  return response;
}

export async function POST() {
  return logout();
}

export async function GET() {
  return logout();
}
