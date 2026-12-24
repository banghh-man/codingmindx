"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  BookOpen,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Images,
  LayoutDashboard,
  Map,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import Brand from "../brand";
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

const icons = {
  overview: LayoutDashboard,
  accounts: UsersRound,
  exercises: ClipboardList,
  slides: Images,
  tracks: Map,
};
const names = { ...labels, overview: "Tổng quan" };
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
          <td>Buổi {f.session}</td>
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
    .filter((a) => a.fields.lastLogin)
    .sort((a, b) => b.fields.lastLogin.localeCompare(a.fields.lastLogin))
    .slice(0, 5);
  const sessions = Array.from(
    new Set(data.exercises.map((r) => r.fields.session)),
  )
    .sort()
    .map((session) => ({
      session,
      count: data.exercises.filter((r) => r.fields.session === session).length,
    }));
  const max = Math.max(1, ...sessions.map((s) => s.count));
  return (
    <>
      <div className="adm-metrics">
        {collections.map((c) => {
          const Icon = icons[c];
          return (
            <button key={c} onClick={() => navigate(c)}>
              <span className="adm-metric-icon">
                <Icon size={21} />
              </span>
              <span>
                {labels[c]}
                <strong>{data[c].length}</strong>
              </span>
              <ArrowRight size={16} />
            </button>
          );
        })}
      </div>
      <div className="adm-panels">
        <section className="adm-panel">
          <h2>
            <ChartNoAxesColumn /> Bài tập theo buổi
          </h2>
          <div className="adm-bars">
            {sessions.map(({ session, count }) => (
              <div key={session}>
                <span>Buổi {session}</span>
                <div>
                  <i style={{ width: (100 * count) / max + "%" }} />
                </div>
                <b>{count}</b>
              </div>
            ))}
            {!sessions.length && <p>Chưa có bài tập.</p>}
          </div>
        </section>
        <section className="adm-panel">
          <h2>
            <Activity /> Đăng nhập gần đây
          </h2>
          {recent.length ? (
            recent.map((a) => (
              <div className="adm-recent" key={a.id}>
                <span className="adm-initial">
                  {a.fields.title.slice(0, 1)}
                </span>
                <div>
                  <b>{a.fields.title}</b>
                  <small>
                    {a.fields.role === "admin" ? "Quản trị viên" : "Giáo viên"}
                  </small>
                </div>
                <time dateTime={a.fields.lastLogin}>
                  {when(a.fields.lastLogin)}
                </time>
              </div>
            ))
          ) : (
            <p className="adm-empty">Chưa ghi nhận lượt đăng nhập.</p>
          )}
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
  const matches = rows.filter(({ fields: f }) =>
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
  return (
    <section className="adm-panel adm-list">
      <div className="adm-list-tools">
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
        <button
          className="adm-primary"
          onClick={() => onEdit({ action: "create", collection })}
        >
          <Plus size={17} />
          Thêm {singular[collection]}
        </button>
      </div>
      <div className="adm-table-scroll">
        <table>
          <thead>
            <tr>
              {columns[collection].map((t) => (
                <th key={t}>{t}</th>
              ))}
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {matches
              .slice(current * pageSize, (current + 1) * pageSize)
              .map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="adm-item">
                      {collection === "slides" && (
                        <Image
                          src={row.fields.image}
                          alt=""
                          width={64}
                          height={40}
                          unoptimized
                        />
                      )}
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
                    <div className="adm-actions">
                      <button
                        title="Chỉnh sửa"
                        aria-label={"Chỉnh sửa " + row.fields.title}
                        onClick={() =>
                          onEdit({ action: "edit", collection, entry: row })
                        }
                      >
                        <Pencil size={16} />
                      </button>
                      {collection !== "accounts" && (
                        <button
                          title="Xóa"
                          aria-label={"Xóa " + row.fields.title}
                          onClick={() =>
                            onEdit({ action: "delete", collection, entry: row })
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {!matches.length && (
        <p className="adm-empty">
          {query
            ? "Không tìm thấy kết quả."
            : "Chưa có " + singular[collection] + "."}
        </p>
      )}
      <footer className="adm-paging">
        <span>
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
            <span>
              {current + 1} / {pages}
            </span>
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
  useEffect(() => {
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
          <h2 id="adm-dialog-title">{title}</h2>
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
                <label key={spec.key}>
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
  const navigate = (v: View) => {
    setView(v);
    setNotice("");
  };
  return (
    <div className="adm-shell">
      <header className="adm-header">
        <Link href="/" aria-label="Coding Space · Trang chủ">
          <Brand variant="coding-space" />
        </Link>
        <div className="adm-user">
          <ShieldCheck size={18} />
          <strong>{user.name}</strong>
          <button
            popoverTarget="adm-account"
            aria-label="Mở tài khoản quản trị"
          >
            <span>
              {user.name
                .trim()
                .split(/\s+/)
                .slice(-2)
                .map((s) => s[0])
                .join("")}
            </span>
          </button>
          <div id="adm-account" popover="auto">
            <AuthAccount />
          </div>
        </div>
      </header>
      <div className="adm-layout">
        <aside className="adm-sidebar">
          <h2>
            <ShieldCheck /> Quản trị hệ thống
          </h2>
          <nav aria-label="Quản trị hệ thống">
            {(["overview", ...collections] as const).map((key) => {
              const Icon = icons[key];
              return (
                <button
                  key={key}
                  aria-current={view === key ? "page" : undefined}
                  onClick={() => navigate(key)}
                >
                  <Icon size={18} />
                  {names[key]}
                </button>
              );
            })}
          </nav>
          <Link className="adm-mentor" href="/formentor">
            <GraduationCap size={18} />
            Không gian giáo viên
            <ArrowRight size={15} />
          </Link>
        </aside>
        <main>
          <div className="adm-heading">
            <span>
              <BookOpen size={15} /> Coding Space <ChevronRight size={14} />{" "}
              Quản trị
            </span>
            <h1>{view === "overview" ? "Tổng quan hệ thống" : labels[view]}</h1>
          </div>
          {notice && (
            <p className="adm-notice" role="status">
              {notice}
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
