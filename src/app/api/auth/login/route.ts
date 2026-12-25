import { resolveAccount, signInLocalAccount } from "@/lib/admin/repository";
import { NextResponse } from "next/server";
import { signInMindxIdentity } from "@/lib/lms/auth";
import {
  authDestination,
  authSession,
  sameOrigin,
  startAuthSession,
} from "@/lib/auth-session";
import {
  allowLocalAuthAttempt,
  normalizeEmail,
  validEmail,
} from "@/lib/local-auth";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { message: "Yêu cầu không hợp lệ." },
      { status: 403 },
    );
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Dữ liệu không hợp lệ." },
      { status: 400 },
    );
  }
  const username =
    typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (body?.provider === "local") {
    const email = normalizeEmail(username);
    if (!validEmail(email) || !password || password.length > 128)
      return NextResponse.json(
        { message: "Nhập email và mật khẩu hợp lệ." },
        { status: 400 },
      );
    if (!allowLocalAuthAttempt(email))
      return NextResponse.json(
        { message: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau một phút." },
        { status: 429 },
      );
    try {
      const account = await signInLocalAccount(email, password);
      if (!account)
        return NextResponse.json(
          { message: "Email hoặc mật khẩu không chính xác." },
          { status: 401 },
        );
      if (account.fields.status !== "active") {
        (await authSession()).destroy();
        return NextResponse.json(
          { message: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên." },
          { status: 403 },
        );
      }
      const user = {
        id: account.id,
        name: account.fields.title,
        email: account.fields.email,
        provider: "local" as const,
      };
      await startAuthSession(user);
      return NextResponse.json(
        { user, destination: authDestination(account.fields.role) },
        { headers: { "Cache-Control": "no-store" } },
      );
    } catch {
      return NextResponse.json(
        { message: "Không đăng nhập được. Vui lòng thử lại sau." },
        { status: 500 },
      );
    }
  }
  if (!username || !password || username.length > 254 || password.length > 1024)
    return NextResponse.json(
      { message: "Nhập tài khoản và mật khẩu LMS." },
      { status: 400 },
    );
  try {
    const identity = await signInMindxIdentity(username, password);
    const key =
      process.env.MINDX_FIREBASE_API_KEY ??
      "AIzaSyAh2Au-mk5ci-hN83RUBqj1fsAmCMdvJx4";
    const response = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        encodeURIComponent(key),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: identity.idToken }),
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      },
    );
    const data = await response.json();
    const account = data.users?.[0];
    if (!response.ok || !account?.localId)
      return NextResponse.json(
        { message: "Không thể xác thực tài khoản MindX." },
        { status: 401 },
      );
    const user = {
      id: account.localId,
      name: account.displayName || username,
      email: account.email || "",
      provider: "lms" as const,
    };
    const access = await resolveAccount(user, true);
    if (access.fields.status !== "active") {
      (await authSession()).destroy();
      return NextResponse.json(
        { message: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên." },
        { status: 403 },
      );
    }
    await startAuthSession(user, {
      idToken: identity.lmsIdToken,
      customToken: identity.lmsCustomToken,
    });
    return NextResponse.json(
      {
        user,
        destination: authDestination(access.fields.role),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        message:
          "Không đăng nhập được. Kiểm tra tài khoản LMS hoặc thử lại sau.",
      },
      { status: 401 },
    );
  }
}
