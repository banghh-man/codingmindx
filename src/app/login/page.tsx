import { redirect } from "next/navigation";
import { authDestination, currentUser } from "@/lib/auth-session";
import { LoginForm } from "@/components/login-form";
import "./login.css";

export const metadata = { title: "Đăng nhập · Coding Space" };

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; reauth?: string }>;
}) {
  const user = await currentUser();
  const { mode, reauth } = await searchParams;
  if (user && reauth !== "lms") redirect(authDestination(user.role));
  return <LoginForm initialProvider={mode === "local" ? "local" : "lms"} />;
}
