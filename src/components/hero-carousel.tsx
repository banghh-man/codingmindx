"use client";

import { useRef, useState } from "react";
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
  const [active, setActive] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (direction: number) =>
    setActive((index) => (index + direction + names.length) % names.length);

  return (
    <div
      className="hero-visual hero-carousel"
      data-module={active !== 0}
      role="region"
      aria-roledescription="trình chiếu"
      aria-label="Khám phá micro:bit và các linh kiện"
      tabIndex={0}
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
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
            move(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <div
          className="hero-carousel-track"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          <div
            className="hero-slide hero-slide-microbit"
            role="group"
            aria-roledescription="ảnh"
            aria-label="1 trên 5: micro:bit V2"
            aria-hidden={active !== 0}
          >
            <div className="visual-grid" />
            <div className="visual-topline">
              <span>MICRO:BIT V2</span>
            </div>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <span className="visual-spark spark-one">✳</span>
            <span className="visual-spark spark-two">+</span>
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
              className="hero-slide"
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
                <span className="hero-module-label">{name}</span>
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
        </div>
      </div>
      <span
        className="hero-carousel-status"
        aria-live="polite"
        aria-atomic="true"
      >
        Ảnh {active + 1} trên {names.length}: {names[active]}
      </span>
    </div>
  );
}
