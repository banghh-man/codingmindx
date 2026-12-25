import { useEffectEvent } from "react";
import {
  Rotate3d,
  ZoomIn,
  ZoomOut,
  Scan,
  Tags,
  Trash2,
  Move,
  Maximize2,
  Minimize2,
  Hand,
  LayoutGrid,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useRef, useState, useId, type PointerEvent } from "react";
import * as T from "three";
import { disposeAssembly } from "./scene";
import { model } from "./part-model";
import Shelf from "./shelf";
import FloatingShelf from "./floating-shelf";
import {
  mount,
  snap,
  contacts,
  magneticField,
  label,
  origins,
  terminal,
  type Circuit,
  type Item,
  type Output,
} from "./circuit";
import type { WarningSeverity } from "./circuit-warnings";

const home = Math.asin(0.93);
const leds = ["R", "Y", "G"];
import { pixels } from "./pixels";
type Props = {
  compact?: boolean;
  actions?: React.ReactNode;
  c: Circuit;
  fitRequest: number;
  remove: (id: number, snapshot: Circuit) => void;
  update: (v: Circuit) => void;
  add: (kind: number, x?: number, z?: number) => void;
  select: (id: number) => void;
  selected: number;
  lights: Record<number, string[]>;
  angles: Record<number, number>;
  outputs: Record<number, Output>;
  join: (key: string, from?: string) => void;
  from: string;
  press: (p: Item, n: number) => void;
  itemSeverity?: Record<number, WarningSeverity>;
  badLinks?: number[];
};
export default function Bench({
  compact = false,
  actions,
  fitRequest,
  c,
  update,
  remove,
  add,
  select,
  selected,
  lights,
  angles,
  outputs,
  from,
  join,
  press,
  itemSeverity,
  badLinks,
}: Props) {
  const el = useRef<HTMLDivElement>(null);
  const [size, resize] = useState({ w: 600, h: 520 });
  const [yaw, turn] = useState(0),
    [pitch, incline] = useState(home);
  const [rotate, orbit] = useState(false);
  const tilt = Math.sin(pitch),
    vertical = Math.cos(pitch),
    cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef(0);
  const [zoom, setZoom] = useState(1);
  const [pan, shift] = useState({ x: 0, z: 0 });
  const [outside, warn] = useState(false);
  const [expanded, expand] = useState(false);
  const [shelfOpen, setShelfOpen] = useState(false);
  const shelfId = useId();
  const shelfRef = useRef<HTMLDivElement>(null);
  const [shelfPosition, setShelfPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [shelfOrientation, setShelfOrientation] = useState<
    "vertical" | "horizontal"
  >("vertical");
  const [shelfSizes, setShelfSizes] = useState({
    vertical: { w: 184, h: 560 },
    horizontal: { w: 640, h: 236 },
  });
  const shelfButton = useRef<HTMLButtonElement>(null);
  const [pins, show] = useState(true);
  const [failed, fail] = useState(false);
  const [line, preview] = useState<{
    key: string;
    x: number;
    y: number;
  } | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    snapshot: Circuit;
    spin: boolean;
    angle: number;
    elevation: number;
    ox: number;
    oz: number;
  } | null>(null);
  const stage = useRef<{
    renderer: T.WebGLRenderer;
    scene: T.Scene;
    camera: T.OrthographicCamera;
    models: Map<number, ReturnType<typeof model> & { kind: number }>;
  } | null>(null);
  const { w, h } = size;
  const scale = Math.min(w / 14, h / 11) * zoom;
  const project = (x: number, z: number, y = 0) => ({
    x: w / 2 + ((x - pan.x) * cos - (z - pan.z) * sin) * scale,
    y:
      h / 2 +
      (((z - pan.z) * cos + (x - pan.x) * sin) * tilt - y * vertical) * scale,
  });
  function delta(x: number, y: number) {
    const dx = x / scale,
      dz = y / (scale * tilt);
    return { dx: cos * dx + sin * dz, dz: cos * dz - sin * dx };
  }
  function place(kind: number, x: number, y: number) {
    const r = el.current?.getBoundingClientRect();
    if (!r || x < r.left || x >= r.right || y < r.top || y >= r.bottom) return;
    const { dx, dz } = delta(x - r.left - w / 2, y - r.top - h / 2);
    add(kind, pan.x + dx, pan.z + dz);
  }
  const points: Record<string, { x: number; y: number }> = {};
  const tags: { key: string; name: string; p: Item; x: number; y: number }[] =
    [];
  for (const p of c.items) {
    if (p.dock) continue;
    const [cx, cz] = origins[p.kind];
    const rows =
      p.kind === 0
        ? [
            ["P0", "P1", "P2", "P8", "P12", "P13"],
            ["5V", "3V", "P14", "P15", "P16", "GND"],
          ]
        : p.kind === 3
          ? [
              ["D1", "D2"],
              ["IN1", "IN2"],
              ["DO", "GND", "VCC"],
            ]
          : p.kind === 5
            ? [
                ["VCC", "Trig", "Echo", "GND"],
                ["R1", "OUT", "R2"],
              ]
            : [
                Object.keys(contacts[p.kind]).sort(
                  (a, b) => contacts[p.kind][a][0] - contacts[p.kind][b][0],
                ),
              ];
    rows.forEach((row, r) =>
      row.forEach((name, i) => {
        const key = terminal(p.id, name);
        const [x, y, z] = contacts[p.kind][name];
        const point = project(p.x + x - cx, p.z + z - cz, y);
        points[key] = point;
        const gap = Math.max(
          p.kind === 0 ? 34 : 36,
          (p.kind === 1 ? 1.07 : 0.55) * scale,
        );
        const dy =
          p.kind === 0 ? (r ? 49 : 20) : p.kind === 3 && r === 0 ? -18 : 19;
        tags.push({
          key,
          name,
          p,
          x:
            project(p.x, p.z + z - cz, y).x +
            (i - (row.length - 1) / 2) * gap * (cos < 0 ? -1 : 1),
          y: project(p.x, p.z + z - cz, y).y + dy * (cos < 0 ? -1 : 1),
        });
      }),
    );
  }
  useEffect(() => {
    const host = el.current!;
    const observer = new ResizeObserver(() =>
      resize({ w: host.clientWidth, h: host.clientHeight }),
    );
    observer.observe(host);
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      queueMicrotask(() => fail(true));
      return () => observer.disconnect();
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.prepend(renderer.domElement);
    function wheel(e: WheelEvent) {
      e.preventDefault();
      setZoom((z) =>
        Math.max(0.18, Math.min(5, z * Math.exp(-e.deltaY * 0.0015))),
      );
    }
    host.addEventListener("wheel", wheel, { passive: false });
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-7, 7, 6, -6, 0.1, 160);
    const light = new T.DirectionalLight(0xffffff, 2);
    light.position.set(-4, 10, 5);
    scene.add(light, new T.HemisphereLight(0xffffff, 0xe2e8f0, 2));
    const models = new Map<
      number,
      ReturnType<typeof model> & { kind: number }
    >();
    stage.current = { renderer, scene, camera, models };
    return () => {
      host.removeEventListener("wheel", wheel);
      observer.disconnect();
      models.forEach((m) => {
        disposeAssembly(m.group);
        disposeAssembly(m.full);
      });
      renderer.dispose();
      renderer.domElement.remove();
      stage.current = null;
    };
  }, []);
  const badLinksKey = badLinks?.length ? badLinks.join(",") : "";
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    const badSet = new Set(
      badLinksKey ? badLinksKey.split(",").map(Number) : [],
    );
    const group = new T.Group();
    const pt = (key: string) => {
      const [id, name] = key.split(":");
      const item = c.items.find((p) => p.id === +id);
      if (!item) return;
      const location = contacts[item.kind][name];
      if (!location) return;
      const [x, y, z] = location,
        [cx, cz] = origins[item.kind];
      return new T.Vector3(item.x + x - cx, y, item.z + z - cz);
    };
    c.links.forEach(([a, b], i) => {
      const start = pt(a),
        end = pt(b);
      if (!start || !end) return;
      const isBadLink = badSet.has(i);
      const color = isBadLink
        ? "#e11d48"
        : [a, b].some((k) => k.endsWith("GND"))
          ? "#283444"
          : [a, b].some((k) => k.endsWith("VCC"))
            ? "#d71b44"
            : ["#089863", "#e39213", "#dc3556", "#715ac4"][
                Number((a + b).match(/P(\d+)/)?.[1] ?? 3) % 4
              ];
      const mid = start.clone().lerp(end, 0.5);
      mid.y = 1.65 + (i % 5) * 0.16;
      mid.z = Math.max(start.z, end.z) + 0.9 + (i % 5) * 0.29;
      if (a.split(":")[0] === b.split(":")[0]) mid.z = (start.z + end.z) / 2;
      const path = new T.CatmullRomCurve3([
        start,
        start.clone().add(new T.Vector3(0, 0.49, 0)),
        mid,
        end.clone().add(new T.Vector3(0, 0.49, 0)),
        end,
      ]);
      group.add(
        new T.Mesh(
          new T.TubeGeometry(path, 40, 0.065, 8, false),
          new T.MeshStandardMaterial({ color }),
        ),
      );
      for (const point of [start, end]) {
        const plug = new T.Mesh(
          new T.BoxGeometry(0.21, 0.35, 0.21),
          new T.MeshStandardMaterial({ color: 0x252838 }),
        );
        plug.position.copy(point);
        plug.position.y += 0.15;
        group.add(plug);
      }
    });
    s.scene.add(group);
    return () => {
      s.scene.remove(group);
      disposeAssembly(group);
    };
  }, [c.links, c.items, badLinksKey]);
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    const { renderer, scene, camera, models } = s;
    if (
      renderer.domElement.clientWidth !== w ||
      renderer.domElement.clientHeight !== h
    )
      renderer.setSize(w, h);
    Object.assign(camera, {
      left: -w / (2 * scale),
      right: w / (2 * scale),
      top: h / (2 * scale),
      bottom: -h / (2 * scale),
    });
    camera.position.set(
      pan.x + sin * vertical * 50,
      tilt * 50,
      pan.z + cos * vertical * 50,
    );
    camera.lookAt(pan.x, 0, pan.z);
    camera.updateProjectionMatrix();
    for (const [id, m] of models)
      if (!c.items.some((p) => p.id === id && p.kind === m.kind)) {
        scene.remove(m.group);
        disposeAssembly(m.group);
        disposeAssembly(m.full);
        models.delete(id);
      }
    for (const p of c.items) {
      if (!models.has(p.id)) {
        const m = model(p.kind);
        models.set(p.id, { ...m, kind: p.kind });
        scene.add(m.group);
      }
      const group = models.get(p.id)!.group;
      // Keep a loose magnet visible and draggable above the board and its LEDs.
      const lifted =
        p.kind === 7 &&
        c.items.some(
          (b) =>
            b.kind < 2 &&
            Math.abs(p.x - b.x) < 3.65 &&
            Math.abs(p.z - b.z) < 2.6,
        );
      group.position.set(p.x, lifted ? 1.12 : 0, p.z);
      if (p.kind === 1)
        for (let i = 0; i < 25; i++)
          group.getObjectByName("led" + i)!.visible =
            pixels(outputs[p.id]?.display ?? "")[i] === "1";
      if (p.kind === 2)
        ["e51a2b", "ffbe06", "00ad61"].forEach((hex, i) => {
          const m = group.getObjectByName("Traffic-LED_mat" + hex) as T.Mesh<
            T.BufferGeometry,
            T.MeshStandardMaterial
          >;
          const on = lights[p.id]?.includes(leds[i]);
          m.material.color.set("#" + hex).multiplyScalar(on ? 1 : 0.1);
          m.material.emissive.set(on ? "#" + hex : 0);
          m.material.emissiveIntensity = 1.55;
        });
    }
    const joints = c.items
      .filter((p) => p.kind === 6 || p.kind === 8 || p.kind === 9)
      .map((p) => {
        const joint = models.get(p.id)!.group.getObjectByName("shaft")!;
        const angle = angles[p.drive ?? p.id] ?? 0;
        return {
          joint,
          axis: p.kind === 9 ? ("z" as const) : ("y" as const),
          target: T.MathUtils.degToRad(angle),
        };
      });
    let frame = 0,
      last = performance.now();
    function paint(now: number) {
      const step = Math.min(0.24, Math.max(0, now - last) * 0.004);
      last = now;
      let moving = false;
      for (const { joint, axis, target } of joints) {
        const delta = target - joint.rotation[axis];
        if (Math.abs(delta) <= step) joint.rotation[axis] = target;
        else {
          joint.rotation[axis] += Math.sign(delta) * step;
          moving = true;
        }
      }
      renderer.render(scene, camera);
      if (moving) frame = requestAnimationFrame(paint);
    }
    paint(last);
    return () => cancelAnimationFrame(frame);
  }, [
    c.items,
    lights,
    outputs,
    angles,
    h,
    w,
    scale,
    pan,
    cos,
    sin,
    tilt,
    vertical,
  ]);
  function begin(e: PointerEvent<HTMLDivElement>) {
    const host = el.current!;
    host.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size > 1) {
      warn(false);
      drag.current = null;
      pinch.current = distance();
      return;
    }
    const box = host.getBoundingClientRect();
    const ray = new T.Raycaster(),
      s = stage.current;
    let id = Number((e.target as HTMLElement).dataset.item);
    if (!id && s) {
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - box.left) / w) * 2 - 1,
          1 - ((e.clientY - box.top) / h) * 2,
        ),
        s.camera,
      );
      let nearest = Infinity;
      for (const [key, m] of s.models) {
        const hit = ray.intersectObject(m.group, true)[0];
        if (hit && hit.distance < nearest) {
          id = key;
          nearest = hit.distance;
        }
      }
    }
    const item = c.items.find((p) => p.id === id);
    select(item?.id ?? 0);
    drag.current = {
      snapshot: { items: c.items, links: c.links },
      spin: rotate || e.button === 2 || e.shiftKey,
      angle: yaw,
      elevation: pitch,
      id: item?.id ?? 0,
      x: e.clientX,
      y: e.clientY,
      ox: item?.x ?? pan.x,
      oz: item?.z ?? pan.z,
    };
    host.setPointerCapture(e.pointerId);
  }
  function distance() {
    const [a, b] = Array.from(fingers.current.values());
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  }
  function beyond(e: PointerEvent) {
    const r = el.current!.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  }
  function move(e: PointerEvent) {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size > 1) {
      const d = distance(),
        ratio = d / pinch.current;
      pinch.current = d;
      setZoom((z) => Math.min(5, Math.max(0.18, z * ratio)));
      return;
    }
    const d = drag.current;
    if (!d) return;
    if (d.spin) {
      turn(d.angle - (e.clientX - d.x) * 0.009);
      incline(
        Math.min(1.56, Math.max(0.28, d.elevation + (e.clientY - d.y) * 0.009)),
      );
      return;
    }
    const { dx, dz } = delta(e.clientX - d.x, e.clientY - d.y);
    if (!d.id) {
      shift({ x: d.ox - dx, z: d.oz - dz });
      return;
    }
    warn(beyond(e));
    const x = d.ox + dx,
      z = d.oz + dz;
    update({
      ...c,
      items: c.items.map((p) =>
        p.id === d.id
          ? { ...p, x, z, dock: undefined, drive: undefined }
          : p.drive === d.id
            ? mount(p, {
                ...d.snapshot.items.find((t) => t.id === d.id)!,
                x,
                z,
              })
            : p.dock === d.id
              ? { ...p, x, z: z - 2.69 }
              : p,
      ),
    });
  }
  function finish(e: PointerEvent) {
    fingers.current.delete(e.pointerId);
    if (drag.current?.spin) {
      drag.current = null;
      return;
    }
    warn(false);
    const d = drag.current;
    if (d?.id && beyond(e)) {
      drag.current = null;
      remove(d.id, d.snapshot);
      return;
    }
    const item = c.items.find((p) => p.id === drag.current?.id);
    drag.current = null;
    if (item && (item.kind === 8 || item.kind === 9)) {
      const fitted = snap(item, c.items);
      if (fitted.drive !== item.drive)
        update({ ...c, items: c.items.map((p) => (p === item ? fitted : p)) });
      return;
    }
    if (item?.kind !== 1) return;
    const io = c.items.find(
      (p) =>
        p.kind === 0 &&
        Math.abs(p.x - item.x) < 2.3 &&
        Math.abs(p.z - 2.69 - item.z) < 2.2 &&
        !c.items.some((b) => b.dock === p.id),
    );
    if (io && !c.links.some((l) => l.some((k) => k.startsWith(item.id + ":"))))
      update({
        ...c,
        items: c.items.map((p) =>
          p === item ? { ...p, x: io.x, z: io.z - 2.69, dock: io.id } : p,
        ),
      });
  }
  useEffect(() => {
    if (!expanded) return;
    function exit(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
    }
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [expanded]);
  function fitAll() {
    turn(0);
    incline(home);
    orbit(false);
    const xs = c.items.map((p) => p.x),
      zs = c.items.map((p) => p.z);
    const minX = Math.min(0, ...xs),
      maxX = Math.max(0, ...xs),
      minZ = Math.min(0, ...zs),
      maxZ = Math.max(0, ...zs);
    shift({ x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 });
    setZoom(
      Math.min(w / (maxX - minX + 8), h / (maxZ - minZ + 9)) /
        Math.min(w / 14, h / 11),
    );
  }
  const requestFit = useEffectEvent(fitAll);
  useEffect(() => {
    if (!fitRequest) return;
    const id = requestAnimationFrame(() => requestFit());
    return () => cancelAnimationFrame(id);
  }, [fitRequest]);
  function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
    return `M${a.x} ${a.y} C${a.x} ${a.y + 65} ${b.x} ${b.y + 65} ${b.x} ${b.y}`;
  }
  return (
    <div
      className={
        "instrument" + (expanded ? " enlarged" : "") + (outside ? " eject" : "")
      }
    >
      {compact ? (
        <>
          <div className="compact-bench-tools">
            <button
              className="shelf-toggle"
              ref={shelfButton}
              aria-expanded={shelfOpen}
              aria-controls={shelfId}
              onClick={(event) => {
                if (
                  !shelfOpen &&
                  !shelfPosition &&
                  event.currentTarget.closest(".homework-lab")
                ) {
                  setShelfPosition({
                    x: 16,
                    y: event.currentTarget.getBoundingClientRect().bottom + 8,
                  });
                }
                setShelfOpen(!shelfOpen);
              }}
            >
              <LayoutGrid aria-hidden="true" />
              Kệ linh kiện
            </button>
            {actions}
            <div className="bench-zoom-tools">
              <button
                aria-label="Thu nhỏ"
                title="Thu nhỏ"
                onClick={() => setZoom(Math.max(0.18, zoom / 1.25))}
              >
                <ZoomOut />
              </button>
              <button
                aria-label="Phóng to"
                title="Phóng to"
                onClick={() => setZoom(Math.min(5, zoom * 1.25))}
              >
                <ZoomIn />
              </button>
              <button
                aria-label={expanded ? "Thu gọn bàn" : "Mở rộng bàn"}
                title={expanded ? "Thu gọn bàn" : "Mở rộng bàn"}
                onClick={() => expand(!expanded)}
              >
                {expanded ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
          </div>
          {shelfOpen && (
            <FloatingShelf
              id={shelfId}
              panelRef={shelfRef}
              initialPosition={shelfPosition}
              initialOrientation={shelfOrientation}
              onPositionChange={setShelfPosition}
              onOrientationChange={setShelfOrientation}
              initialSizes={shelfSizes}
              onSizesChange={setShelfSizes}
              close={() => setShelfOpen(false)}
              add={add}
              place={place}
            >
              <button onClick={fitAll}>
                <Scan />
                Vừa bàn
              </button>
              <button aria-pressed={rotate} onClick={() => orbit(!rotate)}>
                <Rotate3d />
                Xoay 3D
              </button>
              <button aria-pressed={pins} onClick={() => show(!pins)}>
                <Tags />
                {pins ? "Ẩn" : "Hiện"} chân
              </button>
            </FloatingShelf>
          )}
        </>
      ) : (
        <>
          <Shelf add={add} place={place} />
          <div className="rack tools">
            <button
              title="Di chuyển"
              aria-label="Di chuyển"
              aria-pressed={!rotate}
              onClick={() => orbit(false)}
            >
              <Move />
            </button>
            <button
              aria-pressed={rotate}
              title="Kéo để xoay góc nhìn. Cũng có thể giữ chuột phải và kéo."
              onClick={() => orbit(!rotate)}
            >
              <Rotate3d /> Xoay 3D
            </button>
            <button
              aria-label="Phóng to"
              title="Phóng to"
              onClick={() => setZoom(Math.min(5, zoom * 1.25))}
            >
              <ZoomIn />
            </button>
            <button
              aria-label="Thu nhỏ"
              title="Thu nhỏ"
              onClick={() => setZoom(Math.max(0.18, zoom / 1.25))}
            >
              <ZoomOut />
            </button>
            <button
              onClick={() => {
                fitAll();
              }}
            >
              <Scan /> Vừa bàn
            </button>
            <button aria-pressed={pins} onClick={() => show(!pins)}>
              <Tags /> {pins ? "Ẩn" : "Hiện"} chân
            </button>
            <button
              aria-label={expanded ? "Thu gọn bàn" : "Mở rộng bàn"}
              title={expanded ? "Thu gọn bàn" : "Mở rộng bàn"}
              onClick={() => expand(!expanded)}
            >
              {expanded ? <Minimize2 /> : <Maximize2 />}
            </button>
          </div>
        </>
      )}
      <div
        className="freebench"
        ref={el}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={finish}
        onContextMenu={(e) => e.preventDefault()}
        onPointerCancel={(e) => {
          warn(false);
          fingers.current.delete(e.pointerId);
          drag.current = null;
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          place(parseInt(e.dataTransfer.getData("part")), e.clientX, e.clientY);
        }}
      >
        {outside && (
          <div className="dropwarning">
            <Trash2 />
            Thả để xóa linh kiện
          </div>
        )}
        {!c.items.length && (
          <div className="blank">
            {compact && <Hand aria-hidden="true" />} Kéo linh kiện từ kệ vào đây
          </div>
        )}
        {failed && <div className="blank">Không thể hiển thị WebGL</div>}
        {c.items.map((p) => {
          const pos = project(
            p.x,
            p.z -
              [1.95, 2.65, 3.1, 3.65, 2.9, 3.2, 1.52, 1.15, 2.62, 1.64][p.kind],
          );
          const severity = itemSeverity?.[p.id];
          return (
            <div key={p.id}>
              {!(p.kind === 0 && c.items.some((b) => b.dock === p.id)) &&
                !(p.kind === 6 && c.items.some((b) => b.drive === p.id)) && (
                  <div
                    className={
                      "parttag" +
                      (selected === p.id ? " chosen" : "") +
                      (severity ? ` has-${severity}` : "")
                    }
                    style={{ left: pos.x, top: pos.y }}
                    data-item={p.id}
                  >
                    {severity && (
                      <TriangleAlert
                        className="parttag-alert-icon"
                        aria-hidden="true"
                      />
                    )}
                    {label(p)}
                    {p.kind === 1 && c.items.some((m) => m.kind === 7)
                      ? " · " + magneticField(p, c.items) + " µT"
                      : ""}
                    {p.dock ? " + IO #" + p.dock : ""}
                    {p.drive ? " + Servo #" + p.drive : ""}
                  </div>
                )}
              {p.kind === 1 && (
                <span
                  className="sr-only"
                  role="img"
                  aria-label={
                    "LED " +
                    label(p) +
                    " · " +
                    pixels(outputs[p.id]?.display ?? "")
                      .match(/.{5}/g)
                      ?.join(" / ")
                  }
                />
              )}
              {p.kind === 1 &&
                [1, 2].map((n) => {
                  const pt = project(p.x + (n === 1 ? -2.05 : 2.05), p.z, 1);
                  return (
                    <button
                      key={n}
                      className="boardkey"
                      style={{ left: pt.x, top: pt.y }}
                      aria-pressed={p.value === n}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => press(p, n)}
                    >
                      {n === 1 ? "A" : "B"}
                    </button>
                  );
                })}
            </div>
          );
        })}
        <svg className="loom" width={w} height={h}>
          {pins &&
            tags.map((t) => (
              <g key={t.key}>
                <line
                  x1={points[t.key].x}
                  y1={points[t.key].y}
                  x2={t.x}
                  y2={t.y}
                  stroke="#64748b"
                />
                <circle
                  cx={points[t.key].x}
                  cy={points[t.key].y}
                  r={3}
                  fill="#06b6d4"
                />
              </g>
            ))}
          {line && points[line.key] && (
            <path
              d={curve(points[line.key], line)}
              stroke="#137cc0"
              strokeDasharray="5 3"
              strokeWidth="3"
              fill="none"
            />
          )}
        </svg>
        {pins &&
          tags.flatMap((t) =>
            [false, true].map((dot) => (
              <button
                key={t.key + String(dot)}
                tabIndex={dot ? -1 : 0}
                aria-hidden={dot}
                data-pin={dot ? undefined : t.key}
                data-contact={t.key}
                aria-label={label(t.p) + " " + t.name}
                style={{
                  left: dot ? points[t.key].x : t.x,
                  top: dot ? points[t.key].y : t.y,
                }}
                className={
                  (dot ? "pinpoint " : "contact ") +
                  (c.links.some((l) => l.includes(t.key)) ? "wired" : "")
                }
                aria-pressed={from === t.key}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  preview({ ...t });
                }}
                onPointerMove={(e) => {
                  if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                  const box = el.current!.getBoundingClientRect();
                  preview({
                    key: t.key,
                    x: e.clientX - box.left,
                    y: e.clientY - box.top,
                  });
                }}
                onPointerCancel={() => preview(null)}
                onPointerUp={(e) => {
                  preview(null);
                  const target = document
                    .elementFromPoint(e.clientX, e.clientY)
                    ?.getAttribute("data-contact");
                  if (target)
                    join(target, target !== t.key ? t.key : undefined);
                }}
                onClick={(e) => {
                  if (e.detail === 0) join(t.key);
                }}
              >
                {dot ? "" : t.name}
              </button>
            )),
          )}
      </div>
      <div className="readouts">
        <span>{c.items.length} linh kiện</span>
        <span>{c.links.length} dây</span>
        <span>{Math.round(zoom * 100)}%</span>
        <span>{Math.round((yaw * 180) / Math.PI) % 360}°</span>
      </div>
    </div>
  );
}
