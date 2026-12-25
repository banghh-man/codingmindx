import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, BookOpen, Box, Clock3 } from "lucide-react";
import Brand from "@/components/brand";
import { AuthAccount } from "@/components/auth-account";
import { courseRoot } from "@/components/microbit/routes";
import styles from "./courses.module.css";

import { getTracks } from "@/lib/admin/public-content";
export default async function StudentCourses() {
  const upcoming = (await getTracks()).filter((t) => t.id !== "scratch");
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <nav aria-label="Điều hướng học viên">
          <Link href="/" aria-label="mindX Coding Space · Trang chủ">
            <Brand variant="coding-space" priority />
          </Link>
          <div className={styles.headerActions}>
            <AuthAccount hideGuest />
            <Link href="/" className={styles.back} aria-label="Về trang chủ">
              <ArrowLeft size={18} />
              <span>Trang chủ</span>
            </Link>
          </div>
        </nav>
      </header>
      <main className={styles.main}>
        <p className={styles.eyebrow}>Không gian học viên</p>
        <h1>
          Chọn khóa học <span>Coding</span>
        </h1>
        <Link href={courseRoot + "/lesson0"} className={styles.feature}>
          <div className={styles.art}>
            <Image
              src="/microbit/hero-ribbon-5x5-soft-v3.png"
              alt=""
              fill
              priority
              unoptimized
            />
          </div>
          <div className={styles.copy}>
            <span className={styles.live}>Đang mở</span>
            <h2>
              Scratch <span>· micro:bit</span>
            </h2>
            <p>
              Kéo thả khối lệnh Scratch, lắp mạch trên bàn 3D và điều khiển cảm
              biến với micro:bit.
            </p>
            <div className={styles.details}>
              <BookOpen size={18} />6 bài học <Box size={18} />
              MicroLAB 3D
            </div>
            <span className={styles.start}>
              Vào học micro:bit <ArrowUpRight size={20} />
            </span>
          </div>
        </Link>
        <section aria-labelledby="next-courses">
          <h2 id="next-courses">Khóa học sắp ra mắt</h2>
          <ul className={styles.grid}>
            {upcoming.map(({ name, icon: Icon, description, slug }) => (
              <li key={name}>
                <div>
                  <Icon size={28} aria-hidden="true" />
                  <span>
                    <Clock3 size={14} />
                    Coming Soon
                  </span>
                </div>
                <h3>{name}</h3>
                <p>{description}</p>
                <Link href={"/forstudent/" + slug} className={styles.preview}>
                  Xem lộ trình <ArrowUpRight size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
