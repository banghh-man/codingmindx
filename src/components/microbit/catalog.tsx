"use client";

import { Skeleton } from "@/components/loading-skeleton";
import { courseUrl } from "@/components/microbit/routes";
import {
  ArrowRight,
  BookOpen,
  Cable,
  Cpu,
  Home,
  Layers3,
  Maximize2,
  Minimize2,
  Radio,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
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
// Shared illustrations for cards, gallery and detail backdrop.
const partCovers: Record<string, string> = {
  bo: "/catalog/covers/microbit-v2.webp",
  io: "/catalog/covers/iobit-v2.webp",
  usb: "/catalog/covers/usb-v2.webp",
  day: "/catalog/covers/wires-v2.webp",
  den: "/catalog/covers/traffic-v2.webp",
  rain: "/catalog/covers/rain-v2.webp",
  ir: "/catalog/covers/infrared-v2.webp",
  sonar: "/catalog/covers/ultrasonic-v2.webp",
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
function PartBanner({ id }: { id: string }) {
  const accessory = ["io", "usb", "day"].includes(id);
  return (
    <span
      className="catalog-art"
      data-banner={accessory ? id : related[id].id}
      aria-hidden="true"
      style={
        accessory
          ? ({ "--art": `url(${partCovers[id]})` } as CSSProperties)
          : undefined
      }
    >
      {id === "bo" && (
        <svg className="banner-heart" viewBox="0 0 480 360">
          <g transform="matrix(22 12.5 -15 16.6 221 123)">
            {["01010", "11111", "11111", "01110", "00100"].map((row, y) =>
              [...row].map(
                (bit, x) =>
                  bit === "1" && (
                    <rect
                      key={y * 5 + x}
                      x={x - 0.19}
                      y={y - 0.25}
                      width=".38"
                      height=".5"
                      rx=".06"
                    />
                  ),
              ),
            )}
          </g>
        </svg>
      )}
      {["den", "ir", "sonar"].includes(id) && (
        <span className="banner-signal">
          <i />
          <i />
          <i />
        </span>
      )}
    </span>
  );
}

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
        <span
          className="catalog-image-loading"
          role="status"
          aria-label="Đang tải ảnh"
        >
          <Skeleton className="sk-catalog-placeholder" />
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

export function Catalog({ mentor = false }: { mentor?: boolean } = {}) {
  const [selected, setSelected] = useState<Part | null>(null);
  const [active, setActive] = useState(0);
  const [large, setLarge] = useState(false);
  const [category, setCategory] = useState("Tất cả");
  const [query, setQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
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
          src: partCovers[selected.id],
          alt: `Ảnh minh họa ${selected.name}`,
          label: "Ảnh minh họa",
          illustration: true,
        },
        {
          src: partImages[selected.id].src,
          alt: selected.id === "bo" ? "Mặt trước" : selected.name,
          label: selected.id === "bo" ? "Mặt trước" : "Ảnh thực tế",
          illustration: false,
        },
        ...(partImages[selected.id].rearSrc
          ? [
              {
                src: partImages[selected.id].rearSrc!,
                alt: "Mặt sau",
                label: "Mặt sau",
                illustration: false,
              },
            ]
          : []),
      ]
    : [];
  const photo = photos[active];
  return (
    <main className="catalog-page">
      <div className="lesson-heading-row">
        <nav className="catalog-breadcrumb" aria-label="Đường dẫn">
          <Link href="/" aria-label="Trang chủ">
            <Home />
          </Link>
          <Link href="/forstudent">Khóa học Coding</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Scratch · micro:bit · Bài 00</span>
        </nav>
      </div>
      <header className="catalog-banner catalog-uploaded-banner">
        <Image
          className="catalog-banner-full-image"
          src="/catalog/introduction-banner-v3.png"
          width={2172}
          height={724}
          alt=""
          aria-hidden="true"
          unoptimized
          priority
        />
        <h1 className="catalog-banner-accessible-title">
          Giới thiệu <span>linh kiện.</span>
        </h1>
        <p className="catalog-banner-accessible-description">
          Cùng khám phá các linh kiện trong bộ kit micro:bit!
        </p>
        <div className="catalog-banner-image-frame" aria-hidden="true">
          <svg viewBox="850 250 1320 370" preserveAspectRatio="xMidYMid meet">
            <defs>
              <clipPath id="catalog-banner-art-crop">
                <rect x="850" y="250" width="1320" height="370" />
              </clipPath>
            </defs>
            <image
              href="/catalog/introduction-banner-v3.png"
              width="2172"
              height="724"
              clipPath="url(#catalog-banner-art-crop)"
            />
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
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        {selected && photo && (
          <DialogContent
            unstyled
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
            <div
              aria-hidden="true"
              className="catalog-detail-backdrop"
              style={{ backgroundImage: `url(${partCovers[selected.id]})` }}
            />
            <header className="catalog-dialog-heading">
              <PartBanner id={selected.id} />
              <div>
                <span className="catalog-kind">
                  <Layers3 aria-hidden="true" />
                  {selected.kind}
                </span>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription className="catalog-dialog-description">
                  {selected.details[0].value}
                </DialogDescription>
              </div>
              <DialogClose
                ref={closeRef}
                className="catalog-dialog-close"
                aria-label="Đóng chi tiết linh kiện"
              >
                <X />
              </DialogClose>
            </header>
            <div className="catalog-dialog-layout">
              <div className="catalog-gallery">
                <button
                  type="button"
                  className="catalog-preview"
                  aria-label={large ? "Thu nhỏ ảnh" : "Phóng to ảnh"}
                  aria-pressed={large}
                  data-illustration={photo.illustration}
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
                        <Image
                          src={p.src}
                          width={80}
                          height={60}
                          alt=""
                          unoptimized
                        />
                        <span>{p.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {!large && (
                <section
                  className="catalog-part-information"
                  aria-label="Thông tin linh kiện"
                >
                  <table aria-label="Nhận biết và cách dùng">
                    <thead>
                      <tr>
                        <th scope="col">Thông tin</th>
                        <th scope="col">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.details.slice(1).map(({ label, value }) => (
                        <tr
                          key={label}
                          className={
                            label === "An toàn" || label === "Trước khi nối"
                              ? "is-caution"
                              : undefined
                          }
                        >
                          <th scope="row">{label}</th>
                          <td>{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <aside className="catalog-part-tip">
                    <strong>Em thử nhé</strong>
                    <p>{tips[selected.id]}</p>
                  </aside>
                </section>
              )}
            </div>
            <footer className="catalog-dialog-footer">
              <div>
                <BookOpen aria-hidden="true" />
                <span>
                  <small>Thực hành cùng linh kiện</small>
                  <strong>{related[selected.id].label}</strong>
                </span>
              </div>
              <Link
                href={
                  mentor
                    ? "/formentor?lesson=" + related[selected.id].id
                    : courseUrl({ lesson: related[selected.id].id })
                }
                className="catalog-next-button"
              >
                Mở bài học <ArrowRight aria-hidden="true" />
              </Link>
            </footer>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}
