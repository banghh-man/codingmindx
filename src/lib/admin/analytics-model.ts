export const vitalNames = ["FCP", "LCP", "INP", "CLS", "TTFB"] as const;
export type VitalName = (typeof vitalNames)[number];
export type PerformanceMetric = VitalName | "RES";
export type Percentile = 75 | 90 | 95 | 99;
export const vitalThresholds: Record<VitalName, [number, number]> = {
  FCP: [1800, 3000],
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
  TTFB: [800, 1800],
};
export const eventNames = [
  "Mở bài học",
  "Mở bài tập",
  "Xem đáp án",
  "Chạy chương trình",
  "Lưu bài",
  "Sao chép nhận xét Zalo",
  "Đổi chế độ lập trình",
  "Xem mục quản trị",
] as const;
export const flagNames = [
  "Trình lập trình: Khối đèn",
  "Trình lập trình: Scratch",
  "Trình lập trình: MakeCode",
] as const;

export type ActivityInput = {
  kind: "page" | "event" | "flag" | "vital" | "country";
  country?: string;
  pathname: string;
  visitor: string;
  session: string;
  page: string;
  name?: string;
  metricId?: string;
  value?: number;
  navigation?: "hard" | "soft";
  referrer?: string;
  utm?: Record<string, string>;
};
export type Activity = ActivityInput & {
  at: string;
  route: string;
  section: string;
  hostname: string;
  environment: string;
  country: string;
  device: string;
  browser: string;
  os: string;
  accountId?: string;
};
export type Rank = { label: string; visitors: number; total: number };
export type TrafficMetric = "visitors" | "views" | "bounce";
export type TrafficPoint = {
  date: string;
  visitors: number;
  views: number;
  bounce: number | null;
};
export type PerformancePoint = { date: string; value: number | null };
export type PerformanceRank = { label: string; score: number; count: number };
export type AnalyticsFilters = {
  days: 7 | 14 | 30 | 90;
  device: "all" | "Desktop" | "Mobile" | "Tablet";
  environment: "all" | "production" | "preview" | "development";
  navigation: "all" | "hard" | "soft";
  metric: PerformanceMetric;
  percentile: Percentile;
};
export const defaultFilters: AnalyticsFilters = {
  days: 7,
  device: "all",
  environment: "all",
  navigation: "all",
  metric: "RES",
  percentile: 75,
};
export type AnalyticsReport = {
  since: string | null;
  lifetimeViews: number;
  current: TrafficPoint;
  previous: TrafficPoint;
  daily: TrafficPoint[];
  hours: number[];
  rankings: Record<
    | "pages"
    | "routes"
    | "hostnames"
    | "referrers"
    | "utm"
    | "countries"
    | "devices"
    | "browsers"
    | "os"
    | "events"
    | "flags"
    | "sections"
    | "accounts",
    Rank[]
  >;
  performance: {
    values: Record<PerformanceMetric, number | null>;
    samples: number;
    daily: PerformancePoint[];
    routes: PerformanceRank[];
    paths: PerformanceRank[];
    countries: PerformanceRank[];
  };
};
