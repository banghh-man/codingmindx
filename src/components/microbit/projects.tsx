import { useState, useEffect } from "react";
import { VideoCardLoading } from "@/components/loading-skeleton";
import { Button } from "@/components/ui/button";
import { LearningBreadcrumb } from "./learning-breadcrumb";
import Image from "next/image";
import { ProjectShowcase } from "./project-showcase";
import {
  Play,
  Search,
  ExternalLink,
  LayoutGrid,
  TrafficCone,
  House,
  Gamepad2,
  Leaf,
  Bot,
  BookOpen,
  SquarePlay,
  CircleUserRound,
  ArrowUpRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
const videos = [
  [
    "om2zuGLfDh8",
    "Barie tự động khi xe đến gần",
    "Hay Kel",
    "Giao thông",
    "Siêu âm",
    "HC-SR04 bãi đỗ xe",
  ],
  [
    "NAaPYWzgT2I",
    "Lắp mô hình nhà thông minh",
    "ELECFREAKS",
    "Nhà thông minh",
    "Bộ kit",
    "Smart Home",
  ],
  [
    "cgtrVyh8HLw",
    "Dùng micro:bit làm tay lái đua xe Scratch",
    "ZakUaK",
    "Trò chơi",
    "Bo micro:bit",
    "game cảm biến nghiêng",
  ],
  [
    "rv4lb-U9QUU",
    "Hệ thống tưới cây tự động",
    "Michael Klements",
    "Môi trường",
    "Máy bơm",
    "vườn cây",
  ],
  [
    "n5Hp8y4XWDQ",
    "Làm đèn giao thông với ba LED",
    "Technology Realm Resources",
    "Giao thông",
    "Đèn LED",
    "kẹp cá sấu",
  ],
  [
    "JkEftX9hxyw",
    "Lập trình robot bằng MakeCode",
    "CARÁCTER MAKER",
    "Robot",
    "Robot",
    "lập trình",
  ],
  [
    "N6FIhLQL6Zg",
    "Cổng bãi xe dùng cảm biến ánh sáng và siêu âm",
    "Christian Arevalo",
    "Giao thông",
    "Siêu âm",
    "khoảng cách barie",
  ],
  [
    "r4xN9_5ulqU",
    "Lập trình trò oẳn tù tì trên MakeCode",
    "Surfing Scratcher",
    "Trò chơi",
    "Bo micro:bit",
    "kéo búa bao",
  ],
  [
    "FR-yYfBJ4Hk",
    "Nhà thông minh kết nối IoT:bit",
    "MakeCode and Hardware",
    "Nhà thông minh",
    "Bộ kit",
    "ELECFREAKS cảm biến",
  ],
  [
    "55KwoZq-qPA",
    "Làm chậu cây tự tưới",
    "Hannah Makes",
    "Môi trường",
    "Máy bơm",
    "vườn cây",
  ],
  [
    "n2FVLUJ7-pY",
    "Xe robot điều khiển bằng micro:bit",
    "Coding, Robotics, Kinetic Art",
    "Robot",
    "Robot",
    "ô tô",
  ],
  [
    "jGTtSGoA3kw",
    "Làm quen với MakeCode bằng tiếng Việt",
    "Piza STEM",
    "Nhập môn",
    "Bo micro:bit",
    "lập trình cơ bản",
  ],
] as const;
const icons = {
  "": LayoutGrid,
  "Giao thông": TrafficCone,
  "Nhà thông minh": House,
  "Trò chơi": Gamepad2,
  "Môi trường": Leaf,
  Robot: Bot,
  "Nhập môn": BookOpen,
};
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replaceAll(":", "");
export function Projects() {
  const [q, search] = useState(""),
    [topic, filter] = useState(""),
    [part, choose] = useState("");
  const query = [q.trim(), topic, part].filter(Boolean).join(" ");
  const [remote, setRemote] = useState<{
    query: string;
    page: string;
    items: string[][];
    next: string;
    error?: string;
  }>();
  const [page, setPage] = useState("");
  const [retry, refresh] = useState(0);
  const loading = remote?.query !== query || remote.page !== page;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const response = await fetch(
            "/api/videos?" + new URLSearchParams({ q: query, page }),
            { signal: controller.signal },
          );
          const data = await response.json();
          if (controller.signal.aborted) return;
          if (!response.ok) throw new Error(data.error);
          setRemote((old) => {
            const items: string[][] =
              page && old?.query === query ? [...old.items] : [];
            for (const row of data.items)
              if (!items.some((v) => v[0] === row[0])) items.push(row);
            return { query, page, items, next: data.next };
          });
        } catch (error) {
          if (controller.signal.aborted) return;
          setRemote((old) => ({
            query,
            page,
            items: page && old?.query === query ? old.items : [],
            next: "",
            error: error instanceof Error ? error.message : "youtube",
          }));
        }
      },
      page ? 0 : 550,
    );
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, page, retry]);
  const fallback = videos.filter(
    (v) =>
      (!topic || v[3] === topic) &&
      (!part || v[4] === part) &&
      normalize(q.trim())
        .split(/\s+/)
        .every((word) =>
          normalize("microbit " + v.slice(1).join(" ")).includes(word),
        ),
  );
  const current = remote?.query === query ? remote : undefined;
  const results =
    current?.error && !current.items.length ? fallback : (current?.items ?? []);
  const ids = results.map((row) => row[0]).join(",");
  const [durations, setDurations] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    const list = ids.split(",");
    for (let i = 0; i < list.length; i += 50) {
      fetch("/api/videos/durations?ids=" + list.slice(i, i + 50).join(","), {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : {}))
        .then((times) => {
          if (!controller.signal.aborted)
            setDurations((old) => ({ ...old, ...times }));
        })
        .catch(() => {
          /* Missing metadata should never prevent playback. */
        });
    }
    return () => controller.abort();
  }, [ids]);
  return (
    <main className="videos catalog-page">
      <LearningBreadcrumb current="Dự án thực tế" />
      <ProjectShowcase />
      <section className="video-library" aria-label="Thư viện video">
        <div className="library-heading">
          <h2>
            <Play fill="currentColor" /> Thư viện video
          </h2>
          <span role="status">
            {loading ? "Đang tìm…" : results.length + " video"}
          </span>
        </div>
        <div className="topics">
          {["", ...new Set(videos.map((v) => v[3]))].map((t) => {
            const Icon = icons[t as keyof typeof icons];
            return (
              <button
                key={t}
                aria-pressed={t === topic}
                onClick={() => {
                  setPage("");
                  filter(t);
                }}
              >
                <Icon size={18} />
                {t || "Tất cả"}
              </button>
            );
          })}
        </div>
        <div className="video-filters">
          <label>
            <Search />
            <input
              aria-label="Tìm video"
              type="search"
              placeholder="Tìm dự án micro:bit…"
              maxLength={100}
              value={q}
              onChange={(e) => {
                setPage("");
                search(e.target.value);
              }}
            />
          </label>
          <div className="part-filter">
            <SquarePlay size={19} />
            <select
              value={part}
              aria-label="Lọc theo linh kiện"
              onChange={(e) => {
                setPage("");
                choose(e.target.value);
              }}
            >
              <option value="">Tất cả linh kiện</option>
              {Array.from(new Set(videos.map((v) => v[4]))).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
      </section>
      {current?.error && (
        <div className="library-notice">
          <span role="status">
            {current.error === "unconfigured"
              ? "Chưa cấu hình YouTube API."
              : "Chưa tải được video từ YouTube."}{" "}
            {!current.items.length && "Đang hiển thị thư viện có sẵn."}
          </span>
          <button
            onClick={() => {
              setPage("");
              setRemote(undefined);
              refresh((n) => n + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      )}
      {!loading && !results.length && (
        <p>
          Không tìm thấy video phù hợp.{" "}
          <button
            className="underline"
            onClick={() => {
              search("");
              setPage("");
              filter("");
              choose("");
            }}
          >
            Xóa bộ lọc
          </button>
        </p>
      )}
      <div className="video-grid" key={query} aria-busy={loading}>
        {loading &&
          !results.length &&
          Array.from({ length: 4 }, (_, i) => <VideoCardLoading key={i} />)}
        {results.map(([id, title, channel, category, component]) => (
          <Dialog key={id}>
            <DialogTrigger className="video-card">
              <span className="poster">
                <Image
                  unoptimized
                  fill
                  src={"https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"}
                  alt=""
                />
                {durations[id] && (
                  <span className="video-time">{durations[id]}</span>
                )}
                <span className="watch-icon">
                  <Play fill="currentColor" />
                </span>
              </span>
              <span className="video-caption">
                <small>
                  {category === "YouTube"
                    ? topic || part || "micro:bit"
                    : category === component
                      ? category
                      : category + " · " + component}
                </small>
                <strong>{title}</strong>
                <span className="channel-name">
                  <CircleUserRound size={18} />
                  {channel}
                  <ArrowUpRight size={19} />
                </span>
              </span>
            </DialogTrigger>
            <DialogContent className="md:max-w-[950px]">
              <DialogTitle className="pr-10 text-xl font-bold">
                {title}
              </DialogTitle>
              <DialogDescription>{channel} · YouTube</DialogDescription>
              <iframe
                className="my-4 aspect-video w-full rounded-lg bg-black"
                title={title}
                src={"https://www.youtube-nocookie.com/embed/" + id + "?rel=0"}
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
              <a
                className="inline-flex items-center gap-2 font-bold text-primary"
                href={"https://www.youtube.com/watch?v=" + id}
                target="_blank"
                rel="noopener noreferrer"
              >
                Xem trên YouTube <ExternalLink size={16} />
              </a>
            </DialogContent>
          </Dialog>
        ))}
      </div>
      {current?.next && (
        <Button
          className="mt-5"
          disabled={loading}
          onClick={() => setPage(current.next)}
        >
          Xem thêm video
        </Button>
      )}
    </main>
  );
}
