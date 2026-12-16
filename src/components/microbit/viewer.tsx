"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  RotateCcw,
  Plus,
  Minus,
  Focus,
  Expand,
  Shrink,
  Move3d,
  Tags,
  View,
  Box,
} from "lucide-react";
import type { Lesson } from "./lessons";
import { createAssembly, disposeAssembly } from "./scene";

function init(el: HTMLDivElement, renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.01, 150);
  const canvas = renderer.domElement;
  el.prepend(canvas);
  canvas.setAttribute("role", "img");
  renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio)));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const light = new T.DirectionalLight(0xfff9ef, 2.18);
  light.position.set(-5, 15, 4);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
    far: 40,
  });
  light.shadow.normalBias = 0.015;
  light.shadow.bias = -0.00012;
  light.shadow.radius = 4;
  const fill = new T.DirectionalLight(0xd9edff, 1.23);
  fill.position.set(5, 6, -7);
  const floor = new T.Mesh(
    new T.PlaneGeometry(100, 100),
    new T.ShadowMaterial({ opacity: 0.155 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(
    light,
    fill,
    floor,
    new T.HemisphereLight(0xffffff, 0xd5deed, 1.86),
  );
  const controls = new OrbitControls(camera, canvas);
  controls.minZoom = 0.55;
  controls.maxZoom = 6;
  controls.zoomToCursor = true;
  const markers = Array.from(el.querySelectorAll<HTMLElement>("i"));
  let points: T.Vector3[] = [];
  const bounds = new T.Box3();
  const projected = new T.Box2();
  let model = new T.Group(),
    key = "",
    tag = true,
    top = false,
    focused = false,
    usb = false;
  function render() {
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    const positions = points.map((p) => {
      const v = p.clone().project(camera);
      return [
        ((v.x + 1) * el.clientWidth) / 2,
        ((1 - v.y) * el.clientHeight) / 2,
      ];
    });
    markers.forEach((m, i) => {
      const pt = positions[i];
      m.hidden = !tag || !pt;
      if (m.hidden) return;
      const near =
        Math.abs(positions[0][0] - positions[1][0]) < 42 &&
        Math.abs(positions[0][1] - positions[1][1]) < 64;
      m.style.left = pt[0] + "px";
      m.style.top = pt[1] + "px";
      m.classList.toggle(
        "reverse",
        pt[1] < 48 ||
          (near &&
            pt[1] < el.clientHeight - 48 &&
            pt[1] >= positions[1 - i][1] &&
            (i === 1 || pt[1] !== positions[1 - i][1])),
      );
    });
  }
  controls.addEventListener("change", render);
  function frame() {
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h || bounds.isEmpty()) return;
    renderer.setSize(w, h, false);
    const size = projected.getSize(new T.Vector2());
    const half = 0.5 * Math.max(size.y / 0.89, (size.x * h) / w / 0.92);
    camera.top = half;
    camera.bottom = -half;
    camera.left = (-half * w) / h;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    render();
  }
  function reset() {
    focused = false;
    // Fit actual silhouettes rather than the mostly empty corners between parts.
    const dir = top ? new T.Vector3(0, 30, 0.001) : new T.Vector3(2.5, 30, 16);
    const axis = new T.Vector3().crossVectors(camera.up, dir).normalize();
    const up = new T.Vector3().crossVectors(dir, axis).normalize();
    const p = new T.Vector3(),
      q = new T.Vector2();
    projected.makeEmpty();
    model.updateMatrixWorld(true);
    model.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      const vertices = m.geometry.getAttribute("position");
      for (let i = 0; i < vertices.count; i++) {
        p.fromBufferAttribute(vertices, i).applyMatrix4(m.matrixWorld);
        projected.expandByPoint(q.set(p.dot(axis), p.dot(up)));
      }
    });
    const middle = projected.getCenter(q);
    controls.target
      .copy(axis)
      .multiplyScalar(middle.x)
      .addScaledVector(up, middle.y);
    camera.position.copy(controls.target).add(dir);
    camera.zoom = 1;
    controls.update();
    frame();
  }
  const resize = new ResizeObserver(frame);
  resize.observe(el);
  return {
    show(lesson: Lesson, step: number) {
      const current = lesson.steps[step];
      const newKey =
        lesson.id === "ketnoi"
          ? current.program || current.ports?.connected
            ? "connected"
            : "setup" + step
          : lesson.id;
      const wire = current.wire ?? current.ports;
      usb = !!current.ports;
      canvas.setAttribute(
        "aria-label",
        lesson.name + " · " + lesson.steps[step].title,
      );
      points = wire
        ? [wire.start, wire.end].map((p) =>
            new T.Vector3(...p).add(new T.Vector3(0, usb ? 0.08 : 0.43, 0)),
          )
        : [];
      scene.remove(model);
      disposeAssembly(model);
      model = createAssembly(lesson, step);
      scene.add(model);
      if (newKey !== key) {
        key = newKey;
        top = false;
        bounds.setFromObject(model);

        reset();
      } else if (focused) reset();
      else render();
    },
    action(id: string) {
      if (id === "reset" || id === "top") {
        top = id === "top";
        reset();
        return;
      }
      if (id === "labels") tag = !tag;
      if (id === "in" || id === "out")
        camera.zoom = T.MathUtils.clamp(
          camera.zoom * (id === "in" ? 1.32 : 1 / 1.32),
          0.55,
          6,
        );
      if (id === "left" || id === "right")
        camera.position
          .sub(controls.target)
          .applyAxisAngle(camera.up, id === "left" ? 0.35 : -0.35)
          .add(controls.target);
      if (id === "1" || id === "2") {
        const p = points[Number(id) - 1];
        if (!p) return;
        focused = true;
        controls.target.copy(p);
        const direction = usb
          ? id === "1"
            ? new T.Vector3(0, 14, -30)
            : new T.Vector3(-30, 13, 4)
          : new T.Vector3(0, 30, 6);
        camera.position.copy(p).add(direction);
        camera.zoom = 3.4;
      }
      camera.updateProjectionMatrix();
      controls.update();
      render();
    },
    dispose() {
      resize.disconnect();
      controls.dispose();
      light.shadow.dispose();
      disposeAssembly(scene);
      renderer.dispose();
      canvas.remove();
    },
  };
}

export default function Viewer({
  lesson,
  step,
}: {
  lesson: Lesson;
  step: number;
}) {
  const host = useRef<HTMLDivElement>(null),
    view = useRef<ReturnType<typeof init> | null>(null);
  const [failed, setFailed] = useState(false),
    [wide, setWide] = useState(false),
    [tag, setTag] = useState(true);
  useEffect(() => {
    const el = host.current!;
    const lost = () => setFailed(true);
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(lost);
      return;
    }
    renderer.domElement.addEventListener("webglcontextlost", lost);
    const viewer = init(el, renderer);
    view.current = viewer;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setWide(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      viewer.dispose();
      view.current = null;
    };
  }, []);
  useEffect(() => {
    view.current?.show(lesson, step);
  }, [lesson, step]);
  const act = (id: string) => view.current?.action(id);
  const wire = lesson.steps[step].wire ?? lesson.steps[step].ports;
  return (
    <section
      className={"lab-stage" + (wide ? " wide" : "")}
      aria-label="Bàn lắp ráp"
    >
      <div className="lab-tool">
        <span>
          <Box /> Mô hình 3D
        </span>
        <div>
          {wire && (
            <button
              title="Hiện hoặc ẩn số đầu dây"
              aria-label="Hiện hoặc ẩn số đầu dây"
              aria-pressed={tag}
              onClick={() => {
                act("labels");
                setTag(!tag);
              }}
            >
              <Tags />
            </button>
          )}
          <button
            title="Nhìn từ trên"
            aria-label="Nhìn từ trên"
            onClick={() => act("top")}
          >
            <View />
          </button>
          <button
            title="Góc ban đầu"
            aria-label="Góc ban đầu"
            onClick={() => act("reset")}
          >
            <RotateCcw />
          </button>
          <button
            title={wide ? "Thu gọn" : "Xem toàn màn hình"}
            aria-label={wide ? "Thu gọn" : "Xem toàn màn hình"}
            onClick={() => setWide(!wide)}
          >
            {wide ? <Shrink /> : <Expand />}
          </button>
        </div>
      </div>
      <div
        className="lab-canvas"
        ref={host}
        tabIndex={0}
        aria-label="Kéo để xoay hoặc dùng phím mũi tên trái, phải"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") act("left");
          if (e.key === "ArrowRight") act("right");
        }}
      >
        <i hidden>1</i>
        <i hidden>2</i>
        {failed && (
          <p role="alert">
            Máy chưa mở được hình 3D. Em có thể xem các bước bằng chữ và bảng
            nối dây bên dưới.
          </p>
        )}
      </div>
      <div className="lab-tools-bottom">
        <div>
          {wire ? (
            [wire.from, wire.to].map((name, i) => (
              <button
                key={i}
                onClick={() => act(String(i + 1))}
                title={"Xem gần " + name}
              >
                <Focus />
                {i + 1} · {name}
              </button>
            ))
          ) : (
            <small>
              <Move3d />
              Kéo để xoay · Cuộn để phóng to
            </small>
          )}
        </div>
        <div>
          <button aria-label="Thu nhỏ" onClick={() => act("out")}>
            <Minus />
          </button>
          <button aria-label="Phóng to" onClick={() => act("in")}>
            <Plus />
          </button>
        </div>
      </div>
    </section>
  );
}
