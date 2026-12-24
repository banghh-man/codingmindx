import { resolveAccount } from "@/lib/admin/repository";
import { NextResponse } from "next/server";
import { signInMindxIdentity } from "@/lib/lms/auth";
import { authSession, sameOrigin } from "@/lib/auth-session";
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
    const session = await authSession();
    session.user = {
      id: account.localId,
      name: account.displayName || username,
      email: account.email || "",
    };
    const access = await resolveAccount(session.user, true);
    if (access.fields.status !== "active") {
      session.destroy();
      return NextResponse.json(
        { message: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên." },
        { status: 403 },
      );
    }
    session.expiresAt = Date.now() + 55 * 60 * 1000;
    await session.save();
    return NextResponse.json(
      {
        user: session.user,
        destination: access.fields.role === "admin" ? "/admin" : "/formentor",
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
