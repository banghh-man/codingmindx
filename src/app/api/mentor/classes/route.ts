import { authSession, currentUser } from "@/lib/auth-session";
import { fetchSiClasses } from "@/lib/lms/classes";
import { readLmsAccess } from "@/lib/lms/session-access";

const headers = { "Cache-Control": "private, no-store" };
export async function GET() {
  const user = await currentUser();
  if (!user)
    return Response.json(
      { message: "Vui lòng đăng nhập để xem danh sách lớp." },
      { status: 401, headers },
    );
  if (user.role !== "mentor" && user.role !== "admin")
    return Response.json(
      { message: "Tài khoản chưa có quyền xem lớp giáo viên." },
      { status: 403, headers },
    );
  if (user.provider === "local")
    return Response.json(
      {
        message: "Đăng nhập bằng tài khoản LMS MindX để lấy danh sách lớp SI.",
        needsLogin: true,
      },
      { status: 409, headers },
    );
  try {
    const session = await authSession();
    const access = await readLmsAccess(session.lmsAccessId, user.id);
    if (!access)
      return Response.json(
        {
          message:
            "Đăng nhập lại bằng tài khoản LMS để cập nhật danh sách lớp SI.",
          needsLogin: true,
        },
        { status: 409, headers },
      );
    return Response.json(
      { classes: await fetchSiClasses(access) },
      { headers },
    );
  } catch {
    return Response.json(
      {
        message:
          "Chưa tải được danh sách lớp từ LMS. Vui lòng thử lại hoặc đăng nhập lại bằng LMS.",
      },
      { status: 502, headers },
    );
  }
}
