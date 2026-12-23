"use client";

import {
  ArrowRight,
  Cable,
  Check,
  CheckCheck,
  Cpu,
  Download,
  Home,
  Layers3,
  Maximize2,
  Minimize2,
  Radio,
  Search,
  TriangleAlert,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type Part = {
  id: string;
  name: string;
  kind: string;
  desc: string;
  details: { label: string; value: string }[];
};
const partImages: Record<string, { src: string; rearSrc?: string }> = {
  bo: { src: "/microbit/bo.png", rearSrc: "/microbit/sau.png" },
  io: { src: "/catalog/io.jpg" },
  usb: { src: "/catalog/usb.jpg" },
  day: { src: "/microbit/mua.png" },
  den: { src: "/microbit/den.png" },
  rain: { src: "/microbit/mua.png" },
  ir: { src: "/microbit/ir.png" },
  sonar: { src: "/catalog/sonar.jpg" },
};
// Illustrations are only used on discovery cards; the gallery uses original photos.
const partCovers: Record<string, string> = {
  bo: "/catalog/covers/microbit-v1.webp",
  io: "/catalog/covers/iobit-v1.webp",
  usb: "/catalog/covers/usb-v1.webp",
  day: "/catalog/covers/wires-v1.webp",
  den: "/catalog/covers/traffic-v1.webp",
  rain: "/catalog/covers/rain-v1.webp",
  ir: "/catalog/covers/infrared-v1.webp",
  sonar: "/catalog/covers/ultrasonic-v1.webp",
};
const groups = [
  "Tất cả",
  "Bo mạch",
  "Cảm biến",
  "Dây kết nối",
  "Đèn & thiết bị",
];
const groupIcons = [Layers3, Cpu, Radio, Cable, Layers3];
const categories: Record<string, string> = {
  bo: "Bo mạch",
  io: "Bo mạch",
  usb: "Dây kết nối",
  day: "Dây kết nối",
  den: "Đèn & thiết bị",
  rain: "Cảm biến",
  ir: "Cảm biến",
  sonar: "Cảm biến",
};
const related: Record<string, { id: string; label: string }> = {
  bo: { id: "ketnoi", label: "Bài 01 · Kết nối micro:bit" },
  io: { id: "ketnoi", label: "Bài 01 · Kết nối micro:bit" },
  usb: { id: "ketnoi", label: "Bài 01 · Kết nối micro:bit" },
  day: { id: "mua", label: "Bài 03 · Cảm biến mưa" },
  den: { id: "den", label: "Bài 02 · Đèn giao thông" },
  rain: { id: "mua", label: "Bài 03 · Cảm biến mưa" },
  ir: { id: "hongngoai", label: "Bài 04 · Cảm biến hồng ngoại" },
  sonar: { id: "sieum", label: "Bài 05 · Đo khoảng cách" },
};
const concise: Record<string, string> = {
  bo: "Bộ não điều khiển các dự án của em.",
  io: "Đưa các chân nối ra cổng cắm đèn và cảm biến.",
  usb: "Kết nối micro:bit với máy tính để nạp chương trình.",
  day: "Nối tấm dò mưa với mạch đọc tín hiệu.",
  den: "Điều khiển ba đèn đỏ, vàng, xanh theo thứ tự.",
  rain: "Nhận biết giọt nước trên tấm dò.",
  ir: "Nhận tín hiệu hồng ngoại và gửi trạng thái về bo.",
  sonar: "Đo khoảng cách đến vật bằng sóng siêu âm.",
};
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

function PartPhoto({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const imageSrc =
    attempt === 0
      ? src
      : `${src}${src.includes("?") ? "&" : "?"}retry=${attempt}`;

  useEffect(() => {
    if (!failed || attempt >= 2) return;
    // A transient failure must not leave the image stuck on its error placeholder.
    const timer = window.setTimeout(
      () => {
        setLoaded(false);
        setFailed(false);
        setAttempt((current) => current + 1);
      },
      (attempt + 1) * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [failed, attempt]);
  return (
    <div className={`catalog-photo ${loaded ? "is-loaded" : ""}`}>
      {!loaded && !failed && (
        <span className="catalog-image-loading" role="status">
          Đang tải ảnh…
        </span>
      )}
      {failed ? (
        <span className="catalog-image-error">
          <Cpu aria-hidden="true" />
          Ảnh đang cập nhật
        </span>
      ) : (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          sizes="(max-width:700px) 90vw, (max-width:1100px) 42vw, 30vw"
          unoptimized
          priority={priority}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
const parts: Part[] = [
  {
    id: "bo",
    name: "micro:bit V2.21",
    kind: "Bo điều khiển",
    desc: "Bo nhỏ có màn hình đèn, nút bấm và cảm biến để em tạo chương trình tương tác.",
    details: [
      {
        label: "Công dụng",
        value:
          "Chạy chương trình, nhận thao tác và đọc cảm biến để tạo các dự án tương tác.",
      },
      {
        label: "Mặt trước",
        value: "25 đèn LED dạng lưới 5 × 5 và hai nút bấm A, B.",
      },
      { label: "Chân nối", value: "Các chân lớn gồm P0, P1, P2, 3V và GND." },
      {
        label: "Mặt sau",
        value: "Có cổng micro-USB, nút đặt lại, loa và micro.",
      },
      {
        label: "Phiên bản",
        value: "V2.21, theo ký hiệu trên bo trong bộ lớp học.",
      },
    ],
  },
  {
    id: "io",
    name: "Mạch mở rộng IObit V2.0",
    kind: "Khe cắm và chân nối",
    desc: "Mạch giúp gắn micro:bit và đưa các chân tín hiệu ra hàng cắm cảm biến.",
    details: [
      {
        label: "Công dụng",
        value:
          "Giữ micro:bit và đưa các chân vào/ra ra cổng cắm để kết nối cảm biến, đèn và linh kiện.",
      },
      {
        label: "Cổng cảm biến",
        value:
          "Các cổng ba chân có tín hiệu, nguồn và GND; đọc nhãn in trên mạch trước khi cắm.",
      },
      {
        label: "Chân mở rộng",
        value:
          "Mạch có các chân analog và digital được đánh số, trong đó có P0–P20.",
      },
      {
        label: "An toàn",
        value: "Rút USB và pin trước khi thay đổi kết nối hoặc công tắc.",
      },
    ],
  },
  {
    id: "usb",
    name: "Cáp USB-A và micro-USB",
    kind: "Nguồn và nạp chương trình",
    desc: "Đầu lớn nối máy tính, đầu nhỏ nối cổng micro-USB trên micro:bit.",
    details: [
      {
        label: "Công dụng",
        value: "Cấp nguồn và truyền chương trình giữa máy tính và micro:bit.",
      },
      {
        label: "Đầu cắm",
        value: "Đầu USB-A nối máy tính; đầu micro-USB nối bo micro:bit.",
      },
      {
        label: "Lưu ý",
        value:
          "Một số cáp chỉ sạc. Nếu máy tính không nhận bo, hãy thử cáp có truyền dữ liệu.",
      },
      { label: "Cách rút", value: "Cầm phần đầu nối, không kéo vào sợi dây." },
    ],
  },
  {
    id: "day",
    name: "Dây nối đi kèm cảm biến mưa",
    kind: "Dây cắm",
    desc: "Dây nối tấm dò với mạch đọc của cảm biến mưa. Cầm vào đầu nhựa khi tháo dây.",
    details: [
      {
        label: "Công dụng",
        value: "Nối tấm dò với mạch đọc của bộ cảm biến mưa.",
      },
      {
        label: "Cách tháo",
        value: "Giữ phần đầu nhựa và rút thẳng; không kéo vào sợi dây.",
      },
      {
        label: "Khi lắp",
        value:
          "Giữ nguyên dây giữa tấm dò và mạch xanh, sau đó đối chiếu nhãn chân trong hướng dẫn.",
      },
    ],
  },
  {
    id: "den",
    name: "Đèn giao thông",
    kind: "Thiết bị phát sáng",
    desc: "Ba đèn đỏ, vàng, xanh giúp em luyện vòng lặp và thời gian chờ.",
    details: [
      {
        label: "Công dụng",
        value:
          "Phát tín hiệu đèn đỏ, vàng, xanh để học trình tự và thời gian chờ trong vòng lặp.",
      },
      { label: "Chân nối", value: "Mô-đun ghi R, Y, G và GND." },
      {
        label: "Ý nghĩa",
        value:
          "R là đỏ, Y là vàng, G là xanh; GND là chân chung theo ký hiệu trên mô-đun.",
      },
      {
        label: "An toàn",
        value:
          "Ngắt nguồn trước khi cắm và nhờ giáo viên kiểm tra trước khi cấp điện.",
      },
    ],
  },
  {
    id: "rain",
    name: "Cảm biến mưa MH-RD",
    kind: "Tấm dò và mạch đọc",
    desc: "Tấm đồng phát hiện nước; mạch xanh chuyển tín hiệu để chương trình đọc.",
    details: [
      {
        label: "Công dụng",
        value:
          "Nhận biết nước chạm vào tấm dò và gửi tín hiệu để chương trình phản hồi.",
      },
      {
        label: "Bộ phận",
        value: "Gồm tấm dò có các đường đồng và mạch đọc màu xanh.",
      },
      {
        label: "Điều chỉnh",
        value:
          "Núm trên mạch xanh thay đổi ngưỡng phát hiện; đọc nhãn chân ngay trên mô-đun.",
      },
      {
        label: "An toàn",
        value:
          "Chỉ nhỏ nước lên tấm dò khi có giáo viên; không làm ướt mạch xanh hoặc IObit.",
      },
      {
        label: "Trước khi nối",
        value: "Giáo viên kiểm tra mức điện áp tín hiệu.",
      },
    ],
  },
  {
    id: "ir",
    name: "Cảm biến hồng ngoại",
    kind: "Tín hiệu số",
    desc: "Mô-đun nhận tín hiệu hồng ngoại và đưa trạng thái ra chân DO.",
    details: [
      {
        label: "Công dụng",
        value:
          "Nhận tín hiệu hồng ngoại để chương trình phát hiện trạng thái của cảm biến.",
      },
      {
        label: "Chân DO",
        value: "Đưa tín hiệu số về bo; trạng thái tương ứng tùy loại mô-đun.",
      },
      {
        label: "Khi lắp",
        value: "Đọc ký hiệu chân và kiểm tra chiều cắm trước khi cấp nguồn.",
      },
      { label: "An toàn", value: "Không dùng lửa thật để thử cảm biến." },
    ],
  },
  {
    id: "sonar",
    name: "Cảm biến HC-SR04",
    kind: "Đo khoảng cách",
    desc: "Hai đầu tròn phát và nhận sóng siêu âm để ước tính khoảng cách đến vật.",
    details: [
      {
        label: "Công dụng",
        value:
          "Ước tính khoảng cách đến vật bằng thời gian sóng siêu âm đi và quay lại.",
      },
      {
        label: "VCC / GND",
        value: "Cấp nguồn và nối đất theo nhãn trên mô-đun.",
      },
      { label: "Trig", value: "Nhận xung bắt đầu phép đo." },
      {
        label: "Echo",
        value:
          "Báo thời gian sóng phản hồi; tín hiệu có thể cao hơn mức chân micro:bit chịu được.",
      },
      {
        label: "An toàn",
        value:
          "Cần mạch chia áp; giáo viên kiểm tra trước khi nối Echo với micro:bit.",
      },
    ],
  },
];

const tips: Record<string, string> = {
  bo: "Trong MakeCode, cho nút A hiện trái tim và nút B hiện mặt cười. Bấm thử hai nút trên bo ảo.",
  io: "Tìm số 2 trên mạch rồi lần theo cột đó. Em có nhận ra ba hàng màu vàng, đỏ và đen không?",
  usb: "So sánh hai đầu cáp trong ảnh. Tìm đầu nhỏ vừa với cổng trên đỉnh micro:bit.",
  day: "Lần theo dây đỏ từ tấm dò tới mạch xanh. Sau đó tìm hai đầu của dây nâu.",
  den: "Vẽ ba ô màu xanh, vàng, đỏ. Nếu mỗi màu sáng lần lượt 6, 3 và 6 giây, một vòng kéo dài bao lâu?",
  rain: "Quan sát các đường đồng trên tấm dò. Em hãy chỉ vị trí có thể nhỏ nước và phần cần giữ khô.",
  ir: "Phóng to ảnh và tìm ba chữ DO, GND, VCC. Chân nào gửi tín hiệu về micro:bit?",
  sonar:
    "Hãy tưởng tượng em vỗ tay trước một bức tường. Khi em đứng xa hơn, tiếng vọng đến sớm hay muộn hơn?",
};

export function Catalog() {
  const [selected, setSelected] = useState<Part | null>(null);
  const [active, setActive] = useState(0);
  const [large, setLarge] = useState(false);
  const [category, setCategory] = useState("Tất cả");
  const [query, setQuery] = useState("");
  const [preparation, setPreparation] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const preparationRef = useRef<HTMLButtonElement | null>(null);
  const filtered = parts.filter(
    (part) =>
      (category === "Tất cả" || categories[part.id] === category) &&
      normalize(part.name + " " + part.kind + " " + part.desc).includes(
        normalize(query.trim()),
      ),
  );
  function openPart(part: Part, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setActive(0);
    setLarge(false);
    setSelected(part);
  }
  const photos = selected
    ? [
        {
          src: partImages[selected.id].src,
          alt: selected.id === "bo" ? "Mặt trước" : selected.name,
        },
        ...(partImages[selected.id].rearSrc
          ? [{ src: partImages[selected.id].rearSrc!, alt: "Mặt sau" }]
          : []),
      ]
    : [];
  const photo = photos[active];
  return (
    <main className="catalog-page">
      <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
        <Link href="/" aria-label="Trang chủ">
          <Home />
        </Link>
        <span>Không gian học tập</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Bài 00</span>
      </nav>
      <header className="catalog-banner">
        <div>
          <span className="catalog-banner-kicker">LÀM QUEN BỘ KIT</span>
          <h1>Giới thiệu linh kiện</h1>
          <p>Cùng khám phá các linh kiện trong bộ kit micro:bit!</p>
          <span className="catalog-banner-swoosh" aria-hidden="true" />
        </div>
        <div className="catalog-banner-art" aria-hidden="true">
          <Image
            className="banner-board"
            src="/microbit/banner-ketnoi.png"
            alt=""
            width={480}
            height={360}
          />
          <svg className="banner-wires" viewBox="0 0 120 160" fill="none">
            {["#e80035", "#ffbe00", "#008cff", "#242537"].map((color, i) => (
              <g key={color}>
                <path
                  d={`M${22 + i * 9} 135 C${-30 + i * 9} 35, ${75 + i * 9} -5, ${77 + i * 9} 65 L${68 + i * 9} 115`}
                  stroke="#17172d"
                  strokeWidth="6"
                />
                <path
                  d={`M${22 + i * 9} 135 C${-30 + i * 9} 35, ${75 + i * 9} -5, ${77 + i * 9} 65 L${68 + i * 9} 115`}
                  stroke={color}
                  strokeWidth="4"
                />
                <rect
                  x={17 + i * 9}
                  y="130"
                  width="9"
                  height="20"
                  rx="2"
                  fill="#222330"
                />
                <rect
                  x={63 + i * 9}
                  y="108"
                  width="9"
                  height="20"
                  rx="2"
                  fill="#222330"
                />
              </g>
            ))}
          </svg>
          <Image
            className="banner-sensor"
            src="/microbit/banner-hongngoai.png"
            alt=""
            width={480}
            height={360}
          />
          <svg
            className="banner-spark"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="m12 12-7-7m17 5 2-8M10 23l-8 2" />
          </svg>
        </div>
      </header>
      <div className="catalog-toolbar">
        <div
          className="catalog-filters"
          role="group"
          aria-label="Lọc nhóm linh kiện"
        >
          {groups.map((group, i) => {
            const Icon = groupIcons[i];
            return (
              <button
                type="button"
                key={group}
                aria-pressed={category === group}
                onClick={() => setCategory(group)}
              >
                {i > 0 && <Icon aria-hidden="true" />}
                {group}
              </button>
            );
          })}
        </div>
        <label className="catalog-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm linh kiện"
            aria-label="Tìm linh kiện"
          />
        </label>
      </div>
      <div className="catalog-list-heading">
        <h2>Chọn linh kiện để khám phá</h2>
        <p className="catalog-safety">
          <TriangleAlert aria-hidden="true" /> Rút nguồn trước khi lắp linh
          kiện.
        </p>
      </div>
      <div className="catalog-list-meta sr-only">
        <div className="catalog-results" aria-live="polite">
          {filtered.length} linh kiện
          {category !== "Tất cả" ? ` · ${category}` : " trong bộ kit"}
          {query.trim() ? ` phù hợp với “${query.trim()}”` : ""}
        </div>
        <p className="catalog-cover-note">
          Ảnh minh họa · Mở thẻ để xem ảnh thật.
        </p>
      </div>
      <div className="catalog-grid">
        {filtered.map((part) => {
          const cover = partCovers[part.id];
          const Icon = groupIcons[groups.indexOf(categories[part.id])];
          return (
            <article className="catalog-card" key={part.id} data-part={part.id}>
              <button
                type="button"
                className="catalog-card-open"
                aria-haspopup="dialog"
                aria-label={`Khám phá ${part.name}`}
                onClick={(event) => openPart(part, event.currentTarget)}
              >
                <div className="catalog-card-image">
                  <PartPhoto
                    key={`illustration:${cover}`}
                    src={cover}
                    alt={`Ảnh minh họa ${part.name}`}
                    priority={part.id === "bo"}
                  />
                  <span className="catalog-expand" aria-hidden="true">
                    <Maximize2 />
                  </span>
                </div>
                <span className="catalog-kind">
                  <Icon aria-hidden="true" />
                  {part.id === "io"
                    ? "Mạch mở rộng"
                    : part.id === "bo"
                      ? "Bo điều khiển"
                      : categories[part.id]}
                </span>
                <h3>{part.name}</h3>
                <p>{concise[part.id]}</p>
                <span className="catalog-card-cta">
                  Khám phá <ArrowRight aria-hidden="true" />
                </span>
              </button>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="catalog-empty">
          <Search aria-hidden="true" />
          <h3>Chưa tìm thấy linh kiện</h3>
          <p>Thử tên khác hoặc chọn lại nhóm linh kiện.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("Tất cả");
            }}
          >
            Xem tất cả linh kiện
          </button>
        </div>
      )}
      <section className="catalog-next">
        <div>
          <h2>Sẵn sàng khám phá micro:bit?</h2>
          <p>Bắt đầu với nút bấm và màn hình 25 đèn LED ở bài đầu tiên.</p>
        </div>
        <Link className="catalog-next-button" href="/learn?lesson=ketnoi">
          Bắt đầu bài 01 <ArrowRight aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="catalog-prepare-button"
          ref={preparationRef}
          onClick={() => setPreparation(true)}
        >
          <CheckCheck aria-hidden="true" /> Danh sách chuẩn bị
        </button>
      </section>
      <section className="catalog-advanced">
        <h2>Phụ kiện trong bài nâng cao</h2>
        <p>
          Nam châm, động cơ servo và điện trở chia áp được thầy cô chuẩn bị theo
          từng bài. Em xem danh sách linh kiện trong bài học trước khi thực
          hành.
        </p>
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        {selected && photo && (
          <DialogContent
            className={`catalog-part-dialog ${large ? "is-zoomed" : ""}`}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              closeRef.current?.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (triggerRef.current?.isConnected) triggerRef.current.focus();
            }}
            onEscapeKeyDown={(event) => {
              if (large) {
                event.preventDefault();
                setLarge(false);
              }
            }}
          >
            <header className="catalog-dialog-heading">
              <div>
                <span className="catalog-kind">{selected.kind}</span>
                <DialogTitle>{selected.name}</DialogTitle>
              </div>
              <DialogClose
                ref={closeRef}
                className="catalog-dialog-close"
                aria-label="Đóng chi tiết linh kiện"
              >
                <X />
              </DialogClose>
            </header>
            <DialogDescription className="catalog-dialog-description">
              {selected.details[0].value}
            </DialogDescription>
            <div className="catalog-dialog-layout">
              <div className="catalog-gallery">
                <button
                  type="button"
                  className="catalog-preview"
                  aria-label={large ? "Thu nhỏ ảnh" : "Phóng to ảnh"}
                  aria-pressed={large}
                  onClick={() => setLarge(!large)}
                >
                  <PartPhoto key={photo.src} src={photo.src} alt={photo.alt} />
                  <span>
                    {large ? <Minimize2 /> : <Maximize2 />}
                    {large ? "Thu nhỏ" : "Phóng to"}
                  </span>
                </button>
                {photos.length > 1 && (
                  <div
                    className="catalog-thumbs"
                    role="group"
                    aria-label="Chọn góc nhìn"
                  >
                    {photos.map((p, i) => (
                      <button
                        type="button"
                        key={p.src}
                        aria-pressed={active === i}
                        onClick={() => setActive(i)}
                      >
                        {p.alt}
                      </button>
                    ))}
                  </div>
                )}
                <span className="catalog-photo-note">
                  Ảnh chụp thật · đối chiếu nhãn trên linh kiện của em
                </span>
              </div>
              {!large && (
                <section
                  className="catalog-part-information"
                  aria-label="Thông tin linh kiện"
                >
                  <h3>Nhận biết & cách dùng</h3>
                  <dl>
                    {selected.details.slice(1).map(({ label, value }) => (
                      <div
                        key={label}
                        className={
                          label === "An toàn" || label === "Trước khi nối"
                            ? "is-caution"
                            : ""
                        }
                      >
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <aside className="catalog-part-tip">
                    <strong>Em thử nhé</strong>
                    <p>{tips[selected.id]}</p>
                  </aside>
                  <Link
                    href={`/learn?lesson=${related[selected.id].id}`}
                    className="catalog-next-button"
                  >
                    Mở {related[selected.id].label}{" "}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </section>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={preparation} onOpenChange={setPreparation}>
        <DialogContent
          className="catalog-preparation-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            preparationRef.current?.focus();
          }}
        >
          <DialogTitle>Danh sách chuẩn bị bộ kit</DialogTitle>
          <DialogDescription>
            Đánh dấu những linh kiện đã có. Thầy cô đối chiếu thêm danh sách
            trong từng bài trước khi cấp nguồn.
          </DialogDescription>
          <p className="catalog-check-count" aria-live="polite">
            Đã chuẩn bị {checked.length}/{parts.length} linh kiện
          </p>
          <div className="catalog-checklist">
            {parts.map((part) => (
              <label key={part.id}>
                <input
                  type="checkbox"
                  checked={checked.includes(part.id)}
                  onChange={(event) =>
                    setChecked((current) =>
                      event.target.checked
                        ? [...current, part.id]
                        : current.filter((id) => id !== part.id),
                    )
                  }
                />
                <span>{part.name}</span>
                {checked.includes(part.id) && <Check aria-hidden="true" />}
              </label>
            ))}
          </div>
          <a
            className="catalog-next-button"
            href="/catalog/danh-sach-chuan-bi.txt"
            download
          >
            <Download aria-hidden="true" />
            Tải danh sách chuẩn bị
          </a>
        </DialogContent>
      </Dialog>
    </main>
  );
}
