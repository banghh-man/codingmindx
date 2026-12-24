import { useLayoutEffect, useRef, type PointerEvent } from "react";

type Point = { x: number; y: number };
const key = "microLAB-coach-position";
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));

export function useCoachPosition() {
  const host = useRef<HTMLDivElement>(null);
  const position = useRef<Point | null>(null);
  const drag = useRef<{
    id: number;
    start: Point;
    origin: Point;
    previous: Point | null;
  } | null>(null);
  const moved = useRef(false);

  function layout(point?: Point) {
    const node = host.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    // Pointer coordinates are viewport pixels. The course shell has CSS zoom.
    const scale = rect.width / node.offsetWidth;
    const xmax = Math.max(1, innerWidth - rect.width - 16);
    const ymax = Math.max(1, innerHeight - rect.height - 16);
    if (point)
      position.current = {
        x: clamp(point.x - 8, xmax) / xmax,
        y: clamp(point.y - 8, ymax) / ymax,
      };
    const path = node.parentElement
      ?.querySelector(".learning-path")
      ?.getBoundingClientRect();
    const saved = position.current;
    const left = saved
      ? 8 + saved.x * xmax
      : (path?.right ?? innerWidth - 16) - rect.width;
    const top = saved
      ? 8 + saved.y * ymax
      : path
        ? path.top + scrollY + path.height / 2 - rect.height / 2
        : 12;
    const x = clamp(left, xmax + 8),
      y = clamp(top, ymax + 8);
    node.style.left = x / scale + "px";
    node.style.top = y / scale + "px";
    node.dataset.side = x < innerWidth / 2 ? "right" : "left";
    node.dataset.direction =
      y + rect.height / 2 > innerHeight / 2 ? "up" : "down";
    const width = Math.min(400 * scale, innerWidth - 24);
    const bubbleX = Math.max(
      12,
      Math.min(innerWidth - width - 12, x + rect.width - width),
    );
    node.style.setProperty("--hint-left", (bubbleX - x) / scale + "px");
    node.style.setProperty("--hint-width", width / scale + "px");
    node.style.setProperty(
      "--hint-height",
      (Math.max(y, innerHeight - y - rect.height) - 18) / scale + "px",
    );
    node.style.visibility = "visible";
  }
  useLayoutEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(key) ?? "null");
      if (Number.isFinite(p?.x) && Number.isFinite(p?.y))
        position.current = { x: clamp(p.x, 1), y: clamp(p.y, 1) };
    } catch {}
    const update = () => layout();
    update();
    const observer = new ResizeObserver(update);
    const page = host.current?.parentElement;
    if (page) observer.observe(page);
    page
      ?.closest(".learning-shell")
      ?.querySelectorAll(".learning-topbar,.catalog-course-nav")
      .forEach((el) => observer.observe(el));
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  function save() {
    try {
      if (position.current)
        localStorage.setItem(key, JSON.stringify(position.current));
      else localStorage.removeItem(key);
    } catch {}
  }
  function reset() {
    position.current = null;
    layout();
    save();
  }
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || !host.current) return;
    const { x, y } = host.current.getBoundingClientRect();
    moved.current = false;
    drag.current = {
      id: e.pointerId,
      start: { x: e.clientX, y: e.clientY },
      origin: { x, y },
      previous: position.current,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.start.x,
      dy = e.clientY - d.start.y;
    if (!moved.current && Math.hypot(dx, dy) < 6) return;
    moved.current = true;
    layout({ x: d.origin.x + dx, y: d.origin.y + dy });
  }
  function end(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (e.type === "pointerup") save();
    else {
      position.current = d.previous;
      layout();
    }
  }
  return {
    host,
    moved,
    reset,
    events: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: end,
      onLostPointerCapture: end,
    },
  };
}
