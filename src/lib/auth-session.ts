import "server-only";
import { resolveAccount } from "./admin/repository";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
export type AuthUser = { id: string; name: string; email: string };
export async function authSession() {
  const password = process.env.MICROLAB_SESSION_SECRET;
  if (!password || password.length < 32)
    throw new Error("Authentication is not configured");
  return getIronSession<{ user: AuthUser; expiresAt: number }>(
    await cookies(),
    {
      password,
      cookieName: "microlab_session",
      ttl: 60 * 60,
      cookieOptions: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      },
    },
  );
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && origin === new URL(request.url).origin;
}
export async function currentUser() {
  const session = await authSession();
  if (!session.user || !session.expiresAt || session.expiresAt <= Date.now())
    return null;
  const account = await resolveAccount(session.user);
  return account.fields.status === "active"
    ? { ...session.user, name: account.fields.title, role: account.fields.role }
    : null;
}
