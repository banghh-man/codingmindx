import { TriangleAlert } from "lucide-react";
import type { Lesson } from "./lessons";

function MicrobitCoachIcon() {
  const face = ["01010", "11111", "11111", "01110", "00100"];
  return (
    <svg
      className="microbit-coach-icon"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="31" fill="#fff0f4" stroke="#f6c6d2" />
      <rect x="10" y="12" width="44" height="40" rx="7" fill="#1d2639" />
      <path d="M17 12h13L10 31V19a7 7 0 0 1 7-7Z" fill="#f31249" />
      <rect
        x="27"
        y="16"
        width="12"
        height="6"
        rx="3"
        stroke="#ffd255"
        strokeWidth="2"
      />
      <circle cx="31" cy="19" r="1" fill="#ffd255" />
      <circle cx="35" cy="19" r="1" fill="#ffd255" />
      {[14, 44].map((x) => (
        <g key={x}>
          <rect x={x} y="29" width="6" height="7" rx="1.5" fill="#cbd3df" />
          <circle cx={x + 3} cy="32.5" r="1.8" fill="#1d2639" />
        </g>
      ))}
      {face.flatMap((row, y) =>
        [...row].map((bit, x) => (
          <rect
            key={`${x}-${y}`}
            x={24 + x * 3.5}
            y={26 + y * 3.5}
            width="2.3"
            height="2.3"
            rx=".5"
            fill={bit === "1" ? "#ff4569" : "#3b3446"}
          />
        )),
      )}
      <path d="M10 45h44v1a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6v-1Z" fill="#ffd255" />
      {[16, 24, 32, 40, 48].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="47"
          r="2.3"
          fill="#1d2639"
          stroke="#ffd255"
        />
      ))}
    </svg>
  );
}

export function LessonCoach({
  lesson,
  step,
}: {
  lesson: Lesson;
  step: number;
}) {
  const current = lesson.steps[step];
  return (
    <section
      className="lesson-coach"
      aria-label="Hướng dẫn lắp ráp"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="lesson-coach-profile">
        <MicrobitCoachIcon />
        <div>
          <strong>Trợ lý micro:bit</strong>
          <span>
            Bước {step + 1}/{lesson.steps.length}
          </span>
        </div>
      </div>
      <div className="lesson-coach-bubble">
        <h3>{current.title}</h3>
        <p>{current.text}</p>
        <div className="lesson-coach-note">
          <TriangleAlert aria-hidden="true" />
          <p>
            <strong>Lưu ý</strong>
            {current.check}
          </p>
        </div>
      </div>
    </section>
  );
}
