import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";

export function LearningBreadcrumb({ current }: { current: string }) {
  return (
    <nav className="learning-path" aria-label="Đường dẫn">
      <Link href="/" aria-label="Trang chủ">
        <Home aria-hidden="true" />
      </Link>
      <Link href="/forstudent">Khóa học Coding</Link>
      <ChevronRight aria-hidden="true" />
      <Link href="/forstudent/scratch/microbit">Scratch · micro:bit</Link>
      <ChevronRight aria-hidden="true" />
      <span aria-current="page">{current}</span>
    </nav>
  );
}
