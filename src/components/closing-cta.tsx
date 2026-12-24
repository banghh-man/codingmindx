import Link from "next/link";
import { ArrowRight } from "lucide-react";
import artwork from "../../public/microbit/closing-cta-reference-v1.png";

export default function ClosingCta() {
  return (
    <section
      id="bat-dau"
      className="closing-cta"
      aria-labelledby="closing-cta-heading"
    >
      <svg
        className="closing-circuits"
        viewBox="0 0 2172 724"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1.5">
          <path d="m356 0 43 43q10 11 24 11h158q13 0 23 10l61 53M1756 0l-102 102q-10 11-24 11h-95M2172 90h-162q-15 0-25 11l-94 79M63 724l91-90q11-11 27-11h290q14 0 24-13M1658 724l128-128q10-11 24-11h88q14 0 24-11l96-98q11-12 28-12h126" />
          <circle cx="667" cy="118" r="4" fill="#fff4f6" />
          <circle cx="1534" cy="113" r="4" fill="#fff4f6" />
          <circle cx="1891" cy="180" r="5" fill="currentColor" />
          <circle cx="495" cy="610" r="5" fill="currentColor" />
        </g>
      </svg>
      <div className="closing-cta-layout">
        <div className="closing-cta-copy">
          <h2 id="closing-cta-heading">
            <span>Sẵn sàng tạo nên</span>
            <span>điều gì đó của</span>
            <span className="closing-title-accent">riêng mình?</span>
          </h2>
          <p>Chọn khóa học để bắt đầu dự án đầu tiên.</p>
        </div>
        <svg
          className="closing-cta-artwork"
          viewBox="630 0 1025 724"
          width="1025"
          height="724"
          role="img"
          aria-label="Mô hình bãi đỗ xe thông minh với micro:bit, cảm biến siêu âm, đèn giao thông và xe màu đỏ"
        >
          <defs>
            <clipPath id="closing-artwork-clip">
              <path d="M720 0H1655V240H1580V390H1655V724H630V210H720Z" />
            </clipPath>
            <filter
              id="closing-artwork-feather"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <mask
              id="closing-artwork-mask"
              maskUnits="userSpaceOnUse"
              x="630"
              y="0"
              width="1025"
              height="724"
            >
              <path
                d="M765 0H1655V195H1535V435H1655V724H630V255H765Z"
                fill="white"
                filter="url(#closing-artwork-feather)"
              />
            </mask>
          </defs>
          <image
            href={artwork.src}
            width="2172"
            height="724"
            clipPath="url(#closing-artwork-clip)"
            mask="url(#closing-artwork-mask)"
          />
        </svg>
        <div className="closing-cta-action">
          <Link className="closing-start-button" href="/forstudent">
            Cùng bắt đầu thôi <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
