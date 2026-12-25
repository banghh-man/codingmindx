import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth-session";
import { readSystem } from "@/lib/admin/repository";
import { readAnalytics } from "@/lib/admin/analytics";
import { AdminWorkspace } from "@/components/admin/workspace";
import "./admin.css";
import "./analytics.css";
export const metadata = { title: "Quản trị hệ thống · Coding Space" };
export default async function AdminPage() {
  const user = await currentUser();
  if (!user || user.role !== "admin")
    redirect(user?.role === "student" ? "/forstudent" : "/formentor");
  return (
    <AdminWorkspace
      initial={await readSystem()}
      analytics={await readAnalytics()}
      user={{ id: user.id, name: user.name }}
    />
  );
}
