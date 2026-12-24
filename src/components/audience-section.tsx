"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Box,
  ClipboardCheck,
  Download,
  GraduationCap,
  Layers3,
  MonitorPlay,
  Rocket,
  Users,
} from "lucide-react";
import studentArtwork from "../../public/microbit/audience-student-v1.webp";
import teacherArtwork from "../../public/microbit/audience-teacher-v1.webp";

type Audience = "student" | "teacher";
const studentBenefits = [
  {
    icon: Rocket,
    title: "Bắt đầu từ những điều đơn giản",
    desc: "Làm quen với micro:bit, khối lệnh và những thí nghiệm đầu tiên thật dễ dàng.",
  },
  {
    icon: MonitorPlay,
    title: "Thử ngay, hiểu ngay",
    desc: "Vừa học, vừa thực hành với ví dụ trực quan, kết quả hiện ra tức thì.",
  },
  {
    icon: Box,
    title: "Tự tay làm nên sản phẩm",
    desc: "Biến ý tưởng thành sản phẩm thực tế như đèn thông minh, đồng hồ, thiết bị cảnh báo…",
  },
];
const teacherBenefits = [
  {
    icon: Layers3,
    title: "Học liệu sẵn sàng cho buổi học",
    desc: "Mục tiêu, hướng dẫn và bài tập theo từng buổi.",
  },
  {
    icon: Box,
    title: "Giảng giải trực quan hơn",
    desc: "Dùng mô hình 3D để minh họa cách lắp và nối dây.",
  },
  {
    icon: ClipboardCheck,
    title: "Linh hoạt tổ chức thực hành",
    desc: "Chọn bài tập, chương trình mẫu và dự án phù hợp.",
  },
];

export default function AudienceSection({
  audience,
  onChange,
}: {
  audience: Audience;
  onChange: (audience: Audience) => void;
}) {
  const teacher = audience === "teacher";
  const benefits = teacher ? teacherBenefits : studentBenefits;
  return (
    <section id="dong-hanh" className="audience-section">
      <div className="container audience-layout">
        <div className="audience-intro">
          <h2>
            Một không gian.
            <br />
            <span>Hai người đồng hành.</span>
          </h2>
          <p>
            Để học viên hào hứng khám phá.
            <br />
            Để giáo viên tự tin dẫn dắt.
          </p>
          <div
            className="audience-tabs"
            role="tablist"
            aria-label="Chọn vai trò"
          >
            {(
              [
                ["student", "Học viên"],
                ["teacher", "Giáo viên"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                id={`${id}-tab`}
                role="tab"
                aria-selected={audience === id}
                aria-controls="audience-panel"
                tabIndex={audience === id ? 0 : -1}
                onClick={() => onChange(id)}
                onKeyDown={(event) => {
                  let next: Audience | undefined;
                  if (event.key === "ArrowRight" || event.key === "ArrowLeft")
                    next = teacher ? "student" : "teacher";
                  if (event.key === "Home") next = "student";
                  if (event.key === "End") next = "teacher";
                  if (next) {
                    event.preventDefault();
                    onChange(next);
                    document.getElementById(`${next}-tab`)?.focus();
                  }
                }}
              >
                {id === "teacher" ? <Users /> : <GraduationCap />}
                {label}
              </button>
            ))}
          </div>
        </div>
        <div
          key={audience}
          id="audience-panel"
          className={`audience-panel audience-${audience}`}
          role="tabpanel"
          aria-labelledby={`${audience}-tab`}
          tabIndex={0}
        >
          <div className="audience-artwork">
            <Image
              src={studentArtwork}
              className={
                teacher ? "audience-photo" : "audience-photo is-active"
              }
              alt={
                teacher
                  ? ""
                  : "Bo micro:bit nối cáp USB bên cạnh mạch thử và đèn LED đỏ"
              }
              aria-hidden={teacher}
              fill
              sizes="(max-width: 580px) 100vw, 45vw"
              loading="eager"
              unoptimized
            />
            <svg
              className={
                teacher ? "audience-photo is-active" : "audience-photo"
              }
              viewBox="1540 16 597 704"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="Bộ chuẩn bị giảng dạy micro:bit với hộp linh kiện, giáo án và thẻ dự án"
              aria-hidden={!teacher}
            >
              <image
                href={teacherArtwork.src}
                x="0"
                y="0"
                width="2137"
                height="736"
              />
            </svg>
          </div>
          <div className="audience-content">
            <span className="audience-panel-label" aria-hidden={!teacher}>
              {teacher
                ? "DÀNH CHO NGƯỜI TRUYỀN CẢM HỨNG"
                : "DÀNH CHO NHÀ SÁNG TẠO NHỎ"}
            </span>
            <h3>
              {teacher ? (
                <>
                  Bớt thời gian chuẩn bị.
                  <br />
                  <span>Thêm cảm hứng giảng dạy.</span>
                </>
              ) : (
                <>
                  Tò mò là đủ.
                  <br />
                  <span>Cùng bắt đầu nhé!</span>
                </>
              )}
            </h3>
            <div className="audience-benefits">
              {benefits.map(({ icon: Icon, title, desc }) => (
                <article key={title}>
                  <div className="audience-benefit-heading">
                    <span>
                      <Icon />
                    </span>
                    <h4>{title}</h4>
                  </div>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
            <div className="audience-actions">
              <Link
                className="btn btn-dark"
                href={teacher ? "/formentor" : "/forstudent"}
              >
                {teacher ? "Không gian giáo viên" : "Chọn khóa học"}
                <ArrowRight size={21} />
              </Link>
              {teacher && (
                <a
                  className="download-link"
                  href="/microbit/bai-thuc-hanh.zip"
                  download
                >
                  <Download size={20} />
                  Tải bài thực hành
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
