import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth-session";
import { readSystem } from "@/lib/admin/repository";
import { AdminWorkspace } from "@/components/admin/workspace";
import "./admin.css";
export const metadata = { title: "Quản trị hệ thống · Coding Space" };
export default async function AdminPage() {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect("/formentor");
  return (
    <AdminWorkspace
      initial={await readSystem()}
      user={{ id: user.id, name: user.name }}
    />
  );
}
