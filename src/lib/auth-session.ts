import "server-only";
import { findLocalAccount, resolveAccount } from "./admin/repository";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import { deleteLmsAccess, saveLmsAccess } from "./lms/session-access";
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  provider?: "lms" | "local";
};
export function authDestination(role?: string) {
  if (role === "admin") return "/admin";
  if (role === "student") return "/forstudent";
  return "/formentor";
}
export async function startAuthSession(
  user: AuthUser,
  lms?: { idToken: string; customToken?: string },
) {
  const session = await authSession();
  const previousAccess = session.lmsAccessId;
  const access = lms ? await saveLmsAccess(user.id, lms) : undefined;
  session.user = user;
  session.lmsAccessId = access;
  session.expiresAt = Date.now() + 55 * 60 * 1000;
  try {
    await session.save();
  } catch (error) {
    await deleteLmsAccess(access);
    throw error;
  }
  await deleteLmsAccess(previousAccess).catch(() => {});
}
export async function authSession() {
  const password = process.env.MICROLAB_SESSION_SECRET;
  if (!password || password.length < 32)
    throw new Error("Authentication is not configured");
  return getIronSession<{
    user: AuthUser;
    expiresAt: number;
    lmsAccessId?: string;
  }>(await cookies(), {
    password,
    cookieName: "microlab_session",
    ttl: 60 * 60,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  });
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && origin === new URL(request.url).origin;
}
export async function currentUser() {
  const session = await authSession();
  if (!session.user || !session.expiresAt || session.expiresAt <= Date.now())
    return null;
  const account =
    session.user.provider === "local"
      ? await findLocalAccount(session.user.id)
      : await resolveAccount(session.user);
  return account?.fields.status === "active"
    ? { ...session.user, name: account.fields.title, role: account.fields.role }
    : null;
}
