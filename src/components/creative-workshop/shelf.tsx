import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as T from "three";
import { names } from "./circuit";
import { model } from "./part-model";
import { disposeAssembly } from "./scene";

const height = 68,
  rowHeight = 56;

// Render all compartments with one WebGL context, only on interaction.
function buildShelf(
  canvas: HTMLCanvasElement,
  flat: boolean,
  width: number,
  vertical: boolean,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const length = names.length * width;
  const canvasWidth = vertical ? width : length;
  const canvasHeight = vertical ? names.length * rowHeight : height;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(canvasWidth, canvasHeight, false);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(
    0,
    canvasWidth,
    canvasHeight,
    0,
    1,
    500,
  );
  camera.position.z = 250;
  const light = new T.DirectionalLight(0xffffff, 2.2);
  light.position.set(-3, 6, 5);
  scene.add(light, new T.HemisphereLight(0xffffff, 0xc2d3ea, 2));

  const parts = names.map((_, kind) => {
    const x = vertical ? 42 : (kind + 0.5) * width;
    const y = vertical ? canvasHeight - (kind + 0.5) * rowHeight : height / 2;
    const tray = new T.Group();
    tray.position.set(x, y, -50);
    tray.rotation.x = 1.22;
    function panel(
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      color: number,
    ) {
      const mesh = new T.Mesh(
        new T.BoxGeometry(w, h, d),
        new T.MeshStandardMaterial({ color }),
      );
      mesh.position.set(x, y, z);
      tray.add(mesh);
    }
    panel(
      vertical ? 78 : width - 4,
      3,
      vertical ? 54 : 65,
      0,
      0,
      0,
      flat ? 0xf4f4f5 : 0xc8dae3,
    );
    for (const side of flat ? [] : [-1, 1]) {
      panel(3, 10, 65, side * 44, 4, 0, 0x678398);
      panel(90, 10, 3, 0, 4, side * 31, 0x829fb0);
    }
    const { group, full } = model(kind);
    disposeAssembly(full);
    const center = new T.Box3().setFromObject(group).getCenter(new T.Vector3());
    group.position.sub(center);
    const pivot = new T.Group();
    pivot.add(group);
    pivot.rotation.set(kind >= 8 ? 0.45 : 1.14, -0.18, 0);
    const size = new T.Box3()
      .setFromObject(pivot, true)
      .getSize(new T.Vector3());
    pivot.scale.setScalar(Math.min(74 / size.x, 49 / size.y));
    pivot.position.set(x, y, 0);
    scene.add(tray, pivot);
    return { pivot, tray };
  });
  function draw(active = -1, angle = -0.18, lift = false) {
    parts.forEach(({ pivot, tray }, i) => {
      pivot.rotation.y = i === active ? angle : -0.18;
      pivot.visible = !lift || i === active;
      tray.visible = !lift;
    });
    renderer.render(scene, camera);
  }
  draw();
  return {
    draw,
    lift(kind: number, ghost: HTMLCanvasElement) {
      draw(kind, 0, true);
      const ratio = renderer.getPixelRatio();
      const ctx = ghost.getContext("2d")!;
      ctx.clearRect(0, 0, ghost.width, ghost.height);
      ctx.drawImage(
        canvas,
        vertical ? 0 : kind * width * ratio,
        vertical ? kind * rowHeight * ratio : 0,
        (vertical ? 84 : width) * ratio,
        (vertical ? rowHeight : height) * ratio,
        0,
        0,
        ghost.width,
        ghost.height,
      );
      draw();
    },
    dispose() {
      disposeAssembly(scene);
      renderer.dispose();
    },
  };
}

type Props = {
  flat?: boolean;
  vertical?: boolean;
  hideHeading?: boolean;
  add: (kind: number) => void;
  place: (kind: number, x: number, y: number) => void;
};
export default function Shelf({
  add,
  place,
  flat = false,
  vertical = false,
  hideHeading = false,
}: Props) {
  const width = vertical ? 180 : flat ? 84 : 96;
  const scroll = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ghost = useRef<HTMLCanvasElement>(null);
  const shelf = useRef<ReturnType<typeof buildShelf> | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moving: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  function cancel() {
    drag.current = null;
    if (ghost.current) ghost.current.hidden = true;
    shelf.current?.draw();
  }
  useEffect(() => {
    const el = scroll.current!;
    const frame = requestAnimationFrame(() => {
      if (
        canvas.current?.getContext("webgl2", { alpha: true, antialias: true })
      )
        shelf.current = buildShelf(canvas.current, flat, width, vertical);
    });
    function wheel(e: WheelEvent) {
      if (vertical) return;
      if (e.ctrlKey || e.shiftKey || e.deltaX || !e.deltaY) return;
      const remaining = el.scrollWidth - el.clientWidth - el.scrollLeft;
      if (e.deltaY > 0 ? remaining < 1 : el.scrollLeft <= 0) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && drag.current) {
        suppressClick.current = true;
        cancel();
      }
    }
    window.addEventListener("keydown", escape);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", escape);
      el.removeEventListener("wheel", wheel);
      shelf.current?.dispose();
      shelf.current = null;
    };
  }, [flat, width, vertical]);
  return (
    <>
      {!vertical && !hideHeading && (
        <div className="shelf-heading">
          <strong>Kệ linh kiện</strong>
          <span>Kéo hoặc bấm để thêm</span>
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={
                direction < 0 ? "Cuộn kệ sang trái" : "Cuộn kệ sang phải"
              }
              onClick={() =>
                scroll.current?.scrollBy({ left: direction * width * 3 })
              }
            >
              {direction < 0 ? <ChevronLeft /> : <ChevronRight />}
            </button>
          ))}
        </div>
      )}
      <div
        className="inventory"
        role="group"
        aria-label={
          vertical
            ? "Kho linh kiện, cuộn dọc để xem thêm"
            : "Kho linh kiện, cuộn ngang để xem thêm"
        }
        ref={scroll}
      >
        <div className="shelf-row">
          <canvas
            ref={canvas}
            aria-hidden="true"
            style={
              vertical
                ? { width: 180, height: names.length * rowHeight }
                : undefined
            }
          />
          {names.map((name, kind) => (
            <button
              key={name}
              type="button"
              aria-label={"+ " + name}
              title={"Kéo vào bàn hoặc bấm để thêm " + name}
              style={{ width: vertical ? "100%" : width }}
              onPointerDown={(e) => {
                if (e.button !== 0 || !e.isPrimary || drag.current) return;
                suppressClick.current = false;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = {
                  id: e.pointerId,
                  x: e.clientX,
                  y: e.clientY,
                  moving: false,
                };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) {
                  if (e.pointerType === "mouse")
                    shelf.current?.draw(
                      kind,
                      (e.nativeEvent.offsetX / width - 0.5) * 1.2,
                    );
                  return;
                }
                if (d.id !== e.pointerId) return;
                const g = ghost.current!;
                if (!d.moving) {
                  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
                  d.moving = true;
                  suppressClick.current = true;
                  shelf.current?.lift(kind, g);
                  g.hidden = false;
                }
                g.style.left = e.clientX + "px";
                g.style.top = e.clientY + "px";
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                if (d?.id !== e.pointerId) return;
                if (d.moving) place(kind, e.clientX, e.clientY);
                cancel();
              }}
              onLostPointerCapture={(e) => {
                if (drag.current?.id === e.pointerId) cancel();
              }}
              onPointerLeave={() => {
                if (!drag.current) shelf.current?.draw();
              }}
              onClick={(e) => {
                if (!e.detail || !suppressClick.current) add(kind);
              }}
            >
              {vertical ? <span>{name}</span> : name}
            </button>
          ))}
        </div>
      </div>
      {createPortal(
        <canvas
          ref={ghost}
          className="shelf-ghost creative-workshop-ghost"
          hidden
          aria-hidden="true"
          width={(vertical ? 84 : width) * 2}
          height={(vertical ? rowHeight : height) * 2}
        />,
        document.body,
      )}
    </>
  );
}
