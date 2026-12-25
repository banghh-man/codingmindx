import { trackEvent, trackFeature } from "@/components/visit-tracker";
import { homeworkCircuit } from "./homework-circuit";
import type { Kit } from "../microbit/homework";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { course } from "./course";
import { initialBoard, instructions } from "./workshop";
import { lessonActivities } from "./lesson-activities";
import dynamic from "next/dynamic";
import { BenchLoading, EditorLoading } from "@/components/loading-skeleton";
import {
  Play,
  Square,
  Save,
  GripVertical,
  Trash2,
  Undo2,
  Box,
  Info,
  Link2,
  Lightbulb,
  ChevronDown,
  CodeXml,
  PanelsLeftRight,
  CircuitBoard,
  Maximize2,
  Minimize2,
  MoveHorizontal,
} from "lucide-react";
const Bench = dynamic(() => import("./bench"), {
  ssr: false,
  loading: BenchLoading,
});
const MindBlocks = dynamic(() => import("./mindblocks"), {
  ssr: false,
  loading: EditorLoading,
});
import {
  demo,
  mount,
  snap,
  evaluate,
  label,
  names,
  type Circuit,
  type Item,
  type Output,
  type Cable,
} from "./circuit";
function BenchUtilities({
  popup,
  children,
}: {
  popup: boolean;
  children: React.ReactNode;
}) {
  if (!popup) return <>{children}</>;
  return (
    <div id="homework-test" popover="auto" className="homework-test">
      {children}
    </div>
  );
}

const blankBlocks: never[] = [];
const pins = ["GND", "P2", "P1", "P0"];
const sample = {
  ...demo,
  blocks: [
    { pin: 3, time: 6 },
    { pin: 2, time: 3 },
    { pin: 1, time: 6 },
  ],
};
type Design = typeof sample & { nextId?: number; draftBoard?: number };
const empty: Design = { items: [], links: [], blocks: sample.blocks };
function restore(key: string, initial: Design): Design {
  try {
    const d = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      d &&
      Array.isArray(d.items) &&
      Array.isArray(d.links) &&
      Array.isArray(d.blocks)
    )
      return d;
  } catch {}
  return initial;
}
function source(blocks: Design["blocks"]) {
  return (
    "basic.forever(function () {\n" +
    blocks
      .map(
        (b) =>
          [1, 2, 3]
            .map(
              (p) =>
                "    pins.digitalWritePin(DigitalPin." +
                pins[p] +
                ", " +
                Number(b.pin === p) +
                ")",
            )
            .join("\n") +
          "\n    basic.pause(" +
          b.time * 1000 +
          ")",
      )
      .join("\n") +
    "\n})"
  );
}
export default function Traffic({
  sessionId,
  onSession,
  embedded = false,
  activityId,
  homework,
  fullscreen = false,
  onFullscreen,
}: {
  sessionId: string;
  onSession: (id: string) => void;
  embedded?: boolean;
  activityId?: string;
  homework?: { task: number; storageId?: string; kit?: Kit };
  fullscreen?: boolean;
  onFullscreen?: () => void;
}) {
  const activity = activityId ? lessonActivities[activityId] : undefined;
  const trafficActivity = activity ? activity.id === "den" : sessionId === "04";
  const legacyKey = "mindx-freebench-v1" + (sessionId ? "-" + sessionId : "");
  const mechanical = ["06", "07", "08"].includes(sessionId);
  const [draft] = useState(() =>
    homework && !homework.kit
      ? homework.task < 0
        ? Date.now()
        : homework.task
      : null,
  );
  const defaultSuffix = homework
    ? "-homework-v2-" + (draft ?? homework.storageId ?? homework.task)
    : activity && activity.id !== "ketnoi"
      ? `-lesson-${activity.id}-v1`
      : sessionId === "06"
        ? "-servo-key"
        : mechanical
          ? "-servo"
          : "";
  const [suffix, setSuffix] = useState(defaultSuffix);
  const [previous] = useState(() => {
    if (homework || !mechanical) return [];
    try {
      return ["-servo", ""].filter(
        (s) =>
          s !== defaultSuffix &&
          (localStorage.getItem(legacyKey + s) ||
            localStorage.getItem("mindx-pxt-project-v1-" + sessionId + s) ||
            localStorage.getItem("mindx-blocks-v2-2-5-" + sessionId + s)),
      );
    } catch {
      return [];
    }
  });
  const key = legacyKey + suffix;
  const lesson = course.find((item) => item.n === sessionId);
  const initial = homework
    ? { ...homeworkCircuit(homework.kit), blocks: [] }
    : {
        ...empty,
        ...(activity?.circuit ?? initialBoard(sessionId)),
        blocks: activity?.lampBlocks ?? empty.blocks,
      };
  const [design, set] = useState<Design>(() => {
    const saved = restore(key, initial);
    return homework?.kit && !saved.items.length
      ? { ...initial, nextId: saved.nextId }
      : saved;
  });
  const { items, links, blocks } = design;
  const [mode, choose] = useState(
      !homework && !activity && trafficActivity ? 0 : 1,
    ),
    [msg, say] = useState(""),
    [step, run] = useState(-1),
    [fast, speed] = useState(false);
  const [from, pick] = useState(""),
    [selected, select] = useState(0),
    [target, aim] = useState(0);
  const [undo, recover] = useState<Circuit | null>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(homework ? 55 : 75);
  const [layout, setLayout] = useState(homework ? "custom" : "code");
  const [resizing, setResizing] = useState(false);
  const [editorExpanded, setEditorExpanded] = useState(false);
  function resizeSplit(value: number) {
    setSplit(Math.max(25, Math.min(80, value)));
    setLayout("custom");
  }
  useEffect(() => {
    trackFeature(
      (
        [
          "Trình lập trình: Khối đèn",
          "Trình lập trình: Scratch",
          "Trình lập trình: MakeCode",
        ] as const
      )[mode],
    );
  }, [mode]);
  useEffect(() => {
    if (!msg || from || undo) return;
    const timeout = setTimeout(() => say(""), 4000);
    return () => clearTimeout(timeout);
  }, [msg, from, undo]);
  const [states, write] = useState<Record<number, Output>>({});
  const [fitRequest, fit] = useState(homework || sessionId === "07" ? 1 : 0);
  const [session, restart] = useState(0);
  const [counter, count] = useState(
    () =>
      Math.max(3, (design.nextId ?? 1) - 1, ...design.items.map((p) => p.id)) +
      1,
  );
  useEffect(() => {
    if (!homework || draft) return;
    try {
      localStorage.setItem(key, JSON.stringify({ ...design, nextId: counter }));
    } catch {
      queueMicrotask(() =>
        say("Không thể tự lưu bàn 3D trên trình duyệt này."),
      );
    }
  }, [homework, design, key, counter, draft]);
  const boards = items.filter((p) => p.kind === 1);
  const board = boards.find((b) => b.id === target) ?? boards[0];
  const id = board?.id ?? 0;
  const current = blocks[step];
  const outputs =
    mode !== 0
      ? states
      : current
        ? { [id]: { pins: [pins[current.pin]], display: "" } }
        : {};
  const { inputs, lights, faults, angles } = evaluate(design, outputs);
  const ready = !!board && items.some((p) => p.kind === 2);
  const active = items.find((p) => p.id === selected);
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ ...design, nextId: counter }));
      if (draft)
        localStorage.setItem("microLAB-last-free-draft", String(draft));
      say("Đã lưu trên trình duyệt này.");
      return true;
    } catch {
      say("Trình duyệt không cho phép lưu.");
      return false;
    }
  }
  function switchBoard(next: string) {
    if (next === sessionId) return;
    if (
      save() ||
      window.confirm("Không lưu được bàn hiện tại. Vẫn chuyển bàn?")
    )
      onSession(next);
  }
  function change(patch: Partial<Design>) {
    if (patch.items || patch.links) recover(null);
    set({ ...design, ...patch });
    run(-1);
    pick("");
    say("");
  }
  function update(c: Circuit) {
    recover(null);
    set((prev) => ({ ...prev, ...c }));
  }
  function add(kind: number, x?: number, z?: number) {
    if (!names[kind]) return;
    // Pick a nearby free grid cell without moving existing components.
    let pos = { x: 0, z: 0 };
    if (x === undefined) {
      const slots = [
        { x: -3.35, z: -2.4 },
        { x: 3.35, z: -2.4 },
        { x: -3.35, z: 4 },
        { x: 3.35, z: 4 },
      ];
      for (let r = 1; ; r++) {
        for (let i = -r; i <= r; i++)
          for (let j = -r; j <= r; j++)
            if (Math.max(Math.abs(i), Math.abs(j)) === r)
              slots.push({ x: i * 7, z: j * 7.5 });
        const free = slots.find((v) =>
          items.every(
            (p) => Math.abs(p.x - v.x) > 6.1 || Math.abs(p.z - v.z) > 6.3,
          ),
        );
        if (free) {
          pos = free;
          break;
        }
      }
      fit((n) => n + 1);
    }
    const item = {
      id: counter,
      kind,
      x: x ?? pos.x,
      z: z ?? pos.z,
      ...(kind === 5 && sessionId === "07" ? { threshold: 20 } : {}),
    };
    count(counter + 1);
    select(counter);
    if (kind === 1) aim(counter);
    change({
      items: [...items, snap(item, items)],
      ...(kind === 1 &&
      !boards.length &&
      (!sessionId || (homework && !homework.kit))
        ? { draftBoard: counter }
        : {}),
    });
  }
  function remove(part: number, snapshot: Circuit = design) {
    change({
      items: snapshot.items
        .filter((t) => t.id !== part)
        .map((t) =>
          t.drive === part
            ? mount(t)
            : t.dock === part
              ? { ...t, dock: undefined }
              : t,
        ),
      links: snapshot.links.filter(
        (l) => !l.some((k) => k.startsWith(part + ":")),
      ),
    });
    recover({ items: snapshot.items, links: snapshot.links });
    select(0);
    say("Đã xóa " + label(snapshot.items.find((t) => t.id === part)!) + ".");
  }
  function join(key: string, start = from) {
    const [a, b] = [start, key].map((k) => k.split(":"));
    if (!start) {
      pick(key);
      say("Đã chọn #" + key + ". Chọn chân thứ hai hoặc bấm lại để hủy.");
      return;
    }
    pick("");
    say("");
    if (key === start) return;
    const old = links.find((w) => w.includes(start) && w.includes(key));
    if (old) {
      change({ links: links.filter((w) => w !== old) });
      say("Đã tháo dây.");
      return;
    }
    const pair = (pairs: string[]) =>
      pairs.some((t) => [a[1] + ":" + b[1], b[1] + ":" + a[1]].includes(t));
    if (a[0] === b[0] && !pair(["D1:IN1", "D2:IN2", "Echo:R1"])) {
      say("Chọn chân trên linh kiện khác.");
      return;
    }
    const bo = (pair: string[]) =>
      items.find((p) => p.id === +pair[0])!.kind < 2;
    if (bo(a) && bo(b)) {
      say("Kéo micro:bit lên khe IObit để lắp.");
      return;
    }
    if (!bo(a) && !bo(b) && a[0] !== b[0]) {
      say("Nối linh kiện với bo điều khiển.");
      return;
    }
    const power = ["3V", "5V", "GND"];
    if (
      (power.includes(a[1]) || power.includes(b[1])) &&
      !pair(["3V:VCC", "5V:VCC", "GND:GND", "GND:R2"])
    ) {
      say("Kiểm tra lại chân nguồn và GND.");
      return;
    }
    if ([a[1], b[1]].includes("Echo") && a[0] !== b[0]) {
      say("Nối Echo qua R1 trên bộ chia áp giả lập.");
      return;
    }
    if (
      [start, key].some((k) => {
        const pair = k.split(":");
        return (
          !(bo(pair) && power.includes(pair[1])) &&
          links.some((l) => l.includes(k))
        );
      })
    ) {
      say("Chân đã có dây. Tháo dây cũ trước khi nối lại.");
      return;
    }
    const wire: Cable = [start, key];
    change({ links: [...links, wire] });
  }
  function move(i: number, j: number) {
    if (!blocks[i] || !blocks[j]) return;
    const next = [...blocks];
    next.splice(j, 0, ...next.splice(i, 1));
    change({ blocks: next });
  }
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(
      () => run((step + 1) % blocks.length),
      current.time * (fast && mode === 0 ? 250 : 1000),
    );
    return () => clearTimeout(timer);
  }, [current, mode, step, fast, blocks]);
  function check() {
    const lamp = items.find((p) => p.kind === 2);
    const base = board?.dock ?? id;
    const expected = activity?.lampBlocks ?? sample.blocks;
    say(
      !lamp || !board
        ? "Cần micro:bit và đèn."
        : demo.links.every(([a, b]) =>
              links.some(
                (l) =>
                  l.includes(base + a.slice(1)) &&
                  l.includes(lamp.id + b.slice(1)),
              ),
            )
          ? JSON.stringify(blocks) === JSON.stringify(expected)
            ? `Hoàn thành! Một vòng đúng ${expected.reduce((total, block) => total + block.time, 0)} giây.`
            : `Đặt P0, P1, P2 lần lượt ${expected.map((block) => block.time).join(", ")} giây.`
          : "Kiểm tra GND, P0 → G, P1 → Y, P2 → R trên " + label(lamp),
    );
  }
  function reset(next: Design) {
    restart((n) => n + 1);
    if (embedded) fit((n) => n + 1);
    change(next);
    select(0);
    aim(0);
    write({});
  }
  function value(p: Item, n: number) {
    update({
      items: items.map((t) => (t.id === p.id ? { ...t, value: n } : t)),
      links,
    });
  }
  const benchActions = (
    <div className="workstation-footer">
      <div className="rack">
        {active && (
          <button onClick={() => remove(selected)}>Cất {label(active)}</button>
        )}
        {from && (
          <button
            onClick={() => {
              pick("");
              say("");
            }}
          >
            Hủy nối
          </button>
        )}
        <button
          disabled={!links.length}
          onClick={() => change({ links: links.slice(0, -1) })}
        >
          {embedded && <Trash2 aria-hidden="true" />}
          Tháo dây cuối
        </button>
      </div>
      <p className="workstation-help">
        {embedded ? (
          <>
            <Info aria-hidden="true" /> Kéo chuột phải để xoay, lăn chuột để
            zoom, kéo nền để di chuyển.
          </>
        ) : (
          <>
            Kéo linh kiện ra khỏi bàn để xóa. Cuộn hoặc chụm hai ngón để thu
            phóng. Kéo chuột phải để xoay, kéo nền để di chuyển bàn. Đặt cạnh
            vàng micro:bit lên khe IObit trước khi nối dây. Có thể nối thẳng vào
            micro:bit.
          </>
        )}
      </p>
    </div>
  );
  const Container = embedded ? "section" : "main";
  const editorTarget = (
    <div className="rack editor-target">
      <strong>Điều khiển</strong>
      <select
        aria-label="Chọn micro:bit"
        value={id}
        onChange={(e) => {
          aim(+e.target.value);
          run(-1);
        }}
      >
        {!board && <option value={0}>Chưa có micro:bit</option>}
        {boards.map((b) => (
          <option key={b.id} value={b.id}>
            {label(b)}
          </option>
        ))}
      </select>
      {embedded && (
        <button
          aria-label={
            editorExpanded ? "Thu gọn vùng lập trình" : "Mở rộng vùng lập trình"
          }
          title={
            editorExpanded ? "Thu gọn vùng lập trình" : "Mở rộng vùng lập trình"
          }
          aria-pressed={editorExpanded}
          onClick={() => {
            setEditorExpanded(!editorExpanded);
            if (!editorExpanded)
              requestAnimationFrame(() =>
                workspaceRef.current?.scrollIntoView({ block: "start" }),
              );
          }}
        >
          {editorExpanded ? <Minimize2 /> : <Maximize2 />}
        </button>
      )}
    </div>
  );
  const editorTabs = (
    <div className="rack modes" role="group" aria-label="Chọn trình lập trình">
      {["Khối đèn", "MindBlocks | Scratch", "MindBlocks | Makecode"].map(
        (title, i) =>
          i === 0 &&
          !trafficActivity &&
          !items.some((p) => p.kind === 2) &&
          mode !== 0 ? null : (
            <button
              key={title}
              aria-pressed={i === mode}
              onClick={() => {
                if (i === mode) return;
                trackEvent("Đổi chế độ lập trình");
                choose(i);
                run(-1);
                write({});
              }}
            >
              {title}
            </button>
          ),
      )}
    </div>
  );
  const actions = (
    <div className={homework ? "homework-actions" : "lab-actions"}>
      {homework && <button popoverTarget="homework-test">Thử mạch</button>}
      <button
        onClick={() => reset(homework ? { ...empty, blocks: [] } : empty)}
      >
        Dọn bàn
      </button>
      {previous.length > 0 && (
        <select
          aria-label="Phiên bản bài thực hành"
          value={suffix}
          onChange={(e) => {
            if (!save()) return;
            const next = restore(legacyKey + e.target.value, initial);
            setSuffix(e.target.value);
            count(
              Math.max(
                counter,
                next.nextId ?? 1,
                ...next.items.map((p) => p.id + 1),
              ),
            );
            reset(next);
          }}
        >
          <option value={defaultSuffix}>
            {sessionId === "06" ? "Khóa từ" : "Bàn servo"}
          </option>
          {previous.map((s) => (
            <option value={s} key={s}>
              {s ? "Báo động cũ" : "Bản LED cũ"}
            </option>
          ))}
        </select>
      )}
      {!homework && (lesson || activity) && (
        <button onClick={() => reset(initial)}>Lắp lại mẫu</button>
      )}
      <button
        onClick={() => {
          if (save()) trackEvent("Lưu bài");
        }}
      >
        <Save /> Lưu bài
      </button>
      {embedded && onFullscreen && (
        <button
          type="button"
          className="workshop-fullscreen-toggle"
          aria-label={
            fullscreen
              ? "Thoát toàn màn hình khu thực hành"
              : "Toàn màn hình khu thực hành"
          }
          aria-pressed={fullscreen}
          title={
            fullscreen
              ? "Thoát toàn màn hình (Esc)"
              : "Toàn màn hình khu thực hành"
          }
          onClick={onFullscreen}
        >
          {fullscreen ? (
            <Minimize2 aria-hidden="true" />
          ) : (
            <Maximize2 aria-hidden="true" />
          )}
          <span>{fullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}</span>
        </button>
      )}
      <button
        className="primary"
        disabled={!ready || !blocks.length || mode === 1}
        hidden={mode === 1 || (mode === 2 && step < 0)}
        onClick={() => {
          say("");
          run(step < 0 ? 0 : -1);
        }}
      >
        {step < 0 ? (
          <>
            <Play /> Chạy
          </>
        ) : (
          <>
            <Square /> Dừng
          </>
        )}
      </button>
    </div>
  );
  return (
    <Container className="studio">
      {!homework && (
        <header
          className={embedded ? "classwork-workshop-tools" : "lab-title"}
          data-banner={embedded ? undefined : "studio"}
        >
          {embedded && (
            <div className="classwork-task">
              <strong>Đề bài</strong>
              <p>
                {(
                  activity?.instructions ?? instructions[sessionId]
                )?.replaceAll("Cờ xanh", mode === 2 ? "Chạy" : "Cờ xanh")}
              </p>
            </div>
          )}
          {!embedded && (
            <div>
              <div className="lab-overline">
                <span className="normal-case tracking-normal">microLAB</span> ·
                Mô phỏng 3D
              </div>
              <h1>Phòng nghiên cứu</h1>
            </div>
          )}
          {actions}
        </header>
      )}
      {embedded && msg && (
        <p className="classwork-feedback" role="status">
          {msg}
        </p>
      )}
      {!embedded && (
        <nav className="bench-tabs" aria-label="Chọn bàn thực hành">
          <button aria-pressed={!lesson} onClick={() => switchBoard("")}>
            Tự do
          </button>
          {course.map((item) => (
            <button
              key={item.n}
              title={item.title}
              aria-pressed={sessionId === item.n}
              onClick={() => switchBoard(item.n)}
            >
              Buổi {item.n}
            </button>
          ))}
        </nav>
      )}
      {!embedded && (
        <div className="bench-brief">
          <strong>{lesson?.title ?? "Bàn tự do"}</strong>
          <span role="status">
            {msg ||
              (suffix !== defaultSuffix
                ? "Đang mở phiên bản cũ đã lưu. Chọn phiên bản mới để chạy mẫu hiện tại."
                : (mode === 1 && sessionId === "06" ? "Bấm Cờ xanh. " : "") +
                  (instructions[sessionId] ??
                    "Tự chọn linh kiện, nối dây và viết chương trình. Mỗi bàn được lưu riêng khi chuyển buổi."))}
          </span>
          {undo && (
            <button
              onClick={() => {
                change(undo);
                say("Đã khôi phục linh kiện và dây.");
              }}
            >
              <Undo2 /> Hoàn tác
            </button>
          )}
        </div>
      )}
      {!embedded && editorTabs}
      <div
        ref={workspaceRef}
        className={"workspace mode" + (mode === 0 ? 0 : 1)}
        data-layout={embedded ? layout : undefined}
        data-resizing={resizing || undefined}
        data-expanded={editorExpanded ? "editor" : undefined}
        style={
          embedded
            ? ({ "--program-share": `${split}%` } as CSSProperties)
            : undefined
        }
        onKeyDownCapture={(event) => {
          if (event.key === "Escape" && editorExpanded)
            setEditorExpanded(false);
        }}
      >
        <section className="workstation">
          <header className="stationtitle">
            <h2>
              <Box />
              MicroLAB 3D
            </h2>
            <span className={Object.keys(faults).length ? "incomplete" : ""}>
              {Object.keys(faults).length
                ? "Kiểm tra dây"
                : items.length
                  ? "Sẵn sàng"
                  : "Bàn trống"}
            </span>
          </header>
          <Bench
            compact={embedded}
            actions={homework ? actions : undefined}
            angles={angles}
            fitRequest={fitRequest}
            key={embedded ? "classwork-bench" : session}
            c={design}
            remove={remove}
            update={update}
            add={add}
            select={select}
            selected={selected}
            lights={lights}
            outputs={outputs}
            from={from}
            join={join}
            press={(p, n) => value(p, p.value === n ? 0 : n)}
          />
          <BenchUtilities popup={!!homework}>
            {homework && (
              <header>
                <strong>Thử mạch 3D</strong>
                {homework.kit && (
                  <button onClick={() => reset(initial)}>Lắp lại mạch</button>
                )}
                <button
                  popoverTarget="homework-test"
                  popoverTargetAction="hide"
                >
                  Đóng
                </button>
              </header>
            )}
            {board && mode !== 0 && (
              <details
                className="weather"
                open={!activity && sessionId === "03"}
              >
                <summary>Môi trường · {label(board)}</summary>
                <div className="rack">
                  {["A", "B", "A+B", "Lắc"].map((title, i) => (
                    <button
                      key={title}
                      aria-pressed={board.value === i + 1}
                      onClick={() =>
                        value(board, board.value === i + 1 ? 0 : i + 1)
                      }
                    >
                      {title}
                    </button>
                  ))}
                </div>
                <label>
                  Nhiệt độ {board.temperature ?? 25} °C{" "}
                  <input
                    type="range"
                    min="-10"
                    max="50"
                    value={board.temperature ?? 25}
                    onChange={(e) =>
                      update({
                        links,
                        items: items.map((b) =>
                          b === board
                            ? { ...b, temperature: +e.target.value }
                            : b,
                        ),
                      })
                    }
                  />
                </label>
                <label>
                  Hướng {board.heading ?? 0}°
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={board.heading ?? 0}
                    onChange={(e) =>
                      update({
                        links,
                        items: items.map((b) =>
                          b === board ? { ...b, heading: +e.target.value } : b,
                        ),
                      })
                    }
                  />
                </label>
                <label>
                  Ánh sáng {board.light ?? 128}{" "}
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={board.light ?? 128}
                    onChange={(e) =>
                      update({
                        links,
                        items: items.map((b) =>
                          b === board ? { ...b, light: +e.target.value } : b,
                        ),
                      })
                    }
                  />
                </label>
              </details>
            )}
            {benchActions}
            <details className="workstation-details">
              <summary>
                {embedded && <Link2 aria-hidden="true" />} Dây đã nối (
                {links.length}) {embedded && <ChevronDown aria-hidden="true" />}
              </summary>
              {links.map(([a, b], i) => (
                <button
                  key={a + b}
                  onClick={() =>
                    change({ links: links.filter((_, n) => i !== n) })
                  }
                >
                  #{a} ↔ #{b} ×
                </button>
              ))}
            </details>
            {items
              .filter((p) => p.kind >= 2)
              .map((p) => (
                <div className="sensor" key={p.id}>
                  <strong>{label(p)}</strong>
                  {p.kind === 2 ? (
                    (lights[p.id] ?? [])
                      .map(
                        (l) =>
                          ({ R: "Đỏ", Y: "Vàng", G: "Xanh" })[
                            l as "R" | "Y" | "G"
                          ],
                      )
                      .join(" · ") || "Tắt"
                  ) : p.kind === 6 ? (
                    <span>
                      {angles[p.id] === undefined
                        ? "Chưa nối"
                        : angles[p.id] + "°"}
                    </span>
                  ) : p.kind === 7 ? (
                    <span>
                      {board
                        ? "Từ trường tại bo #" +
                          id +
                          " · " +
                          inputs[id]?.magnetic +
                          " µT"
                        : "Thêm micro:bit"}
                    </span>
                  ) : p.kind >= 8 ? (
                    <label>
                      <select
                        aria-label={"Ghép trục " + label(p)}
                        value={p.drive ?? ""}
                        onChange={(e) => {
                          const motor = items.find(
                            (s) => s.id === Number(e.target.value),
                          );
                          change({
                            items: items.map((t) =>
                              t === p
                                ? mount(motor ? p : { ...p, x: p.x + 5 }, motor)
                                : t,
                            ),
                          });
                          fit((n) => n + 1);
                        }}
                      >
                        <option value="">Chưa ghép</option>
                        {items
                          .filter((s) => s.kind === 6)
                          .map((s) => (
                            <option
                              key={s.id}
                              value={s.id}
                              disabled={items.some(
                                (t) => t !== p && t.drive === s.id,
                              )}
                            >
                              {label(s)}
                            </option>
                          ))}
                      </select>
                      {p.drive &&
                        (angles[p.drive] === undefined
                          ? "Chưa nối"
                          : angles[p.drive] === 0
                            ? "Đóng"
                            : "Mở " + angles[p.drive] + "°")}
                    </label>
                  ) : p.kind === 5 ? (
                    <label>
                      {p.value ?? 30} cm
                      <input
                        type="range"
                        min={2}
                        max={100}
                        value={p.value ?? 30}
                        onChange={(e) => value(p, +e.target.value)}
                      />
                    </label>
                  ) : (
                    <label>
                      <input
                        type="checkbox"
                        checked={!!p.value}
                        onChange={() => value(p, p.value ? 0 : 1)}
                      />{" "}
                      {p.kind === 3 ? "Mưa" : "Tín hiệu IR"}
                    </label>
                  )}
                  {faults[p.id] && <small>{faults[p.id]}</small>}
                </div>
              ))}
            <details className="workstation-details">
              <summary>
                {embedded && <Lightbulb aria-hidden="true" />} Gợi ý lắp mạch ảo{" "}
                {embedded && <ChevronDown aria-hidden="true" />}
              </summary>
              <p>
                Kéo linh kiện lên bàn. Chọn hai chân để nối dây, chọn lại để
                tháo. Trong MindBlocks, bấm {mode === 2 ? "Chạy" : "Cờ xanh"} để
                thử chương trình.
              </p>
              <p>
                Servo mô phỏng dùng IObit. Nối GND → GND, VCC → 5V và SIG → P2.
                Kéo bản lề cửa hoặc đầu thanh chắn lên servo, hoặc chọn servo
                bên dưới bàn. Trong nhóm micro:bit, chọn lệnh xoay servo P2 đến
                0° để đóng, 90° để mở.
              </p>
              <p>
                Thử làm cổng bãi xe bằng cách thay cánh cửa ở buổi 07 bằng thanh
                chắn và ghép với servo. Nam châm không cần dây.
              </p>
              Đèn dùng GND → GND, P0 → G, P1 → Y, P2 → R. Mưa và IR dùng 3V →
              VCC, GND → GND, DO → chân tín hiệu. Bộ mưa cần D1 → IN1, D2 → IN2.
              Cảm biến khoảng cách dùng 5V → VCC, GND → GND, Echo → R1, R2 →
              GND, Trig và OUT đến hai chân tín hiệu khác nhau. Chỉ dùng trong
              mô phỏng.
            </details>
          </BenchUtilities>
        </section>
        {embedded && (
          <div
            className="workspace-splitter"
            role="separator"
            tabIndex={0}
            aria-label="Điều chỉnh độ rộng vùng lập trình"
            aria-orientation="vertical"
            aria-valuemin={25}
            aria-valuemax={80}
            aria-valuenow={Math.round(split)}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              setResizing(true);
              event.preventDefault();
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId))
                return;
              const bounds = workspaceRef.current?.getBoundingClientRect();
              if (bounds?.width)
                resizeSplit(
                  ((event.clientX - bounds.left) / bounds.width) * 100,
                );
            }}
            onPointerUp={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId))
                event.currentTarget.releasePointerCapture(event.pointerId);
              setResizing(false);
            }}
            onLostPointerCapture={() => setResizing(false)}
            onPointerCancel={() => setResizing(false)}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") resizeSplit(split - 5);
              else if (event.key === "ArrowRight") resizeSplit(split + 5);
              else if (event.key === "Home") resizeSplit(25);
              else if (event.key === "End") resizeSplit(80);
              else return;
              event.preventDefault();
            }}
          >
            <span>
              <GripVertical />
              <MoveHorizontal />
            </span>
          </div>
        )}
        <section className="editors">
          {embedded && (
            <div className="editor-heading">
              {editorTabs}
              <div
                className="layout-tabs"
                role="group"
                aria-label="Bố cục thực hành"
              >
                {[
                  { key: "code", label: "Lập trình", ratio: 75, Icon: CodeXml },
                  {
                    key: "split",
                    label: "Chia đôi",
                    ratio: 50,
                    Icon: PanelsLeftRight,
                  },
                  {
                    key: "circuit",
                    label: "Lắp mạch",
                    ratio: 35,
                    Icon: CircuitBoard,
                  },
                ].map(({ key, label, ratio, Icon }) => (
                  <button
                    key={key}
                    aria-pressed={layout === key && !editorExpanded}
                    onClick={() => {
                      setLayout(key);
                      setSplit(ratio);
                      setEditorExpanded(false);
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!embedded && editorTarget}
          {mode !== 0 &&
            (boards.length ? boards.map((b) => b.id) : [0]).map((n) => (
              <div
                className="editor-program"
                key={session + "." + n + "." + mode}
                hidden={n !== id}
              >
                <MindBlocks
                  makecode={mode === 2}
                  storageSuffix={suffix}
                  sessionId={sessionId}
                  board={design.draftBoard === n ? 0 : n}
                  inputs={inputs[n] ?? {}}
                  active
                  controls={embedded ? editorTarget : undefined}
                  initialBlocks={homework ? blankBlocks : activity?.blocks}
                  output={(state) => write((prev) => ({ ...prev, [n]: state }))}
                />
              </div>
            ))}{" "}
          <div hidden={mode !== 0}>
            <h2>Lập trình đèn</h2>
            <p>
              Mỗi khối bật một chân và tắt hai chân còn lại. Kéo để đổi thứ tự.
            </p>
            <div className="loop">↻ Lặp mãi mãi</div>
            {blocks.map((b, i) => (
              <div
                className={"command " + (i === step ? "active" : "")}
                key={i}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("block", String(i))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) =>
                  move(parseInt(e.dataTransfer.getData("block")), i)
                }
              >
                <GripVertical />
                <select
                  aria-label={"Chân khối " + (i + 1)}
                  value={b.pin}
                  onChange={(e) =>
                    change({
                      blocks: blocks.map((a, k) =>
                        k === i ? { ...a, pin: +e.target.value } : a,
                      ),
                    })
                  }
                >
                  {[3, 2, 1].map((p) => (
                    <option key={p} value={p}>
                      {pins[p]}
                    </option>
                  ))}
                </select>
                <input
                  aria-label={"Số giây khối " + (i + 1)}
                  type="number"
                  min="1"
                  max="60"
                  value={b.time}
                  onChange={(e) =>
                    change({
                      blocks: blocks.map((a, k) =>
                        k === i
                          ? {
                              ...a,
                              time: Math.max(
                                1,
                                Math.min(60, Math.round(+e.target.value)),
                              ),
                            }
                          : a,
                      ),
                    })
                  }
                />{" "}
                giây
                <button
                  disabled={!i}
                  aria-label="Đưa lên"
                  onClick={() => move(i, i - 1)}
                >
                  ↑
                </button>
                <button
                  aria-label="Xóa khối"
                  onClick={() =>
                    change({ blocks: blocks.filter((_, k) => k !== i) })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            ))}
            <div className="rack">
              {[3, 2, 1].map((pin) => (
                <button
                  key={pin}
                  onClick={() =>
                    change({
                      blocks: [...blocks, { pin, time: pin === 2 ? 3 : 6 }],
                    })
                  }
                >
                  + {pins[pin]}
                </button>
              ))}
            </div>
            <label>
              <input
                type="checkbox"
                checked={fast}
                onChange={() => speed(!fast)}
              />{" "}
              Chạy nhanh ×4
            </label>
            <p>Chu kỳ · {blocks.reduce((s, b) => s + b.time, 0)} giây</p>
            <details>
              <summary>Gợi ý nối dây</summary>GND → GND · P2 → R (đỏ) · P1 → Y
              (vàng) · P0 → G (xanh)
            </details>
            <div className="rack">
              <button className="primary" onClick={check}>
                Kiểm tra bài
              </button>
            </div>
            <details>
              <summary>Mã JavaScript cho MakeCode</summary>
              <pre>{source(blocks)}</pre>
            </details>
          </div>
        </section>
      </div>
    </Container>
  );
}
