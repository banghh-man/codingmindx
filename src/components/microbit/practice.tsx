import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { X, ChevronRight, Download, ChevronLeft } from "lucide-react";
import { useCoachPosition } from "./use-coach-position";
import { course } from "./course";
import { homework, kits, taskTypes } from "./homework";
import { LearningBreadcrumb } from "./learning-breadcrumb";
import type { CircuitAlertBridge } from "../creative-workshop/circuit-warnings";
import {
  MibotCircuitBubble,
  MibotMoodOverlay,
} from "../creative-workshop/mibot-circuit-bubble";

const Workshop = dynamic(() => import("../creative-workshop"), {
  ssr: false,
  loading: () => <p role="status">Đang mở bàn thực hành…</p>,
});

export function Practice() {
  const { host, moved, events, reset } = useCoachPosition();
  const [selection, select] = useState<{
    session: string;
    task: number;
  } | null>(null);
  const [step, setStep] = useState(0);
  const [hint, setHint] = useState(false);
  const [circuitAlert, setCircuitAlert] = useState<CircuitAlertBridge | null>(
    null,
  );
  const handleCircuitAlert = useCallback((bridge: CircuitAlertBridge) => {
    setCircuitAlert(bridge);
    if (bridge.wireWarning || bridge.panelOpen) {
      setHint(false);
    }
  }, []);
  const drawer = useRef<HTMLDialogElement>(null);
  const [savedDraft, setSavedDraft] = useState(0);
  const current = selection && homework[selection.session]?.[selection.task];
  const session = selection?.session ?? "Tự do";
  const task = selection?.task ?? -1;
  const totalCircuitWarnings = circuitAlert?.diagnosis.warnings.length ?? 0;
  const hasCircuitDanger = (circuitAlert?.diagnosis.dangerCount ?? 0) > 0;
  const showingCircuitBubble = Boolean(
    circuitAlert && (circuitAlert.wireWarning || circuitAlert.panelOpen),
  );
  const mibotMood = circuitAlert?.wireWarning
    ? circuitAlert.wireWarning.severity === "danger"
      ? "angry"
      : "warn"
    : undefined;
  function openDrawer() {
    try {
      setSavedDraft(
        Number(localStorage.getItem("microLAB-last-free-draft")) || 0,
      );
    } catch {
      setSavedDraft(0);
    }
    drawer.current?.showModal();
  }
  return (
    <main className="homework catalog-page homework-lab">
      <LearningBreadcrumb current="Bài tập về nhà" />
      <h1 className="sr-only">Bài tập về nhà</h1>
      <div ref={host} className="homework-coach">
        <button
          className="bot-trigger"
          /* Unused class: (circuitAlert?.wireWarning ? " has-circuit-alert" : "") */
          aria-label="MIBOT · Mở bài tập"
          aria-haspopup="dialog"
          {...events}
          title="Chạm để mở bài tập, kéo để di chuyển MIBOT"
          onClick={(e) => {
            if (!e.detail || !moved.current) {
              circuitAlert?.closePanel();
              circuitAlert?.dismissWireWarning();
              openDrawer();
            }
          }}
        >
          {!current && !showingCircuitBubble && totalCircuitWarnings === 0 && (
            <span>Hãy chạm tôi để mở bài tập</span>
          )}
          <span
            key={mibotMood ? (circuitAlert?.alertSeq ?? 0) : 0}
            className="mibot-avatar-stage"
            data-mood={mibotMood}
          >
            {mibotMood && <MibotMoodOverlay mood={mibotMood} />}
            <Image
              src="/microbit/mibot-idle-animated-v1.webp"
              alt="MIBOT"
              draggable={false}
              width={80}
              height={80}
              unoptimized
            />
            {totalCircuitWarnings > 0 && (
              <i
                className="bot-alert-badge"
                data-severity={hasCircuitDanger ? "danger" : "warning"}
                aria-label={`${totalCircuitWarnings} cảnh báo mạch`}
              >
                {totalCircuitWarnings}
              </i>
            )}
          </span>
        </button>
        {!showingCircuitBubble && totalCircuitWarnings > 0 && (
          <button
            type="button"
            className="bot-alert-pill"
            data-severity={hasCircuitDanger ? "danger" : "warning"}
            onClick={() => {
              setHint(false);
              circuitAlert?.openPanel();
            }}
          >
            {hasCircuitDanger
              ? `MIBOT: ${circuitAlert?.diagnosis.dangerCount} lỗi nguy hiểm!`
              : `MIBOT: Kiểm tra ${totalCircuitWarnings} chỗ nối dây nhé!`}
          </button>
        )}
        {current &&
          !hint &&
          !showingCircuitBubble &&
          totalCircuitWarnings === 0 && (
            <button className="resume-hint" onClick={() => setHint(true)}>
              Xem hướng dẫn
            </button>
          )}
        {circuitAlert && (
          <MibotCircuitBubble
            alert={circuitAlert}
            onShowHomeworkHint={current ? () => setHint(true) : undefined}
          />
        )}
        {current && hint && !showingCircuitBubble && (
          <aside className="bot-hint" aria-live="polite">
            <button
              className="hint-close"
              aria-label="Thu gọn hướng dẫn"
              onClick={() => setHint(false)}
            >
              <X />
            </button>
            <small>
              Buổi {session} · {taskTypes[task]}
            </small>
            <strong>{current.title}</strong>
            <p className="kit-summary">{kits[current.kit]}</p>
            <b>
              {["Mục tiêu", "Lập trình", "Chạy thử"][step]} · {step + 1}/3
            </b>
            <p>{current.steps[step]}</p>
            <div>
              <button disabled={!step} onClick={() => setStep(step - 1)}>
                <ChevronLeft />
                Trước
              </button>
              {step < 2 ? (
                <button onClick={() => setStep(step + 1)}>
                  Tiếp theo <ChevronRight />
                </button>
              ) : (
                <button onClick={openDrawer}>Chọn bài khác</button>
              )}
            </div>
          </aside>
        )}
      </div>
      <dialog
        className="homework-drawer"
        ref={drawer}
        aria-label="Chọn bài tập về nhà"
        onClick={(e) => {
          if (
            e.target === e.currentTarget &&
            e.clientX < e.currentTarget.getBoundingClientRect().left
          )
            drawer.current?.close();
        }}
      >
        <header>
          <h2>Bài tập về nhà</h2>
          <button
            aria-label="Đóng danh sách"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
        </header>
        <button
          className="saved-draft"
          onClick={() => {
            reset();
            drawer.current?.close();
          }}
        >
          Đưa MIBOT về góc trên phải
        </button>
        {savedDraft > 0 && (
          <button
            className="saved-draft"
            onClick={() => {
              select({ session: "Tự do", task: savedDraft });
              setHint(false);
              drawer.current?.close();
            }}
          >
            Mở bàn tự do đã lưu
          </button>
        )}
        {course.map((lesson) => (
          <details
            key={lesson.n}
            open={selection ? session === lesson.n : lesson.n === "01"}
          >
            <summary>
              Buổi {lesson.n} · {lesson.short}
              <ChevronRight />
            </summary>
            {homework[lesson.n].map(({ title }, j) => (
              <button
                key={title}
                aria-current={
                  session === lesson.n && task === j ? "true" : undefined
                }
                onClick={() => {
                  select({ session: lesson.n, task: j });
                  setStep(0);
                  setHint(true);
                  drawer.current?.close();
                  window.scrollTo(0, 0);
                }}
              >
                <small>{taskTypes[j]}</small>
                {title}
              </button>
            ))}
          </details>
        ))}
        <a href="/microbit/bai-tap-microLAB.md" download>
          <Download />
          Tải 35 bài thực hành 3D
        </a>
        <a href="/microbit/bai-thuc-hanh.zip" download>
          <Download />
          Học liệu Scratch và MakeCode gốc
        </a>
      </dialog>
      <div
        className="lesson-classwork lesson-classwork-interactive"
        key={session + "-" + task}
        onPointerDownCapture={(event) => {
          if (hint && (event.target as Element).closest(".workstation")) {
            setHint(false);
          }
        }}
      >
        <Workshop
          embedded
          sessionId={session}
          homework={{ task, kit: current?.kit }}
          onSession={() => {}}
          onCircuitAlert={handleCircuitAlert}
        />
      </div>
    </main>
  );
}
