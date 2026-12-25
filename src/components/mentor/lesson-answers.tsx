"use client";
import { trackEvent } from "@/components/visit-tracker";
import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  FolderOpen,
  Layers,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import type { Lesson } from "../microbit/lessons";
import { extraAnswers } from "./teaching-data";
import type { Exercise } from "@/lib/admin/model";
import { practiceSessions } from "../microbit/course";
import {
  getExerciseArtwork,
  getExtensionArtwork,
} from "../microbit/practice-artwork";

type AnswerDetail = {
  category: string;
  title: string;
  task: string;
  solution: string;
  expected?: string;
  test: string;
  image?: string;
};
const lessonSessions: Record<string, string> = {
  ketnoi: "01",
  den: "04",
  mua: "07",
  hongngoai: "07",
  sieum: "07",
};
export function MentorAnswers({
  lesson,
  exercises,
}: {
  lesson: Lesson | null;
  exercises: Exercise[];
}) {
  const [session, setSession] = useState(
    () => lessonSessions[lesson?.id ?? ""] ?? "01",
  );
  const [selected, setSelected] = useState<AnswerDetail | null>(null);
  const [imageExpanded, setImageExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const extensions = lesson ? (extraAnswers[lesson.id] ?? []) : [];
  const currentSession = practiceSessions.find((item) => item.n === session);
  useLayoutEffect(() => {
    // Commit the selected answer before the browser measures and opens the dialog.
    if (selected && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [selected]);
  function open(answer: AnswerDetail) {
    trackEvent("Xem đáp án");
    setImageExpanded(false);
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
            const image = getExtensionArtwork(lesson?.id ?? "", i);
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
                    unoptimized
                    src={image}
                    alt=""
                    width={240}
                    height={160}
                    sizes="120px"
                  />
                </span>
                <span>{item.title}</span>
                <span className="answers-extension-arrow" aria-hidden="true">
                  <ChevronRight />
                </span>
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
              {practiceSessions.map((item) => (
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
              const image = getExerciseArtwork(item.id, item.kit);
              return (
                <article className="answers-library-card" key={item.id}>
                  <span className="answers-library-visual">
                    <Image
                      unoptimized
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
        data-image-expanded={imageExpanded}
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
          {selected?.image && (
            <div className="answer-detail-header-art" aria-hidden="true">
              <Image
                unoptimized
                src={selected.image}
                alt=""
                width={640}
                height={480}
                sizes="320px"
                loading="eager"
              />
            </div>
          )}
          <div className="answer-detail-heading">
            <div>
              <p className="answer-detail-eyebrow">
                <BookOpen aria-hidden="true" /> Đáp án tham khảo
              </p>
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
        <div
          className="answer-detail-content"
          data-has-image={Boolean(selected?.image)}
        >
          {selected?.image && (
            <>
              <div className="answer-detail-body-art" aria-hidden="true">
                <Image
                  unoptimized
                  src={selected.image}
                  alt=""
                  fill
                  sizes="100vw"
                  loading="eager"
                />
              </div>
              <div className="answer-detail-visual">
                <Image
                  unoptimized
                  src={selected.image}
                  alt={selected.title}
                  width={960}
                  height={640}
                  sizes="(max-width: 900px) 90vw, 52vw"
                  loading="eager"
                />
                <button
                  type="button"
                  className="answer-detail-zoom"
                  aria-pressed={imageExpanded}
                  onClick={() => setImageExpanded((value) => !value)}
                >
                  {imageExpanded ? (
                    <Minimize2 aria-hidden="true" />
                  ) : (
                    <Maximize2 aria-hidden="true" />
                  )}
                  {imageExpanded ? "Thu nhỏ" : "Phóng to"}
                </button>
              </div>
            </>
          )}
          <div className="answer-detail-steps">
            {selected && (
              <table aria-label="Nội dung đáp án">
                <thead>
                  <tr>
                    <th scope="col">Thông tin</th>
                    <th scope="col">Chi tiết</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Đề bài", selected.task],
                    ["Gợi ý giải", selected.solution],
                    ...(selected.expected
                      ? [["Kết quả mong muốn", selected.expected]]
                      : []),
                    [
                      selected.expected
                        ? "Cách kiểm thử"
                        : "Kết quả và kiểm thử",
                      selected.test,
                    ],
                  ].map(([title, text]) => (
                    <tr key={title}>
                      <th scope="row">{title}</th>
                      <td>{text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <footer>
          <span className="answer-detail-footer-label">
            <BookOpen aria-hidden="true" />
            Thư viện luyện tập
          </span>
          <button type="button" onClick={() => dialog.current?.close()}>
            Đóng
          </button>
        </footer>
      </dialog>
    </section>
  );
}
