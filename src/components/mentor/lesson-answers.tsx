"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  FolderOpen,
  Layers,
  X,
} from "lucide-react";
import type { Lesson } from "../microbit/lessons";
import { extraAnswers } from "./teaching-data";
import type { Exercise } from "@/lib/admin/model";
import { course } from "../microbit/course";

type AnswerDetail = {
  category: string;
  title: string;
  task: string;
  solution: string;
  expected?: string;
  test: string;
  image?: string;
};
const practiceImages = [
  "/microbit/practice/two-buttons-v1.webp",
  "/microbit/practice/heartbeat-v1.webp",
  "/microbit/practice/dice-v1.webp",
  "/microbit/practice/expressions-v1.webp",
  "/microbit/practice/name-tag-v1.webp",
];
const kitImages: Record<string, string> = {
  board: "/catalog/covers/microbit-v2.webp",
  sensors: "/catalog/covers/microbit-v2.webp",
  traffic: "/catalog/covers/traffic-v2.webp",
  rain: "/catalog/covers/rain-v2.webp",
  sonar: "/microbit/practice/distance-ruler-v1.webp",
  smart: "/microbit/practice/distance-alert-v1.webp",
  parking: "/microbit/practice/distance-alert-v1.webp",
};
const extensionImages: Record<string, string[]> = {
  ketnoi: [practiceImages[0], practiceImages[3]],
  den: [kitImages.traffic, kitImages.traffic],
  mua: [kitImages.rain, kitImages.rain],
  hongngoai: [
    "/catalog/covers/infrared-v2.webp",
    "/catalog/covers/infrared-v2.webp",
  ],
  sieum: [
    "/microbit/practice/distance-ruler-v1.webp",
    "/microbit/practice/distance-alert-v1.webp",
  ],
};

export function MentorAnswers({
  lesson,
  exercises,
}: {
  lesson: Lesson | null;
  exercises: Exercise[];
}) {
  const [session, setSession] = useState("01");
  const [selected, setSelected] = useState<AnswerDetail | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const extensions = lesson ? (extraAnswers[lesson.id] ?? []) : [];
  const currentSession = course.find((item) => item.n === session);
  useLayoutEffect(() => {
    // Commit the selected answer before the browser measures and opens the dialog.
    if (selected && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [selected]);
  function open(answer: AnswerDetail) {
    setSelected(answer);
  }
  return (
    <section className="mentor-answers answers-browser">
      <h2 className="sr-only">Thư viện luyện tập</h2>
      <section
        className="answers-practice"
        aria-labelledby="answers-practice-title"
      >
        <h3 id="answers-practice-title" className="answers-section-title">
          <Layers aria-hidden="true" />
          Luyện tập và mở rộng
        </h3>
        <div className="answers-extension-grid">
          {extensions.map((item, i) => {
            const image =
              extensionImages[lesson?.id ?? ""]?.[i] ?? kitImages.board;
            return (
              <button
                type="button"
                className="answers-extension-button"
                key={item.title}
                aria-haspopup="dialog"
                onClick={() =>
                  open({
                    ...item,
                    image,
                    category: "Luyện tập và mở rộng · " + lesson?.name,
                  })
                }
              >
                <span className="answers-extension-visual">
                  <Image
                    src={image}
                    alt=""
                    width={240}
                    height={160}
                    sizes="120px"
                  />
                </span>
                <span>{item.title}</span>
                <ChevronRight
                  className="answers-extension-arrow"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
        {!extensions.length && (
          <p>Chọn bài 01–05 để xem bài luyện tập và mở rộng tương ứng.</p>
        )}
      </section>
      <section
        className="answers-library"
        aria-labelledby="answers-library-title"
      >
        <div className="answers-library-heading">
          <h3 id="answers-library-title" className="answers-section-title">
            <FolderOpen aria-hidden="true" />
            Thư viện đáp án bài tập thêm
          </h3>
          <label>
            <span className="sr-only">Chọn buổi trong thư viện bài tập</span>
            <select
              aria-label="Chọn buổi trong thư viện bài tập"
              value={session}
              onChange={(e) => setSession(e.target.value)}
            >
              {course.map((item) => (
                <option value={item.n} key={item.n}>
                  Buổi {item.n} · {item.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="answers-library-grid">
          {exercises
            .filter((item) => item.session === session)
            .map((item) => {
              const image =
                session === "01"
                  ? (practiceImages[Number(item.id.split("-")[1])] ??
                    kitImages.board)
                  : (kitImages[item.kit] ?? kitImages.board);
              return (
                <article className="answers-library-card" key={item.id}>
                  <span className="answers-library-visual">
                    <Image
                      src={image}
                      alt=""
                      width={480}
                      height={320}
                      sizes="(max-width: 700px) 80vw, (max-width: 1250px) 30vw, 18vw"
                    />
                  </span>
                  <p className="answers-task-type">{item.category}</p>
                  <h4>{item.title}</h4>
                  <button
                    type="button"
                    aria-label={"Xem đáp án: " + item.title}
                    aria-haspopup="dialog"
                    onClick={() =>
                      open({
                        category:
                          "Buổi " +
                          session +
                          " · " +
                          currentSession?.title +
                          " · " +
                          item.category,
                        title: item.title,
                        image,
                        task: item.steps[0],
                        solution: item.steps[1],
                        test: item.steps[2],
                      })
                    }
                  >
                    Xem đáp án <ArrowRight aria-hidden="true" />
                  </button>
                </article>
              );
            })}
        </div>
      </section>
      <dialog
        ref={dialog}
        className="answer-detail-dialog"
        aria-labelledby="answer-detail-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const rect = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < rect.left ||
              event.clientX > rect.right ||
              event.clientY < rect.top ||
              event.clientY > rect.bottom
            )
              event.currentTarget.close();
          }
        }}
      >
        <header>
          <div className="answer-detail-heading">
            <span
              className={
                selected?.image
                  ? "answer-detail-thumbnail"
                  : "answer-detail-icon"
              }
              aria-hidden="true"
            >
              {selected?.image ? (
                <Image
                  src={selected.image}
                  alt=""
                  width={120}
                  height={80}
                  sizes="80px"
                />
              ) : (
                <BookOpen />
              )}
            </span>
            <div>
              <p className="answer-detail-eyebrow">Đáp án tham khảo</p>
              <h3 id="answer-detail-title">{selected?.title}</h3>
              <p className="answer-detail-category">{selected?.category}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng đáp án"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </header>
        <div className="answer-detail-content">
          {selected &&
            [
              ["Đề bài", selected.task],
              ["Gợi ý giải", selected.solution],
              ...(selected.expected
                ? [["Kết quả mong muốn", selected.expected]]
                : []),
              [
                selected.expected ? "Cách kiểm thử" : "Kết quả và kiểm thử",
                selected.test,
              ],
            ].map(([title, text], index) => (
              <section key={title}>
                <span className="answer-detail-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </div>
              </section>
            ))}
        </div>
        <footer>
          <button type="button" onClick={() => dialog.current?.close()}>
            Đóng
          </button>
        </footer>
      </dialog>
    </section>
  );
}
