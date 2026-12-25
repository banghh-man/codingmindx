import { redirect } from "next/navigation";
import { authDestination, currentUser } from "@/lib/auth-session";
import { RegisterForm } from "@/components/register-form";
import "../login/login.css";

export const metadata = { title: "Đăng ký tài khoản · Coding Space" };

export default async function RegisterPage() {
  const user = await currentUser();
  if (user) redirect(authDestination(user.role));
  return <RegisterForm />;
}
