"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Cat,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CodeXml,
  Copy,
  Download,
  ExternalLink,
  Info,
  Cable,
  CircuitBoard,
  ShieldAlert,
  ShieldCheck,
  Target,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { LearningBreadcrumb } from "./learning-breadcrumb";
import type { Lesson } from "./lessons";
import { lessonPresentations } from "./lesson-presentation";
import { LessonClasswork } from "./lesson-classwork";
import {
  lessonSafetyChecklists,
  readCheckedSafetyItems,
  writeCheckedSafetyItems,
  type SafetyRiskLevel,
} from "./safety-checklists";
import { SafetyChecklist } from "./safety-checklist";
import { recordChecklistCompleted } from "./student-telemetry";

const heart = ["01010", "11111", "11111", "01110", "00100"];
const happy = ["00000", "01010", "00000", "10001", "01110"];

function LessonCode({ code }: { code: string }) {
  return code
    .split(
      /\b(function|if|else|let|return|number|input|basic|pins|control|Button\.[AB]|IconNames\.\w+|DigitalPin\.\w+|PulseValue\.\w+|Math\.\w+|onButtonPressed|showIcon|forever|pause|digitalWritePin|digitalReadPin|pulseIn|waitMicros|showNumber|showString)\b/g,
    )
    .map((token, i) => {
      const kind = /^(function|if|else|let|return|number)$/.test(token)
        ? "keyword"
        : /^(Button\.|IconNames\.|DigitalPin\.|PulseValue\.|Math\.)/.test(token)
          ? "constant"
          : /^(onButtonPressed|showIcon|forever|pause|digitalWritePin|digitalReadPin|pulseIn|waitMicros|showNumber|showString)$/.test(
                token,
              )
            ? "method"
            : "plain";
      return (
        <span key={i} className={`intro-code-${kind}`}>
          {token}
        </span>
      );
    });
}

function LedPicture({
  smile = false,
  board = false,
}: {
  smile?: boolean;
  board?: boolean;
}) {
  const pattern = smile ? happy : heart;
  return (
    <svg
      viewBox={board ? "0 0 110 94" : "0 0 72 72"}
      className={board ? "intro-board-art" : "intro-led-picture"}
      role="img"
      aria-label={
        smile
          ? "Biểu tượng mặt cười trên lưới 5 × 5 LED"
          : "Biểu tượng trái tim trên lưới 5 × 5 LED"
      }
    >
      <rect
        x="1"
        y="1"
        width={board ? 108 : 70}
        height={board ? 92 : 70}
        rx="9"
        fill="#1d1c2b"
      />
      {board && (
        <>
          <path d="M10 1h27L1 33V10a9 9 0 0 1 9-9" fill="#ed1747" />
          <rect
            x="45"
            y="9"
            width="24"
            height="12"
            rx="6"
            fill="none"
            stroke="#ffd652"
            strokeWidth="3"
          />
          <circle cx="52" cy="15" r="1.7" fill="#ffd652" />
          <circle cx="61" cy="15" r="1.7" fill="#ffd652" />
          {[9, 86].map((x) => (
            <g key={x}>
              <rect x={x} y="42" width="15" height="15" rx="2" fill="#b8bcc7" />
              <circle cx={x + 7.5} cy="49.5" r="4.8" fill="#232330" />
            </g>
          ))}
          <path
            d="M3 81h104v4a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8Z"
            fill="#f6cb45"
          />
          {[12, 33, 55, 77, 98].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="82"
              r="6.5"
              fill="#21202c"
              stroke="#f6cb45"
              strokeWidth="2.5"
            />
          ))}
        </>
      )}
      {pattern.flatMap((row, y) =>
        [...row].map((bit, x) => (
          <rect
            key={`${y}-${x}`}
            x={(board ? 34 : 13) + x * (board ? 8.5 : 10)}
            y={(board ? 31 : 12) + y * (board ? 8.5 : 10)}
            width={board ? 6 : 7}
            height={board ? 6 : 7}
            rx="1"
            fill={bit === "1" ? "#ff3153" : "#402330"}
          />
        )),
      )}
    </svg>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="intro-note">
      <Info aria-hidden="true" />
      {children}
    </p>
  );
}

function LessonResults({ id }: { id: string }) {
  if (id === "den")
    return (
      <div className="lesson-result-figures lesson-traffic-results">
        {[
          { color: "#2acf70", index: 2, label: "Xanh · 10 giây" },
          { color: "#ffd342", index: 1, label: "Vàng · 5 giây" },
          { color: "#ff3d55", index: 0, label: "Đỏ · 10 giây" },
        ].map((state) => (
          <figure key={state.label}>
            <svg viewBox="0 0 65 108" role="img" aria-label={state.label}>
              <rect
                x="10"
                y="2"
                width="45"
                height="104"
                rx="18"
                fill="#242133"
              />
              {[0, 1, 2].map((i) => (
                <circle
                  key={i}
                  cx="32.5"
                  cy={22 + i * 32}
                  r="12"
                  fill={i === state.index ? state.color : "#454050"}
                />
              ))}
            </svg>
            <figcaption>{state.label}</figcaption>
          </figure>
        ))}
      </div>
    );
  if (id === "sieum")
    return (
      <div className="lesson-result-figures lesson-distance-results">
        <figure>
          <svg
            viewBox="0 0 220 100"
            role="img"
            aria-label="Ví dụ mô phỏng khoảng cách 20 cm"
          >
            <rect x="8" y="23" width="57" height="43" rx="6" fill="#2789d5" />
            <circle
              cx="23"
              cy="44"
              r="12"
              fill="#d5dfed"
              stroke="#57718d"
              strokeWidth="2"
            />
            <circle
              cx="49"
              cy="44"
              r="12"
              fill="#d5dfed"
              stroke="#57718d"
              strokeWidth="2"
            />
            <path
              d="M77 45h112m-104-7-8 7 8 7m96-14 8 7-8 7"
              stroke="#7554ba"
              strokeWidth="2.5"
              fill="none"
            />
            <rect x="194" y="17" width="11" height="56" rx="2" fill="#e7b379" />
            <text
              x="126"
              y="29"
              textAnchor="middle"
              fill="#4b3183"
              fontSize="18"
              fontWeight="700"
            >
              20 cm
            </text>
            <rect x="24" y="79" width="170" height="14" rx="3" fill="#ffe094" />
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                d={`M${32 + i * 10} 79v${i % 5 ? 5 : 9}`}
                stroke="#9a691f"
              />
            ))}
          </svg>
          <figcaption>Ví dụ mô phỏng · thử ở 10, 20 và 30 cm</figcaption>
        </figure>
      </div>
    );
  const states =
    id === "mua"
      ? ["Tấm dò khô", "Có nước trên tấm dò"]
      : ["Chưa phát IR", "Phát IR thử"];
  return (
    <div className="lesson-result-figures lesson-digital-results">
      {states.map((label, i) => (
        <figure key={label}>
          <svg
            viewBox="0 0 90 76"
            role="img"
            aria-label={`${label}: P0 giả lập bằng ${1 - i}`}
          >
            <rect x="3" y="2" width="84" height="72" rx="12" fill="#252038" />
            <text
              x="45"
              y="56"
              textAnchor="middle"
              fill="#ff3a62"
              fontFamily="Consolas,monospace"
              fontSize="53"
              fontWeight="700"
            >
              {1 - i}
            </text>
          </svg>
          <figcaption>{label}</figcaption>
        </figure>
      ))}
      <small>Trạng thái mô phỏng · đối chiếu ngưỡng module thật</small>
    </div>
  );
}

function ScratchReference({ labels }: { labels: [string, string] }) {
  return (
    <div
      className="scratch-reference"
      aria-label="Khối lệnh Scratch cho nút A và B"
    >
      {labels.map((label, index) => (
        <div className="scratch-reference-stack" key={label}>
          <div className="scratch-reference-event">
            <CircuitBoard aria-hidden="true" />
            khi nút <b>{index ? "B" : "A"} ▾</b> được ấn
          </div>
          <div className="scratch-reference-command">
            đổi phông nền thành <b>{label} ▾</b>
          </div>
        </div>
      ))}
    </div>
  );
}
function LessonProgram({
  lesson,
  safetyProgress,
  onJumpToSafety,
}: {
  lesson: Lesson;
  safetyProgress?: {
    checked: number;
    total: number;
    complete: boolean;
    riskLevel: SafetyRiskLevel;
  };
  onJumpToSafety?: () => void;
}) {
  const presentation = lessonPresentations[lesson.id];
  const intro = lesson.id === "ketnoi";
  const [scratch, setScratch] = useState(false);
  const scratchPreview = intro
    ? "/microbit/ketnoi-horizontal-v1.svg"
    : `/microbit/${lesson.id}.svg`;
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(lesson.code);
      setMessage("Đã sao chép mã.");
    } catch {
      setMessage("Chọn đoạn mã rồi sao chép bằng tay.");
    }
  }
  const instructions = scratch
    ? [
        "Kết nối micro:bit bằng Bluetooth qua Scratch Link.",
        "Tải bài Scratch bên dưới, rồi chọn Tập tin → Tải từ máy tính.",
        "Chọn tiện ích micro:bit và kết nối đúng tên bo.",
        "Nhấn nút A, B trên bo hoặc phím A, B trên máy tính để thử.",
      ]
    : [
        "Kết nối micro:bit bằng cáp USB truyền dữ liệu.",
        "Tạo dự án mới trong MakeCode, chọn JavaScript và dán mã mẫu; chọn Blocks để xem khối lệnh.",
        "Tải tệp .hex và chép vào ổ MICROBIT.",
        intro
          ? "Chờ đèn ngừng nháy rồi thử nút A, B."
          : "Chờ nạp xong rồi thử theo mục Kết quả mong muốn của bài.",
      ];
  return (
    <section
      className="intro-panel intro-program"
      id="chuong-trinh"
      aria-labelledby="intro-program-title"
    >
      <h2 id="intro-program-title">
        <CodeXml aria-hidden="true" />
        Chương trình tham khảo
      </h2>
      {safetyProgress && (
        <div
          className="program-safety-reminder"
          data-risk={safetyProgress.riskLevel}
          data-complete={safetyProgress.complete || undefined}
          role="note"
        >
          <span className="program-safety-reminder-text">
            {safetyProgress.complete ? (
              <>
                <CheckCircle2 aria-hidden="true" />
                <span>
                  Đã hoàn thành Checklist an toàn ({safetyProgress.checked}/
                  {safetyProgress.total} mục). Em có thể cấp nguồn và nạp chương
                  trình.
                </span>
              </>
            ) : (
              <>
                <ShieldAlert aria-hidden="true" />
                <span>
                  Trước khi cắm cáp USB và nạp chương trình, em nhớ kiểm tra
                  Checklist an toàn ({safetyProgress.checked}/
                  {safetyProgress.total} mục
                  {safetyProgress.riskLevel === "critical"
                    ? " · đặc biệt cầu chia áp R1/R2 HC-SR04"
                    : ""}
                  ).
                </span>
              </>
            )}
          </span>
          {!safetyProgress.complete && onJumpToSafety && (
            <button
              type="button"
              className="program-safety-jump"
              onClick={onJumpToSafety}
            >
              <ArrowUp aria-hidden="true" />
              Kiểm tra an toàn
            </button>
          )}
        </div>
      )}
      <div
        className="intro-program-tabs"
        role="group"
        aria-label="Chọn môi trường lập trình"
      >
        <button
          type="button"
          className="intro-makecode-tab"
          aria-pressed={!scratch}
          onClick={() => {
            setScratch(false);
            setMessage("");
          }}
        >
          <CodeXml aria-hidden="true" />
          MakeCode
        </button>
        <button
          type="button"
          className="intro-scratch-tab"
          aria-pressed={scratch}
          onClick={() => {
            setScratch(true);
            setMessage("");
          }}
        >
          <Cat aria-hidden="true" />
          Scratch
        </button>
      </div>
      <div
        key={scratch ? "scratch" : "makecode"}
        className={`intro-program-content${scratch ? " is-scratch" : ""}`}
      >
        <div className="intro-instructions">
          <h3>
            {scratch ? "Thử chương trình với Scratch" : "Nạp bài vào micro:bit"}
          </h3>
          <ol>
            {instructions.map((text, i) => (
              <li key={text}>
                <span aria-hidden="true">{i + 1}</span>
                {text}
              </li>
            ))}
          </ol>
          <div className="intro-editor-actions">
            <a
              className="intro-editor-link"
              href={
                scratch
                  ? "https://scratch.mit.edu/projects/editor/"
                  : "https://makecode.microbit.org/"
              }
              target="_blank"
              rel="noreferrer"
            >
              Mở {scratch ? "Scratch" : "MakeCode"}
              <ExternalLink aria-hidden="true" />
            </a>
            {scratch && (
              <a
                className="intro-download"
                href={`/microbit/${lesson.id}.sb3`}
                download
              >
                <Download aria-hidden="true" />
                Tải bài Scratch (.sb3)
              </a>
            )}
          </div>
        </div>
        <div className="intro-code-side">
          {scratch ? (
            <>
              <h3>Nút A và B đổi hình trên máy tính</h3>
              <p>
                {intro
                  ? "Chương trình Scratch nhận thao tác từ bo qua Bluetooth. Chưa có bo? Em dùng phím A và B để thử."
                  : `Nút A và B đổi giữa “${presentation.scratchResults[0]}” và “${presentation.scratchResults[1]}” trên máy tính. Chọn MakeCode để điều khiển đèn hoặc đọc cảm biến thật.`}
              </p>
              {intro ? (
                <a
                  className="intro-scratch-preview"
                  href={scratchPreview}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Image
                    src={scratchPreview}
                    width={intro ? 610 : 600}
                    height={intro ? 142 : 380}
                    alt={`Các khối Scratch minh họa bài ${lesson.name} khi nhấn A và B`}
                    unoptimized
                  />
                </a>
              ) : (
                <div className="intro-scratch-preview">
                  <ScratchReference labels={presentation.scratchResults} />
                </div>
              )}
              <Note>
                <span>
                  Cần cài{" "}
                  <a
                    href="https://scratch.mit.edu/microbit"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Scratch Link
                  </a>{" "}
                  và nạp tệp kết nối Scratch vào bo trước khi ghép Bluetooth.
                </span>
              </Note>
            </>
          ) : (
            <>
              <div className="intro-copy-row">
                <button type="button" onClick={copy}>
                  <Copy aria-hidden="true" />
                  Sao chép mã
                </button>
                <span role="status">{message}</span>
              </div>
              <pre tabIndex={0} aria-label={`Mã MakeCode · ${lesson.name}`}>
                <code>
                  <LessonCode code={lesson.code} />
                </code>
              </pre>
              {intro ? (
                <div className="intro-button-results">
                  <div>
                    <span className="intro-key">A</span>
                    <span>
                      <strong>Nút A</strong>
                      <small>hiện hình trái tim</small>
                    </span>
                    <LedPicture />
                  </div>
                  <div>
                    <span className="intro-key">B</span>
                    <span>
                      <strong>Nút B</strong>
                      <small>hiện mặt cười</small>
                    </span>
                    <LedPicture smile />
                  </div>
                </div>
              ) : (
                <div className="lesson-program-results">
                  <LessonResults id={lesson.id} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function StepNavigation({
  step,
  count,
  onStep,
}: {
  step: number;
  count: number;
  onStep: (step: number) => void;
}) {
  return (
    <div
      className="intro-step-controls"
      role="group"
      aria-label="Chuyển bước lắp ráp"
    >
      <button
        type="button"
        aria-label="Bước trước"
        disabled={step === 0}
        onClick={() => onStep(step - 1)}
      >
        <ArrowLeft aria-hidden="true" />
        Quay lại
      </button>
      <button
        type="button"
        aria-label="Bước tiếp theo"
        disabled={step === count - 1}
        onClick={() => onStep(step + 1)}
      >
        Bước tiếp theo
        <ArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}

export function LessonPage({
  lesson,
  step,
  onStep,
  viewer,
}: {
  lesson: Lesson;
  step: number;
  onStep: (step: number) => void;
  onPractice: () => void;
  viewer: ReactNode;
  challenge: ReactNode;
}) {
  const presentation = lessonPresentations[lesson.id];
  const safetyConfig = lessonSafetyChecklists[lesson.id];
  const intro = lesson.id === "ketnoi";
  const [mode, setMode] = useState<"guide" | "classwork">("guide");
  const [classworkOpened, setClassworkOpened] = useState(false);
  const [checkedSafetyIds, setCheckedSafetyIds] = useState<string[]>([]);
  useEffect(() => {
    const saved = readCheckedSafetyItems(lesson.id);
    queueMicrotask(() => setCheckedSafetyIds(saved));
  }, [lesson.id]);
  function toggleSafetyItem(itemId: string) {
    setCheckedSafetyIds((previous) => {
      const next = previous.includes(itemId)
        ? previous.filter((id) => id !== itemId)
        : [...previous, itemId];
      writeCheckedSafetyItems(lesson.id, next);
      if (safetyConfig && next.length >= safetyConfig.items.length) {
        recordChecklistCompleted(lesson.id);
      }
      return next;
    });
  }
  function resetSafetyChecklist() {
    setCheckedSafetyIds([]);
    writeCheckedSafetyItems(lesson.id, []);
  }
  function scrollToSafetyChecklist() {
    document
      .getElementById("checklist-an-toan")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const safetyTotal = safetyConfig?.items.length ?? 0;
  const safetyCheckedCount = safetyConfig
    ? safetyConfig.items.filter((item) => checkedSafetyIds.includes(item.id))
        .length
    : 0;
  const safetyComplete = safetyTotal > 0 && safetyCheckedCount === safetyTotal;
  const isFinalStep = step === lesson.steps.length - 1;
  function selectMode(next: "guide" | "classwork") {
    if (next === "classwork") setClassworkOpened(true);
    setMode(next);
  }
  const tabId = useId();
  const stepsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = stepsRef.current;
    const button = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!nav || !button || !nav.clientHeight) return;
    if (button.offsetTop < nav.scrollTop) nav.scrollTop = button.offsetTop;
    else if (
      button.offsetTop + button.offsetHeight >
      nav.scrollTop + nav.clientHeight
    )
      nav.scrollTop = button.offsetTop + button.offsetHeight - nav.clientHeight;
  }, [step]);
  function moveTab(event: KeyboardEvent<HTMLButtonElement>) {
    let next: "guide" | "classwork";
    if (event.key === "ArrowLeft" || event.key === "ArrowRight")
      next = mode === "guide" ? "classwork" : "guide";
    else if (event.key === "Home") next = "guide";
    else if (event.key === "End") next = "classwork";
    else return;
    event.preventDefault();
    selectMode(next);
    document.getElementById(`${tabId}-${next}-tab`)?.focus();
  }
  const wiring = lesson.steps.flatMap((item, index) =>
    item.wire ? [{ ...item.wire, step: index }] : [],
  );
  return (
    <main className="intro-lesson" data-lesson={lesson.id}>
      <div className="lesson-heading-row">
        <LearningBreadcrumb
          current={`Bài ${presentation.number} · ${lesson.name}`}
        />
        <div
          className="lesson-mode-tabs"
          role="tablist"
          aria-label="Nội dung bài học"
        >
          <button
            type="button"
            role="tab"
            id={`${tabId}-guide-tab`}
            aria-controls={`${tabId}-guide-panel`}
            aria-selected={mode === "guide"}
            tabIndex={mode === "guide" ? 0 : -1}
            onClick={() => selectMode("guide")}
            onKeyDown={moveTab}
          >
            <BookOpen aria-hidden="true" />
            Hướng dẫn
          </button>
          <button
            type="button"
            role="tab"
            id={`${tabId}-classwork-tab`}
            aria-controls={`${tabId}-classwork-panel`}
            aria-selected={mode === "classwork"}
            tabIndex={mode === "classwork" ? 0 : -1}
            onClick={() => selectMode("classwork")}
            onKeyDown={moveTab}
          >
            <ClipboardList aria-hidden="true" />
            Bài tập trên lớp
          </button>
        </div>
      </div>
      <div
        id={`${tabId}-guide-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-guide-tab`}
        hidden={mode !== "guide"}
      >
        <section
          className="intro-assembly"
          aria-label={presentation.viewerTitle}
        >
          <div className="intro-assembly-top">
            <div className="intro-model">{viewer}</div>
            <aside className="intro-steps">
              <div className="steps-title-row">
                <h2>
                  <Target aria-hidden="true" />
                  Các bước thực hành
                </h2>
                {mode === "guide" && (
                  <button
                    className="mast-program"
                    onClick={() =>
                      document
                        .getElementById("chuong-trinh")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    <CodeXml size={17} /> Xem chương trình
                  </button>
                )}
              </div>
              <nav
                ref={stepsRef}
                aria-label={`Các bước Bài ${presentation.number}`}
              >
                {lesson.steps.map((item, i) => (
                  <button
                    type="button"
                    key={item.title}
                    aria-current={step === i ? "step" : undefined}
                    aria-label={`Bước ${i + 1}: ${item.title}`}
                    onClick={() => onStep(i)}
                  >
                    <span>{i + 1}</span>
                    <strong>{item.title}</strong>
                    <ChevronRight aria-hidden="true" />
                  </button>
                ))}
              </nav>
              <StepNavigation
                step={step}
                count={lesson.steps.length}
                onStep={onStep}
              />
              {safetyConfig && isFinalStep && (
                <button
                  type="button"
                  className="steps-safety-cta"
                  data-complete={safetyComplete || undefined}
                  onClick={scrollToSafetyChecklist}
                >
                  {safetyComplete ? (
                    <>
                      <ShieldCheck aria-hidden="true" />
                      Đã xong Checklist an toàn ({safetyCheckedCount}/
                      {safetyTotal})
                    </>
                  ) : (
                    <>
                      <ShieldAlert aria-hidden="true" />
                      Mở Checklist an toàn ({safetyCheckedCount}/{safetyTotal})
                    </>
                  )}
                </button>
              )}
            </aside>
          </div>
        </section>
        <div className="intro-summary-grid">
          <section
            className="intro-panel intro-materials"
            id="lesson-materials"
          >
            <h2>
              <Wrench aria-hidden="true" />
              Dụng cụ cần có
            </h2>
            <ul data-count={presentation.materials.length}>
              {presentation.materials.map((material) => (
                <li key={material.name}>
                  <Image
                    src={material.src}
                    width={160}
                    height={120}
                    alt=""
                    unoptimized
                  />
                  <span>{material.name}</span>
                </li>
              ))}
            </ul>
            {wiring.length > 0 && (
              <details className="lesson-wiring">
                <summary>
                  <Cable aria-hidden="true" />
                  Bảng nối dây · {wiring.length} kết nối
                  <ChevronRight aria-hidden="true" />
                </summary>
                <div className="lesson-wiring-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Đầu 1</th>
                        <th>Đầu 2</th>
                      </tr>
                    </thead>
                    <tbody>
                      {wiring.map((wire) => (
                        <tr
                          key={wire.step}
                          aria-current={wire.step === step ? "step" : undefined}
                        >
                          <td>
                            <span
                              className="lesson-wire-color"
                              style={{ background: wire.color }}
                            />
                            {wire.from}
                          </td>
                          <td>{wire.to}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {lesson.id === "sieum" && (
                  <p>
                    Echo đi qua R1 (2,2 kΩ) tới nút giữa; R2 (3,3 kΩ) nối từ nút
                    giữa về GND. Chỉ nối nút giữa với P1 sau khi giáo viên đo
                    mức tín hiệu.
                  </p>
                )}
              </details>
            )}
            {!intro && (
              <details className="lesson-hardware-notes">
                <summary>
                  <TriangleAlert aria-hidden="true" />
                  Lưu ý khi lắp mạch
                  <ChevronRight aria-hidden="true" />
                </summary>
                <p>{lesson.caution}</p>
              </details>
            )}
            <Note>{presentation.materialNote}</Note>
          </section>
          <section className="intro-panel intro-outcomes">
            <h2>
              <Target aria-hidden="true" />
              Kết quả mong muốn
            </h2>
            {intro ? (
              <>
                <div className="intro-outcome-pictures">
                  <LedPicture />
                  <LedPicture smile />
                </div>
                <ul>
                  <li>
                    <strong>MakeCode:</strong> biểu tượng hiện trên bo.
                  </li>
                  <li>
                    <strong>Scratch:</strong> nút A và B đổi hình trên máy tính.
                  </li>
                </ul>
                <Note>Nạp chương trình mới sẽ thay chương trình cũ.</Note>
              </>
            ) : (
              <>
                <LessonResults id={lesson.id} />
                <p className="lesson-result-summary">{lesson.result}</p>
                <ul>
                  <li>
                    <strong>MakeCode:</strong> đối chiếu mã mẫu với kết quả của
                    bài.
                  </li>
                  <li>
                    <strong>Scratch:</strong> minh họa “
                    {presentation.scratchResults[0]}” và “
                    {presentation.scratchResults[1]}” bằng nút A/B trên máy
                    tính.
                  </li>
                </ul>
                <Note>Mô phỏng không thay thế kiểm tra trên mạch thật.</Note>
              </>
            )}
          </section>
        </div>
        {safetyConfig && (
          <SafetyChecklist
            config={safetyConfig}
            checkedIds={checkedSafetyIds}
            onToggle={toggleSafetyItem}
            onReset={resetSafetyChecklist}
          />
        )}
        <LessonProgram
          lesson={lesson}
          safetyProgress={
            safetyConfig
              ? {
                  checked: safetyCheckedCount,
                  total: safetyTotal,
                  complete: safetyComplete,
                  riskLevel: safetyConfig.riskLevel,
                }
              : undefined
          }
          onJumpToSafety={scrollToSafetyChecklist}
        />
      </div>
      <div
        id={`${tabId}-classwork-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-classwork-tab`}
        hidden={mode !== "classwork"}
      >
        {classworkOpened && (
          <LessonClasswork lessonId={lesson.id} number={presentation.number} />
        )}
      </div>
    </main>
  );
}
