"use client";

import { courseUrl, courseRoot, readSection } from "./routes";
import Brand from "@/components/brand";
import {
  PanelLeftClose,
  PanelLeftOpen,
  LayoutGrid,
  PanelLeft,
  FlaskConical,
  Cable,
  CloudRain,
  Radio,
  Ruler,
  Rocket,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import { useEffect, useState, type SVGProps } from "react";
import Link from "next/link";

import { Projects } from "./projects";
import { Catalog } from "./catalog";
import { NavigationIcon } from "./navigation-icon";
import { Practice } from "./practice";
import { MibotAiCoach } from "./mibot-ai-coach";
import { LessonPage } from "./intro-lesson";
import { LessonCoach } from "./lesson-coach";
import { lessonPresentations } from "./lesson-presentation";
import dynamic from "next/dynamic";
import { ArrowRight, ChevronRight, ShieldCheck, BookOpen } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { lessons, type Lesson } from "./lessons";
const CreativeWorkshop = dynamic(() => import("../creative-workshop"), {
  ssr: false,
  loading: () => (
    <div className="lab-stage loading" role="status">
      Đang mở xưởng sáng tạo…
    </div>
  ),
});
const Viewer = dynamic(() => import("./viewer"), {
  ssr: false,
  loading: () => (
    <div className="lab-stage loading" role="status">
      Đang dựng mô hình 3D…
    </div>
  ),
});
const lessonIconNames = ["ketnoi", "den", "mua", "hongngoai", "sieum"] as const;
function CourseTrafficIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      {...props}
    >
      <rect x="7" y="1" width="10" height="22" rx="5" />
      <circle cx="12" cy="6" r="2.5" />
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
    </svg>
  );
}
function Safety() {
  return (
    <Dialog>
      <DialogTrigger
        className="lab-help"
        title="Quy tắc an toàn"
        aria-label="Quy tắc an toàn"
      >
        <ShieldCheck />
        Quy tắc an toàn
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="text-2xl font-bold">Trước khi lắp</DialogTitle>
        <DialogDescription>
          Em đọc tên chân, bạn kiểm tra dây, thầy cô kiểm tra nguồn.
        </DialogDescription>
        <ol className="mt-4 list-decimal space-y-3 pl-6">
          <li>
            Rút cáp USB và pin trước khi tháo, lắp hoặc đổi dây. Đặt mạch trên
            bàn khô.
          </li>
          <li>
            Hàng vàng dùng cho tín hiệu. Hàng đen là GND. Nhờ thầy cô kiểm tra
            điện áp ở chân đỏ của IObit trước khi dùng.
          </li>
          <li>
            Không nối 3V với GND. Đừng đưa 5V vào chân tín hiệu micro:bit.
          </li>
          <li>
            Chỉ nối một bài mỗi lần. Chỉ nhỏ nước lên tấm dò mưa. Không dùng lửa
            thật để thử.
          </li>
          <li>Nếu mạch nóng hoặc có mùi lạ, ngắt nguồn và báo thầy cô.</li>
        </ol>
      </DialogContent>
    </Dialog>
  );
}

export default function Guide({
  initialView = "",
  initialLesson = "",
  initialSession = "",
}: {
  initialView?: string;
  initialLesson?: string;
  initialSession?: string;
}) {
  const [sidebar, setSide] = useState("full");
  useEffect(() => {
    let side = "";
    try {
      side = localStorage.getItem("mindx-sidebar") || "";
    } catch {}
    const value = ["dock", "hidden", "full"].includes(side) ? side : "full";
    queueMicrotask(() => setSide(value));
  }, []);
  function sidebarMode(mode: string) {
    setSide(mode);
    try {
      localStorage.setItem("mindx-sidebar", mode);
    } catch {}
  }
  const [extra, show] = useState(
    initialView === "studio"
      ? "Xưởng nghiên cứu"
      : initialView === "projects"
        ? "Dự án thực tế"
        : initialView === "ai-coach"
          ? "Góc MIBOT AI"
          : "",
  );
  const [workshop, setWorkshop] = useState(initialSession);
  function navigate(page: string, session = "") {
    updateAddress({
      view:
        page === "Xưởng nghiên cứu"
          ? "studio"
          : page === "Góc MIBOT AI"
            ? "ai-coach"
            : "projects",
      ...(session ? { session } : {}),
    });
    setWorkshop(session);
    show(page);
    setPractice(false);
    setCatalog(false);
    window.scrollTo(0, 0);
  }
  const [catalog, setCatalog] = useState(initialView === "catalog");
  const [practice, setPractice] = useState(initialView === "homework");
  const [index, setIndex] = useState(
      Math.max(
        0,
        lessons.findIndex((l) => l.id === initialLesson),
      ),
    ),
    [step, setStep] = useState(0);
  const lesson = lessons[index];
  const presentation = lessonPresentations[lesson.id];
  function updateAddress(values: Record<string, string>) {
    const address = courseUrl(values);
    if (window.location.pathname + window.location.search !== address)
      window.history.pushState(null, "", address);
  }
  useEffect(() => {
    function restoreAddress() {
      const params = new URLSearchParams(window.location.search);
      const { view, lesson: restoredLesson } =
        readSection(
          window.location.pathname.slice(courseRoot.length + 1) || undefined,
        ) ?? {};
      setCatalog(view === "catalog");
      setPractice(view === "homework");
      show(
        view === "studio"
          ? "Xưởng nghiên cứu"
          : view === "projects"
            ? "Dự án thực tế"
            : view === "ai-coach"
              ? "Góc MIBOT AI"
              : "",
      );
      setWorkshop(params.get("session") || "");
      setIndex(
        Math.max(
          0,
          lessons.findIndex((item) => item.id === restoredLesson),
        ),
      );
      setStep(0);
    }
    window.addEventListener("popstate", restoreAddress);
    return () => window.removeEventListener("popstate", restoreAddress);
  }, []);

  function change(i: number) {
    setStep(i);
  }
  function choose(i: number) {
    updateAddress(i === -1 ? { view: "catalog" } : { lesson: lessons[i].id });
    show("");
    if (i === -1) {
      setCatalog(true);
      setPractice(false);
      window.scrollTo(0, 0);
      return;
    }
    setCatalog(false);
    setPractice(false);
    setIndex(i);
    setStep(0);
    window.scrollTo(0, 0);
  }
  const catalogPage = catalog && !practice && !extra;
  const connectionPage = !catalog && !practice && !extra;
  const horizontalCoursePage = extra !== "Xưởng nghiên cứu";
  const courseIcons = [Cable, CourseTrafficIcon, CloudRain, Radio, Ruler];
  function openHomework() {
    updateAddress({ view: "homework" });
    show("");
    setCatalog(false);
    setPractice(true);
    window.scrollTo(0, 0);
  }
  return (
    <div
      className={`learning-shell learning-workspace${horizontalCoursePage ? " catalog-redesign" : ""}${horizontalCoursePage ? " connection-redesign" : ""}`}
    >
      <div className={connectionPage ? "lesson-mast" : "contents"}>
        {connectionPage && (
          <div
            key={lesson.id}
            className="lesson-mast-art"
            data-tail={lesson.id}
            style={{
              backgroundImage: "url(" + presentation.banner + ")",
            }}
          >
            <h1>
              {presentation.titleLead} <span>{presentation.titleAccent}</span>
            </h1>
            <p>{lesson.subtitle}.</p>
          </div>
        )}
        <header className="learning-topbar">
          <Link
            href="/"
            className="learning-brand"
            aria-label="mindX · microLAB, trang chủ"
          >
            <Brand />
          </Link>
          <div>
            <Link href="/">Trang chủ</Link>
            <Link href="/forstudent/scratch/microbit/homework">
              Bài tập về nhà
            </Link>
            <Link href="/forstudent/scratch/microbit/homework">
              Xưởng sáng tạo <ArrowRight size={14} />
            </Link>
          </div>
        </header>
        {horizontalCoursePage && (
          <nav className="catalog-course-nav" aria-label="Điều hướng khóa học">
            <button
              type="button"
              aria-current={catalogPage ? "page" : undefined}
              onClick={() => choose(-1)}
            >
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect
                  x="4"
                  y="3"
                  width="24"
                  height="26"
                  rx="4"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                {Array.from({ length: 25 }, (_, i) => (
                  <circle
                    key={i}
                    cx={10 + (i % 5) * 3}
                    cy={9 + Math.floor(i / 5) * 3.3}
                    r=".85"
                    fill="currentColor"
                  />
                ))}
              </svg>
              <span>
                <small>Bài 00</small>
                <strong>Giới thiệu linh kiện</strong>
              </span>
            </button>
            {lessons.map((item, i) => {
              const Icon = courseIcons[i];
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-current={
                    connectionPage && i === index ? "page" : undefined
                  }
                  onClick={() => choose(i)}
                >
                  <Icon aria-hidden="true" />
                  <span>
                    <small>Bài 0{i + 1}</small>
                    <strong>{item.name}</strong>
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              aria-current={extra === "Dự án thực tế" ? "page" : undefined}
              onClick={() => navigate("Dự án thực tế")}
            >
              <Rocket aria-hidden="true" />
              <span>
                <strong>Dự án thực tế</strong>
              </span>
            </button>
            <button
              type="button"
              aria-current={practice ? "page" : undefined}
              onClick={openHomework}
            >
              <ClipboardList aria-hidden="true" />
              <span>
                <strong>Bài tập về nhà</strong>
              </span>
            </button>
            <button
              type="button"
              aria-current={extra === "Góc MIBOT AI" ? "page" : undefined}
              onClick={() => navigate("Góc MIBOT AI")}
            >
              <Sparkles aria-hidden="true" />
              <span>
                <strong>Góc MIBOT AI</strong>
              </span>
            </button>
          </nav>
        )}
      </div>
      <div
        className={
          "lab nav-" +
          sidebar +
          (catalog && !practice && !extra ? " is-catalog" : "")
        }
      >
        {sidebar === "hidden" && (
          <button
            title="Hiện thanh bên"
            aria-label="Hiện thanh bên"
            className="restore-nav"
            onClick={() => sidebarMode("full")}
          >
            <PanelLeftOpen />
          </button>
        )}
        <aside className="lab-side">
          <label className="mobile-lesson-picker">
            Bạn muốn khám phá gì?
            <select
              value={
                extra === "Xưởng nghiên cứu"
                  ? "studio"
                  : extra === "Góc MIBOT AI"
                    ? "ai-coach"
                    : extra
                      ? "projects"
                      : practice
                        ? "homework"
                        : catalog
                          ? "catalog"
                          : String(index)
              }
              onChange={(event) => {
                const value = event.target.value;
                if (value === "studio") navigate("Xưởng nghiên cứu");
                else if (value === "ai-coach") navigate("Góc MIBOT AI");
                else if (value === "projects") navigate("Dự án thực tế");
                else if (value === "homework") {
                  updateAddress({ view: "homework" });
                  show("");
                  setCatalog(false);
                  setPractice(true);
                } else choose(value === "catalog" ? -1 : Number(value));
              }}
            >
              <optgroup label="Bài hướng dẫn">
                <option value="catalog">Giới thiệu linh kiện</option>
                {lessons.map((item, i) => (
                  <option key={item.id} value={String(i)}>
                    Bài 0{i + 1} · {item.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Thực hành và học liệu">
                <option value="studio">Xưởng sáng tạo</option>
                <option value="projects">Dự án thực tế</option>
                <option value="homework">Bài tập và học liệu</option>
                <option value="ai-coach">Góc MIBOT AI</option>
              </optgroup>
            </select>
          </label>
          <div className="lab-overline">
            <BookOpen aria-hidden="true" /> Bài hướng dẫn
          </div>
          <nav aria-label="Bài hướng dẫn">
            <button
              aria-current={!extra && !practice && catalog ? "page" : undefined}
              title="Giới thiệu linh kiện"
              aria-label="Giới thiệu linh kiện"
              onClick={() => choose(-1)}
            >
              <NavigationIcon name="catalog" />
              <span>
                <small>Bài 00</small>Giới thiệu linh kiện
              </span>
              <ChevronRight />
            </button>
            {lessons.map((l, i) => {
              return (
                <button
                  key={l.id}
                  title={l.name}
                  aria-label={l.name}
                  aria-current={
                    !extra && !practice && !catalog && i === index
                      ? "page"
                      : undefined
                  }
                  onClick={() => choose(i)}
                >
                  <NavigationIcon name={lessonIconNames[i]} />
                  <span>
                    <small>Bài 0{i + 1}</small>
                    {l.name}
                  </span>
                  <ChevronRight />
                </button>
              );
            })}
          </nav>
          <div className="lab-overline">
            <FlaskConical aria-hidden="true" /> Thực hành
          </div>
          <nav aria-label="Bài thực hành" className="practice-nav expanded">
            {["Xưởng nghiên cứu", "Dự án thực tế"].map((title, i) => {
              return (
                <button
                  key={title}
                  title={i === 0 ? "Xưởng sáng tạo" : title}
                  aria-label={i === 0 ? "Xưởng sáng tạo" : title}
                  aria-current={extra === title ? "page" : undefined}
                  onClick={() =>
                    navigate(title, extra === title ? workshop : "")
                  }
                >
                  <NavigationIcon name={i === 0 ? "studio" : "projects"} />
                  <span>{i === 0 ? "Xưởng sáng tạo" : title}</span>
                  <ChevronRight />
                </button>
              );
            })}
            <button
              title="Bài tập về nhà"
              aria-label="Bài tập về nhà"
              aria-current={practice ? "page" : undefined}
              onClick={() => {
                updateAddress({ view: "homework" });
                show("");
                setPractice(true);
                window.scrollTo(0, 0);
              }}
            >
              <NavigationIcon name="homework" />
              <span>Bài tập về nhà</span>
              <ChevronRight />
            </button>
            <button
              title="Góc MIBOT AI"
              aria-label="Góc MIBOT AI"
              aria-current={extra === "Góc MIBOT AI" ? "page" : undefined}
              onClick={() => navigate("Góc MIBOT AI")}
            >
              <Sparkles aria-hidden="true" />
              <span>Góc MIBOT AI</span>
              <ChevronRight />
            </button>
          </nav>
          <div className="nav-footer">
            <Safety />{" "}
            <div className="side-actions">
              <button
                aria-label={
                  sidebar === "dock" ? "Mở rộng thanh bên" : "Chế độ Dock"
                }
                title={sidebar === "dock" ? "Mở rộng thanh bên" : "Chế độ Dock"}
                onClick={() =>
                  sidebarMode(sidebar === "dock" ? "full" : "dock")
                }
              >
                {sidebar === "dock" ? <PanelLeft /> : <LayoutGrid />}
              </button>
              <button
                title="Ẩn thanh bên"
                aria-label="Ẩn thanh bên"
                onClick={() => sidebarMode("hidden")}
              >
                <PanelLeftClose />
              </button>
            </div>
          </div>{" "}
        </aside>
        {extra === "Xưởng nghiên cứu" ? (
          <CreativeWorkshop
            key={workshop}
            sessionId={workshop}
            onSession={setWorkshop}
          />
        ) : extra === "Góc MIBOT AI" ? (
          <MibotAiCoach
            onNavigate={(target) => {
              if (target.lesson) {
                const idx = lessons.findIndex((l) => l.id === target.lesson);
                choose(idx >= 0 ? idx : 0);
              } else if (target.view === "studio") {
                navigate("Xưởng nghiên cứu", target.session ?? "");
              } else if (target.view === "homework") {
                openHomework();
              } else if (target.view === "projects") {
                navigate("Dự án thực tế");
              } else if (target.view === "catalog") {
                choose(-1);
              }
            }}
          />
        ) : extra ? (
          <Projects />
        ) : practice ? (
          <Practice />
        ) : catalog ? (
          <Catalog />
        ) : (
          <LessonPage
            key={lesson.id}
            lesson={lesson}
            step={step}
            onStep={change}
            onPractice={openHomework}
            viewer={
              <Viewer
                lesson={lesson}
                step={step}
                onStep={change}
                title={lessonPresentations[lesson.id].viewerTitle}
                coach={<LessonCoach lesson={lesson} step={step} />}
              />
            }
            challenge={
              <Challenge
                key={step}
                lesson={lesson}
                step={step}
                advance={() => change(step + 1)}
              />
            }
          />
        )}
      </div>
    </div>
  );
}

function Challenge({
  lesson,
  step,
  advance,
}: {
  lesson: Lesson;
  step: number;
  advance: () => void;
}) {
  const [wrong, setWrong] = useState(false);
  const next = lesson.steps[step + 1];
  const wire = next?.wire;
  const intro = [
    ["Căn cạnh nào?", "Cạnh vàng", "Cạnh USB"],
    ["Lắp bo thế nào?", "Đẩy đều hai bên", "Ấn vào LED"],
    ["Dùng cổng trên bo nào?", "micro:bit", "IObit"],
    ["Chọn cáp USB", "Cáp dữ liệu", "Cáp chỉ sạc"],
  ][step];
  if (!wire && (!intro || lesson.id !== "ketnoi"))
    return (
      <p>
        {next
          ? "Chọn bước cuối để thử mô phỏng."
          : "Thử các nút mô phỏng bên dưới mô hình."}
      </p>
    );
  const question = wire ? "Nối từ " + wire.from + " đến đâu?" : intro[0];
  const correct = wire?.to ?? intro[1];
  const options = wire
    ? lesson.steps.flatMap((s) => (s.wire ? [s.wire.to] : []))
    : intro.slice(1);
  return (
    <label className="lab-challenge">
      <span aria-live="polite">
        {wrong ? "Chưa đúng. Thử lại nhé!" : question}
      </span>
      <select
        value=""
        aria-label={question}
        onChange={(e) => {
          if (e.target.value === correct) advance();
          else setWrong(true);
        }}
      >
        <option disabled value="">
          Tự lắp thử
        </option>
        {[...new Set(options)]
          .sort((a, b) => a.localeCompare(b, "vi"))
          .map((option) => (
            <option key={option}>{option}</option>
          ))}
      </select>
    </label>
  );
}
