import type { Metadata } from "next";
import Home from "@/components/home";
import "./home.css";
import "./hero.css";
import "./lessons-home.css";
import "./header.css";
import "./explore-home.css";
import "./audience-home.css";
import "./faq-home.css";
import "./closing-cta.css";
import "./footer-home.css";
import "./hero-carousel.css";
export const metadata: Metadata = {
  icons: { icon: "/microbit/mindx.svg" },
  title: { absolute: "mindX micro:bit Lab · Ý tưởng nhỏ. Khám phá lớn." },
  description:
    "Không gian sáng tạo micro:bit cho học viên và giáo viên. Lắp mạch 3D, lập trình kéo thả và khám phá dự án thực tế.",
};
export default function Page() {
  return <Home />;
}
import "./studio.css";
