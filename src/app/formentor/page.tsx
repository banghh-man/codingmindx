import { redirect } from "next/navigation";
import { getExercises } from "@/lib/admin/public-content";
import { currentUser } from "@/lib/auth-session";
import { LoginForm } from "@/components/login-form";
import { MentorWorkspace } from "@/components/mentor/workspace";
import "../login/login.css";
import "../microbit.css";
import "../studio.css";
import "../lab-theme.css";
import "../catalog-ui.css";
import "../learning-ui.css";
import "../intro-lesson.css";
import "../catalog-refresh.css";
import "../connection-refresh.css";
import "../lesson-coach.css";
import "../lesson-mode.css";
import "../creative-workshop.css";
import "../classwork-workshop.css";
import "../course-workspaces.css";
import "../project-library.css";
import "./mentor.css";
import "./answers.css";
import "./teaching-support.css";
import "./zalo.css";
import "./zalo-message.css";
export default async function Mentor({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; lesson?: string; session?: string }>;
}) {
  const user = await currentUser();
  if (!user) return <LoginForm />;
  if (user.role !== "mentor" && user.role !== "admin") redirect("/forstudent");
  const params = await searchParams;
  return (
    <MentorWorkspace
      userName={user.name}
      exercises={await getExercises()}
      initialView={params.view ?? (params.lesson ? "" : "catalog")}
      initialLesson={params.lesson ?? ""}
      initialSession={params.session ?? ""}
    />
  );
}
