"use client";

import { Play, Pause } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import rain from "../../public/microbit/hero-rain-v1.png";
import ultrasonic from "../../public/microbit/hero-ultrasonic-v1.png";
import traffic from "../../public/microbit/hero-traffic-v1.png";
import infrared from "../../public/microbit/hero-infrared-v1.png";

const modules = [
  { name: "Cảm biến mưa", image: rain, kind: "rain" },
  { name: "Cảm biến siêu âm", image: ultrasonic, kind: "ultrasonic" },
  { name: "Đèn giao thông", image: traffic, kind: "traffic" },
  { name: "Cảm biến hồng ngoại", image: infrared, kind: "infrared" },
];
const names = ["micro:bit V2", ...modules.map((module) => module.name)];

export default function HeroCarousel() {
  const [{ active, previous }, setSlide] = useState({ active: 0, previous: -1 });
  function setActive(target: number | ((index: number) => number)) {
    setSlide((state) => {
      const next = typeof target === "function" ? target(state.active) : target;
      return next === state.active ? state : { active: next, previous: state.active };
    });
  }
  function slideClass(index: number) {
    if (previous === -1) return "hero-slide";
    if (index === active) return "hero-slide is-entering";
    if (index === previous) return "hero-slide is-leaving";
    return "hero-slide";
  }
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!playing || hovered) return;
    const timer = setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % names.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [playing, hovered]);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (direction: number) =>
    setActive((index) => (index + direction + names.length) % names.length);

  return (
    <div
      className="hero-visual hero-carousel"
      role="region"
      aria-roledescription="trình chiếu"
      aria-label="Khám phá micro:bit và các linh kiện"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (!e.target.closest(".hero-playback")) setPlaying(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
        if (event.key === "Home") {
          event.preventDefault();
          setActive(0);
        }
        if (event.key === "End") {
          event.preventDefault();
          setActive(names.length - 1);
        }
      }}
    >
      <div
        className="hero-carousel-viewport"
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          if (!event.isPrimary || event.button !== 0) return;
          start.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (!start.current) return;
          const dx = event.clientX - start.current.x;
          const dy = event.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            setPlaying(false);
            move(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <div className="hero-carousel-frame">
          <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
            <clipPath id="ribbon-wave" clipPathUnits="objectBoundingBox">
              <path d="M0 0H1V.29C.89 .43 .99 .51 .96 .7V1H0V.64C.16 .49 -.045 .43 .05 .24Z" />
            </clipPath>
            <clipPath id="ribbon-curl" clipPathUnits="objectBoundingBox">
              <path d="M0 0H1V.32C.99 .47 .88 .53 .98 .65V1H0V.58C.012 .48 .13 .37 .013 .24Z" />
            </clipPath>
            <clipPath id="ribbon-tip" clipPathUnits="objectBoundingBox">
              <path d="M0 0H1V.24Q.89 .43 .995 .54V1H0Z" />
            </clipPath>
            <filter id="hero-cutout" colorInterpolationFilters="sRGB">
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -2 -4 -4 8.8 0" />
            </filter>
          </svg>
          <div className="visual-grid" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <span className="visual-spark spark-one">✳</span>
          <span className="visual-spark spark-two">+</span>
          <div className="visual-topline">
            <span>{active === 0 ? "SCRATCH · MICRO:BIT V2" : names[active].toLocaleUpperCase("vi")}</span>
          </div>
          <div className={slideClass(0)} aria-hidden={active !== 0}>
            <Image
              className="hero-board"
              src="/microbit/hero-ribbon-5x5-soft-v3.png"
              width={1536}
              height={1024}
              alt="Bo mạch micro:bit với ma trận 5 × 5 LED hiển thị trái tim đỏ và dải lụa đỏ uốn lượn"
              priority
              unoptimized
              draggable={false}
            />
          </div>
          {modules.map(({ name, image, kind }, index) => (
            <div
              className={slideClass(index + 1)}
              key={name}
              role="group"
              aria-roledescription="ảnh"
              aria-label={`${index + 2} trên 5: ${name}`}
              aria-hidden={active !== index + 1}
            >
              <div className={`hero-module-artwork hero-module-${kind}`}>
                <Image
                  className="hero-slide-image"
                  src={image}
                  alt={`${name} trên dải lụa đỏ`}
                  fill
                  sizes="(max-width: 900px) 100vw, 55vw"
                  loading="eager"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="hero-pagination" role="group" aria-label="Chọn ảnh">
          {names.map((name, index) => (
            <button
              key={name}
              type="button"
              aria-label={`Xem ảnh ${index + 1}: ${name}`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            />
          ))}
          <button
            className="hero-playback"
            aria-label={playing ? "Tạm dừng trình chiếu" : "Tự động chuyển ảnh"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
      </div>
      <span
        className="hero-carousel-status"
        aria-live={playing ? "off" : "polite"}
        aria-atomic="true"
      >
        Ảnh {active + 1} trên {names.length}: {names[active]}
      </span>
    </div>
  );
}
