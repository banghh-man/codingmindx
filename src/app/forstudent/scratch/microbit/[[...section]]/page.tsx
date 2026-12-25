import Guide from "@/components/microbit/guide";
import "../../../../microbit.css";
import "../../../../studio.css";
import "../../../../lab-theme.css";
import "../../../../catalog-ui.css";
import "../../../../learning-ui.css";
import "../../../../intro-lesson.css";
import "../../../../catalog-refresh.css";
import "../../../../connection-refresh.css";
import "../../../../lesson-coach.css";
import "../../../../lesson-mode.css";
import "../../../../safety-checklist.css";
import "../../../../mibot-ai-coach.css";
import "../../../../creative-workshop.css";
import "../../../../classwork-workshop.css";
import "../../../../circuit-warnings.css";
import "../../../../course-workspaces.css";
import "../../../../project-library.css";

import { notFound } from "next/navigation";
import { readSection } from "@/components/microbit/routes";

export default async function Course({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { section = [] } = await params;
  const target = readSection(section[0]);
  if (section.length > 1 || !target) notFound();
  const { session } = await searchParams;
  return (
    <Guide
      key={section[0] ?? "catalog"}
      initialView={target.view}
      initialLesson={target.lesson}
      initialSession={typeof session === "string" ? session : ""}
    />
  );
}
