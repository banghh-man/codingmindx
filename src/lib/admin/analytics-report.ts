import "server-only";
import { dayKey, readActivityDays } from "./activity";
import { readAnalytics } from "./analytics";
import { normalizeCountry } from "../analytics-country";
import {
  defaultFilters,
  vitalNames,
  vitalThresholds,
  type Activity,
  type AnalyticsFilters,
  type AnalyticsReport,
  type PerformanceMetric,
  type PerformanceRank,
  type Rank,
  type TrafficPoint,
  type VitalName,
} from "./analytics-model";

const DAY = 86400000;
export function parseFilters(params: URLSearchParams): AnalyticsFilters {
  const days = Number(params.get("days"));
  const device = params.get("device");
  const environment = params.get("environment");
  const navigation = params.get("navigation");
  const metric = params.get("metric");
  const percentile = Number(params.get("percentile"));
  return {
    days: [7, 14, 30, 90].includes(days)
      ? (days as AnalyticsFilters["days"])
      : defaultFilters.days,
    device: ["Desktop", "Mobile", "Tablet"].includes(device ?? "")
      ? (device as AnalyticsFilters["device"])
      : "all",
    environment: ["production", "preview", "development"].includes(
      environment ?? "",
    )
      ? (environment as AnalyticsFilters["environment"])
      : "all",
    navigation:
      navigation === "hard" || navigation === "soft" ? navigation : "all",
    metric: vitalNames.some((name) => name === metric)
      ? (metric as VitalName)
      : "RES",
    percentile: [75, 90, 95, 99].includes(percentile)
      ? (percentile as AnalyticsFilters["percentile"])
      : 75,
  };
}

function traffic(date: string, rows: Activity[]): TrafficPoint {
  const sessions = new Map<string, number>();
  for (const row of rows)
    sessions.set(row.session, (sessions.get(row.session) ?? 0) + 1);
  return {
    date,
    visitors: new Set(rows.map((row) => row.visitor)).size,
    views: rows.length,
    bounce: sessions.size
      ? ([...sessions.values()].filter((count) => count === 1).length /
          sessions.size) *
        100
      : null,
  };
}

function rank(rows: Activity[], labels: (row: Activity) => string[]): Rank[] {
  const groups = new Map<string, { visitors: Set<string>; total: number }>();
  for (const row of rows)
    for (const label of labels(row)) {
      if (!label) continue;
      const group = groups.get(label) ?? {
        visitors: new Set<string>(),
        total: 0,
      };
      group.visitors.add(row.visitor);
      group.total++;
      groups.set(label, group);
    }
  return [...groups]
    .map(([label, group]) => ({
      label,
      visitors: group.visitors.size,
      total: group.total,
    }))
    .sort((a, b) => b.visitors - a.visitors || b.total - a.total)
    .slice(0, 50);
}

function quantile(values: number[], fraction: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)];
}

function score(name: VitalName, value: number) {
  const [good, poor] = vitalThresholds[name];
  if (value <= good) return 100 - (value / good) * 10;
  if (value <= poor) return 90 - ((value - good) / (poor - good)) * 40;
  return Math.max(0, 50 - ((value - poor) / poor) * 50);
}

type Sample = {
  row: Activity;
  values: Partial<Record<PerformanceMetric, number>>;
};
function performanceSamples(rows: Activity[]): Sample[] {
  const groups = new Map<string, Sample>();
  const latest = new Map<string, Activity>();
  for (const row of rows)
    if (row.kind === "vital") latest.set(`${row.visitor}/${row.metricId}`, row);
  for (const row of latest.values()) {
    const key = row.page + "/" + row.navigation;
    const group = groups.get(key) ?? { row, values: {} };
    group.values[row.name as VitalName] = row.value;
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    const components = vitalNames
      .filter((name) => name !== "TTFB" && group.values[name] !== undefined)
      .map((name) => score(name, group.values[name]!));
    if (components.length)
      group.values.RES =
        components.reduce((sum, value) => sum + value, 0) / components.length;
  }
  return [...groups.values()];
}

function measure(
  samples: Sample[],
  metric: PerformanceMetric,
  percentile: number,
) {
  const values = samples.flatMap((sample) =>
    sample.values[metric] === undefined ? [] : [sample.values[metric]!],
  );
  // Slower experiences correspond to lower scores and higher timing values.
  return quantile(
    values,
    (metric === "RES" ? 100 - percentile : percentile) / 100,
  );
}

function performanceRank(
  samples: Sample[],
  label: (sample: Sample) => string,
  percentile: number,
): PerformanceRank[] {
  const groups = new Map<string, Sample[]>();
  for (const sample of samples) {
    if (sample.values.RES === undefined) continue;
    const key = label(sample);
    const group = groups.get(key) ?? [];
    group.push(sample);
    groups.set(key, group);
  }
  return [...groups]
    .map(([label, group]) => ({
      label,
      score: Math.round(measure(group, "RES", percentile)!),
      count: group.length,
    }))
    .sort((a, b) => a.score - b.score || b.count - a.count)
    .slice(0, 100);
}

export async function getAnalyticsReport(
  filters: AnalyticsFilters,
  now = new Date(),
): Promise<AnalyticsReport> {
  const dates = Array.from({ length: filters.days * 2 }, (_, index) =>
    dayKey(new Date(now.getTime() - (filters.days * 2 - index - 1) * DAY)),
  );
  const first = dates[filters.days];
  const [all, totals] = await Promise.all([
    readActivityDays(dates),
    readAnalytics(),
  ]);
  const sessionCountries = new Map<string, string>();
  for (const row of all) {
    const country = normalizeCountry(row.country);
    if (country) sessionCountries.set(`${row.visitor}/${row.session}`, country);
  }
  for (const row of all) {
    if (!normalizeCountry(row.country))
      row.country =
        sessionCountries.get(`${row.visitor}/${row.session}`) ??
        "Không xác định";
  }
  const relevant = all.filter(
    (row) =>
      (filters.device === "all" || row.device === filters.device) &&
      (filters.environment === "all" ||
        row.environment === filters.environment),
  );
  const current = relevant.filter((row) => dayKey(new Date(row.at)) >= first);
  const pageRows = current.filter((row) => row.kind === "page");
  const previous = relevant.filter(
    (row) => row.kind === "page" && dayKey(new Date(row.at)) < first,
  );
  const hours = Array<number>(24).fill(0);
  for (const row of pageRows)
    hours[new Date(new Date(row.at).getTime() + 7 * 3600000).getUTCHours()]++;
  const samples = performanceSamples(
    current.filter(
      (row) =>
        filters.navigation === "all" || row.navigation === filters.navigation,
    ),
  );
  const values = Object.fromEntries(
    (["RES", ...vitalNames] as PerformanceMetric[]).map((name) => [
      name,
      measure(samples, name, filters.percentile),
    ]),
  ) as AnalyticsReport["performance"]["values"];
  const sorted = [...all].sort((a, b) => a.at.localeCompare(b.at));
  return {
    since: sorted[0]?.at ?? null,
    lifetimeViews: totals?.total ?? 0,
    current: traffic(first, pageRows),
    previous: traffic(dates[0], previous),
    hours,
    daily: dates.slice(filters.days).map((date) =>
      traffic(
        date,
        pageRows.filter((row) => dayKey(new Date(row.at)) === date),
      ),
    ),
    rankings: {
      pages: rank(pageRows, (row) => [row.pathname]),
      routes: rank(pageRows, (row) => [row.route]),
      hostnames: rank(pageRows, (row) => [row.hostname]),
      referrers: rank(pageRows, (row) => [row.referrer ?? "Trực tiếp"]),
      utm: rank(pageRows, (row) =>
        Object.entries(row.utm ?? {}).map(
          ([key, value]) => `${key} · ${value}`,
        ),
      ),
      countries: rank(pageRows, (row) => [row.country]),
      devices: rank(pageRows, (row) => [row.device]),
      browsers: rank(pageRows, (row) => [row.browser]),
      os: rank(pageRows, (row) => [row.os]),
      events: rank(
        current.filter((row) => row.kind === "event"),
        (row) => [row.name ?? ""],
      ),
      flags: rank(
        current.filter((row) => row.kind === "flag"),
        (row) => [row.name ?? ""],
      ),
      sections: rank(pageRows, (row) => [row.section]),
      accounts: rank(pageRows, (row) => [row.accountId ?? ""]).sort(
        (a, b) => b.total - a.total,
      ),
    },
    performance: {
      values,
      samples: samples.filter(
        (sample) => sample.values[filters.metric] !== undefined,
      ).length,
      daily: dates.slice(filters.days).map((date) => ({
        date,
        value: measure(
          samples.filter((sample) => dayKey(new Date(sample.row.at)) === date),
          filters.metric,
          filters.percentile,
        ),
      })),
      routes: performanceRank(
        samples,
        (sample) => sample.row.route,
        filters.percentile,
      ),
      paths: performanceRank(
        samples,
        (sample) => sample.row.pathname,
        filters.percentile,
      ),
      countries: performanceRank(
        samples,
        (sample) => sample.row.country,
        filters.percentile,
      ),
    },
  };
}
