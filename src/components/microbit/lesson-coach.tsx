"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { TriangleAlert } from "lucide-react";
import Image from "next/image";
import type { Lesson } from "./lessons";

const motionPreference = "(prefers-reduced-motion: reduce)";
const turnDuration = 1240;
function subscribeMotionPreference(listener: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function LessonCoach({
  lesson,
  step,
}: {
  lesson: Lesson;
  step: number;
}) {
  const [open, setOpen] = useState(true);
  const [turn, setTurn] = useState(0);
  const [playing, setPlaying] = useState(false);
  const turnTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(turnTimer.current), []);
  const reducedMotion = useSyncExternalStore(
    subscribeMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => true,
  );
  const avatar = reducedMotion
    ? "/microbit/mibot-idle-v1.webp"
    : playing
      ? `/microbit/mibot-turn-${open ? "right" : "left"}-v1.webp?play=${turn}`
      : "/microbit/mibot-idle-animated-v1.webp";
  const dialogId = useId();
  const current = lesson.steps[step];
  return (
    <section
      className="lesson-coach"
      data-open={open}
      aria-label="MIBOT · Hướng dẫn lắp ráp"
      aria-live="polite"
      aria-atomic="true"
    >
      <button
        className="lesson-coach-profile"
        type="button"
        aria-label={open ? "Thu gọn hướng dẫn MIBOT" : "Mở hướng dẫn MIBOT"}
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={() => {
          window.clearTimeout(turnTimer.current);
          setOpen((value) => !value);
          setTurn((value) => value + 1);
          setPlaying(!reducedMotion);
        }}
      >
        <Image
          key={avatar}
          className="lesson-coach-avatar"
          src={avatar}
          width={54}
          height={54}
          alt=""
          unoptimized
          priority
          onLoad={() => {
            if (playing && !reducedMotion) {
              window.clearTimeout(turnTimer.current);
              turnTimer.current = window.setTimeout(
                () => setPlaying(false),
                turnDuration,
              );
            }
          }}
        />
        <span className="lesson-coach-identity">
          <strong className="lesson-coach-name">MIBOT</strong>
          <span className="lesson-coach-step">
            Bước {step + 1}/{lesson.steps.length}
          </span>
        </span>
      </button>
      <div
        id={dialogId}
        className="lesson-coach-dialog"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="lesson-coach-dialog-inner">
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
        </div>
      </div>
    </section>
  );
}
