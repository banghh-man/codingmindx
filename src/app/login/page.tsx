import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth-session";
export default async function Login() {
  redirect((await currentUser())?.role === "admin" ? "/admin" : "/formentor");
}
