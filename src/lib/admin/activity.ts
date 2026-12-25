import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { recordVisit } from "./analytics";
import { normalizeCountry } from "../analytics-country";
import {
  eventNames,
  flagNames,
  vitalNames,
  type Activity,
  type ActivityInput,
} from "./analytics-model";

const directory = path.join(
  process.env.MICROLAB_DATA_DIR || path.join(process.cwd(), ".microlab-data"),
  "analytics",
  "activity",
);
export const dayKey = (date: Date) =>
  new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 10);

const sections: Record<string, string> = {
  "/": "Trang chủ",
  "/admin": "Quản trị",
  "/formentor": "Không gian giáo viên",
  "/forstudent": "Không gian học viên",
  "/login": "Đăng nhập",
  "/register": "Đăng ký",
  "/roadmap": "Lộ trình",
  "/learn": "Học tập",
  "/lab": "Phòng thực hành",
};
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const utmKeys = ["source", "medium", "campaign", "term", "content"];

function location(raw: unknown) {
  if (
    typeof raw !== "string" ||
    raw.length > 200 ||
    !/^\/[a-z0-9/-]*$/i.test(raw)
  )
    return null;
  const pathname = raw.replace(/\/+$/, "") || "/";
  const section =
    sections[pathname] ??
    (pathname.startsWith("/forstudent/") ? sections["/forstudent"] : undefined);
  if (!section) return null;
  if (
    pathname === "/forstudent/scratch" ||
    pathname === "/forstudent/microbit" ||
    pathname === "/forstudent/scratch/microbit" ||
    sections[pathname]
  )
    return { pathname, route: pathname, section };
  const lesson = pathname.match(
    /^\/(forstudent\/(?:scratch\/)?microbit)\/(lesson[0-5]|projects|homework|studio)$/,
  );
  if (lesson) return { pathname, route: `/${lesson[1]}/[section]`, section };
  if (/^\/forstudent\/[a-z][a-z0-9-]{0,63}$/.test(pathname))
    return { pathname, route: "/forstudent/[course]", section };
  return null;
}

function browserDetails(ua: string) {
  const os = /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/i.test(ua)
      ? "iOS"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Macintosh|Mac OS/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Không xác định";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /OPR\//i.test(ua)
      ? "Opera"
      : /Firefox|FxiOS/i.test(ua)
        ? "Firefox"
        : /Chrome|CriOS/i.test(ua)
          ? "Chrome"
          : /Safari/i.test(ua)
            ? "Safari"
            : "Khác";
  const device =
    /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))
      ? "Tablet"
      : /Mobile|iPhone|iPod|Android/i.test(ua)
        ? "Mobile"
        : ua
          ? "Desktop"
          : "Không xác định";
  return { os, browser, device };
}

function safeReferrer(raw: unknown, hostname: string) {
  if (typeof raw !== "string" || raw.length > 2048) return "Trực tiếp";
  try {
    const source = new URL(raw);
    return ["http:", "https:"].includes(source.protocol) &&
      source.hostname !== hostname
      ? source.hostname.slice(0, 150)
      : "Trực tiếp";
  } catch {
    return "Trực tiếp";
  }
}

export function validateActivity(
  raw: unknown,
  request: Request,
  accountId?: string,
): Activity | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as ActivityInput;
  const loc = location(input.pathname);
  if (
    !loc ||
    ![input.visitor, input.session, input.page].every(
      (id) => typeof id === "string" && uuid.test(id),
    )
  )
    return null;
  const kind = input.kind;
  if (!["page", "event", "flag", "vital", "country"].includes(kind))
    return null;
  if (kind === "country" && !normalizeCountry(input.country)) return null;
  if (kind === "event" && !eventNames.some((name) => name === input.name))
    return null;
  if (kind === "flag" && !flagNames.some((name) => name === input.name))
    return null;
  if (
    kind === "vital" &&
    (!vitalNames.some((name) => name === input.name) ||
      typeof input.metricId !== "string" ||
      !/^[\w-]{1,100}$/.test(input.metricId) ||
      typeof input.value !== "number" ||
      !Number.isFinite(input.value) ||
      input.value < 0 ||
      input.value > (input.name === "CLS" ? 100 : 600000))
  )
    return null;
  const hostname = new URL(request.url).hostname;
  const country =
    (process.env.VERCEL
      ? normalizeCountry(request.headers.get("x-vercel-ip-country"))
      : undefined) ?? normalizeCountry(input.country);
  const utm: Record<string, string> = {};
  for (const key of utmKeys) {
    const value = input.utm?.[key];
    if (typeof value === "string" && /^[\p{L}\p{N} _.-]{1,80}$/u.test(value))
      utm[key] = value;
  }
  const environment =
    process.env.VERCEL_ENV === "preview"
      ? "preview"
      : process.env.NODE_ENV === "production"
        ? "production"
        : "development";
  return {
    ...loc,
    ...browserDetails(request.headers.get("user-agent") ?? ""),
    kind,
    at: new Date().toISOString(),
    hostname,
    environment,
    country: country ?? "Không xác định",
    accountId,
    visitor: input.visitor,
    session: input.session,
    page: input.page,
    ...(kind === "vital"
      ? {
          name: input.name,
          value: input.value,
          metricId: input.metricId,
          navigation: input.navigation === "soft" ? "soft" : "hard",
        }
      : {}),
    ...(kind === "event" || kind === "flag" ? { name: input.name } : {}),
    ...(kind === "page"
      ? { referrer: safeReferrer(input.referrer, hostname), utm }
      : {}),
  };
}

export async function recordActivity(activity: Activity) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await appendFile(
    path.join(directory, dayKey(new Date(activity.at)) + ".ndjson"),
    JSON.stringify(activity) + "\n",
    { mode: 0o600 },
  );
  if (activity.kind === "page")
    await recordVisit(activity.section, activity.accountId);
}

export async function readActivityDays(dates: string[]): Promise<Activity[]> {
  const results = await Promise.all(
    dates.map(async (date) => {
      try {
        const content = await readFile(
          path.join(directory, date + ".ndjson"),
          "utf8",
        );
        return content
          .split("\n")
          .filter(Boolean)
          .flatMap((line) => {
            try {
              return [JSON.parse(line) as Activity];
            } catch {
              return [];
            }
          });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
        throw error;
      }
    }),
  );
  return results.flat();
}
