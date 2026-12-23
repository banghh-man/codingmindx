"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { assemblyMotion, simulation } from "./motion";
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
  light.shadow.mapSize.set(1024, 1024);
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
  let model = new T.Group(),
    tag = true,
    usb = false;
  let lesson: Lesson,
    step = 0,
    progress = 0,
    input = 0,
    elapsed = 0;
  let move: ReturnType<typeof assemblyMotion>,
    simulate: ReturnType<typeof simulation>;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 6.4,
    height = 4.4,
    animation = 0,
    flight = 0;
  // Camera, controls and assembly can all invalidate the same frame.
  let pending = 0;
  function render() {
    if (!pending) pending = requestAnimationFrame(paint);
  }
  function paint() {
    pending = 0;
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

  function projection() {
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    const half = Math.max(height, (width * h) / w);
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    projection();
    render();
  });
  resize.observe(el);
  function stopFlight() {
    cancelAnimationFrame(flight);
  }
  controls.addEventListener("start", stopFlight);
  function fly(
    target: T.Vector3,
    dir: T.Vector3,
    w: number,
    h: number,
    zoom = 1,
    instant = false,
  ) {
    stopFlight();
    const start = performance.now(),
      a = controls.target.clone(),
      b = camera.position.clone().sub(a).normalize(),
      oldWidth = width,
      oldHeight = height,
      z = camera.zoom;
    dir.normalize();
    function update(now: number) {
      const t =
        reduced || instant ? 1 : T.MathUtils.smootherstep(now - start, 0, 820);
      width = T.MathUtils.lerp(oldWidth, w, t);
      height = T.MathUtils.lerp(oldHeight, h, t);
      controls.target.copy(a).lerp(target, t);
      camera.position.copy(b).lerp(dir, t).setLength(32).add(controls.target);
      camera.zoom = T.MathUtils.lerp(z, zoom, t);
      projection();
      controls.update();
      render();
      if (t < 1) flight = requestAnimationFrame(update);
    }
    update(start);
  }
  function reset(top = false, instant = false) {
    const intro = lesson.id === "ketnoi";
    const sonar = lesson.id === "sieum" && step === lesson.steps.length - 1;
    const v = T.Vector3;
    const target = intro
      ? usb
        ? new v(1.9, 0.8, -1.45)
        : new v(-3, 0.5, [-1.35, -0.65, -0.2][step])
      : new v(-0.3, sonar ? 1.5 : 0.65, lesson.id === "mua" ? 0 : 0.45);
    const dir = top
      ? new v(0, 30, 0.001)
      : intro
        ? usb
          ? new v(-3, 28, 10)
          : new v(0, 30, step === 2 ? 14 : 2)
        : new v(step % 2 ? -1.4 : 1.4, 30, sonar ? 29 : 13);
    fly(
      target,
      dir,
      intro ? (usb ? 9.1 : 3.45) : 6.55,
      intro
        ? usb
          ? 6.35
          : [5.65, 4.9, 4.25][step]
        : lesson.id === "mua" || sonar
          ? 5.1
          : 4.5,
      1,
      instant,
    );
  }
  let demo = 0,
    timer = 0;
  function stopDemo() {
    cancelAnimationFrame(demo);
    window.clearTimeout(timer);
  }
  function play() {
    stopDemo();
    const active = step === lesson.steps.length - 1;
    const base = lesson.id === "den" ? elapsed : 0;
    const start = performance.now();
    function tick(now: number) {
      elapsed = base + (now - start) / 1000;
      simulate(active, input, elapsed, reduced);
      render();
      if (
        active &&
        !reduced &&
        (lesson.id === "sieum" ||
          (lesson.id === "hongngoai" && input) ||
          (lesson.id === "mua" && input && elapsed < 1))
      )
        demo = requestAnimationFrame(tick);
      if (active && lesson.id === "den" && !input) {
        const phase = elapsed % 25;
        const remaining = (phase < 10 ? 10 : phase < 15 ? 15 : 25) - phase;
        timer = window.setTimeout(
          () => tick(performance.now()),
          Math.ceil(remaining * 1000),
        );
      }
    }
    tick(start);
  }
  return {
    test(value: number) {
      input = value;
      play();
    },
    show(next: Lesson, index: number) {
      const initial = !lesson;
      lesson = next;
      step = index;
      const current = lesson.steps[step],
        wire = current.wire ?? current.ports;
      usb = !!current.ports;
      canvas.setAttribute("aria-label", lesson.name + " · " + current.title);
      points = wire
        ? [wire.start, wire.end].map((p) =>
            new T.Vector3(...p).add(new T.Vector3(0, usb ? 0.08 : 0.43, 0)),
          )
        : [];
      cancelAnimationFrame(animation);
      stopDemo();
      if (initial) {
        model = createAssembly(lesson, lesson.steps.length - 1);
        scene.add(model);
        move = assemblyMotion(model);
        simulate = simulation(model, lesson.id);
      }
      elapsed = 0;
      input = lesson.id === "sieum" ? 20 : lesson.id === "ketnoi" ? -1 : 0;
      simulate(false, input, 0, reduced);
      const target =
        lesson.id === "ketnoi"
          ? step
          : Math.min(
              step,
              lesson.steps.findLastIndex((item) => item.wire),
            );
      const from = initial ? target : progress;
      const duration = reduced
        ? 0
        : Math.min(2600, Math.abs(target - from) * (usb ? 1450 : 870));
      const start = performance.now();
      function tick(now: number) {
        const t = duration
          ? T.MathUtils.clamp((now - start) / duration, 0, 1)
          : 1;
        progress = T.MathUtils.lerp(from, target, t);
        move(progress);
        if (t < 1) {
          render();
          animation = requestAnimationFrame(tick);
        } else play();
      }
      move(from);
      reset(false, initial);
      tick(start);
    },
    action(id: string) {
      stopFlight();
      if (id === "reset" || id === "top") {
        reset(id === "top");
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

        const direction = usb
          ? id === "1"
            ? new T.Vector3(0, 14, -30)
            : new T.Vector3(-30, 13, 4)
          : new T.Vector3(0, 30, 6);
        fly(p, direction, width, height, 3.4);
        return;
      }
      camera.updateProjectionMatrix();
      controls.update();
      render();
    },
    dispose() {
      cancelAnimationFrame(animation);
      stopFlight();
      stopDemo();
      cancelAnimationFrame(pending);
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
  onStep,
  title,
  coach,
}: {
  lesson: Lesson;
  step: number;
  onStep: (n: number) => void;
  title?: string;
  coach?: ReactNode;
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
  const scene = (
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
          Máy chưa mở được hình 3D. Em có thể xem các bước bằng chữ và bảng nối
          dây bên dưới.
        </p>
      )}
    </div>
  );
  return (
    <section
      className={"lab-stage" + (wide ? " wide" : "")}
      aria-label="Bàn lắp ráp"
    >
      <div className="lab-tool">
        <span>
          <Box /> {title ?? `${lesson.steps.length} bước lắp ráp`}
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
      {coach ? (
        <div className="lab-scene-layout">
          <div className="lab-scene-guide">{coach}</div>
          {scene}
        </div>
      ) : (
        scene
      )}
      <div className="lab-tools-bottom">
        <div>
          {step === lesson.steps.length - 1 ? (
            <Experiment id={lesson.id} test={(n) => view.current?.test(n)} />
          ) : wire ? (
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
          {wide && (
            <>
              <button
                disabled={!step}
                aria-label="Bước trước"
                onClick={() => onStep(step - 1)}
              >
                ←
              </button>
              <button
                disabled={step === lesson.steps.length - 1}
                aria-label="Bước tiếp theo"
                onClick={() => onStep(step + 1)}
              >
                →
              </button>
            </>
          )}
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

function Experiment({ id, test }: { id: string; test: (n: number) => void }) {
  const [value, set] = useState(id === "sieum" ? 20 : id === "ketnoi" ? -1 : 0);
  function choose(n: number) {
    set(n);
    test(n);
  }
  return (
    <div className="lab-demo">
      <strong>Mô phỏng</strong>
      {id === "ketnoi" ? (
        ["A · Trái tim", "B · Mặt cười"].map((x, i) => (
          <button key={i} aria-pressed={value === i} onClick={() => choose(i)}>
            {x}
          </button>
        ))
      ) : id === "sieum" ? (
        <label>
          <input
            aria-label="Khoảng cách đến vật cản"
            type="range"
            min="10"
            max="30"
            value={value}
            onChange={(e) => choose(+e.target.value)}
          />{" "}
          {value} cm · {value * 58} µs
        </label>
      ) : id === "den" ? (
        <>
          <button onClick={() => choose(value ? 0 : 1)}>
            {value ? "Tiếp tục" : "Tạm dừng"}
          </button>
          <span>Xanh 10s · Vàng 5s · Đỏ 10s</span>
        </>
      ) : (
        <>
          <button aria-pressed={!!value} onClick={() => choose(1 - value)}>
            {id === "mua"
              ? value
                ? "Lau khô"
                : "Nhỏ nước"
              : value
                ? "Tắt IR"
                : "Phát IR"}
          </button>
          <output>P0 giả lập = {1 - value}</output>
        </>
      )}
    </div>
  );
}
