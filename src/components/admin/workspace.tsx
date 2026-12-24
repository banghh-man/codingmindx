"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image, { type StaticImageData } from "next/image";
import dashboardArtwork from "../../../public/admin/artwork/dashboard-v1.webp";
import accountArtwork from "../../../public/admin/artwork/accounts-v1.webp";
import exerciseArtwork from "../../../public/admin/artwork/exercises-v1.webp";
import carouselArtwork from "../../../public/admin/artwork/carousel-v1.webp";
import roadmapArtwork from "../../../public/admin/artwork/roadmap-v1.webp";
import scratchLogo from "../../../public/admin/courses/scratch.webp";
import gameMakerLogo from "../../../public/admin/courses/gamemaker.webp";
import appProducerLogo from "../../../public/admin/courses/app-producer.webp";
import webDeveloperLogo from "../../../public/admin/courses/web-developer.webp";
import computerScienceLogo from "../../../public/admin/courses/computer-science.webp";
import {
  Activity,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ExternalLink,
  CheckCircle2,
  LayoutGrid,
  List,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { AuthAccount } from "../auth-account";
import {
  collections,
  formFields,
  labels,
  type AdminData,
  type Change,
  type Collection,
  type Entry,
  type Fields,
} from "@/lib/admin/model";
import { saveAdminChange } from "@/app/admin/actions";

const moduleArtwork: Record<View, StaticImageData> = {
  overview: dashboardArtwork,
  accounts: accountArtwork,
  exercises: exerciseArtwork,
  slides: carouselArtwork,
  tracks: roadmapArtwork,
};

const courseArtwork = new Map([
  ["scratch", scratchLogo],
  ["gamemaker", gameMakerLogo],
  ["app-producer", appProducerLogo],
  ["web-developer", webDeveloperLogo],
  ["computer-science", computerScienceLogo],
]);

const practiceArtwork = new Map([
  ["01-0", "/microbit/practice/two-buttons-v1.webp"],
  ["01-1", "/microbit/practice/heartbeat-v1.webp"],
  ["01-2", "/microbit/practice/dice-v1.webp"],
  ["01-3", "/microbit/practice/expressions-v1.webp"],
  ["01-4", "/microbit/practice/name-tag-v1.webp"],
]);

const kitArtwork = new Map([
  ["board", "/catalog/covers/microbit-v2.webp"],
  ["sensors", "/catalog/covers/microbit-v2.webp"],
  ["traffic", "/catalog/covers/traffic-v2.webp"],
  ["rain", "/catalog/covers/rain-v2.webp"],
  ["magnet", "/catalog/covers/microbit-v2.webp"],
  ["door", "/catalog/covers/microbit-v2.webp"],
  ["sonar", "/catalog/covers/ultrasonic-v2.webp"],
  ["smart", "/microbit/practice/distance-alert-v1.webp"],
  ["parking", "/microbit/practice/distance-ruler-v1.webp"],
]);

function trackImage(track: Entry) {
  return (
    courseArtwork.get(track.fields.slug) ??
    courseArtwork.get(track.id) ??
    moduleArtwork.tracks
  );
}

function exerciseImage(exercise: Entry) {
  return (
    practiceArtwork.get(exercise.id) ??
    kitArtwork.get(exercise.fields.kit) ??
    moduleArtwork.exercises
  );
}

function ModuleArtwork({
  view,
  className = "",
}: {
  view: View;
  className?: string;
}) {
  return (
    <Image
      src={moduleArtwork[view]}
      alt=""
      loading="eager"
      width={96}
      height={96}
      unoptimized
      className={className}
    />
  );
}

function RecordArtwork({
  collection,
  row,
}: {
  collection: Collection;
  row: Entry;
}) {
  if (collection === "accounts") {
    return (
      <span className="adm-row-icon">
        {row.fields.title.trim().slice(0, 1).toLocaleUpperCase("vi")}
      </span>
    );
  }
  if (collection === "slides") {
    return (
      <Image src={row.fields.image} alt="" width={75} height={47} unoptimized />
    );
  }
  const course = collection === "tracks";
  return (
    <Image
      src={course ? trackImage(row) : exerciseImage(row)}
      alt=""
      loading="eager"
      width={course ? 54 : 68}
      height={54}
      unoptimized
      className={course ? "adm-course-artwork" : "adm-exercise-artwork"}
    />
  );
}

const names = {
  overview: "Tổng quan",
  accounts: "Tài khoản & phân quyền",
  exercises: "Quản lý bài tập",
  slides: "Quản lý carousel",
  tracks: "Quản lý lộ trình",
};
const descriptions: Record<View, string> = {
  overview: "Theo dõi tài khoản, học liệu và nội dung trên Coding Space.",
  accounts: "Quản lý tài khoản LMS, vai trò và quyền truy cập hệ thống.",
  exercises: "Quản lý nội dung thực hành và đáp án theo từng buổi học.",
  slides: "Quản lý hình ảnh và thứ tự hiển thị trên trang chủ.",
  tracks: "Quản lý các khóa học và nội dung từng học phần.",
};
const singular = {
  accounts: "tài khoản",
  exercises: "bài tập",
  slides: "ảnh",
  tracks: "lộ trình",
};
type View = Collection | "overview";
type Editor = {
  collection: Collection;
  action: Change["action"];
  entry?: Entry;
};
const pageSize = 10;
function when(date: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(date));
}
function Info({ row, collection }: { row: Entry; collection: Collection }) {
  const f = row.fields;
  switch (collection) {
    case "accounts":
      return (
        <>
          <td>{f.role === "admin" ? "Quản trị viên" : "Giáo viên"}</td>
          <td>
            <span
              className="adm-status"
              data-disabled={f.status === "disabled"}
            >
              {f.status === "active" ? "Hoạt động" : "Đã khóa"}
            </span>
          </td>
        </>
      );
    case "exercises":
      return (
        <>
          <td>
            <span className="adm-tag">Buổi {f.session}</span>
          </td>
          <td>{f.category}</td>
        </>
      );
    case "slides":
      return (
        <>
          <td>{f.order}</td>
          <td className="adm-path">{f.image}</td>
        </>
      );
    case "tracks":
      return (
        <>
          <td>{f.age} tuổi</td>
          <td>{f.program}</td>
        </>
      );
  }
}
function Overview({
  data,
  navigate,
}: {
  data: AdminData;
  navigate: (v: View) => void;
}) {
  const recent = data.accounts
    .filter((account) => account.fields.lastLogin)
    .sort((a, b) => b.fields.lastLogin.localeCompare(a.fields.lastLogin))
    .slice(0, 5);
  const sessions = Array.from(
    new Set(data.exercises.map((entry) => entry.fields.session)),
  )
    .sort()
    .map((session) => ({
      session,
      count: data.exercises.filter((entry) => entry.fields.session === session)
        .length,
    }));
  const scaleMax = Math.max(
    5,
    Math.ceil(Math.max(0, ...sessions.map((session) => session.count)) / 5) * 5,
  );
  const active = data.accounts.filter(
    (account) => account.fields.status === "active",
  ).length;
  const admins = data.accounts.filter(
    (account) =>
      account.fields.role === "admin" && account.fields.status === "active",
  ).length;
  const total = data.accounts.length;
  const adminPercent = total ? (admins / total) * 100 : 0;
  const activePercent = total ? (active / total) * 100 : 0;
  const details = {
    accounts: active + " đang hoạt động",
    exercises: sessions.length + " buổi có bài tập",
    slides: "Ảnh trên trang chủ",
    tracks: "Khóa học trong lộ trình",
  };
  return (
    <>
      <div className="adm-metrics">
        {collections.map((collection) => (
          <button
            key={collection}
            onClick={() => navigate(collection)}
            className="adm-metric"
          >
            <span className="adm-metric-main">
              <ModuleArtwork view={collection} className="adm-metric-artwork" />
              <span className="adm-metric-value">
                <span>{labels[collection]}</span>
                <strong>
                  {data[collection].length.toLocaleString("vi-VN")}
                </strong>
              </span>
            </span>
            <span className="adm-metric-bottom">
              {details[collection]} <ArrowRight size={15} />
            </span>
          </button>
        ))}
      </div>
      <div className="adm-panels">
        <section className="adm-panel adm-chart">
          <div className="adm-card-header">
            <div>
              <h2>Bài tập theo buổi</h2>
              <p>Phân bố nội dung thực hành</p>
            </div>
            <button
              className="adm-text-link"
              onClick={() => navigate("exercises")}
            >
              Xem bài tập <ChevronRight size={15} />
            </button>
          </div>
          <div className="adm-chart-body">
            <div className="adm-chart-summary">
              <strong>{data.exercises.length}</strong>
              <span>Tổng số bài tập</span>
              <span className="adm-chart-legend">
                <i /> Bài tập
              </span>
            </div>
            {sessions.length ? (
              <div className="adm-chart-area">
                <div className="adm-chart-scale" aria-hidden="true">
                  {[5, 4, 3, 2, 1, 0].map((tick) => (
                    <span key={tick}>{(scaleMax * tick) / 5}</span>
                  ))}
                </div>
                <div className="adm-chart-plot">
                  <div className="adm-chart-lines" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5].map((line) => (
                      <i key={line} />
                    ))}
                  </div>
                  <div
                    className="adm-bars"
                    role="list"
                    aria-label="Số bài tập từng buổi"
                  >
                    {sessions.map(({ session, count }) => (
                      <div
                        key={session}
                        role="listitem"
                        aria-label={
                          "Buổi " + session + ", " + count + " bài tập"
                        }
                      >
                        <div className="adm-bar-track">
                          <div
                            className="adm-bar-fill"
                            style={{ height: (count / scaleMax) * 100 + "%" }}
                            title={
                              "Buổi " + session + " · " + count + " bài tập"
                            }
                          >
                            <b>{count}</b>
                          </div>
                        </div>
                        <span>Buổi {session}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="adm-empty">Chưa có bài tập.</p>
            )}
          </div>
        </section>
        <section className="adm-panel adm-access">
          <div className="adm-card-header">
            <div>
              <h2>Phân quyền tài khoản</h2>
              <p>Trạng thái truy cập hiện tại</p>
            </div>
            <ShieldCheck size={20} />
          </div>
          <div className="adm-access-body">
            <div
              className="adm-donut"
              role="img"
              aria-label={total + " tài khoản, " + active + " đang hoạt động"}
              style={{
                background: total
                  ? `conic-gradient(#e90036 0% ${adminPercent}%, #343945 ${adminPercent}% ${activePercent}%, #dce0e7 ${activePercent}% 100%)`
                  : "#e8eaf0",
              }}
            >
              <div>
                <strong>{total}</strong>
                <small>Tài khoản</small>
              </div>
            </div>
            <div className="adm-access-list">
              <div>
                <i className="adm-dot adm-access-admin" />
                Quản trị viên <b>{admins}</b>
              </div>
              <div>
                <i className="adm-dot adm-access-mentor" />
                Giáo viên hoạt động <b>{active - admins}</b>
              </div>
              <div>
                <i className="adm-dot adm-access-disabled" />
                Tài khoản đã khóa <b>{total - active}</b>
              </div>
            </div>
          </div>
        </section>
        <section className="adm-panel adm-activity">
          <div className="adm-card-header">
            <h2>Đăng nhập gần đây</h2>
            <button
              className="adm-text-link"
              onClick={() => navigate("accounts")}
            >
              Xem tài khoản <ChevronRight size={15} />
            </button>
          </div>
          {recent.length ? (
            <div className="adm-table-scroll">
              <table className="adm-activity-table">
                <thead>
                  <tr>
                    <th>Tài khoản</th>
                    <th>Vai trò</th>
                    <th>Lần đăng nhập</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((account) => (
                    <tr key={account.id}>
                      <td>
                        <div className="adm-item">
                          <span className="adm-initial">
                            {account.fields.title
                              .trim()
                              .slice(0, 1)
                              .toLocaleUpperCase("vi")}
                          </span>
                          <b>{account.fields.title}</b>
                        </div>
                      </td>
                      <td>
                        <span className="adm-tag">
                          {account.fields.role === "admin"
                            ? "Quản trị viên"
                            : "Giáo viên"}
                        </span>
                      </td>
                      <td>
                        <time dateTime={account.fields.lastLogin}>
                          {when(account.fields.lastLogin)}
                        </time>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="adm-empty">
              <Activity size={23} />
              Chưa ghi nhận lượt đăng nhập.
            </p>
          )}
        </section>
        <section className="adm-panel adm-track-summary">
          <div className="adm-card-header">
            <h2>Lộ trình hiện có</h2>
            <button
              className="adm-text-link"
              onClick={() => navigate("tracks")}
            >
              Xem tất cả <ChevronRight size={15} />
            </button>
          </div>
          <div className="adm-track-rows">
            {data.tracks.slice(0, 5).map((track) => (
              <div key={track.id}>
                <RecordArtwork collection="tracks" row={track} />
                <div>
                  <b>{track.fields.title}</b>
                  <small>{track.fields.program}</small>
                </div>
                <span className="adm-tag">{track.fields.age} tuổi</span>
              </div>
            ))}
            {!data.tracks.length && (
              <p className="adm-empty">Chưa có lộ trình.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
const columns: Record<Collection, string[]> = {
  accounts: ["Tài khoản", "Vai trò", "Trạng thái"],
  exercises: ["Tên bài tập", "Buổi học", "Loại bài"],
  slides: ["Ảnh trình chiếu", "Thứ tự", "Đường dẫn ảnh"],
  tracks: ["Tên khóa học", "Độ tuổi", "Lộ trình"],
};
function RowActions({
  collection,
  row,
  onEdit,
}: {
  collection: Collection;
  row: Entry;
  onEdit: (edit: Editor) => void;
}) {
  return (
    <div className="adm-actions">
      <button
        title="Chỉnh sửa"
        aria-label={"Chỉnh sửa " + row.fields.title}
        onClick={() => onEdit({ action: "edit", collection, entry: row })}
      >
        <Pencil size={15} />
      </button>
      {collection !== "accounts" && (
        <button
          className="adm-delete"
          title="Xóa"
          aria-label={"Xóa " + row.fields.title}
          onClick={() => onEdit({ action: "delete", collection, entry: row })}
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
function Entries({
  collection,
  rows,
  onEdit,
}: {
  collection: Collection;
  rows: Entry[];
  onEdit: (edit: Editor) => void;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState("");
  const [gallery, setGallery] = useState(collection === "slides");
  const filterKey =
    collection === "accounts"
      ? "role"
      : collection === "exercises"
        ? "session"
        : "";
  const filterSpec = formFields[collection].find(
    (field) => field.key === filterKey,
  );
  const matches = rows.filter(
    ({ fields: f }) =>
      (!filter || f[filterKey] === filter) &&
      [f.title, f.session, f.email, f.uid, f.program, f.category]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("vi")
        .includes(query.trim().toLocaleLowerCase("vi")),
  );
  if (collection === "slides")
    matches.sort((a, b) => +a.fields.order - +b.fields.order);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize)),
    current = Math.min(page, pages - 1);
  const visible = matches.slice(current * pageSize, (current + 1) * pageSize);
  return (
    <section className="adm-panel adm-list">
      <div className="adm-list-heading">
        <h2>
          {collection === "accounts"
            ? "Danh sách tài khoản"
            : collection === "slides"
              ? "Danh sách ảnh trình chiếu"
              : collection === "tracks"
                ? "Danh sách lộ trình"
                : "Danh sách bài tập"}
        </h2>
        <span className="adm-count">
          {rows.length} {singular[collection]}
        </span>
      </div>
      <div className="adm-list-tools">
        <div className="adm-filters">
          <label className="adm-search">
            <Search size={18} />
            <input
              aria-label={"Tìm " + labels[collection]}
              placeholder={"Tìm " + singular[collection] + "…"}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
            />
          </label>
          {filterSpec?.options && (
            <select
              className="adm-filter"
              aria-label={filterSpec.label}
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">
                Tất cả {filterSpec.label.toLocaleLowerCase("vi")}
              </option>
              {filterSpec.options.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="adm-list-actions">
          {collection === "slides" && (
            <div
              className="adm-view-toggle"
              role="group"
              aria-label="Kiểu hiển thị"
            >
              <button
                type="button"
                title="Dạng lưới"
                aria-label="Dạng lưới"
                aria-pressed={gallery}
                onClick={() => setGallery(true)}
              >
                <LayoutGrid size={17} />
              </button>
              <button
                type="button"
                title="Dạng danh sách"
                aria-label="Dạng danh sách"
                aria-pressed={!gallery}
                onClick={() => setGallery(false)}
              >
                <List size={19} />
              </button>
            </div>
          )}
          <button
            className="adm-primary"
            onClick={() => onEdit({ action: "create", collection })}
          >
            <Plus size={17} />
            Thêm {singular[collection]}
          </button>
        </div>
      </div>
      {gallery ? (
        <div className="adm-gallery">
          {visible.map((row) => (
            <article key={row.id} className="adm-slide-card">
              <div className="adm-slide-image">
                <Image
                  src={row.fields.image}
                  alt={row.fields.title}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1100px) 40vw, 25vw"
                  unoptimized
                />
                <span className="adm-slide-order">
                  Thứ tự {row.fields.order}
                </span>
              </div>
              <div className="adm-slide-info">
                <h3>{row.fields.title}</h3>
                <p title={row.fields.image}>{row.fields.image}</p>
                <RowActions collection={collection} row={row} onEdit={onEdit} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="adm-table-scroll">
          <table data-collection={collection}>
            <thead>
              <tr>
                {columns[collection].map((t) => (
                  <th key={t}>{t}</th>
                ))}
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="adm-item">
                      <RecordArtwork collection={collection} row={row} />
                      <div>
                        <b>{row.fields.title}</b>
                        {collection === "accounts" && (
                          <small>{row.fields.email || row.id}</small>
                        )}
                        {collection === "tracks" && (
                          <small>/roadmap?course={row.fields.slug}</small>
                        )}
                      </div>
                    </div>
                  </td>
                  <Info row={row} collection={collection} />
                  <td>
                    <RowActions
                      collection={collection}
                      row={row}
                      onEdit={onEdit}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!matches.length && (
        <p className="adm-empty">
          {query
            ? "Không tìm thấy kết quả."
            : "Chưa có " + singular[collection] + "."}
        </p>
      )}
      <footer className="adm-paging">
        <span>
          {matches.length ? current * pageSize + 1 : 0}–
          {Math.min((current + 1) * pageSize, matches.length)} /{" "}
          {matches.length} {singular[collection]}
        </span>
        {pages > 1 && (
          <div>
            <button
              disabled={!current}
              aria-label="Trang trước"
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft />
            </button>
            <span
              className="adm-current-page"
              aria-current="page"
              aria-label={"Trang " + (current + 1)}
            >
              {current + 1}
            </span>
            <span>/ {pages}</span>
            <button
              disabled={current + 1 >= pages}
              aria-label="Trang sau"
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </footer>
    </section>
  );
}
function EditDialog({
  editor,
  onClose,
  onSave,
  nextOrder,
}: {
  editor: Editor;
  onClose: () => void;
  onSave: (data: AdminData) => void;
  nextOrder: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { entry, collection, action } = editor;
  const [fields, setFields] = useState<Fields>(
    () =>
      entry?.fields ??
      Object.fromEntries(
        formFields[collection].map((f) => [
          f.key,
          f.options?.[0][0] ?? (f.key === "order" ? String(nextOrder) : ""),
        ]),
      ),
  );
  const [pending, setPending] = useState(false),
    [error, setError] = useState("");
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  const title =
    (action === "delete"
      ? "Xóa "
      : action === "edit"
        ? "Chỉnh sửa "
        : "Thêm ") + singular[collection];
  return (
    <dialog
      ref={ref}
      className="adm-dialog"
      data-action={action}
      data-collection={collection}
      aria-labelledby="adm-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose();
      }}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (pending) return;
          setPending(true);
          setError("");
          try {
            const result = await saveAdminChange({
              collection,
              action,
              id: entry?.id,
              version: entry?.version,
              fields,
            });
            if (result.data) {
              onSave(result.data);
              return;
            }
            setError(result.error);
          } catch {
            setError("Chưa kết nối được với máy chủ. Vui lòng thử lại.");
          } finally {
            setPending(false);
          }
        }}
      >
        <header>
          <div className="adm-dialog-heading">
            {action === "delete" ? (
              <span className="adm-metric-icon">
                <Trash2 size={20} />
              </span>
            ) : entry &&
              (collection === "tracks" || collection === "exercises") ? (
              <RecordArtwork collection={collection} row={entry} />
            ) : (
              <ModuleArtwork view={collection} className="adm-dialog-artwork" />
            )}
            <div>
              <h2 id="adm-dialog-title">{title}</h2>
              {entry && action === "edit" && <p>{entry.fields.title}</p>}
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            disabled={pending}
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </header>
        <div className="adm-form-body">
          {action === "delete" ? (
            <p>
              Bạn muốn xóa <strong>{entry?.fields.title}</strong> khỏi{" "}
              {labels[collection].toLowerCase()}?
            </p>
          ) : (
            formFields[collection].map((spec) => {
              const attrs = {
                value: fields[spec.key] ?? "",
                required: true,
                onChange: (
                  e: React.ChangeEvent<
                    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
                  >,
                ) => setFields({ ...fields, [spec.key]: e.target.value }),
              };
              return (
                <label
                  key={spec.key}
                  data-wide={
                    spec.multiline ||
                    [
                      "title",
                      "image",
                      "uid",
                      "outcome",
                      "tools",
                      "kit",
                    ].includes(spec.key)
                  }
                >
                  {spec.label}
                  {spec.options ? (
                    <select {...attrs}>
                      {spec.options.map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  ) : spec.multiline ? (
                    <textarea rows={3} maxLength={6000} {...attrs} />
                  ) : (
                    <input
                      {...attrs}
                      readOnly={spec.key === "uid" && action === "edit"}
                      maxLength={spec.key === "image" ? 2048 : 256}
                      type={spec.key === "order" ? "number" : "text"}
                      min={0}
                      max={9999}
                    />
                  )}{" "}
                  {spec.hint && <small>{spec.hint}</small>}
                </label>
              );
            })
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        <footer>
          <button type="button" disabled={pending} onClick={onClose}>
            Hủy
          </button>
          <button className="adm-primary" disabled={pending}>
            {pending
              ? "Đang lưu…"
              : action === "delete"
                ? "Xóa"
                : "Lưu thay đổi"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
export function AdminWorkspace({
  initial,
  user,
}: {
  initial: AdminData;
  user: { name: string; id: string };
}) {
  const [data, setData] = useState(initial),
    [view, setView] = useState<View>("overview"),
    [editor, setEditor] = useState<Editor | null>(null),
    [notice, setNotice] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = (v: View) => {
    setView(v);
    setNotice("");
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const toggleNavigation = () => {
    if (window.matchMedia("(max-width: 900px)").matches)
      setMobileOpen((value) => !value);
    else setCollapsed((value) => !value);
  };
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("vi");
  return (
    <div
      className="adm-shell"
      data-collapsed={collapsed}
      data-mobile-open={mobileOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileOpen) setMobileOpen(false);
      }}
    >
      {mobileOpen && (
        <button
          className="adm-overlay"
          aria-label="Đóng menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className="adm-sidebar" id="adm-navigation">
        <div className="adm-sidebar-brand">
          <Link href="/" aria-label="Coding Space · Trang chủ">
            <Image
              src="/brand/coding-space-inverse.svg"
              alt=""
              width={36}
              height={36}
              unoptimized
              priority
            />
            <span>
              Coding <b>Space</b>
            </span>
          </Link>
          <button
            className="adm-mobile-close"
            aria-label="Đóng menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Quản trị hệ thống">
          {(
            [
              { label: "Hệ thống", items: ["overview", "accounts"] },
              { label: "Nội dung", items: ["exercises", "slides", "tracks"] },
            ] as const
          ).map((group) => (
            <div key={group.label} className="adm-nav-group">
              <h2>{group.label}</h2>
              {group.items.map((key) => (
                <button
                  key={key}
                  title={names[key]}
                  aria-label={names[key]}
                  aria-current={view === key ? "page" : undefined}
                  onClick={() => navigate(key)}
                >
                  <span className="adm-nav-artwork">
                    <ModuleArtwork view={key} />
                  </span>
                  <span>{names[key]}</span>
                  {view === key && (
                    <ChevronRight className="adm-nav-arrow" size={15} />
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="adm-sidebar-footer">
          <Link
            className="adm-mentor"
            href="/formentor"
            title="Không gian giáo viên"
            aria-label="Không gian giáo viên"
          >
            <GraduationCap size={19} />
            <span>Không gian giáo viên</span>
            <ExternalLink size={14} className="adm-nav-arrow" />
          </Link>
        </div>
      </aside>
      <div className="adm-content">
        <header className="adm-header">
          <div className="adm-header-start">
            <button
              className="adm-menu-toggle"
              aria-label="Thu gọn hoặc mở menu"
              aria-controls="adm-navigation"
              onClick={toggleNavigation}
            >
              <span className="adm-desktop-toggle">
                {collapsed ? (
                  <PanelLeftOpen size={22} />
                ) : (
                  <PanelLeftClose size={22} />
                )}
              </span>
              <Menu className="adm-mobile-toggle" size={23} />
            </button>
            <Link
              className="adm-header-brand"
              href="/"
              aria-label="MindX · Trang chủ"
            >
              <Image
                src="/brand/mindx.png"
                alt="MindX"
                width={1724}
                height={773}
                priority
                unoptimized
              />
            </Link>
          </div>
          <div className="adm-user">
            <Link href="/" className="adm-site-link">
              <ExternalLink size={17} />
              <span>Xem website</span>
            </Link>
            <button
              className="adm-account-trigger"
              popoverTarget="adm-account"
              aria-label="Mở tài khoản quản trị"
            >
              <span className="adm-avatar">{initials}</span>
              <span className="adm-user-info">
                <strong>{user.name}</strong>
                <small>Quản trị viên</small>
              </span>
              <ChevronDown size={15} />
            </button>
            <div id="adm-account" popover="auto">
              <AuthAccount />
            </div>
          </div>
        </header>
        <main>
          <div className="adm-heading">
            <div className="adm-heading-intro">
              <ModuleArtwork view={view} className="adm-heading-artwork" />
              <div>
                <h1>
                  {view === "overview" ? "Tổng quan hệ thống" : names[view]}
                </h1>
                <p>{descriptions[view]}</p>
              </div>
            </div>
            <div className="adm-breadcrumb">
              <button onClick={() => navigate("overview")}>Quản trị</button>
              <ChevronRight size={13} />
              <span>{names[view]}</span>
            </div>
          </div>
          {notice && (
            <p className="adm-notice" role="status">
              <CheckCircle2 size={18} /> {notice}
            </p>
          )}
          {view === "overview" ? (
            <Overview data={data} navigate={navigate} />
          ) : (
            <Entries
              key={view}
              collection={view}
              rows={data[view]}
              onEdit={setEditor}
            />
          )}
        </main>
      </div>
      {editor && (
        <EditDialog
          editor={editor}
          nextOrder={
            Math.max(0, ...data.slides.map((s) => +s.fields.order)) + 1
          }
          onClose={() => setEditor(null)}
          onSave={(next) => {
            setData(next);
            setNotice(
              editor.action === "delete"
                ? "Đã xóa " + singular[editor.collection] + "."
                : "Đã lưu " + singular[editor.collection] + ".",
            );
            setEditor(null);
          }}
        />
      )}
    </div>
  );
}
