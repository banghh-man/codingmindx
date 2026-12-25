"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Compass,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { LearningBreadcrumb } from "./learning-breadcrumb";
import {
  buildFallbackEvaluation,
  computeSkillScores,
  readTelemetry,
  recordAiQuestion,
  resetTelemetry,
  summarizeTelemetryForAi,
  type CoachEvaluation,
  type StudentTelemetry,
} from "./student-telemetry";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  provider?: "gemini" | "fallback";
};

const QUICK_QUESTIONS = [
  "Tại sao Bài 05 HC-SR04 bắt buộc phải dùng cầu chia áp R1/R2?",
  "Tại sao chân G trên đèn giao thông không nối vào GND?",
  "Gợi ý cho em một dự án kết hợp nhiều cảm biến trên MicroLAB 3D!",
];

export function MibotAiCoach({
  onNavigate,
}: {
  onNavigate: (target: {
    view?: string;
    lesson?: string;
    session?: string;
  }) => void;
}) {
  const [telemetry, setTelemetry] = useState<StudentTelemetry | null>(null);
  const [evaluation, setEvaluation] = useState<CoachEvaluation | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Chào em! Mình là MIBOT AI — người bạn đồng hành học micro:bit. Em có thể xem 4 kỹ năng ở trên hoặc hỏi mình bất kỳ thắc mắc nào về dây nối, cảm biến hay ý tưởng dự án nhé!",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const msgSeqRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const data = readTelemetry();
    const fallback = buildFallbackEvaluation(data);
    queueMicrotask(() => {
      setTelemetry(data);
      setEvaluation(fallback);
    });
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  async function runAiEvaluation(sourceTelemetry?: StudentTelemetry) {
    const data = sourceTelemetry ?? readTelemetry();
    setTelemetry(data);
    const fallback = buildFallbackEvaluation(data);
    setEvaluation(fallback);
    setAnalyzing(true);
    try {
      const res = await fetch("/api/mibot-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "evaluate",
          telemetrySummary: summarizeTelemetryForAi(data),
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.provider === "gemini" && typeof json.summary === "string") {
          setEvaluation({
            ...fallback,
            provider: "gemini",
            summary: json.summary,
            highlight:
              typeof json.highlight === "string"
                ? json.highlight
                : fallback.highlight,
            adaptiveMode:
              json.adaptiveMode === "challenge" ? "challenge" : "reinforce",
            adaptiveBadge:
              typeof json.adaptiveBadge === "string"
                ? json.adaptiveBadge
                : fallback.adaptiveBadge,
            mistakeFixes:
              Array.isArray(json.mistakeFixes) && json.mistakeFixes.length > 0
                ? json.mistakeFixes
                : fallback.mistakeFixes,
          });
        }
      }
    } catch {
      // Keep fallback evaluation cleanly.
    } finally {
      setAnalyzing(false);
    }
  }

  async function askMibot(questionText: string) {
    const q = questionText.trim();
    if (!q || sending) return;
    setInput("");
    setSending(true);
    recordAiQuestion();
    const updatedTelemetry = readTelemetry();
    setTelemetry(updatedTelemetry);

    const userMsg: ChatMessage = {
      id: `u-${++msgSeqRef.current}`,
      role: "user",
      text: q,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);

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
          telemetrySummary: summarizeTelemetryForAi(updatedTelemetry),
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${++msgSeqRef.current}`,
            role: "assistant",
            text:
              typeof json.reply === "string"
                ? json.reply
                : "Mình đã nhận câu hỏi của em, thử hỏi cụ thể hơn về linh kiện hoặc bước lắp mạch nhé!",
            provider: json.provider === "gemini" ? "gemini" : "fallback",
          },
        ]);
      } else {
        throw new Error("request_failed");
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${++msgSeqRef.current}`,
          role: "assistant",
          text: "Mình đang tạm bận kết nối một chút. Em thử hỏi lại sau vài giây hoặc kiểm tra mục Checklist an toàn trong bài học nhé!",
          provider: "fallback",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void askMibot(input);
  }

  function handleResetTelemetry() {
    const fresh = resetTelemetry();
    setTelemetry(fresh);
    setEvaluation(buildFallbackEvaluation(fresh));
  }

  const scores = telemetry
    ? computeSkillScores(telemetry)
    : { safety: 50, coding: 42, sensors: 36, creativity: 38, overall: 42 };
  const skillItems = [
    { key: "safety", label: "Lắp mạch & An toàn", value: scores.safety, color: "#15803d" },
    { key: "coding", label: "Tư duy Lập trình", value: scores.coding, color: "#e90036" },
    { key: "sensors", label: "Xử lý Cảm biến", value: scores.sensors, color: "#2563eb" },
    { key: "creativity", label: "Sáng tạo", value: scores.creativity, color: "#9333ea" },
  ];

  // Radar vertices: Top=safety, Right=coding, Bottom=sensors, Left=creativity
  const radarPoints = [
    [120, 110 - 82 * (scores.safety / 100)],
    [120 + 78 * (scores.coding / 100), 110],
    [120, 110 + 82 * (scores.sensors / 100)],
    [120 - 78 * (scores.creativity / 100), 110],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  return (
    <main className="ai-coach-page">
      <LearningBreadcrumb current="Góc MIBOT AI" />

      <header className="ai-coach-hero">
        <div className="ai-coach-hero-left">
          <div className="ai-coach-avatar">
            <Image
              src="/microbit/mibot-idle-animated-v1.webp"
              alt="MIBOT AI"
              width={64}
              height={64}
              unoptimized
            />
          </div>
          <div>
            <div className="ai-coach-title-row">
              <h1>Góc AI Đồng hành cùng MIBOT</h1>
              <span
                className="ai-provider-badge"
                data-provider={evaluation?.provider ?? "fallback"}
              >
                <Sparkles aria-hidden="true" />
                {evaluation?.provider === "gemini"
                  ? "Gemini AI · Ẩn danh"
                  : "Phân tích thông minh · Ẩn danh"}
              </span>
            </div>
            <p>
              Đánh giá năng lực 4 kỹ năng cốt lõi, lộ trình luyện tập thích ứng
              và gợi ý sửa lỗi từ quá trình thực hành của em.
            </p>
          </div>
        </div>
        <div className="ai-coach-hero-actions">
          <button
            type="button"
            className="ai-coach-primary-btn"
            disabled={analyzing}
            onClick={() => void runAiEvaluation()}
          >
            <RefreshCw
              className={analyzing ? "spin" : undefined}
              aria-hidden="true"
            />
            {analyzing ? "Đang phân tích…" : "Phân tích bằng MIBOT AI"}
          </button>
          <button
            type="button"
            className="ai-coach-ghost-btn"
            title="Đặt lại thống kê thực hành trên trình duyệt này"
            onClick={handleResetTelemetry}
          >
            <RotateCcw aria-hidden="true" />
            Đặt lại dữ liệu
          </button>
        </div>
      </header>

      <section className="ai-coach-top-grid" aria-label="Đánh giá 4 kỹ năng cốt lõi">
        <div className="ai-coach-card ai-radar-card">
          <div className="ai-card-head">
            <h2>Biểu đồ năng lực 4 kỹ năng</h2>
            <span className="ai-overall-pill">
              Tổng quan: <strong>{scores.overall}/100</strong>
            </span>
          </div>
          <div className="ai-radar-layout">
            <svg
              viewBox="0 0 240 220"
              className="ai-radar-svg"
              role="img"
              aria-label={`Năng lực: An toàn ${scores.safety}, Lập trình ${scores.coding}, Cảm biến ${scores.sensors}, Sáng tạo ${scores.creativity}`}
            >
              <polygon
                points="120,28 198,110 120,192 42,110"
                fill="none"
                stroke="#e2e2e8"
                strokeWidth="1.2"
              />
              <polygon
                points="120,55 172,110 120,165 68,110"
                fill="none"
                stroke="#e2e2e8"
                strokeDasharray="3 3"
              />
              <polygon
                points="120,83 146,110 120,137 94,110"
                fill="none"
                stroke="#e2e2e8"
                strokeDasharray="3 3"
              />
              <line x1="120" y1="28" x2="120" y2="192" stroke="#e2e2e8" />
              <line x1="42" y1="110" x2="198" y2="110" stroke="#e2e2e8" />
              <polygon
                points={radarPoints}
                fill="#e90036"
                fillOpacity="0.18"
                stroke="#e90036"
                strokeWidth="2.4"
              />
              <text x="120" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1c1c22">
                An toàn
              </text>
              <text x="204" y="114" textAnchor="start" fontSize="12" fontWeight="700" fill="#1c1c22">
                Code
              </text>
              <text x="120" y="210" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1c1c22">
                Cảm biến
              </text>
              <text x="36" y="114" textAnchor="end" fontSize="12" fontWeight="700" fill="#1c1c22">
                Sáng tạo
              </text>
            </svg>

            <div className="ai-skill-bars">
              {skillItems.map((skill) => (
                <div key={skill.key} className="ai-skill-row">
                  <div className="ai-skill-label">
                    <span>{skill.label}</span>
                    <strong>{skill.value}/100</strong>
                  </div>
                  <div className="ai-skill-track">
                    <div
                      className="ai-skill-fill"
                      style={{
                        width: `${skill.value}%`,
                        background: skill.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="ai-coach-card ai-summary-card">
          <div className="ai-card-head">
            <h2>
              <Sparkles aria-hidden="true" />
              Nhận xét tích cực từ MIBOT
            </h2>
          </div>
          <p className="ai-summary-lead">
            {evaluation?.summary ?? "Đang tổng hợp quá trình thực hành của em…"}
          </p>
          <div className="ai-summary-highlight">
            {evaluation?.highlight ?? ""}
          </div>
          <div className="ai-telemetry-stats">
            <span>
              Checklist an toàn:{" "}
              <strong>{telemetry?.checklistCompleted.length ?? 0}/5</strong>
            </span>
            <span>
              Mạch 3D hoàn chỉnh:{" "}
              <strong>{telemetry?.circuitsCompleted ?? 0}</strong>
            </span>
            <span>
              Lần chạy code: <strong>{telemetry?.codeRuns ?? 0}</strong>
            </span>
          </div>
        </div>
      </section>

      <section className="ai-coach-mid-grid">
        <div className="ai-coach-card">
          <div className="ai-card-head">
            <h2>
              <Compass aria-hidden="true" />
              Luyện tập thích ứng (Adaptive Learning)
            </h2>
            {evaluation && (
              <span
                className="ai-adaptive-badge"
                data-mode={evaluation.adaptiveMode}
              >
                {evaluation.adaptiveBadge}
              </span>
            )}
          </div>
          <ul className="ai-adaptive-list">
            {(evaluation?.recommendations ?? []).map((item) => (
              <li key={item.title} className="ai-adaptive-item">
                <div>
                  <span className="ai-adaptive-tag">{item.tag}</span>
                  <strong>{item.title}</strong>
                  <p>{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(item.target)}
                >
                  {item.actionLabel}
                  <ArrowRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="ai-coach-card">
          <div className="ai-card-head">
            <h2>
              <TriangleAlert aria-hidden="true" />
              Điểm hay nhầm &amp; Cách khắc phục
            </h2>
          </div>
          <ul className="ai-mistakes-list">
            {(evaluation?.mistakeFixes ?? []).map((item) => (
              <li
                key={item.title}
                className="ai-mistake-item"
                data-severity={item.severity}
              >
                <div className="ai-mistake-top">
                  <strong>
                    {item.severity === "danger" ? (
                      <ShieldAlert aria-hidden="true" />
                    ) : (
                      <TriangleAlert aria-hidden="true" />
                    )}
                    {item.title}
                  </strong>
                  <span className="ai-mistake-count">{item.countLabel}</span>
                </div>
                <p>{item.fix}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="ai-coach-card ai-chat-section"
        aria-label="Hỏi đáp cùng MIBOT AI"
      >
        <div className="ai-card-head">
          <h2>
            <MessageSquareText aria-hidden="true" />
            Hỏi đáp trực tiếp cùng MIBOT AI
          </h2>
          <span className="ai-chat-note">
            Gợi ý tư duy từng bước · Luôn tuân thủ an toàn điện tử
          </span>
        </div>

        <div className="ai-chat-messages" aria-live="polite">
          {messages.map((msg) => (
            <div key={msg.id} className="ai-chat-msg" data-role={msg.role}>
              <div className="ai-chat-bubble">
                {msg.role === "assistant" && (
                  <strong className="ai-chat-sender">
                    MIBOT{" "}
                    {msg.provider === "gemini" ? "· Gemini AI" : "AI Coach"}
                  </strong>
                )}
                <p>{msg.text}</p>
              </div>
            </div>
          ))}
          {sending && (
            <div className="ai-chat-msg" data-role="assistant">
              <div className="ai-chat-bubble is-loading">
                MIBOT đang suy nghĩ…
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="ai-chat-quick">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={sending}
              onClick={() => void askMibot(q)}
            >
              {q}
            </button>
          ))}
        </div>

        <form className="ai-chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            maxLength={500}
            placeholder="Hỏi MIBOT về chân nối, cảm biến, hoặc cách lập trình MindBlocks…"
            aria-label="Câu hỏi cho MIBOT AI"
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={sending || !input.trim()}>
            <Send aria-hidden="true" />
            Gửi
          </button>
        </form>
      </section>
    </main>
  );
}
