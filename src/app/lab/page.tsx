import Guide from "@/components/microbit/guide";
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
export const metadata = {
  icons: { icon: "/microbit/mindx.svg" },
  title: "Xưởng sáng tạo · micro Lab",
};
export default function Lab() {
  return <Guide lab />;
}
