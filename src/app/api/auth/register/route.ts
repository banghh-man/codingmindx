import { NextResponse } from "next/server";
import { AdminError, registerLocalAccount } from "@/lib/admin/repository";
import {
  authDestination,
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
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email =
    typeof body?.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const confirmPassword =
    typeof body?.confirmPassword === "string" ? body.confirmPassword : "";
  if (name.length < 2 || name.length > 100 || !validEmail(email))
    return NextResponse.json(
      { message: "Vui lòng nhập họ tên và email hợp lệ." },
      { status: 400 },
    );
  if (password.length < 8 || password.length > 128)
    return NextResponse.json(
      { message: "Mật khẩu phải có từ 8 đến 128 ký tự." },
      { status: 400 },
    );
  if (password !== confirmPassword)
    return NextResponse.json(
      { message: "Mật khẩu xác nhận chưa khớp." },
      { status: 400 },
    );
  if (!allowLocalAuthAttempt(email))
    return NextResponse.json(
      { message: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau một phút." },
      { status: 429 },
    );

  try {
    const account = await registerLocalAccount(name, email, password);
    const user = {
      id: account.id,
      name: account.fields.title,
      email,
      provider: "local" as const,
    };
    await startAuthSession(user);
    return NextResponse.json(
      { user, destination: authDestination(account.fields.role) },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof AdminError
            ? error.message
            : "Chưa thể tạo tài khoản. Vui lòng thử lại sau.",
      },
      { status: error instanceof AdminError ? 409 : 500 },
    );
  }
}
