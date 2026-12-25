"use client";
import { useEffect, useState } from "react";
import { AnalyticsLoading } from "@/components/loading-skeleton";
import {
  BarChart3,
  CalendarDays,
  Clock3,
  Eye,
  MapPin,
  RefreshCw,
  UserRound,
} from "lucide-react";
import {
  defaultFilters,
  type AnalyticsReport,
  type Rank,
} from "@/lib/admin/analytics-model";
import type { Analytics } from "@/lib/admin/analytics";
import type { AdminData } from "@/lib/admin/model";
const format = (value: number) =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
const dayLabel = (date: string) => date.slice(8) + "/" + date.slice(5, 7);
function countryLabel(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return new Intl.DisplayNames(["vi"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function Empty({
  text = "Chưa có dữ liệu trong khoảng thời gian này.",
}: {
  text?: string;
}) {
  return (
    <div className="adm-insight-empty">
      <BarChart3 size={24} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

function Trend({
  points,
  max,
  fmt,
  compact = false,
}: {
  points: { date: string; value: number | null }[];
  max: number;
  fmt: (value: number) => string;
  compact?: boolean;
}) {
  if (!points.some((point) => point.value !== null)) return <Empty />;
  const width = compact ? 560 : 900,
    height = compact ? 270 : 230,
    left = 65,
    right = 18,
    top = 16,
    bottom = 42;
  const x = (index: number) =>
    left + (index / Math.max(1, points.length - 1)) * (width - left - right);
  const y = (value: number) =>
    top + (1 - value / max) * (height - top - bottom);
  const segments: string[][] = [];
  let segment: string[] = [];
  points.forEach((point, index) => {
    if (point.value === null) {
      if (segment.length) segments.push(segment);
      segment = [];
    } else segment.push(`${x(index)},${y(point.value)}`);
  });
  if (segment.length) segments.push(segment);
  const tickStep = Math.max(1, Math.ceil(points.length / 8));
  return (
    <div className="adm-insight-trend">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Biểu đồ xu hướng theo ngày"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
          <g key={tick}>
            <line
              x1={left}
              x2={width - right}
              y1={y(max * tick)}
              y2={y(max * tick)}
              stroke="#e5e7ec"
              strokeDasharray="3 4"
            />
            <text x={left - 9} y={y(max * tick) + 4} textAnchor="end">
              {fmt(max * tick)}
            </text>
          </g>
        ))}

        {segments.map((part, i) => (
          <g key={i}>
            <polygon
              points={`${part[0].split(",")[0]},${y(0)} ${part.join(" ")} ${part.at(-1)!.split(",")[0]},${y(0)}`}
              fill="#fbe8ed"
            />
            <polyline
              points={part.join(" ")}
              fill="none"
              stroke="#e90036"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {points.map((point, index) => (
          <g key={point.date}>
            {point.value !== null && (
              <circle
                tabIndex={0}
                cx={x(index)}
                cy={y(point.value)}
                r={points.length > 30 ? 2 : 3.5}
                fill="#e90036"
                aria-label={`${dayLabel(point.date)}: ${fmt(point.value)}`}
              >
                <title>
                  {dayLabel(point.date)} · {fmt(point.value)}
                </title>
              </circle>
            )}
            {(index % tickStep === 0 || index === points.length - 1) && (
              <text x={x(index)} y={height - 12} textAnchor="middle">
                {dayLabel(point.date)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function RankingPanel({
  tabs,
  denominator,
  percentage = false,
  byTotal = false,
}: {
  tabs: { label: string; rows: Rank[] }[];
  denominator: number;
  percentage?: boolean;
  byTotal?: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const rows = [...(tabs[selected]?.rows ?? tabs[0].rows)].sort((a, b) =>
    byTotal ? b.total - a.total : b.visitors - a.visitors,
  );
  const count = (row: Rank) => (byTotal ? row.total : row.visitors);
  const max = Math.max(1, ...rows.map(count));
  return (
    <section className="adm-panel adm-insight-ranking">
      <header className="adm-insight-ranking-head">
        <div
          className="adm-insight-tabs"
          role="group"
          aria-label="Phân loại thống kê"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.label}
              type="button"
              aria-pressed={selected === index}
              onClick={() => {
                setSelected(index);
                setExpanded(false);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span>
          {percentage ? "Tỷ lệ truy cập" : byTotal ? "Lượt truy cập" : "Khách"}
        </span>
      </header>
      {rows.length ? (
        <div className="adm-insight-rank-list">
          {rows.slice(0, expanded ? 50 : 5).map((row, index) => (
            <div className="adm-insight-rank" key={row.label + index}>
              <i style={{ width: `${(count(row) / max) * 100}%` }} />
              <span title={row.label}>{row.label}</span>
              <strong>
                {percentage
                  ? denominator
                    ? format((count(row) / denominator) * 100) + "%"
                    : "—"
                  : format(count(row))}
              </strong>
            </div>
          ))}
          {rows.length > 5 && (
            <button
              className="adm-insight-more"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? "Thu gọn" : `Xem thêm (${rows.length - 5})`}
            </button>
          )}
        </div>
      ) : (
        <Empty />
      )}
    </section>
  );
}

function ActivityContent({
  report,
  data,
  days,
}: {
  report: AnalyticsReport;
  data: AdminData;
  days: number;
}) {
  const [metric, setMetric] = useState<"views" | "visitors">("views");
  const { current, rankings, daily, hours } = report;
  const accounts = [...rankings.accounts].sort((a, b) => b.total - a.total);
  const sections = [...rankings.sections].sort((a, b) => b.total - a.total);
  const topAccount = accounts[0];
  const accountName = (id: string) =>
    data.accounts.find((entry) => entry.id === id)?.fields.title ??
    "Tài khoản không còn tồn tại";
  const peak = Math.max(0, ...hours);
  const peakHour = hours.indexOf(peak);
  const hour = (value: number) => String(value % 24).padStart(2, "0") + ":00";
  const metrics = [
    {
      label: "Lượt truy cập",
      value: format(current.views),
      note: `${format(current.visitors)} khách trong ${days} ngày`,
      icon: Eye,
    },
    {
      label: "Giờ truy cập nhiều nhất",
      value: peak ? `${hour(peakHour)} – ${hour(peakHour + 1)}` : "—",
      note: peak
        ? `${format(peak)} lượt truy cập · GMT+7`
        : "Chưa có lượt truy cập",
      icon: Clock3,
    },
    {
      label: "Tài khoản truy cập nhiều nhất",
      value: topAccount ? accountName(topAccount.label) : "—",
      note: topAccount
        ? `${format(topAccount.total)} lượt truy cập`
        : "Chưa có tài khoản đăng nhập",
      icon: UserRound,
    },
    {
      label: "Khu vực được truy cập nhiều nhất",
      value: sections[0]?.label ?? "—",
      note: sections[0]
        ? `${format(sections[0].total)} lượt truy cập`
        : "Chưa có dữ liệu",
      icon: MapPin,
    },
  ];
  const chartMax = Math.max(
    4,
    Math.ceil(Math.max(0, ...daily.map((point) => point[metric])) / 4) * 4,
  );
  return (
    <>
      <div className="adm-system-metrics">
        {metrics.map(({ label, value, note, icon: Icon }, index) => (
          <article
            className="adm-panel adm-system-metric"
            key={label}
            data-primary={index === 0}
          >
            <div>
              <span>{label}</span>
              <Icon size={21} aria-hidden="true" />
            </div>
            <strong title={value}>{value}</strong>
            <small>{note}</small>
          </article>
        ))}
      </div>
      <div className="adm-system-charts">
        <section className="adm-panel">
          <div className="adm-card-header">
            <div>
              <h2>Truy cập theo ngày</h2>
              <p>Xu hướng trong {days} ngày qua</p>
            </div>
            <div
              className="adm-insight-switch"
              role="group"
              aria-label="Chỉ số biểu đồ"
            >
              <button
                aria-pressed={metric === "views"}
                onClick={() => setMetric("views")}
              >
                Lượt truy cập
              </button>
              <button
                aria-pressed={metric === "visitors"}
                onClick={() => setMetric("visitors")}
              >
                Khách
              </button>
            </div>
          </div>
          <div className="adm-insight-chart-body">
            <Trend
              points={daily.map((point) => ({
                date: point.date,
                value: point[metric],
              }))}
              max={chartMax}
              fmt={format}
              compact
            />
          </div>
        </section>
        <section className="adm-panel">
          <div className="adm-card-header">
            <div>
              <h2>Truy cập theo khung giờ</h2>
              <p>Tổng hợp 24 khung giờ · GMT+7</p>
            </div>
          </div>
          {peak ? (
            <div className="adm-insight-hours">
              {hours.map((value, index) => (
                <div
                  key={index}
                  title={`${hour(index)} · ${format(value)} lượt truy cập`}
                >
                  <i style={{ height: `${(value / peak) * 100}%` }} />
                  <span>{index % 4 === 0 ? `${index}h` : ""}</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </section>
      </div>
      <div className="adm-insight-grid two">
        <RankingPanel
          denominator={current.views}
          byTotal
          tabs={[
            {
              label: "Tài khoản hoạt động nhiều",
              rows: accounts.map((row) => ({
                ...row,
                label: accountName(row.label),
              })),
            },
          ]}
        />
        <RankingPanel
          denominator={current.views}
          byTotal
          tabs={[
            { label: "Khu vực phổ biến", rows: sections },
            { label: "Trang phổ biến", rows: rankings.pages },
          ]}
        />
      </div>
      <div className="adm-insight-grid two">
        <RankingPanel
          denominator={current.views}
          byTotal
          percentage
          tabs={[
            {
              label: "Quốc gia",
              rows: rankings.countries.map((row) => ({
                ...row,
                label: countryLabel(row.label),
              })),
            },
          ]}
        />
        <RankingPanel
          denominator={current.views}
          byTotal
          percentage
          tabs={[
            { label: "Thiết bị", rows: rankings.devices },
            { label: "Trình duyệt", rows: rankings.browsers },
          ]}
        />
      </div>
    </>
  );
}

export function SystemActivity({
  data,
  analytics,
}: {
  data: AdminData;
  analytics: Analytics | null;
}) {
  const [days, setDays] = useState(7);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{
    key: string;
    days?: number;
    report?: AnalyticsReport;
    error?: string;
  }>({ key: "" });
  const key = `${days}/${revision}`;
  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({
      ...Object.fromEntries(
        Object.entries(defaultFilters).map(([name, value]) => [
          name,
          String(value),
        ]),
      ),
      days: String(days),
    });
    void fetch(`/api/admin/analytics?${query}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Không tải được thống kê.");
        const report = (await response.json()) as AnalyticsReport;
        if (!controller.signal.aborted) setState({ key, days, report });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setState({
            key,
            error: "Chưa tải được thống kê. Bấm làm mới để thử lại.",
          });
      });
    return () => controller.abort();
  }, [key, days]);
  const pending = state.key !== key;
  const total = state.report?.lifetimeViews ?? analytics?.total ?? 0;
  return (
    <div className="adm-insights">
      <div className="adm-insight-toolbar">
        <p className="adm-system-period">
          {pending && state.report ? "Đang cập nhật · " : ""}Tổng tích lũy{" "}
          <strong>{format(total)}</strong> lượt truy cập
        </p>
        <div className="adm-insight-controls">
          <label>
            <CalendarDays size={15} aria-hidden="true" />
            <select
              aria-label="Khoảng thời gian"
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
            >
              {[7, 14, 30, 90].map((value) => (
                <option key={value} value={value}>
                  {value} ngày qua
                </option>
              ))}
            </select>
          </label>
          <button
            className="adm-insight-refresh"
            aria-label="Làm mới dữ liệu"
            title="Làm mới dữ liệu"
            onClick={() => setRevision((value) => value + 1)}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
      {state.key === key && state.error ? (
        <section className="adm-panel">
          <Empty text={state.error} />
        </section>
      ) : !state.report ? (
        <AnalyticsLoading />
      ) : (
        <div
          className="adm-insight-results"
          data-pending={pending}
          aria-busy={pending}
        >
          <ActivityContent
            data={data}
            report={state.report}
            days={state.days ?? days}
          />
        </div>
      )}
    </div>
  );
}
