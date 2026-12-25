"use client";
import { trackEvent } from "@/components/visit-tracker";
import { useId, useLayoutEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  FileText,
  Link2,
  MessageSquare,
  Info,
} from "lucide-react";
import { ZaloPreview, copyZaloMessage } from "./zalo-preview";
import plan from "./lesson-plan.json";
import { zaloLessonFocus } from "./zalo-lesson-focus";
import { SiClassPicker } from "./si-class-picker";
import type { SiClass } from "@/lib/lms/class-types";
type Draft = {
  summary?: string;
  goals?: string;
  slide?: string;
  review?: string;
  comments?: string;
  questions?: string;
  next?: string;
  reminders?: string;
};
export function ZaloComposer({ teacherName }: { teacherName: string }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLTextAreaElement>(null);
  const focusCommentEnd = useRef(false);
  const tabId = useId();
  const [editorTab, setEditorTab] = useState<"content" | "feedback">("content");
  const [index, setIndex] = useState(0);
  const [teacher, setTeacher] = useState(teacherName);
  const [selectedClass, setSelectedClass] = useState<SiClass | null>(null);
  const className = selectedClass?.name ?? "";
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [status, setStatus] = useState("");
  const copied = status.startsWith("Đã");
  const lesson = plan.lessons[index];
  const focus = zaloLessonFocus[lesson.number];
  const draftKey = `${selectedClass?.id ?? "unassigned"}/${index}`;
  const draft = drafts[draftKey] ?? {};
  useLayoutEffect(() => {
    if (!focusCommentEnd.current) return;
    focusCommentEnd.current = false;
    const field = feedbackRef.current;
    field?.focus({ preventScroll: true });
    if (field) field.setSelectionRange(field.value.length, field.value.length);
  }, [draft.comments]);
  function change(key: keyof Draft, value: string) {
    setDrafts({ ...drafts, [draftKey]: { ...draft, [key]: value } });
    setStatus("");
  }
  const summary =
    draft.summary ?? focus.summary.map((s) => "- " + s).join("\n");
  const goals = draft.goals ?? focus.goals.map((s) => "- " + s).join("\n");
  const questions = draft.questions ?? focus.questions.join("\n");
  const next =
    draft.next ??
    plan.lessons[index + 1]?.title ??
    "Tổng kết và vận dụng kiến thức đã học.";
  const reminders =
    draft.reminders ??
    "- Ôn lại nội dung buổi học.\n- Hoàn thành bài luyện tập được giáo viên giao.";
  function addCommentHeading(heading: string) {
    const comments = draft.comments ?? "";
    if (!comments.includes(heading)) {
      focusCommentEnd.current = true;
      change(
        "comments",
        comments.trimEnd() + (comments.trim() ? "\n\n" : "") + heading + ":\n",
      );
    } else {
      const field = feedbackRef.current;
      field?.focus({ preventScroll: true });
      if (field)
        field.setSelectionRange(field.value.length, field.value.length);
    }
  }
  const message = [
    "Xin chào quý phụ huynh!",
    "Em là " +
      (teacher.trim() || "[Tên giáo viên]") +
      ", giáo viên chủ nhiệm" +
      (className.trim() ? " lớp " + className.trim() : " của lớp") +
      ", xin phép gửi nội dung sau buổi " +
      String(lesson.number).padStart(2, "0") +
      " để quý phụ huynh cùng theo dõi:",
    "1. Nội dung buổi học: " + lesson.title,
    summary,
    "2. Mục tiêu:",
    goals,
    "3. Nhận xét chung:",
    draft.comments?.trim() || "[Giáo viên bổ sung nhận xét lớp học]",
    "4. Tài liệu và ôn tập:",
    ...(draft.slide?.trim() ? ["Slide buổi học:", draft.slide.trim()] : []),
    ...(draft.review?.trim()
      ? ["Tài liệu ôn lại kiến thức buổi học:", draft.review.trim()]
      : []),
    "Câu hỏi ôn tập cùng con:",
    questions
      .split("\n")
      .filter(Boolean)
      .map((s) => "- " + s.replace(/^[-•]\s*/, ""))
      .join("\n"),
    "5. Dặn dò:",
    reminders,
    "Bài học tiếp theo: " + next,
    "Cảm ơn quý phụ huynh đã đồng hành. Gia đình có thể liên hệ giáo viên khi cần hỗ trợ ạ!",
  ].join("\n");
  async function copy() {
    if (!teacher.trim()) {
      setStatus("Nhập tên giáo viên trước khi sao chép.");
      return;
    }
    const hasFeedback = (draft.comments ?? "").split("\n").some((line) => {
      const text = line
        .replace(/\*\*/g, "")
        .replace(/^[-•]\s*/, "")
        .trim();
      return (
        text &&
        text !== "-" &&
        !/^(Tư duy\s*\/\s*Kiến thức|Thái độ học tập|Điểm mạnh của lớp|Điểm cần cải thiện|Lời khuyên|Giải pháp(?: của giáo viên)?)\s*:?$/i.test(
          text,
        )
      );
    });
    if (!hasFeedback) {
      setEditorTab("feedback");
      requestAnimationFrame(() => feedbackRef.current?.focus());
      setStatus("Bổ sung nhận xét lớp học trước khi sao chép.");
      return;
    }
    for (const value of [draft.slide, draft.review])
      if (value?.trim()) {
        try {
          if (!["https:", "http:"].includes(new URL(value).protocol))
            throw Error();
        } catch {
          setStatus("Link tài liệu cần là địa chỉ http hoặc https hợp lệ.");
          return;
        }
      }
    try {
      const format = await copyZaloMessage(message, previewRef.current);
      trackEvent("Sao chép nhận xét Zalo");
      setStatus(
        format === "formatted"
          ? "Đã sao chép tin nhắn có định dạng."
          : "Đã sao chép nội dung gửi Zalo dạng văn bản.",
      );
    } catch {
      setStatus(
        "Chưa sao chép được. Chọn nội dung trong khung xem trước và sao chép thủ công.",
      );
    }
  }
  return (
    <section className="zalo-workspace">
      <header className="zalo-page-heading">
        <div>
          <h2>Nội dung gửi Zalo</h2>
          <p>
            Chỉnh nội dung bên trái, xem tin nhắn và sao chép để gửi phụ huynh.
          </p>
        </div>
        <span className="zalo-session-tag">
          Buổi {String(lesson.number).padStart(2, "0")}
        </span>
      </header>
      <section className="zalo-information-bar" aria-label="Thông tin buổi học">
        <label>
          <span>Buổi học</span>
          <select
            aria-label="Buổi học trong lesson plan"
            value={index}
            onChange={(e) => {
              setIndex(Number(e.target.value));
              setStatus("");
            }}
          >
            {plan.lessons.map((item, i) => (
              <option key={item.number} value={i}>
                Buổi {String(item.number).padStart(2, "0")} · {item.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>
            Giáo viên <small>*</small>
          </span>
          <input
            aria-label="Tên giáo viên"
            value={teacher}
            onChange={(e) => {
              setTeacher(e.target.value);
              setStatus("");
            }}
            placeholder="Tên giáo viên"
          />
        </label>
        <SiClassPicker
          value={selectedClass}
          onChange={(value) => {
            setSelectedClass(value);
            setStatus("");
          }}
        />
      </section>
      <div className="zalo-composer-grid">
        <section className="zalo-editor" aria-label="Soạn nội dung tin nhắn">
          <header className="zalo-editor-heading">
            <h3>
              <FileText size={18} aria-hidden="true" />
              Soạn nội dung
            </h3>
            <span>Có thể chỉnh sửa</span>
          </header>
          <div
            className="zalo-editor-tabs"
            role="tablist"
            aria-label="Phần nội dung tin nhắn"
          >
            {(
              [
                ["content", "Nội dung bài học"],
                ["feedback", "Nhận xét & dặn dò"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={tabId + "-" + id + "-tab"}
                aria-controls={tabId + "-" + id + "-panel"}
                aria-selected={editorTab === id}
                tabIndex={editorTab === id ? 0 : -1}
                onClick={() => setEditorTab(id)}
                onKeyDown={(e) => {
                  if (
                    !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                  )
                    return;
                  e.preventDefault();
                  const next =
                    e.key === "Home"
                      ? "content"
                      : e.key === "End"
                        ? "feedback"
                        : editorTab === "content"
                          ? "feedback"
                          : "content";
                  setEditorTab(next);
                  document.getElementById(tabId + "-" + next + "-tab")?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className="zalo-editor-panel"
            id={tabId + "-content-panel"}
            role="tabpanel"
            aria-labelledby={tabId + "-content-tab"}
            hidden={editorTab !== "content"}
          >
            <p className="zalo-field-hint">
              <BookOpen size={15} aria-hidden="true" />
              Mỗi phần giữ 2 ý trọng tâm. Điều chỉnh theo buổi thực dạy.
            </p>
            <label>
              <span>Tóm tắt buổi học</span>
              <textarea
                aria-label="Tóm tắt buổi học"
                rows={5}
                value={summary}
                onChange={(e) => change("summary", e.target.value)}
              />
            </label>
            <label>
              <span>Mục tiêu</span>
              <textarea
                aria-label="Mục tiêu"
                rows={4}
                value={goals}
                onChange={(e) => change("goals", e.target.value)}
              />
            </label>
            <label>
              <span>Câu hỏi ôn tập cùng phụ huynh</span>
              <textarea
                aria-label="Câu hỏi ôn tập cùng phụ huynh"
                rows={3}
                value={questions}
                onChange={(e) => change("questions", e.target.value)}
              />
            </label>
            <label>
              <span>Bài học tiếp theo</span>
              <input
                aria-label="Bài học tiếp theo"
                value={next}
                onChange={(e) => change("next", e.target.value)}
              />
            </label>
            <p className="zalo-source-note">Nguồn: {plan.source}</p>
          </div>
          <div
            className="zalo-editor-panel"
            id={tabId + "-feedback-panel"}
            role="tabpanel"
            aria-labelledby={tabId + "-feedback-tab"}
            hidden={editorTab !== "feedback"}
          >
            <label>
              <span>
                Nhận xét lớp học <small>*</small>
              </span>
              <textarea
                ref={feedbackRef}
                aria-label="Nhận xét lớp học"
                rows={7}
                value={draft.comments ?? ""}
                onChange={(e) => change("comments", e.target.value)}
                placeholder="Ghi nhận xét thực tế về kiến thức, thái độ học tập và điều cần luyện thêm của lớp…"
              />
            </label>
            <div
              className="zalo-comment-helpers"
              aria-label="Chèn tiêu đề nhận xét"
            >
              {["Tư duy / Kiến thức", "Thái độ học tập"].map((heading) => (
                <button
                  key={heading}
                  type="button"
                  onClick={() => addCommentHeading(heading)}
                >
                  {heading}
                </button>
              ))}
            </div>
            <p className="zalo-field-hint">
              Mỗi mục nên có 1–2 ý ngắn, dựa trên quan sát thực tế của giáo
              viên.
            </p>
            <label className="zalo-reminders-field">
              <span>Dặn dò</span>
              <textarea
                aria-label="Dặn dò"
                rows={3}
                value={reminders}
                onChange={(event) => change("reminders", event.target.value)}
              />
            </label>
            <div className="zalo-resource-heading">
              <Link2 size={16} aria-hidden="true" />
              <h4>Tài liệu đính kèm</h4>
              <span>Tùy chọn</span>
            </div>
            <label>
              <span>Slide buổi học</span>
              <input
                aria-label="Slide buổi học"
                type="url"
                value={draft.slide ?? ""}
                onChange={(e) => change("slide", e.target.value)}
                placeholder="https://…"
              />
            </label>
            <label>
              <span>Tài liệu ôn lại kiến thức</span>
              <input
                aria-label="Tài liệu ôn lại kiến thức"
                type="url"
                value={draft.review ?? ""}
                onChange={(e) => change("review", e.target.value)}
                placeholder="https://…"
              />
            </label>
            <p className="zalo-field-hint">
              Link để trống sẽ không xuất hiện trong tin nhắn.
            </p>
          </div>
        </section>
        <aside className="zalo-preview-pane" aria-label="Xem trước tin nhắn">
          <header className="zalo-preview-heading">
            <div>
              <span className="zalo-preview-icon">
                <MessageSquare size={20} aria-hidden="true" />
              </span>
              <div>
                <h3>Tin nhắn gửi phụ huynh</h3>
                <p>Buổi {String(lesson.number).padStart(2, "0")} · Xem trước</p>
              </div>
            </div>
            <button
              type="button"
              className="zalo-copy-secondary"
              onClick={copy}
            >
              {copied ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              {copied ? "Đã sao chép" : "Sao chép"}
            </button>
          </header>
          <div className="zalo-preview-body">
            <ZaloPreview message={message} previewRef={previewRef} />
          </div>
          <footer className="zalo-preview-footer">
            <p
              role="status"
              className={
                status.startsWith("Đã")
                  ? "zalo-status-success"
                  : "zalo-status-note"
              }
            >
              {status}
            </p>
            <p>
              <Info size={14} aria-hidden="true" />
              Tin nhắn chỉ được sao chép, không tự gửi đến Zalo.
            </p>
          </footer>
        </aside>
      </div>
    </section>
  );
}
