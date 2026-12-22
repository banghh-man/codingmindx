import { Plus } from "lucide-react";
import faqArtwork from "../../public/microbit/faq-reference-v1.png";

const questions = [
  {
    question: "Chưa biết lập trình có học được không?",
    answer:
      "Có. Em có thể bắt đầu từ bài làm quen micro:bit, quan sát hướng dẫn lắp mạch từng bước và thực hành bằng các khối lệnh. Hãy đi từ bài đầu tiên và nhờ giáo viên hỗ trợ khi cần.",
  },
  {
    question: "Có cần bộ micro:bit thật để bắt đầu?",
    answer:
      "Em có thể xem hướng dẫn lắp ráp 3D và thử lập trình trong xưởng mô phỏng trước. Khi thực hành với phần cứng thật, cần chuẩn bị đúng linh kiện của bài và có giáo viên kiểm tra kết nối, nguồn điện.",
  },
  {
    question: "Giáo viên có thể sử dụng học liệu như thế nào?",
    answer:
      "Thầy cô có thể mở hướng dẫn 3D khi giảng bài, xem mục tiêu và bài tập theo buổi, tải bộ bài thực hành hoặc bộ học liệu học viên để chuẩn bị cho lớp.",
  },
  {
    question: "Bài thực hành có thể tải về không?",
    answer:
      "Có. Bộ bài thực hành và học liệu học viên có sẵn ở mục dành cho giáo viên. Trong từng bài cũng có các chương trình mẫu để mở bằng MakeCode hoặc Scratch.",
  },
];

function QuestionIcon({ index }: { index: number }) {
  return (
    <svg
      className="faq-question-icon"
      viewBox="0 0 64 54"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {index === 0 && (
        <>
          <rect x="9" y="7" width="46" height="32" rx="3" />
          <path d="M5 42h54l-3 5H8ZM25 18l-6 5 6 5m14-10 6 5-6 5m-5-12-4 16" />
        </>
      )}
      {index === 1 && (
        <>
          <rect x="8" y="8" width="48" height="38" rx="8" />
          <rect x="27" y="14" width="10" height="4" rx="2" strokeWidth="2" />
          <circle cx="17" cy="37" r="2.5" />
          <circle cx="47" cy="37" r="2.5" />
          {[24, 28, 32, 36, 40].flatMap((x) =>
            [23, 27, 31, 35].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="1"
                fill="currentColor"
                stroke="none"
              />
            )),
          )}
        </>
      )}
      {index === 2 && (
        <>
          <path d="M25 11h31v29H34M25 11v5m10 6h14m-14 7h10" />
          <circle cx="16" cy="27" r="7" />
          <path d="M5 49v-4a11 11 0 0 1 22 0v4Z" />
        </>
      )}
      {index === 3 && (
        <>
          <path
            d="M29 7h6v24l7-7 4 4-14 14-14-14 4-4 7 7ZM11 37v11h42V37"
            strokeWidth="4.5"
          />
        </>
      )}
    </svg>
  );
}

export default function FaqSection() {
  return (
    <section
      id="hoi-dap"
      className="section container faq-section"
      aria-labelledby="faq-heading"
    >
      <div className="faq-intro">
        <p className="eyebrow">BẠN CÓ THỂ ĐANG TÒ MÒ</p>
        <h2 id="faq-heading">
          Trước khi <span>bắt đầu.</span>
        </h2>
        <p className="faq-description">
          Một vài giải đáp để buổi khám phá
          <br className="faq-desktop-break" /> đầu tiên thêm dễ dàng.
        </p>
        <svg
          className="faq-artwork"
          viewBox="130 290 640 430"
          width="640"
          height="430"
          role="img"
          aria-label="Bo mạch micro:bit với trái tim LED đỏ và bong bóng dấu hỏi"
        >
          <defs>
            <clipPath id="faq-artwork-clip">
              <path d="M550 290H770V720H130V340H550Z" />
            </clipPath>
          </defs>
          <image
            href={faqArtwork.src}
            width="2105"
            height="747"
            clipPath="url(#faq-artwork-clip)"
          />
        </svg>
      </div>
      <div className="faq-list">
        {questions.map(({ question, answer }, index) => (
          <details key={question}>
            <summary>
              <QuestionIcon index={index} />
              <span>{question}</span>
              <Plus className="faq-toggle" aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
