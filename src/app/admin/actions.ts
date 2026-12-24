"use server";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth-session";
import { AdminError, changeSystem } from "@/lib/admin/repository";
import type { Change } from "@/lib/admin/model";

export async function saveAdminChange(change: Change) {
  const user = await currentUser();
  if (user?.role !== "admin")
    return {
      error: "Phiên quản trị đã kết thúc. Vui lòng đăng nhập lại.",
    } as const;
  try {
    const data = await changeSystem(user.id, change);
    revalidatePath("/admin");
    if (change.collection === "slides") revalidatePath("/");
    if (change.collection === "tracks") {
      revalidatePath("/roadmap");
      revalidatePath("/forstudent");
      revalidatePath("/forstudent/[course]", "page");
    }
    if (change.collection === "exercises") {
      revalidatePath("/formentor");
      revalidatePath("/forstudent/scratch/microbit/[[...section]]", "page");
    }
    return { data } as const;
  } catch (error) {
    return {
      error:
        error instanceof AdminError
          ? error.message
          : "Chưa lưu được thay đổi. Vui lòng thử lại.",
    } as const;
  }
}
