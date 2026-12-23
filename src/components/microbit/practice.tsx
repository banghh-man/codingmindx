import { Extras } from "./projects";
import { useState } from "react";
import {
  Blocks,
  CodeXml,
  Download,
  Cable,
  Lightbulb,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { course } from "./course";
import { lessons } from "./lessons";
import { LearningBreadcrumb } from "./learning-breadcrumb";

export function Practice({
  initial,
  lab,
  onMaterial,
  returnToCourse,
}: {
  initial: number;
  lab: (session: string) => void;
  onMaterial: (index: number) => void;
  returnToCourse?: () => void;
}) {
  const [active, setActive] = useState(initial);
  const item = course[active];
  const base = "/microbit/buoi-" + item.n;
  const materialLinks =
    item.n === "07"
      ? [
          { index: 4, label: "Cảm biến khoảng cách" },
          { index: 2, label: "Cảm biến mưa" },
          { index: 3, label: "Cảm biến hồng ngoại" },
        ]
      : [
          {
            index: item.guide,
            label: `Bài hướng dẫn · ${lessons[item.guide].name}`,
          },
        ];
  return (
    <main className="homework">
      <LearningBreadcrumb current="Bài tập về nhà" />
      <header className="lab-title" data-banner="homework">
        <div>
          <div className="lab-overline">
            Buổi {item.n} · {item.short}
          </div>
          <h1>Bài tập về nhà</h1>
          <p>Chọn một buổi, làm bài chính rồi thử sức với phần mở rộng.</p>
        </div>
        <div className="lab-actions">
          <Button variant="outline" onClick={returnToCourse}>
            Quay lại hướng dẫn
          </Button>
          <Button variant="outline" asChild>
            <a href="/microbit/bai-thuc-hanh.zip" download>
              <Download />
              Tải toàn bộ bài tập
            </a>
          </Button>
        </div>
      </header>
      <nav aria-label="Chọn buổi học" className="practice-tabs">
        {course.map((entry, i) => (
          <button
            key={entry.n}
            aria-current={active === i ? "page" : undefined}
            onClick={() => setActive(i)}
          >
            <small>Buổi </small>
            {entry.n}
          </button>
        ))}
      </nav>
      <section key={item.n} className="practice-lesson" aria-live="polite">
        <div className="practice-heading">
          <div>
            <div className="lab-overline">Bài tập chính · Buổi {item.n}</div>
            <h2>{item.title}</h2>
            <p>{item.goal}</p>
          </div>
          <Button onClick={() => lab(item.n)}>
            Mở buổi {item.n} trong xưởng →
          </Button>
        </div>
        <details className="homework-resources" id="tom-tat-bai">
          <summary>
            <Lightbulb /> Gợi ý, học liệu và đề bài
          </summary>
          <div className="practice-hint-content">
            <p>{item.note}</p>
            <div className="practice-material-links">
              {materialLinks.map(({ index, label }) => (
                <button
                  className="practice-material-button"
                  key={index}
                  type="button"
                  onClick={() => onMaterial(index)}
                >
                  <Cable />
                  {label}
                </button>
              ))}
              <a download href={base + ".txt"}>
                Tải đề bài buổi {item.n} <Download />
              </a>
              <a download href="/microbit/hoc-vien.zip">
                Gói bài tập học viên <Download />
              </a>
            </div>
          </div>
        </details>
        <div className="lab-grid">
          {[true, false].map((s) => {
            const tool = s ? "Scratch" : "MakeCode",
              Icon = s ? Blocks : CodeXml;
            return (
              <section className="lab-paper practice-card" key={tool}>
                <h2>
                  <Icon />
                  {tool}
                </h2>
                <ol>
                  {(s ? item.scratch : item.make).map((line, i) => (
                    <li key={line}>
                      <b>
                        {
                          [
                            "1 · Chạy bài mẫu",
                            "2 · Mở bài cho học viên",
                            "3 · Tự kiểm tra",
                          ][i]
                        }
                      </b>
                      {line}
                    </li>
                  ))}
                </ol>
                <div className="lab-actions">
                  <Button asChild>
                    <a download href={base + (s ? ".sb3" : ".mkcd")}>
                      <Download />
                      Bài mẫu {s ? "(.sb3)" : "(.mkcd)"}
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a download href={base + "-trong" + (s ? ".sb3" : ".mkcd")}>
                      <Download />
                      Bài cho học viên
                    </a>
                  </Button>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={
                      s
                        ? "https://scratch.mit.edu/projects/editor/"
                        : "https://makecode.microbit.org/"
                    }
                  >
                    Mở {tool} <ExternalLink />
                  </a>
                </div>
                <p>
                  {s
                    ? "Chọn Tập tin → Tải từ máy tính. Chọn Sân khấu hoặc nhân vật để xem mã. Dùng bàn phím để thử."
                    : "Chọn Import → Import File. Chọn Blocks để ghép lệnh và chạy trên bo ảo."}
                </p>
                {!s && (
                  <a download href={base + ".ts.txt"}>
                    Tải mã để dán vào JavaScript
                  </a>
                )}
              </section>
            );
          })}
        </div>
      </section>
      <Extras key={active} index={active} />
    </main>
  );
}
