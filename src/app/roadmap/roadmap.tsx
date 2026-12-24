import Link from "next/link";
import Brand from "@/components/brand";
import {
  ArrowUpRight,
  Clock3,
  CalendarDays,
  Layers3,
  GraduationCap,
  Flag,
  Laptop,
  ChevronRight,
} from "lucide-react";
import { getTracks } from "@/lib/admin/public-content";
import s from "./roadmap.module.css";

export async function Roadmap({ course }: { course?: string }) {
  const tracks = await getTracks();
  const chosen = tracks.find((t) => t.slug === course) ?? tracks[0];
  const year = tracks.indexOf(chosen) + 1;
  return (
    <div className={s.page}>
      <header>
        <div>
          <Link href="/" aria-label="Coding Space · Trang chủ">
            <Brand variant="coding-space" />
          </Link>
          <Link href="/forstudent" className={s.cta}>
            Vào học <ArrowUpRight size={18} />
          </Link>
        </div>
      </header>
      <main>
        <div className={s.intro}>
          <div>
            <p className={s.label}>Chương trình 2026</p>
            <h1>
              Lộ trình <span>Coding & AI</span>
            </h1>
            <p>
              Chọn một năm học để xem kỹ năng, công cụ và sản phẩm em sẽ thực
              hiện.
            </p>
          </div>
          <div className={s.stats}>
            {(
              [
                [Layers3, "3 học phần", "mỗi năm"],
                [CalendarDays, "14 buổi", "mỗi học phần"],
                [Clock3, "120 phút", "mỗi buổi"],
              ] as const
            ).map(([Icon, value, note]) => (
              <div key={String(value)}>
                <Icon size={21} />
                <strong>{String(value)}</strong>
                {String(note)}
              </div>
            ))}
          </div>
        </div>
        <nav aria-label="Chọn lộ trình">
          {tracks.map(({ icon: Icon, slug, name, age }, i) => (
            <Link
              key={slug}
              aria-current={slug === chosen.slug ? "page" : undefined}
              href={"/roadmap?course=" + slug}
              scroll={false}
            >
              <Icon />
              <small>
                Năm {i + 1} · {age} tuổi
              </small>
              <strong>{name}</strong>
            </Link>
          ))}
        </nav>
        {chosen ? (
          <article key={chosen.slug}>
            <aside>
              <div className={s.label}>
                <GraduationCap size={20} /> Năm {year} · {chosen.age} tuổi
              </div>
              <h2>{chosen.title}</h2>
              <p>{chosen.outcome}</p>
              <h3>
                <Laptop size={18} /> Công cụ và ngôn ngữ
              </h3>
              <p>{chosen.tools}</p>
              {chosen.id === "scratch" ? (
                <Link
                  className={s.cta}
                  href="/forstudent/scratch/microbit/lesson0"
                >
                  Thử micro:bit <ArrowUpRight size={18} />
                </Link>
              ) : (
                <span className={s.pending}>Học trực tuyến · Sắp ra mắt</span>
              )}
            </aside>
            <section>
              <h2>Ba học phần trong năm</h2>
              <ol>
                {chosen.steps.map(([title, body], i) => (
                  <li key={title}>
                    <span>0{i + 1}</span>
                    <div>
                      <small>{["Basic", "Advanced", "Intensive"][i]}</small>
                      <h3>{title}</h3>
                      <p>{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </article>
        ) : (
          <p>Chưa có lộ trình học.</p>
        )}
        <footer>
          <span>
            <Flag size={17} /> Hình thức học trực tiếp hoặc trực tuyến
          </span>
          <Link href="/forstudent">
            Xem các khóa học <ChevronRight size={18} />
          </Link>
        </footer>
      </main>
    </div>
  );
}
