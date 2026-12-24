import type { Metadata } from "next";
import { getSlides } from "@/lib/admin/public-content";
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
  description:
    "Khám phá năm khóa học Coding của MindX từ Scratch, GameMaker, App Producer đến Web Developer và Computer Science.",
};
export default async function Page() {
  return <Home slides={await getSlides()} />;
}
import "./studio.css";
