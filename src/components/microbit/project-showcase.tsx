import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Globe2,
  Pause,
  Play,
} from "lucide-react";

const projects = [
  [
    "vn31",
    "Việt Nam",
    "Khu vườn",
    "xanh",
    "Học sinh dùng micro:bit và mạch mở rộng REKA:BIT để theo dõi độ ẩm, nhiệt độ đất và điều khiển máy bơm tưới cây.",
    "Học sinh Việt Nam giới thiệu mô hình Khu vườn xanh có mái che và màn hình cảm biến",
    "2025/green-garden",
  ],
  [
    "vn10",
    "Việt Nam",
    "Ngôi nhà",
    "cảnh báo lũ",
    "Mô hình theo dõi ba mức nước. Khi nước vượt ngưỡng cao nhất, micro:bit phát tín hiệu SOS bằng âm thanh.",
    "Học sinh trình bày mô hình nhà màu vàng có hệ thống cảnh báo mực nước",
    "2025/water-level-warning-house-using-microbit",
  ],
  [
    "vn40",
    "Việt Nam",
    "Thùng rác",
    "thông minh",
    "Ba ngăn riêng cho rác hữu cơ, vô cơ và tái chế. Nhóm học sinh lập trình micro:bit điều khiển động cơ servo để đóng mở nắp.",
    "Học sinh Việt Nam trình bày ba ngăn phân loại rác khác màu",
    "2025/smart-bin-for-waste-sorting",
  ],
  [
    "vn21",
    "Việt Nam",
    "Vòng tay",
    "bình an",
    "Nhóm học sinh kết nối cảm biến nhịp tim với micro:bit, thử nghiệm cách gửi cảnh báo đến gia đình khi trẻ cần hỗ trợ.",
    "Học sinh đeo và giới thiệu nguyên mẫu vòng tay Bình an",
    "2025/peaceful-bracelet",
  ],
  [
    "sound",
    "Hồng Kông",
    "Lắng nghe bằng",
    "xúc giác",
    "Khi nhận ra âm thanh như tiếng chuông cửa, micro:bit bật đèn và làm động cơ rung để báo cho người khiếm thính.",
    "Mô hình Wish to Hear the Sound với gấu bông, điện thoại và bo micro:bit",
    "2024/wish-to-hear-the-sound",
  ],
  [
    "safelink",
    "Đài Loan",
    "Công trường",
    "an toàn",
    "SafeLink kết hợp cảm biến, AI và liên lạc không dây để phát hiện nguy hiểm, rồi gửi cảnh báo đến người quản lý.",
    "Sa bàn công trường SafeLink với cảm biến và đèn cảnh báo",
    "2026/safelink-smart-industrial-safety-joint-defense-system",
  ],
  [
    "meca",
    "Uruguay",
    "Robot phân loại",
    "rác tái chế",
    "Nicolás và Matías dùng camera và trí tuệ nhân tạo để giúp cánh tay MecaArm:bit nhận biết túi, chai và lon.",
    "Cánh tay MecaArm:bit với bộ kẹp và dây điều khiển",
    "2024/mecaarmbit",
  ],
  [
    "terra",
    "Malaysia",
    "Cảnh báo",
    "sạt lở",
    "Terra Guard dùng gia tốc kế để phát hiện chuyển động của đất và cảm biến nhiệt độ để theo dõi nguy cơ cháy rừng.",
    "Học sinh thử nghiệm hộp cảm biến Terra Guard trên sườn đất",
    "2024/terra-guard",
  ],
  [
    "arm",
    "Canada",
    "Cánh tay",
    "robot",
    "Học sinh lập trình micro:bit để đóng mở kẹp, nhấc đồ vật nhỏ và thậm chí chạm tay với người thật.",
    "Cánh tay robot lắp từ các thanh ghép chạm nắm tay người thử nghiệm",
    "2025/robotic-arm",
  ],
  [
    "water",
    "Hồng Kông",
    "Thu gom",
    "nước mưa",
    "Nhóm học sinh thiết kế mô hình tòa nhà thu nước mưa và nước ngưng tụ để tận dụng nguồn nước thường bị bỏ phí.",
    "Mô hình tòa nhà thu nước với bể chứa, bo mạch và khay cây",
    "2026/clear-water-collection-system",
  ],
  [
    "waste",
    "Brazil",
    "Robot giám sát",
    "rác thải",
    "Học sinh tận dụng chai nhựa và lập trình micro:bit để điều khiển robot từ xa bằng sóng vô tuyến.",
    "Robot Waste Monitor lắp bằng chai nhựa, động cơ và bo micro:bit",
    "2025/waste-monitor-robot",
  ],
] as const;

export function ProjectShowcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(false);
  const start = useRef<number | null>(null);
  const [image, place, title, accent, description, alt, path] = projects[index];
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!playing || hover) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % projects.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [playing, hover]);
  function select(i: number) {
    setPlaying(false);
    setIndex((i + projects.length) % projects.length);
  }
  return (
    <header
      className="project-banner"
      aria-label="Sáng chế của học sinh thế giới"
      aria-roledescription="Trình chiếu"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") select(index - 1);
        if (e.key === "ArrowRight") select(index + 1);
        if (e.key === "Tab") setPlaying(false);
      }}
      onTouchStart={(e) => {
        start.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (start.current === null) return;
        const delta = e.changedTouches[0].clientX - start.current;
        if (Math.abs(delta) > 55) select(index + (delta < 0 ? 1 : -1));
        start.current = null;
      }}
    >
      <div className="showcase-copy">
        <h1>
          <Globe2 size={18} /> Dự án thực tế <span>/</span> <b>{place}</b>
        </h1>
        <div
          key={image}
          className="showcase-story"
          aria-live={playing ? "off" : "polite"}
        >
          <h2>
            {title} <em>{accent}</em>
          </h2>
          <p>{description}</p>
          <a
            href={
              "https://microbit.org/about/impact/do-your-bit/projects/" +
              path +
              "/"
            }
            target="_blank"
            rel="noreferrer"
          >
            Xem dự án trên do your :bit <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="slide-tools">
          <button aria-label="Dự án trước" onClick={() => select(index - 1)}>
            <ArrowLeft />
          </button>
          <button
            aria-label="Dự án tiếp theo"
            onClick={() => select(index + 1)}
          >
            <ArrowRight />
          </button>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <span>/ {String(projects.length).padStart(2, "0")}</span>
          <div className="slide-bars">
            {projects.map(([id, , lead, end], i) => (
              <button
                key={id}
                aria-label={lead + " " + end}
                aria-current={index === i ? true : undefined}
                onClick={() => select(i)}
              />
            ))}
          </div>

          <button
            aria-label={
              playing ? "Tạm dừng trình chiếu" : "Tự động chuyển dự án"
            }
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
        </div>
      </div>
      <div
        className="showcase-photo"
        data-project={image}
        key={image}
        style={{ backgroundImage: "url(/microbit/project-" + image + ".webp)" }}
      >
        <Image
          src={"/microbit/project-" + image + ".webp"}
          alt={alt}
          fill
          unoptimized
          loading="eager"
        />
      </div>
    </header>
  );
}
