import Link from "next/link";
import { ArrowLeft, Presentation } from "lucide-react";
import Brand from "@/components/brand";

export default function Mentor() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-[#fafafc] px-5 text-center font-['Be_Vietnam_Pro',sans-serif] text-[#171717]">
      <Link href="/" aria-label="mindX Coding Space · Trang chủ">
        <Brand variant="coding-space" />
      </Link>
      <section className="w-full max-w-xl rounded-3xl border border-zinc-200 bg-white px-6 py-12 shadow-sm">
        <Presentation
          aria-hidden="true"
          className="mx-auto mb-6 rounded-2xl bg-rose-50 p-3 text-[#e90036]"
          size={60}
        />
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#e90036]">
          Coming soon
        </p>
        <h1 className="text-3xl font-bold tracking-tight">
          Không gian giáo viên
        </h1>
        <p className="mt-4 text-zinc-600">
          Khu vực dành cho giáo viên đang được chuẩn bị.
        </p>
        <Link
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#e90036] px-5 py-3 font-semibold text-white hover:bg-rose-800"
          href="/"
        >
          <ArrowLeft size={18} />
          Về trang chủ
        </Link>
      </section>
    </main>
  );
}
