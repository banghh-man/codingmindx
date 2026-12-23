import Guide from "@/components/microbit/guide";
import "../microbit.css";
import "../studio.css";
import "../lab-theme.css";
import "../catalog-ui.css";
import "../learning-ui.css";
import "../intro-lesson.css";

export const metadata = {
  title: "Không gian học tập · mindX micro:bit Lab",
  icons: { icon: "/microbit/mindx.svg" },
};

export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; lesson?: string; session?: string }>;
}) {
  const { view, lesson, session } = await searchParams;
  return (
    <Guide
      key={`${view}-${lesson}`}
      initialView={view}
      initialLesson={lesson}
      initialSession={session}
    />
  );
}
