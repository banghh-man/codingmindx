"use client";

import { courseUrl } from "@/components/microbit/routes";
import Brand from "@/components/brand";
import AudienceSection from "@/components/audience-section";
import FaqSection from "@/components/faq-section";
import ClosingCta from "@/components/closing-cta";
import HeroCarousel from "@/components/hero-carousel";
import ScratchPreview from "@/components/scratch-preview";
import assemblyArtwork from "../../public/microbit/explore-assembly-v1.webp";
import codingArtwork from "../../public/microbit/explore-coding-v1.webp";
import projectsArtwork from "../../public/microbit/explore-projects-v1.webp";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Box,
  ChevronDown,
  CircuitBoard,
  Cpu,
  Cable,
  Radio,
  Sun,
  House,
  Wifi,
  Code2,
  Download,
  Lightbulb,
  Menu,
  Users,
  X,
} from "lucide-react";

const lessons = [
  {
    id: "ketnoi",
    n: "01",
    name: "Xin chào, micro:bit!",
    desc: "Làm quen với bo mạch, nút bấm và thế giới đèn LED.",
    tag: "Nhập môn",
    color: "mint",
    image: "/microbit/lesson-ketnoi-v1.webp",
    rendered: true,
  },
  {
    id: "den",
    n: "02",
    name: "Thành phố đèn màu",
    desc: "Tự lắp mạch và điều khiển một chiếc đèn giao thông.",
    tag: "Lắp mạch",
    color: "peach",
    image: "/microbit/lesson-den-v1.webp",
    rendered: true,
  },
  {
    id: "mua",
    n: "03",
    name: "Trời mưa, bạn biết chưa?",
    desc: "Để cảm biến giúp em nhận biết những giọt mưa đầu tiên.",
    tag: "Cảm biến",
    color: "blue",
    image: "/microbit/lesson-mua-v1.webp",
    rendered: true,
  },
  {
    id: "hongngoai",
    n: "04",
    name: "Đôi mắt hồng ngoại",
    desc: "Khám phá cách cảm biến nhận biết tín hiệu xung quanh.",
    tag: "Cảm biến",
    color: "lavender",
    image: "/microbit/lesson-hongngoai-v1.webp",
    rendered: true,
  },
  {
    id: "sieum",
    n: "05",
    name: "Đo khoảng cách không chạm",
    desc: "Tìm hiểu sóng siêu âm và thử tài đo khoảng cách.",
    tag: "Cảm biến",
    color: "yellow",
    image: "/microbit/lesson-sieum-v1.webp",
    rendered: true,
  },
];

const exploreArtwork = {
  assembly: assemblyArtwork,
  coding: codingArtwork,
  projects: projectsArtwork,
};

function ExploreScene({
  kind,
  alt,
}: {
  kind: "assembly" | "coding" | "projects";
  alt: string;
}) {
  return (
    <div className={`explore-scene scene-${kind}`}>
      <Image
        src={exploreArtwork[kind]}
        alt={alt}
        width={1672}
        height={941}
        unoptimized
      />
      <svg
        className="scene-frame"
        viewBox="0 0 500 280"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path
          d="M1 48V28L28 1H94M499 218v32l-28 29h-65"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M94 1h378l27 27v190M406 279H29L1 251V48"
          stroke="currentColor"
          strokeWidth=".8"
          opacity=".2"
        />
      </svg>
      {kind === "assembly" && (
        <span className="scene-3d" aria-hidden="true">
          <svg
            viewBox="0 0 80 54"
            fill="none"
            style={{ width: "100%", height: "100%" }}
          >
            <text
              x="40"
              y="26"
              textAnchor="middle"
              fill="white"
              fontFamily="Arial, sans-serif"
              fontSize="23"
              fontWeight="700"
            >
              3D
            </text>
            <path
              d="M21 20C4 23 9 36 33 38m-6-5 7 5-7 4M59 20c17 3 12 16-12 18m6-5-7 5 7 4"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
      {kind === "coding" && (
        <>
          <div className="scene-code-blocks" aria-hidden="true">
            <ScratchPreview />
          </div>
          <svg
            className="scene-code-arrow"
            viewBox="0 0 110 40"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 10C31 35 66 31 98 8M83 6l18 1-3 16"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            className="scene-code-rays"
            viewBox="0 0 46 36"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 18 11 3m10 19 9-12m0 21 13-6"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}
      {kind === "projects" && (
        <>
          <Wifi className="scene-house-wifi" aria-hidden="true" />
          <div className="scene-ideas" aria-hidden="true">
            <div>
              <span>
                <Sun />
              </span>
              <span>
                <House />
              </span>
              <span>
                <svg viewBox="0 0 30 30" fill="none">
                  <path
                    d="M3 15a12 12 0 0 1 24 0c-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0Z"
                    fill="currentColor"
                  />
                  <path
                    d="M15 15v10c0 4-5 4-5 0M15 3V1"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>
            <small>Ý tưởng của bạn tiếp theo?</small>
            <svg
              className="scene-projects-arrow"
              viewBox="0 0 60 65"
              fill="none"
            >
              <path
                d="M48 3C50 29 35 48 10 51"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
              <path
                d="m18 41-10 11 14 3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}

export default function Home({slides}: {slides: import("@/lib/admin/model").Slide[]}) {
  const [audience, setAudience] = useState<"student" | "teacher">("student");
  const [filter, setFilter] = useState("Tất cả");
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const visible = lessons.filter(
    (l) => filter === "Tất cả" || l.tag === filter,
  );
  return (
    <div className="home">
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <header className="site-header">
        <div className="container nav-row">
          <Link
            href="/"
            className="brand"
            aria-label="mindX · Coding Space, trang chủ"
          >
            <Brand variant="coding-space" priority />
          </Link>
          <nav
            className={menu ? "main-nav open" : "main-nav"}
            aria-label="Điều hướng chính"
          >
            <Link href="/forstudent" onClick={() => setMenu(false)}>
              Khóa học
            </Link>
            <Link href="/roadmap" onClick={() => setMenu(false)}>
              Lộ trình học
            </Link>
            <a href="#lo-trinh" onClick={() => setMenu(false)}>
              Bài học mẫu
            </a>
            <a href="#kham-pha" onClick={() => setMenu(false)}>
              Dự án mẫu
            </a>
            <a href="#hoi-dap" onClick={() => setMenu(false)}>
              Hỏi đáp
            </a>
            <Link href="/formentor" onClick={() => setMenu(false)}>
              Dành cho giáo viên
            </Link>
            <Link
              className="student-menu"
              href="/forstudent"
              onClick={() => setMenu(false)}
            >
              Vào học
            </Link>
          </nav>
          <Link className="nav-cta" href="/forstudent">
            Vào học <ArrowUpRight size={16} />
          </Link>
          <button
            className="menu-toggle"
            aria-label={menu ? "Đóng menu" : "Mở menu"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <section className="hero container">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">
              <span className="status-dot" /> HỌC LẬP TRÌNH CÙNG MINDX
            </span>
            <h1>
              <span>Ý tưởng nhỏ.</span>
              <span className="hero-title-accent">
                Khám phá <span className="hero-word-underline">lớn</span>.
              </span>
            </h1>
            <p className="hero-lead">
              Từ những khối lệnh đầu tiên đến trò chơi, ứng dụng và website của
              riêng bạn. Khám phá 5 khóa học tại Coding Space.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-dark" href="/forstudent">
                Tôi là học viên <ArrowUpRight size={18} />
              </Link>
              <Link className="btn btn-text" href="/formentor">
                <Users size={18} /> Tôi là giáo viên <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          {slides.length>0 && <HeroCarousel slides={slides} />}
        </section>
        <section id="lo-trinh" className="section container">
          <svg
            className="lesson-circuit-art"
            viewBox="0 0 460 120"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 100h95q10 0 17-7l42-42q7-7 17-7h112l18-18h159"
              stroke="currentColor"
            />
            {[340, 365, 390, 415, 440].flatMap((x) =>
              [12, 37, 62, 87].map((y) => (
                <circle
                  key={`${x}-${y}`}
                  cx={x}
                  cy={y}
                  r="1.5"
                  fill="currentColor"
                />
              )),
            )}
          </svg>
          <div className="section-heading">
            <div>
              <p className="eyebrow">LỘ TRÌNH ĐANG MỞ · SCRATCH</p>
              <h2>
                Bắt đầu với <span>micro:bit.</span>
              </h2>
              <p className="section-intro">
                Mới làm quen? Chọn bài 01 để tìm hiểu bo mạch. Đã có kinh
                nghiệm? Chọn chủ đề bạn muốn thử.
              </p>
            </div>
            <Link className="text-link" href="/forstudent/scratch/microbit">
              <Cpu size={25} />
              Xem bộ linh kiện <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="lesson-toolbar">
            <div className="lesson-filters" aria-label="Lọc bài học">
              {["Tất cả", "Nhập môn", "Lắp mạch", "Cảm biến"].map((item) => (
                <button
                  key={item}
                  aria-pressed={filter === item}
                  onClick={() => {
                    setFilter(item);
                    setExpanded(false);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
            <span aria-live="polite">
              {visible.length} bài hướng dẫn thực hành
            </span>
          </div>
          <div key={filter} className="lesson-grid">
            {(filter === "Tất cả" && !expanded
              ? visible.slice(0, 3)
              : visible
            ).map((lesson) => (
              <Link
                className="lesson-card"
                href={courseUrl({ lesson: lesson.id })}
                key={lesson.id}
              >
                <div className={`lesson-image ${lesson.color}`}>
                  <span className="lesson-number">BÀI {lesson.n}</span>
                  <Image
                    className={
                      lesson.rendered ? "lesson-art-render" : "lesson-art-part"
                    }
                    src={lesson.image}
                    alt={lesson.name}
                    width={1672}
                    height={941}
                    unoptimized
                  />
                  <span className="lesson-launch">
                    <ArrowUpRight size={19} />
                  </span>
                </div>
                <div className="lesson-body">
                  <span className="lesson-tag">
                    {lesson.tag === "Cảm biến" ? (
                      <Radio size={15} />
                    ) : lesson.tag === "Lắp mạch" ? (
                      <Cable size={15} />
                    ) : (
                      <CircuitBoard size={15} />
                    )}
                    {lesson.tag}
                  </span>
                  <h3>{lesson.name}</h3>
                  <p>{lesson.desc}</p>
                  <span className="lesson-bottom">
                    <span className="lesson-format">
                      <Box size={16} /> Hướng dẫn 3D
                    </span>
                    <span>
                      Khám phá <ArrowRight size={14} />
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {filter === "Tất cả" && (
            <button
              className="show-lessons"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Thu gọn bài học" : "Xem đủ 5 bài học"}
              <ChevronDown size={18} />
            </button>
          )}
        </section>
        <section id="kham-pha" className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">TRẢI NGHIỆM MẪU · SCRATCH VỚI MICRO:BIT</p>
              <h2>
                Học bằng cách <span>làm.</span>
              </h2>
            </div>
            <p>
              Từ “tại sao?” đến “mình làm được rồi!”
              <br />
              Mỗi trải nghiệm là một bước tiến mới.
            </p>
          </div>
          <div className="explore-grid">
            <Link
              href="/forstudent/scratch/microbit/lesson1"
              className="explore-card explore-main"
            >
              <div className="card-top">
                <span className="icon-tile">
                  <Box />
                </span>
                <span className="small-label">01 / LẮP RÁP</span>
                <ArrowUpRight />
              </div>
              <h3>
                Hiểu từng kết nối.
                <br />
                Lắp từng ý tưởng.
              </h3>
              <p>
                Xoay, phóng to mô hình 3D và nối mạch theo từng bước. Hiểu cách
                linh kiện hoạt động trước khi bắt tay làm thật.
              </p>
              <ExploreScene
                kind="assembly"
                alt="Mạch mở rộng micro:bit 3D với hàng chân cắm nhiều màu"
              />
              <span className="card-link">
                Khám phá lắp ráp 3D <ArrowRight size={17} />
              </span>
            </Link>
            <Link
              href="/forstudent/scratch/microbit/studio"
              className="explore-card explore-code"
            >
              <div className="card-top">
                <span className="icon-tile">
                  <Code2 />
                </span>
                <span className="small-label">02 / LẬP TRÌNH</span>
                <ArrowUpRight />
              </div>
              <h3>
                Kéo thả khối lệnh.
                <br />
                Đánh thức bo mạch.
              </h3>
              <p>
                Thử ý tưởng trong xưởng mô phỏng với khối lệnh trực quan và quan
                sát kết quả.
              </p>
              <ExploreScene
                kind="coding"
                alt="Bo micro:bit sáng hình trái tim bên cạnh các khối lệnh lập trình"
              />
              <span className="card-link">
                Vào xưởng lập trình <ArrowRight size={17} />
              </span>
            </Link>
            <Link
              href="/forstudent/scratch/microbit/projects"
              className="explore-card explore-project"
            >
              <div className="card-top">
                <span className="icon-tile">
                  <Lightbulb />
                </span>
                <span className="small-label">03 / SÁNG TẠO</span>
                <ArrowUpRight />
              </div>
              <h3>
                Giải quyết vấn đề.
                <br />
                Tạo điều có ích.
              </h3>
              <p>
                Đèn thông minh, cảm biến mưa hay cánh cửa tự động? Khám phá các
                ý tưởng dự án thực tế.
              </p>
              <ExploreScene
                kind="projects"
                alt="Mô hình ngôi nhà thông minh bằng gỗ với cổng, cây xanh và cảm biến"
              />
              <span className="card-link">
                Tìm cảm hứng dự án <ArrowRight size={17} />
              </span>
            </Link>
          </div>
        </section>
        <AudienceSection audience={audience} onChange={setAudience} />
        <FaqSection />
        <ClosingCta />
      </main>
      <footer className="site-footer" id="lien-ket">
        <svg
          className="footer-logo-filters"
          width="0"
          height="0"
          aria-hidden="true"
        >
          <defs>
            <filter id="footer-mindx-inverse" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 1  -1 1 0 0 1  -1 0 1 0 1  0 0 0 1 0"
              />
            </filter>
          </defs>
        </svg>
        <svg
          className="footer-circuit footer-circuit-top"
          viewBox="0 0 640 52"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 5h557l38 31h38" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="633" cy="36" r="4.5" fill="currentColor" />
        </svg>
        <svg
          className="footer-circuit footer-circuit-bottom"
          viewBox="0 0 220 58"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M220 9H76L49 31H16"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="16" cy="31" r="4.5" fill="currentColor" />
        </svg>
        <div className="footer-main">
          <div>
            <Link
              href="/"
              className="brand"
              aria-label="mindX · Coding Space, trang chủ"
            >
              <Brand variant="coding-space" inverse />
            </Link>
          </div>
          <div>
            <h2>Khám phá</h2>
            <Link href="/forstudent">Khóa học Coding</Link>
            <Link href="/roadmap">Lộ trình học</Link>
            <Link href="/forstudent/scratch/microbit/lesson1">Lắp ráp 3D</Link>
            <Link href="/forstudent/scratch/microbit/studio">
              Xưởng lập trình
            </Link>
            <Link href="/forstudent/scratch/microbit/projects">
              Dự án thực tế
            </Link>
          </div>
          <div>
            <h2>Cùng đồng hành</h2>
            <Link href="/formentor">Dành cho giáo viên</Link>
            <a href="/microbit/hoc-vien.zip" download>
              Học liệu học viên <Download size={15} aria-hidden="true" />
            </a>
            <Link href="/forstudent/scratch/microbit/homework">
              Bài tập thực hành
            </Link>
          </div>
        </div>
        <p className="footer-credit">
          Developed &amp; Owned by ChiHieu | TanKhang
        </p>
      </footer>
    </div>
  );
}
