"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import type { CircuitAlertBridge } from "./circuit-warnings";
import { recordAiQuestion } from "../microbit/student-telemetry";

export function MibotMoodOverlay({ mood }: { mood: "angry" | "warn" }) {
  return (
    <span className="mibot-mood-overlay" data-mood={mood} aria-hidden="true">
      <span className="mibot-mood-ring" />
      {mood === "angry" ? (
        <svg
          className="mibot-comic-mark"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 3v6H5M17 3v6h6M11 25v-6H5M17 25v-6h6"
            stroke="#e11d48"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span className="mibot-warn-mark">!</span>
      )}
    </span>
  );
}

type MiniTurn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  provider?: "gemini" | "fallback";
};

export function MibotCircuitBubble({
  alert,
  className = "",
  onShowHomeworkHint,
}: {
  alert: CircuitAlertBridge;
  className?: string;
  onShowHomeworkHint?: () => void;
}) {
  const {
    wireWarning,
    alertSeq,
    diagnosis,
    circuitContext,
    panelOpen,
    openPanel,
    closePanel,
    dismissWireWarning,
    selectItem,
    removeWire,
  } = alert;

  const [bubbleTab, setBubbleTab] = useState<"check" | "ai">("check");
  const [miniChat, setMiniChat] = useState<MiniTurn[]>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const msgSeqRef = useRef(0);
  const miniEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    miniEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [miniChat, asking]);

  const sortedWarnings = [...diagnosis.warnings].sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === "danger" ? -1 : 1,
  );
  const total = sortedWarnings.length;

  async function askAi(text: string) {
    const q = text.trim();
    if (!q || asking) return;
    setQuestion("");
    setAsking(true);
    recordAiQuestion();
    const userTurn: MiniTurn = {
      id: `u-${++msgSeqRef.current}`,
      role: "user",
      text: q,
    };
    const nextHistory = [...miniChat, userTurn];
    setMiniChat(nextHistory);

    try {
      const res = await fetch("/api/mibot-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          question: q,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          circuitContext: {
            ...circuitContext,
            warnings: sortedWarnings.map((w) => ({
              severity: w.severity,
              itemLabel: w.itemLabel,
              title: w.title,
              detail: w.detail,
              hint: w.hint,
            })),
          },
        }),
      });
      const json = res.ok ? await res.json() : null;
      setMiniChat((prev) => [
        ...prev,
        {
          id: `a-${++msgSeqRef.current}`,
          role: "assistant",
          text:
            typeof json?.reply === "string"
              ? json.reply
              : "Em thử kiểm tra lại dây GND chung và nguồn 3V/5V trên bàn 3D rồi hỏi lại mình nhé!",
          provider: json?.provider === "gemini" ? "gemini" : "fallback",
        },
      ]);
    } catch {
      setMiniChat((prev) => [
        ...prev,
        {
          id: `a-${++msgSeqRef.current}`,
          role: "assistant",
          text: "Mình đang tạm bận kết nối. Em xem gợi ý sửa ở tab Kiểm tra dây nhé!",
        },
      ]);
    } finally {
      setAsking(false);
    }
  }

  function handleMiniSubmit(event: FormEvent) {
    event.preventDefault();
    void askAi(question);
  }

  if (wireWarning && !panelOpen) {
    const isDanger = wireWarning.severity === "danger";
    return (
      <aside
        key={`wire-alert-${alertSeq}`}
        className={`bot-hint bot-circuit-alert is-live ${className}`.trim()}
        data-severity={wireWarning.severity}
        role="alert"
        aria-live="assertive"
      >
        <button
          type="button"
          className="hint-close"
          aria-label="Đóng lời nhắc MIBOT"
          onClick={dismissWireWarning}
        >
          <X />
        </button>
        <small className="mibot-alert-eyebrow">
          {isDanger ? (
            <ShieldAlert aria-hidden="true" />
          ) : (
            <TriangleAlert aria-hidden="true" />
          )}
          {isDanger ? "MIBOT nhắc gấp · Cẩn thận!" : "MIBOT nhắc nè"}
        </small>
        <strong>{wireWarning.title}</strong>
        <p>{wireWarning.detail}</p>
        <p className="kit-summary mibot-fix-hint">
          <b>Gợi ý sửa:</b> {wireWarning.hint}
        </p>
        <div className="mibot-alert-footer">
          <button
            type="button"
            className="mibot-secondary-btn"
            onClick={() => {
              setBubbleTab("ai");
              openPanel();
              void askAi(`Giải thích giúp em lỗi: ${wireWarning.title}`);
            }}
          >
            Hỏi MIBOT AI
          </button>
          <button
            type="button"
            className="mibot-primary-btn"
            onClick={dismissWireWarning}
          >
            Đã hiểu
          </button>
        </div>
      </aside>
    );
  }

  if (panelOpen && (total > 0 || bubbleTab === "ai")) {
    const hasDanger = diagnosis.dangerCount > 0;
    const showingAi = bubbleTab === "ai" || total === 0;
    return (
      /* Unused class removed: is-list */
      <aside
        className={`bot-hint bot-circuit-alert${showingAi ? " is-ai-chat" : ""} ${className}`.trim()}
        data-severity={hasDanger ? "danger" : "warning"}
        role="dialog"
        aria-label="MIBOT kiểm tra mạch 3D và hỏi đáp AI"
      >
        <header className="mibot-bubble-header">
          <nav
            className="mibot-bubble-tabs"
            aria-label="Chế độ MIBOT"
          >
            {total > 0 && (
              <button
                type="button"
                aria-pressed={!showingAi}
                onClick={() => setBubbleTab("check")}
              >
                <TriangleAlert aria-hidden="true" />
                Kiểm tra dây ({total})
              </button>
            )}
            <button
              type="button"
              aria-pressed={showingAi}
              onClick={() => setBubbleTab("ai")}
            >
              <Sparkles aria-hidden="true" />
              Hỏi MIBOT AI
            </button>
          </nav>
          <button
            type="button"
            className="hint-close"
            aria-label="Đóng danh sách kiểm tra của MIBOT"
            onClick={() => {
              setBubbleTab("check");
              closePanel();
            }}
          >
            <X />
          </button>
        </header>

        {showingAi ? (
          <section className="mibot-ai-pane" aria-label="Trò chuyện với MIBOT AI">
            <div className="mibot-ai-heading">
              <strong>Hỏi MIBOT AI về mạch đang lắp</strong>
              <small>
                {circuitContext.items.length > 0
                  ? `Đang xem ${circuitContext.items.length} linh kiện · ${circuitContext.linkCount} dây`
                  : "Bàn 3D đang trống · cứ hỏi mình bất cứ điều gì nhé"}
              </small>
            </div>
            <div className="mibot-mini-chat" aria-live="polite">
              {miniChat.length === 0 ? (
                <div className="mibot-mini-msg" data-role="assistant">
                  <span className="mibot-mini-sender">MIBOT AI</span>
                  <p>
                    Chào em! Mình đã xem mạch 3D hiện tại trên bàn. Em muốn hỏi
                    giải thích lỗi dây nào hay cách nâng cấp mạch không?
                  </p>
                </div>
              ) : (
                miniChat.map((m) => (
                  <div key={m.id} className="mibot-mini-msg" data-role={m.role}>
                    {m.role === "assistant" && (
                      <span className="mibot-mini-sender">
                        {m.provider === "gemini"
                          ? "MIBOT · Gemini AI"
                          : "MIBOT · Offline"}
                      </span>
                    )}
                    <p>{m.text}</p>
                  </div>
                ))
              )}
              {asking && (
                <div
                  className="mibot-mini-msg is-loading"
                  data-role="assistant"
                >
                  MIBOT đang suy nghĩ…
                </div>
              )}
              <div ref={miniEndRef} />
            </div>
            <div className="mibot-mini-quick">
              {[
                "Tại sao mạch này chưa chạy?",
                "Giải thích lỗi dây trên bàn",
                "Gợi ý nâng cấp mạch này",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={asking}
                  onClick={() => void askAi(q)}
                >
                  {q}
                </button>
              ))}
            </div>
            <form className="mibot-mini-form" onSubmit={handleMiniSubmit}>
              <input
                type="text"
                value={question}
                maxLength={300}
                placeholder="Nhập câu hỏi cho MIBOT…"
                aria-label="Nhập câu hỏi cho MIBOT AI"
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button type="submit" disabled={asking || !question.trim()}>
                <Send aria-hidden="true" />
                Gửi
              </button>
            </form>
          </section>
        ) : (
          <>
            <small className="mibot-alert-eyebrow">
              {hasDanger ? (
                <ShieldAlert aria-hidden="true" />
              ) : (
                <TriangleAlert aria-hidden="true" />
              )}
              MIBOT kiểm tra mạch · {total} chỗ cần xem lại
            </small>
            <strong>Mạch 3D cần chỉnh lại chút nhé!</strong>
            <ul className="mibot-warning-list">
              {sortedWarnings.map((warning) => (
                <li
                  key={warning.id}
                  className="mibot-warning-item"
                  data-severity={warning.severity}
                >
                  <div className="mibot-warning-item-top">
                    <span className="mibot-warning-pill">
                      {warning.severity === "danger"
                        ? "Nguy hiểm"
                        : "Thiếu dây"}
                    </span>
                    <span className="mibot-warning-part">
                      {warning.itemLabel}
                    </span>
                  </div>
                  <b className="mibot-warning-title">{warning.title}</b>
                  <p>{warning.detail}</p>
                  <small>Gợi ý: {warning.hint}</small>
                  <div className="mibot-warning-actions">
                    <button
                      type="button"
                      onClick={() => {
                        selectItem(warning.itemId);
                        closePanel();
                      }}
                    >
                      Chỉ linh kiện
                    </button>
                    {warning.wireIndex !== undefined && (
                      <button
                        type="button"
                        className="remove-bad-wire"
                        onClick={() => removeWire(warning.wireIndex!)}
                      >
                        <Trash2 aria-hidden="true" />
                        Tháo dây sai
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {onShowHomeworkHint && (
          <div className="mibot-alert-footer">
            <button
              type="button"
              className="mibot-secondary-btn"
              onClick={() => {
                setBubbleTab("check");
                closePanel();
                onShowHomeworkHint();
              }}
            >
              Xem hướng dẫn bài tập
            </button>
          </div>
        )}
      </aside>
    );
  }

  return null;
}
