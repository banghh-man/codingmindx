import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { miniSteps } from "./mini-steps";
import { course } from "./course";
import { LearningBreadcrumb } from "./learning-breadcrumb";
import Image from "next/image";
import { Play, Search, ExternalLink, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
const tasks = [
  [
    "Trái tim đập|Hiện tim lớn rồi tim nhỏ, mỗi hình nửa giây. Đếm 5 nhịp trong 5 giây.",
    "Xúc xắc|Lắc bo để chọn số từ 1 đến 6. Thử 10 lần và ghi kết quả.",
    "Máy biểu cảm|A hiện mặt cười, B hiện mặt buồn. Lắc để xóa cả hai.",
    "Thẻ tên thông minh|Hiện tên khi khởi động. Bấm A để xem sở thích, B để trở về tên.",
  ],
  [
    "Hứng sao|Dùng A và B di chuyển một điểm. Chạm sao thì tăng điểm và đổi vị trí sao.",
    "Né thiên thạch|Cho điểm sáng rơi từ hàng đầu. Nếu va vào người chơi, hiện X và dừng.",
    "Đua điểm|Hứng đủ 5 sao thì hiện cúp. Lắc bo để đặt lại điểm và chơi tiếp.",
    "Máy chơi game mini|Tạo màn chào, cho chơi trong 30 giây rồi hiện điểm. Kiểm tra lượt sau bắt đầu từ 0.",
  ],
  [
    "La bàn bỏ túi|Chia 360 độ thành bốn hướng. Thử 0, 90, 180 và 270 độ.",
    "Đèn vỗ tay|Dùng biến bật/tắt. Vỗ hai lần cách nhau một giây để đèn trở về ban đầu.",
    "Cảnh báo nóng|Đọc nhiệt độ, hiện mặt buồn trên 30°C và mặt cười khi hạ xuống 30°C.",
    "Trạm thời tiết|A hiện nhiệt độ, B hiện hướng. Lưu nhiệt độ cao nhất và lắc để xem.",
  ],
  [
    "Đèn ban đêm|Đọc mức sáng. Bật LED dưới 80 và tắt từ 80 trở lên. Thử 79 và 80.",
    "Đổi nhịp|Đổi chu kỳ xanh, vàng, đỏ thành 4, 2, 4 giây. Kiểm tra ba vòng trong 30 giây ở tốc độ thường.",
    "Nút qua đường|Trong MakeCode, dùng A để ghi yêu cầu. Chờ hết đèn xanh mới hiện biểu tượng đi bộ khi đèn đỏ.",
    "Ngã tư thông minh|Cho đèn chạy 6, 3, 6 giây. Thử đảo R và G, giải thích kết quả rồi sửa dây.",
  ],
  [
    "Mật mã|Lưu ba lần bấm nút. Chỉ mở cửa với A, B, A. Thử thêm A, A, B.",
    "Khóa tạm thời|Đếm lần nhập sai. Sau 3 lần, khóa trong 10 giây rồi cho thử lại.",
    "Chuông cửa|Bấm A để báo khách. Chỉ B mới mở trong 3 giây rồi tự đóng.",
    "Két sắt điện tử|Kết hợp mật mã và khóa tạm thời. Khi mở đúng, xóa số lần sai và hiện dấu tích.",
  ],
  [
    "Không chạm|Mô phỏng khoảng cách 9, 10 và 11 cm. Chỉ mở cửa dưới 10 cm.",
    "Báo mưa|Bấm A giả lập mưa, B giả lập khô. Chỉ phát âm khi trạng thái chuyển sang mưa.",
    "Cửa tự động|Chỉ mở khi ở gần và trời khô. Kiểm tra cả bốn cặp trạng thái.",
    "Bãi đỗ xe|Giả lập xe đến bằng khoảng cách. Báo đỏ khi có xe, xanh khi trống. Đếm xe một lần mỗi lượt vào.",
  ],
  [
    "Nhận cử chỉ|Gán A cho trái, B cho phải. Chỉ nhãn phải được mở cửa.",
    "Lệnh lạ|Thử A+B lúc đang mở. Đóng ngay và hiện dấu hỏi.",
    "Xác thực hai bước|Yêu cầu nhãn phải và đúng mật mã trong 5 giây. Thử khi quá giờ.",
    "Nhà thông minh|Kết hợp cử chỉ, cảm biến gần và mưa. Ưu tiên đóng khi mưa kể cả khi nhận lệnh mở.",
  ],
];
const levels = ["Luyện thêm", "Thử thách", "Tổng hợp"];
export function Extras({ index }: { index: number }) {
  const [title, challenge] = tasks[index][3].split("|");
  return (
    <section className="extras">
      <div className="practice-heading">
        <div>
          <div className="lab-overline">
            Mở rộng · Buổi {course[index].n} · Không bắt buộc
          </div>
          <h2>Thử sức sau buổi học</h2>
          <p>Chọn một thử thách để xem đề bài hoặc bắt tay vào dự án mini.</p>
        </div>
      </div>
      <div className="bonus-tasks">
        {tasks[index].slice(0, 3).map((entry, i) => {
          const [title, text] = entry.split("|");
          return (
            <details key={title}>
              <summary>
                <small>{levels[i]}</small>
                <span>{title}</span>
              </summary>
              <p>{text}</p>
            </details>
          );
        })}
      </div>
      <article className="creative">
        <Sparkles />
        <div>
          <div className="lab-overline">Góc sáng tạo · Dự án mini</div>
          <h3>{title}</h3>
          <p>{challenge}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button>Hướng dẫn</Button>
              </DialogTrigger>
              <DialogContent className="grid max-h-[85dvh] gap-4 overflow-y-auto md:max-w-xl">
                <DialogTitle className="pr-8 text-2xl font-bold text-primary">
                  {title}
                </DialogTitle>
                <DialogDescription>
                  Buổi {course[index].n} · Các bước trên MakeCode
                </DialogDescription>
                <ol className="grid gap-3">
                  {miniSteps[index].map((text, i) => (
                    <li
                      key={i}
                      className="flex gap-3 rounded-xl border bg-muted/40 p-3"
                    >
                      <strong className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                        {i + 1}
                      </strong>
                      <span>{text}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-muted-foreground">
                  Với tệp .mkcd, chọn Nhập → Nhập tệp tại{" "}
                  <a
                    href="https://makecode.microbit.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-primary underline"
                  >
                    MakeCode
                  </a>
                  . Với tệp .sb3, mở{" "}
                  <a
                    href="https://scratch.mit.edu/projects/editor/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-primary underline"
                  >
                    Scratch
                  </a>
                  , chọn Tệp → Tải từ máy tính rồi bấm cờ xanh. Xem phím điều
                  khiển trên sân khấu.
                </p>
              </DialogContent>
            </Dialog>
            <Button asChild variant="outline">
              <a download href={"/microbit/mini-" + course[index].n + ".mkcd"}>
                MakeCode
              </a>
            </Button>
            <Button asChild variant="outline">
              <a download href={"/microbit/mini-" + course[index].n + ".sb3"}>
                Scratch
              </a>
            </Button>
          </div>
        </div>
      </article>
    </section>
  );
}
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
  return (
    <main className="videos">
      <LearningBreadcrumb current="Dự án thực tế" />
      <header className="lab-title" data-banner="video">
        <div>
          <div className="lab-overline">Thư viện video · YouTube</div>
          <h1>Dự án thực tế</h1>
          <p>
            Khám phá cách dùng micro:bit để điều khiển robot, làm nhà thông minh
            và tạo trò chơi.
          </p>
        </div>
      </header>
      <div className="video-filters">
        <label>
          <Search />
          <input
            aria-label="Tìm video"
            type="search"
            placeholder="Tìm dự án micro:bit trên YouTube…"
            maxLength={100}
            value={q}
            onChange={(e) => {
              setPage("");
              search(e.target.value);
            }}
          />
        </label>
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
        <span role="status">
          {loading ? "Đang tìm…" : results.length + " video"}
        </span>
      </div>
      <div className="topics">
        {["", ...new Set(videos.map((v) => v[3]))].map((t) => (
          <button
            key={t}
            aria-pressed={t === topic}
            onClick={() => {
              setPage("");
              filter(t);
            }}
          >
            {t || "Tất cả"}
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {current?.error && (
          <span role="status">
            {current.error === "unconfigured"
              ? "Chưa cấu hình YouTube API."
              : "Chưa tải được video từ YouTube."}{" "}
            {!current.items.length && "Đang hiển thị thư viện có sẵn."}
          </span>
        )}
        <a
          className="inline-flex items-center gap-2 font-bold text-primary underline"
          target="_blank"
          rel="noreferrer"
          href={
            "https://www.youtube.com/results?search_query=" +
            encodeURIComponent("microbit " + query.replace(/[|-]/g, " "))
          }
        >
          Tìm trên YouTube <ExternalLink />
        </a>
        {current?.error && (
          <button
            onClick={() => {
              setPage("");
              setRemote(undefined);
              refresh((n) => n + 1);
            }}
          >
            Thử lại
          </button>
        )}
      </div>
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
      <div className="video-grid">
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
                <Play fill="currentColor" />
              </span>
              <span className="video-caption">
                <small>
                  {category === component
                    ? category
                    : category + " · " + component}
                </small>
                <strong>{title}</strong>
                <span>{channel}</span>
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
