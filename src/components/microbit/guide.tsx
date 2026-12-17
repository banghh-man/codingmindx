"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { Catalog } from "./catalog";
import { Practice } from "./practice";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  ShieldCheck,
  CircuitBoard,
  TrafficCone,
  CloudRain,
  Radio,
  Ruler,
  Unplug,
  BookOpen,
  Download,
  ExternalLink,
  Copy,
  CodeXml,
  Blocks,
  Cable,
  MousePointerClick,
  Box,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { lessons, type Lesson } from "./lessons";
const Viewer = dynamic(() => import("./viewer"), {
  ssr: false,
  loading: () => (
    <div className="lab-stage loading" role="status">
      Đang dựng mô hình 3D…
    </div>
  ),
});
const icons = [CircuitBoard, TrafficCone, CloudRain, Radio, Ruler];
function AssemblyStage({
  lesson,
  step,
  onStep,
  onPractice,
}: {
  lesson: Lesson;
  step: number;
  onStep: (i: number) => void;
  onPractice: () => void;
}) {
  const { steps } = lesson;
  const current = steps[step];
  const count = steps.length;
  return (
    <section className="assembly-stage wiring-stage" aria-label={lesson.name}>
      <Viewer onStep={onStep} lesson={lesson} step={step} />
      <div className="wiring-step">
        <div aria-live="polite" aria-atomic="true">
          <h2>
            <span>
              Bước {step + 1}/{count}
            </span>{" "}
            {current.title}
          </h2>
          <p>{current.text}</p>
          <p className="wiring-check">{current.check}</p>
        </div>
        <nav aria-label="Các bước lắp ráp">
          <Button
            variant="outline"
            aria-label="Bước trước"
            disabled={!step}
            onClick={() => onStep(step - 1)}
          >
            <ArrowLeft />
          </Button>
          <select
            aria-label="Chọn bước lắp ráp"
            value={step}
            onChange={(e) => onStep(Number(e.target.value))}
          >
            {steps.map((s, i) => (
              <option key={s.title} value={i}>
                {i + 1}. {s.title}
              </option>
            ))}
          </select>
          <Button
            aria-label="Bước tiếp theo"
            disabled={step === count - 1}
            onClick={() => onStep(step + 1)}
          >
            <ArrowRight />
          </Button>
        </nav>
      </div>

      <div className="assembly-footer">
        <Challenge
          key={step}
          lesson={lesson}
          step={step}
          advance={() => onStep(step + 1)}
        />
        <Button onClick={onPractice}>
          Bài tập <ArrowRight />
        </Button>
      </div>
    </section>
  );
}

const scratchResults = [
  ["Trái tim", "Mặt cười"],
  ["Đèn xanh", "Đèn đỏ"],
  ["Trời khô", "Trời mưa"],
  ["Có tín hiệu", "Chưa có tín hiệu"],
  ["Ở gần", "Ở xa"],
];
function Safety() {
  return (
    <Dialog>
      <DialogTrigger className="lab-help">
        <ShieldCheck />
        Quy tắc an toàn
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="text-2xl font-bold">Trước khi lắp</DialogTitle>
        <DialogDescription>
          Em đọc tên chân, bạn kiểm tra dây, thầy cô kiểm tra nguồn.
        </DialogDescription>
        <ol className="mt-4 list-decimal space-y-3 pl-6">
          <li>
            Rút cáp USB và pin trước khi tháo, lắp hoặc đổi dây. Đặt mạch trên
            bàn khô.
          </li>
          <li>
            Hàng vàng dùng cho tín hiệu. Hàng đen là GND. Nhờ thầy cô kiểm tra
            điện áp ở chân đỏ của IObit trước khi dùng.
          </li>
          <li>
            Không nối 3V với GND. Đừng đưa 5V vào chân tín hiệu micro:bit.
          </li>
          <li>
            Chỉ nối một bài mỗi lần. Chỉ nhỏ nước lên tấm dò mưa. Không dùng lửa
            thật để thử.
          </li>
          <li>Nếu mạch nóng hoặc có mùi lạ, ngắt nguồn và báo thầy cô.</li>
        </ol>
      </DialogContent>
    </Dialog>
  );
}

function Program({
  lesson,
  index,
  scratch,
  select,
}: {
  lesson: Lesson;
  index: number;
  scratch: boolean;
  select: (active: boolean) => void;
}) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(lesson.code);
      setMessage("Đã sao chép mã.");
    } catch {
      setMessage("Em hãy chọn đoạn mã rồi sao chép bằng tay.");
    }
  }
  return (
    <section className="lab-paper programs" id="chuong-trinh">
      <header>
        <h2>Chương trình tham khảo</h2>
        <div className="lab-switch">
          <button aria-pressed={!scratch} onClick={() => select(false)}>
            <CodeXml />
            MakeCode
          </button>
          <button aria-pressed={scratch} onClick={() => select(true)}>
            <Blocks />
            Scratch
          </button>
        </div>
      </header>
      {scratch ? (
        <div className="lab-program lab-scratch">
          <div>
            <h3>Điều khiển sân khấu bằng nút A và B</h3>
            <p>
              {index === 0
                ? "Thử xem máy tính có nhận nút bấm trên bo không."
                : "Bài này dùng hai nút trên micro:bit để minh họa kết quả trên sân khấu. Để chạy đèn hoặc đọc cảm biến thật, em chọn MakeCode."}
            </p>
            <a
              className="scratch-picture"
              href={"/microbit/" + lesson.id + ".svg"}
              target="_blank"
              rel="noreferrer"
              title="Mở hình lớn"
            >
              <Image
                src={"/microbit/" + lesson.id + ".svg"}
                width={380}
                height={300}
                unoptimized
                alt={scratchResults[index]
                  .map(
                    (r, i) =>
                      "Khi nút " +
                      (i ? "B" : "A") +
                      " được ấn, đổi phông nền thành " +
                      r,
                  )
                  .join(". ")}
              />
            </a>
            <div className="lab-actions">
              <Button asChild>
                <a href={"/microbit/" + lesson.id + ".sb3"} download>
                  <Download />
                  Tải bài Scratch (.sb3)
                </a>
              </Button>
              <a
                href="https://scratch.mit.edu/projects/editor/"
                target="_blank"
                rel="noreferrer"
              >
                Mở Scratch <ExternalLink />
              </a>
            </div>
            <p>Chưa có bo? Nhấn phím A hoặc B trên bàn phím để thử.</p>
          </div>
          <div>
            <h3>Kết nối Scratch trên Windows</h3>
            <ol>
              <li>
                Lưu bài cũ. Bật Bluetooth và kết nối Internet. Nhờ thầy cô cài
                và mở{" "}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href="https://scratch.mit.edu/microbit"
                >
                  Scratch Link
                </a>
                .
              </li>
              <li>
                Trên trang đó, tải và giải nén tệp Scratch dành cho micro:bit.
                Chép tệp <b>.hex</b> vào ổ MICROBIT qua cáp USB. Chờ bo chạy tên
                gồm 5 ký tự.
              </li>
              <li>
                Tải bài <b>.sb3</b> ở đây. Trong Scratch chọn{" "}
                <b>Tập tin → Tải từ máy tính</b>. Chọn Sân khấu để xem các khối
                lệnh.
              </li>
              <li>
                Chọn tiện ích micro:bit, bấm kết nối và chọn đúng tên bo. Giữ bo
                có điện. Nhấn A rồi B để đổi hình.
              </li>
            </ol>
            <p>
              USB dùng để nạp tệp. Scratch nhận nút bấm qua Bluetooth. Khi quay
              lại MakeCode, em cần nạp lại bài .hex của mình.
            </p>
          </div>
        </div>
      ) : (
        <div className="lab-program">
          <div>
            <h3>Nạp bài vào micro:bit</h3>
            <ol>
              <li>
                Nối cổng trên micro:bit với máy tính bằng dây USB truyền dữ
                liệu.
              </li>
              <li>
                Trong MakeCode, chọn <b>Dự án mới → JavaScript</b>. Thay mã mẫu
                bằng đoạn mã của bài này. Chọn <b>Blocks</b> để xem bằng khối
                lệnh.
              </li>
              <li>
                Nhấn <b>Tải xuống</b>. Chép tệp .hex vào ổ MICROBIT hoặc chọn
                kết nối thiết bị trong MakeCode để nạp trực tiếp.
              </li>
              <li>Chờ đèn báo ngừng nháy. Thử theo mục “Kết quả cần tìm”.</li>
            </ol>
            <a
              href="https://makecode.microbit.org/"
              target="_blank"
              rel="noreferrer"
            >
              Mở MakeCode <ExternalLink />
            </a>
          </div>
          <div>
            <div className="lab-actions">
              <Button variant="outline" onClick={copy}>
                <Copy />
                Sao chép mã
              </Button>
              <span role="status">{message}</span>
            </div>
            <pre>
              <code>{lesson.code}</code>
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}

export default function Guide() {
  const [catalog, setCatalog] = useState(false);
  const [practice, setPractice] = useState(false);
  const [guideIndex, setGuideIndex] = useState(0);
  const [guideStep, setGuideStep] = useState(0);
  const [index, setIndex] = useState(0),
    [step, setStep] = useState(0),
    [scratch, setScratch] = useState(false);
  const lesson = lessons[index];

  const work = useRef<HTMLDivElement>(null);

  function change(i: number) {
    setStep(i);
  }
  function choose(i: number) {
    if (i === -1) {
      setCatalog(true);
      setPractice(false);
      window.scrollTo(0, 0);
      return;
    }
    setCatalog(false);
    setPractice(false);
    setIndex(i);
    setStep(0);
    setScratch(false);
    window.scrollTo(0, 0);
  }
  function openLessonMaterials(i: number) {
    choose(i);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.getElementById("lesson-materials")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      ),
    );
  }
  function openCourseMaterials() {
    setGuideIndex(index);
    setGuideStep(step);
    setPractice(true);
    setCatalog(false);
    window.scrollTo(0, 0);
  }
  function returnToCourse() {
    setPractice(false);
    setCatalog(false);
    setIndex(guideIndex);
    setStep(guideStep);
    window.scrollTo(0, 0);
  }
  function program() {
    document.getElementById("chuong-trinh")?.scrollIntoView({ block: "start" });
  }
  function jump(i: number) {
    change(i);

    work.current?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="lab">
      <aside className="lab-side">
        <div className="lab-brand">
          <Image
            src="/microbit/mindx.svg"
            alt=""
            width={48}
            height={48}
            unoptimized
          />
          <div>
            <b>Coding MindX</b>
            <small>Xưởng lắp ráp 3D</small>
          </div>
        </div>
        <div className="lab-overline">Bài hướng dẫn</div>
        <nav aria-label="Bài hướng dẫn">
          <button
            aria-current={!practice && catalog ? "page" : undefined}
            onClick={() => choose(-1)}
          >
            <Box />
            <span>
              <small>Bài 00</small>Giới thiệu linh kiện
            </span>
            <ChevronRight />
          </button>
          {lessons.map((l, i) => {
            const Icon = icons[i];
            return (
              <button
                key={l.id}
                aria-current={
                  !practice && !catalog && i === index ? "page" : undefined
                }
                onClick={() => choose(i)}
              >
                <Icon />
                <span>
                  <small>Bài 0{i + 1}</small>
                  {l.name}
                </span>
                <ChevronRight />
              </button>
            );
          })}
        </nav>
        <div className="lab-overline">Bài thực hành</div>
        <nav aria-label="Bài thực hành" className="practice-nav">
          <button
            aria-current={practice ? "page" : undefined}
            onClick={() => {
              setPractice(true);
              window.scrollTo(0, 0);
            }}
          >
            <GraduationCap />
            <span>
              <small>7 buổi</small>Bài tập theo buổi
            </span>
            <ChevronRight />
          </button>
        </nav>
        <div className="lab-bottom">
          <Unplug />
          <b>Rút nguồn trước khi lắp</b>
          <p>Nhờ thầy cô kiểm tra dây trước khi cấp điện.</p>
          <Safety />
        </div>
      </aside>
      {practice ? (
        <Practice
          onMaterial={openLessonMaterials}
          returnToCourse={returnToCourse}
        />
      ) : catalog ? (
        <Catalog />
      ) : (
        <main>
          <header className="lab-title">
            <div>
              <div className="lab-overline">
                Bài 0{index + 1} <span> / 05</span>
              </div>
              <h1>{lesson.name}</h1>
            </div>
            <div className="lab-actions">
              <Safety />
              <Button onClick={program} variant="outline">
                <CodeXml />
                Chương trình
              </Button>
            </div>
          </header>
          <div className="lab-work lab-assembly" ref={work}>
            <AssemblyStage
              key={lesson.id}
              lesson={lesson}
              step={step}
              onStep={change}
              onPractice={openCourseMaterials}
            />
          </div>
          {index !== 0 && (
            <div className="lab-warning">
              <ShieldCheck />
              <div>
                <b>Trước khi cắm dây</b>
                <p>{lesson.caution}</p>
              </div>
            </div>
          )}
          <div className="lab-grid">
            <section className="lab-paper">
              <h2>
                <BookOpen />
                Các bước thực hành
              </h2>
              {lesson.steps.map((item, i) => (
                <button
                  className="lab-row"
                  key={i}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => jump(i)}
                >
                  <span>{i < step ? <Check /> : i + 1}</span>
                  {item.title}

                  <ChevronRight />
                </button>
              ))}

              {["MakeCode", "Scratch"].map((name, i) => (
                <button
                  key={name}
                  className="lab-row"
                  onClick={() => {
                    setScratch(i === 1);
                    requestAnimationFrame(() =>
                      document
                        .getElementById("chuong-trinh")
                        ?.scrollIntoView({ block: "start" }),
                    );
                  }}
                >
                  <span>{i ? <Blocks /> : <CodeXml />}</span>Thử với {name}
                  <ChevronRight />
                </button>
              ))}
            </section>
            <section className="lab-paper" id="lesson-materials">
              <h2>
                <Cable />
                Dụng cụ cần có
              </h2>
              <p>{lesson.materials}</p>
              {index !== 0 && (
                <>
                  <h3>Bảng nối dây</h3>
                  <p>Mỗi bài lắp riêng. Tắt loa IObit trước khi dùng P0.</p>
                  <table>
                    <thead>
                      <tr>
                        <th>Đầu 1</th>
                        <th>Đầu 2</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lesson.steps.map(
                        ({ wire: w }, i) =>
                          w && (
                            <tr
                              key={i}
                              aria-current={i === step ? "step" : undefined}
                            >
                              <td>
                                <span style={{ background: w.color }} />
                                {w.from}
                              </td>
                              <td>{w.to}</td>
                            </tr>
                          ),
                      )}
                    </tbody>
                  </table>
                </>
              )}
              {lesson.id === "sieum" && (
                <p>
                  Thầy cô lắp sẵn cầu chia. Nối Echo qua R1 (2,2 kΩ) tới điểm
                  giữa. Từ đây nối R2 (3,3 kΩ) về GND. Chỉ nối điểm giữa với P1
                  sau khi đã đo mức tín hiệu.
                </p>
              )}
              <h3>Kết quả cần tìm</h3>
              <p>{lesson.result}</p>
            </section>
          </div>
          <Program
            key={lesson.id}
            lesson={lesson}
            index={index}
            scratch={scratch}
            select={setScratch}
          />
          <details className="lab-paper">
            <summary>
              <GraduationCap />
              Tài liệu dành cho giáo viên
            </summary>
            <p>
              Mô hình dựng theo ảnh, kích thước ước lượng. Đối chiếu chữ in trên
              bo thật, xác nhận nguồn và thử từng chương trình trước giờ học.
              Phần cứng chưa được kiểm thử trực tiếp. Màu dây chỉ giúp theo dõi.
            </p>
            <div className="lab-actions">
              {[
                ["Chân micro:bit", "https://makecode.microbit.org/device/pins"],
                [
                  "IObit V2.0",
                  "https://docs.rs-online.com/a4bf/A700000007295351.pdf",
                ],
                [
                  "Scratch Link",
                  "https://support.microbit.org/support/solutions/articles/19000026080-using-the-micro-bit-with-scratch",
                ],
                ["HC-SR04", "https://make.cs.umass.edu/uc/ultrasonic.html"],
              ].map(([name, url]) => (
                <a key={name} target="_blank" rel="noreferrer" href={url}>
                  {name} ↗
                </a>
              ))}
              <a href="/microbit/huong-dan.md" download>
                Tải tài liệu
              </a>
            </div>
          </details>
          <footer>
            <MousePointerClick />
            Chọn một bước để xem lại. Em có thể xoay mô hình bằng chuột hoặc
            ngón tay.
          </footer>
        </main>
      )}
    </div>
  );
}

function Challenge({
  lesson,
  step,
  advance,
}: {
  lesson: Lesson;
  step: number;
  advance: () => void;
}) {
  const [wrong, setWrong] = useState(false);
  const next = lesson.steps[step + 1];
  const wire = next?.wire;
  const intro = [
    ["Căn cạnh nào?", "Cạnh vàng", "Cạnh USB"],
    ["Lắp bo thế nào?", "Đẩy đều hai bên", "Ấn vào LED"],
    ["Dùng cổng trên bo nào?", "micro:bit", "IObit"],
    ["Chọn cáp USB", "Cáp dữ liệu", "Cáp chỉ sạc"],
  ][step];
  if (!wire && (!intro || lesson.id !== "ketnoi"))
    return (
      <p>
        {next
          ? "Chọn bước cuối để thử mô phỏng."
          : "Thử các nút mô phỏng bên dưới mô hình."}
      </p>
    );
  const question = wire ? "Nối từ " + wire.from + " đến đâu?" : intro[0];
  const correct = wire?.to ?? intro[1];
  const options = wire
    ? lesson.steps.flatMap((s) => (s.wire ? [s.wire.to] : []))
    : intro.slice(1);
  return (
    <label className="lab-challenge">
      <span aria-live="polite">
        {wrong ? "Chưa đúng. Thử lại nhé!" : question}
      </span>
      <select
        value=""
        aria-label={question}
        onChange={(e) => {
          if (e.target.value === correct) advance();
          else setWrong(true);
        }}
      >
        <option disabled value="">
          Tự lắp thử
        </option>
        {[...new Set(options)]
          .sort((a, b) => a.localeCompare(b, "vi"))
          .map((option) => (
            <option key={option}>{option}</option>
          ))}
      </select>
    </label>
  );
}
