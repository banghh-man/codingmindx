"use client";
import { useState } from "react";
import Link from "next/link";
import Brand from "../brand";
import { BookOpen, MessageSquare } from "lucide-react";
import Guide from "../microbit/guide";
import { MentorUserDock } from "./user-dock";
import { ZaloComposer } from "./zalo-composer";
const tabs = [
  ["lessons", "Bài học 00–05", BookOpen],
  ["zalo", "Nội dung gửi Zalo", MessageSquare],
] as const;
export function MentorWorkspace({
  initialView,
  initialLesson,
  initialSession,
  userName,
  exercises,
}: {
  initialView: string;
  initialLesson: string;
  initialSession: string;
  userName: string;
  exercises: import("@/lib/admin/model").Exercise[];
}) {
  const [tab, setTab] = useState("lessons");
  return (
    <div className="mentor-workspace">
      <header className="mentor-top">
        <Link href="/" aria-label="MindX Coding Space · Về trang chủ">
          <Brand variant="coding-space" priority />
        </Link>
        <h1 className="sr-only">Không gian giáo viên</h1>
        <MentorUserDock name={userName} />
      </header>
      <nav className="mentor-tabs" aria-label="Công cụ giáo viên">
        {tabs.map(([id, label, Icon]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>
      <div hidden={tab !== "lessons"}>
        <Guide
          key={initialView + initialLesson + initialSession}
          mentor
          exercises={exercises}
          initialView={initialView}
          initialLesson={initialLesson}
          initialSession={initialSession}
        />
      </div>
      {tab === "zalo" && (
        <main className="mentor-main">
          <ZaloComposer teacherName={userName} />
        </main>
      )}
    </div>
  );
}
