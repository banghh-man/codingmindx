"use client";
import { useRef, useState } from "react";
import {
  ChevronRight,
  Headset,
  MessageCircle,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { Lesson } from "../microbit/lessons";
import { lessonPresentations } from "../microbit/lesson-presentation";
import { difficulties } from "./teaching-data";

function searchable(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("vi")
    .replace(/đ/g, "d");
}

export function MentorTeachingSupport({ lesson }: { lesson: Lesson }) {
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const number = lessonPresentations[lesson.id].number;
  const allItems = [
    ...(difficulties[lesson.id] ?? []).map((item) => ({
      ...item,
      scope: "Bài " + number,
    })),
    ...difficulties.common.map((item) => ({ ...item, scope: "Chung" })),
  ];
  const search = searchable(query).trim().replace(/\s+/g, " ");
  const items = allItems.filter((item) => {
    const text = searchable(Object.values(item).join(" "));
    return text.includes(search);
  });
  const selected = items.find((item) => item.symptom === selection) ?? items[0];
  function clearSearch() {
    setQuery("");
    searchInput.current?.focus({ preventScroll: true });
  }

  return (
    <section
      className="mentor-teaching-support"
      aria-labelledby="teaching-support-title"
    >
      <header className="teaching-support-header">
        <div>
          <h2 id="teaching-support-title">
            <Headset aria-hidden="true" /> Hỗ trợ giảng dạy
          </h2>
          <p>Chọn tình huống để xem cách kiểm tra và xử lý trong buổi học.</p>
        </div>
        <span className="teaching-support-lesson">
          Bài {number} · {lesson.name}
        </span>
      </header>
      <div className="teaching-support-layout">
        <section
          className="teaching-support-sidebar"
          aria-label="Danh sách tình huống"
        >
          <div className="teaching-support-search-area">
            <label className="teaching-support-search">
              <span className="sr-only">Tìm tình huống</span>
              <Search size={18} aria-hidden="true" />
              <input
                ref={searchInput}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm USB, Bluetooth, tín hiệu…"
              />
            </label>
            {query && (
              <button
                type="button"
                className="teaching-support-clear"
                aria-label="Xóa tìm kiếm"
                onClick={clearSearch}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="teaching-support-count" role="status">
            {items.length} tình huống{query.trim() ? " phù hợp" : " thường gặp"}
          </p>
          <nav className="teaching-support-list" aria-label="Chọn tình huống">
            {items.map((item, index) => (
              <button
                type="button"
                key={item.symptom}
                aria-pressed={item === selected}
                aria-controls="teaching-support-detail"
                onClick={() => setSelection(item.symptom)}
              >
                <span className="teaching-support-number" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="teaching-support-item-text">
                  <small>{item.scope}</small>
                  <span>{item.symptom}</span>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            ))}
          </nav>
        </section>
        {selected ? (
          <article
            className="teaching-support-detail"
            id="teaching-support-detail"
            aria-labelledby="teaching-support-symptom"
          >
            <header>
              <span className="teaching-support-detail-label">
                {selected.scope} · Hướng dẫn xử lý
              </span>
              <h3 id="teaching-support-symptom">{selected.symptom}</h3>
            </header>
            <div className="teaching-support-actions">
              {[
                ["Kiểm tra", selected.check],
                ["Xử lý", selected.fix],
              ].map(([title, text], index) => (
                <section key={title}>
                  <span
                    className="teaching-support-action-number"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                </section>
              ))}
            </div>
            <section className="teaching-support-prompt">
              <h4>
                <MessageCircle size={18} aria-hidden="true" /> Gợi mở cho học
                sinh
              </h4>
              <p>{selected.prompt}</p>
            </section>
          </article>
        ) : (
          <div className="teaching-support-empty">
            <SearchX size={32} aria-hidden="true" />
            <h3>Chưa tìm thấy tình huống</h3>
            <p>Thử từ khóa ngắn hơn, như USB, nguồn hoặc tín hiệu.</p>
            <button type="button" onClick={clearSearch}>
              Xem tất cả tình huống
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
