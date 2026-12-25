import { NextResponse } from "next/server";
import { authSession, sameOrigin } from "@/lib/auth-session";
import { deleteLmsAccess } from "@/lib/lms/session-access";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { message: "Yêu cầu không hợp lệ." },
      { status: 403 },
    );
  const session = await authSession();
  const accessId = session.lmsAccessId;
  session.destroy();
  // Expired access files cannot keep an authenticated cookie alive.
  await deleteLmsAccess(accessId).catch(() => {});
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
