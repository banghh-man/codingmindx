import { practiceSessions } from "@/components/microbit/course";
import { kits, taskTypes } from "@/components/microbit/homework";

export const collections = [
  "accounts",
  "exercises",
  "slides",
  "tracks",
] as const;
export type Collection = (typeof collections)[number];
export type Fields = Record<string, string>;
export type Entry = { id: string; version: number; fields: Fields };
export type AdminData = Record<Collection, Entry[]> & {
  practiceRevision?: number;
};
export type Change = {
  collection: Collection;
  action: "create" | "edit" | "delete";
  id?: string;
  version?: number;
  fields?: Fields;
};
export type Slide = { id: string; title: string; image: string };
export type Exercise = {
  id: string;
  session: string;
  category: string;
  title: string;
  kit: keyof typeof kits;
  steps: string[];
};
export type FieldSpec = {
  key: string;
  label: string;
  multiline?: boolean;
  options?: [string, string][];
  hint?: string;
};
export const labels: Record<Collection, string> = {
  accounts: "Tài khoản",
  exercises: "Bài tập",
  slides: "Carousel",
  tracks: "Lộ trình",
};
export const roleNames: Record<string, string> = {
  mentor: "Giáo viên",
  student: "Học viên",
  admin: "Quản trị viên",
};
export const formFields: Record<Collection, FieldSpec[]> = {
  accounts: [
    {
      key: "uid",
      label: "Mã tài khoản (UID)",
      hint: "Mã định danh của tài khoản LMS hoặc tài khoản cá nhân.",
    },
    { key: "title", label: "Tên hiển thị" },
    { key: "role", label: "Vai trò", options: Object.entries(roleNames) },
    {
      key: "status",
      label: "Trạng thái",
      options: [
        ["active", "Hoạt động"],
        ["disabled", "Đã khóa"],
      ],
    },
  ],
  exercises: [
    { key: "title", label: "Tên bài tập" },
    {
      key: "session",
      label: "Buổi học",
      options: practiceSessions.map((c) => [
        c.n,
        "Buổi " + c.n + " · " + c.short,
      ]),
    },
    {
      key: "category",
      label: "Loại bài",
      options: taskTypes.map((t) => [t, t]),
    },
    { key: "kit", label: "Bộ linh kiện", options: Object.entries(kits) },
    { key: "goal", label: "Đề bài", multiline: true },
    { key: "solution", label: "Gợi ý giải", multiline: true },
    { key: "test", label: "Kết quả và kiểm thử", multiline: true },
  ],
  slides: [
    { key: "title", label: "Tiêu đề ảnh" },
    {
      key: "image",
      label: "Đường dẫn ảnh",
      hint: "Dùng ảnh trong thư mục public, ví dụ /microbit/hero-rain-v1.png, hoặc URL HTTPS.",
    },
    { key: "order", label: "Thứ tự trình chiếu" },
  ],
  tracks: [
    { key: "title", label: "Tên khóa học" },
    {
      key: "slug",
      label: "Đường dẫn",
      hint: "Dùng chữ thường, số và dấu gạch ngang.",
    },
    { key: "program", label: "Tên lộ trình" },
    { key: "age", label: "Độ tuổi" },
    { key: "tools", label: "Công cụ" },
    { key: "outcome", label: "Mục tiêu đầu ra", multiline: true },
    ...["Basic", "Advanced", "Intensive"].flatMap((level, i) => [
      { key: "step" + i, label: "Học phần " + level },
      { key: "body" + i, label: "Nội dung " + level, multiline: true },
    ]),
  ],
};
