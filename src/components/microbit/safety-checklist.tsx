"use client";

import {
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import type { LessonSafetyConfig } from "./safety-checklists";

export function SafetyChecklist({
  config,
  checkedIds,
  onToggle,
  onReset,
}: {
  config: LessonSafetyConfig;
  checkedIds: string[];
  onToggle: (itemId: string) => void;
  onReset: () => void;
}) {
  const total = config.items.length;
  const checkedSet = new Set(checkedIds);
  const completedCount = config.items.filter((item) =>
    checkedSet.has(item.id),
  ).length;
  const isComplete = completedCount === total && total > 0;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <section
      className="intro-panel safety-checklist"
      id="checklist-an-toan"
      data-risk={config.riskLevel}
      data-complete={isComplete || undefined}
      aria-labelledby="safety-checklist-title"
    >
      <div className="safety-checklist-header">
        <div className="safety-checklist-heading">
          <h2 id="safety-checklist-title">
            {isComplete ? (
              <ShieldCheck aria-hidden="true" />
            ) : (
              <ShieldAlert aria-hidden="true" />
            )}
            Checklist an toàn trước khi cấp điện
          </h2>
          <span className="safety-risk-badge" data-risk={config.riskLevel}>
            {config.badge}
          </span>
        </div>
        <div className="safety-checklist-meta">
          <span className="safety-progress-count" aria-live="polite">
            Đã kiểm tra{" "}
            <strong>
              {completedCount}/{total}
            </strong>{" "}
            mục
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              className="safety-reset-btn"
              onClick={onReset}
            >
              <RotateCcw aria-hidden="true" />
              Đặt lại
            </button>
          )}
        </div>
      </div>

      <div
        className="safety-progress-track"
        role="progressbar"
        aria-label="Tiến độ kiểm tra an toàn mạch"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completedCount}
      >
        <div
          className="safety-progress-bar"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div
        className="safety-warning-banner"
        data-risk={config.riskLevel}
        role="note"
      >
        <TriangleAlert aria-hidden="true" />
        <div>
          <strong>{config.warningTitle}</strong>
          <p>{config.warningBody}</p>
        </div>
      </div>

      <ul className="safety-items" aria-label="Danh sách kiểm tra dây nối">
        {config.items.map((item) => {
          const checked = checkedSet.has(item.id);
          return (
            <li
              key={item.id}
              className="safety-item"
              data-checked={checked || undefined}
              data-critical={item.critical || undefined}
            >
              <label>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(item.id)}
                />
                <span className="safety-item-body">
                  <span className="safety-item-title">
                    <strong>{item.label}</strong>
                    {item.critical && (
                      <span className="safety-critical-tag">Quan trọng</span>
                    )}
                  </span>
                  <small>{item.detail}</small>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div
        className="safety-status-footer"
        data-complete={isComplete || undefined}
        role="status"
        aria-live="polite"
      >
        {isComplete ? (
          <>
            <CheckCircle2 aria-hidden="true" />
            <div>
              <strong>{config.completionTitle}</strong>
              <p>{config.completionNote}</p>
            </div>
          </>
        ) : (
          <>
            <ShieldAlert aria-hidden="true" />
            <div>
              <strong>
                Còn {total - completedCount} mục an toàn chưa xác nhận
              </strong>
              <p>
                Em hãy kiểm tra từng dây trên mạch thật và tick đủ các mục phía
                trên trước khi cắm cáp USB hoặc cấp nguồn nhé.
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
