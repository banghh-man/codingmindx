import type { Metadata } from "next";
import MicrobitGuide from "@/components/microbit/guide";
import "./microbit.css";
export const metadata: Metadata = {
  icons: { icon: "/microbit/mindx.svg" },
  title: { absolute: "Xưởng khám phá micro:bit · Hướng dẫn 3D" },
  description:
    "Hướng dẫn nối dây micro:bit từng bước bằng mô hình 3D, dành cho học viên lớp 5.",
};
export default function Page() {
  return <MicrobitGuide />;
}
import "./studio.css";
