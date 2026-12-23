import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  columns,
  columnX,
  lampPins,
  laptopOffset,
  irPins,
  sonarPins,
  rainPins,
  plate,
  probe,
  type Point,
  type Lesson,
} from "./lessons";

const black = "#161923",
  plastic = "#272a33",
  gold = "#e4b453",
  silver = "#b1bdcb",
  blue = "#095aa4",
  pink = "#d20d53";
type Hole = [number, number, number];
export function createAssembly(
  lesson: Lesson,
  step: number,
  separateParts = false,
) {
  const root = new T.Group();
  const intro = lesson.id === "ketnoi";
  let group = root;
  function part(name: string) {
    group = new T.Group();
    group.name = name;
    root.add(group);
  }
  const mats = new Map<string, T.MeshStandardMaterial>();
  function mesh(
    geom: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    const metal = [silver, gold].includes(color);
    let mat = mats.get(color);
    if (!mat) {
      mat = new T.MeshStandardMaterial({
        color,
        metalness: metal ? 0.42 : 0.06,
        roughness: metal ? 0.33 : 0.54,
      });
      mat.name = "mat" + color.slice(1);
      mats.set(color, mat);
    }
    const m = new T.Mesh(geom, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    r = 0,
  ) {
    return mesh(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: string,
  ) {
    return mesh(new T.CylinderGeometry(r, r, h, 32), c, x, y, z);
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    w: number,
    c = gold,
  ) {
    const m = mesh(new T.TorusGeometry(r, w, 8, 36), c, x, y, z);
    m.rotation.x = Math.PI / 2;
  }
  function board(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    c: string,
    holes: Hole[] = [],
    r = 0.17,
  ) {
    const shape = new T.Shape(),
      a = w / 2,
      b = d / 2;
    shape.moveTo(-a + r, -b);
    shape.lineTo(a - r, -b);
    shape.quadraticCurveTo(a, -b, a, -b + r);
    shape.lineTo(a, b - r);
    shape.quadraticCurveTo(a, b, a - r, b);
    shape.lineTo(-a + r, b);
    shape.quadraticCurveTo(-a, b, -a, b - r);
    shape.lineTo(-a, -b + r);
    shape.quadraticCurveTo(-a, -b, -a + r, -b);
    for (const [u, v, s] of holes) {
      const p = new T.Path();
      p.absarc(u - x, z - v, s, 0, 2 * Math.PI, true);
      shape.holes.push(p);
      ring(u, y + 0.012, v, s + 0.018, 0.025);
    }
    const g = new T.ExtrudeGeometry(shape, {
      depth: 0.13,
      bevelEnabled: false,
      curveSegments: 18,
    });
    g.rotateX(-Math.PI / 2);
    mesh(g, c, x, y - 0.13, z);
  }
  // Screen printing is flush with the board and rotates with it.
  function print(
    s: string,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    color = "white",
    back = false,
  ) {
    if (separateParts) {
      group.userData.labels ??= [];
      group.userData.labels.push({ s, x, y, z, w, d, color, back });
      return;
    }
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil((192 * w) / d);
    canvas.height = 192;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.font = "bold 160px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s, canvas.width / 2, 101, canvas.width);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    m.position.set(x, y + 0.005, z);
    m.rotation.x = back ? Math.PI / 2 : -Math.PI / 2;
    group.add(m);
  }
  function pipe(points: Point[], width: number, c: string) {
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        48,
        width,
        10,
      ),
      c,
      0,
      0,
      0,
    );
  }
  function chip(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    pins = 4,
  ) {
    box(x, y, z, w, 0.12, d, plastic);
    for (let i = 0; i < pins; i++)
      box(
        x,
        y - 0.025,
        z + d * ((i + 0.5) / pins - 0.5),
        w + 0.17,
        0.06,
        0.045,
        silver,
      );
  }
  function usb(x: number, y: number, z: number) {
    box(x, y, z, 0.78, 0.3, 0.53, silver, 0.046);
    box(x, y, z - 0.269, 0.66, 0.18, 0.014, black);
    box(x, y, z - 0.28, 0.5, 0.044, 0.02, silver);
    for (const dx of [-0.23, 0.23])
      box(x + dx, y + 0.152, z, 0.083, 0.01, 0.19, black);
  }
  function headers(points: Point[], labels: string[]) {
    points.forEach(([x, y, z], i) => {
      box(x, y, z - 0.17, 0.28, 0.26, 0.28, plastic);
      box(x, y, z + 0.03, 0.07, 0.07, 0.73, silver);
      print(labels[i], x, y - 0.13, z - 0.49, 0.31, 0.135);
    });
  }
  part("IObit-V2");
  board(-3, 0.21, 1.35, 5.7, 4.4, black, [
    [-5.42, -0.4, 0.245],
    [-0.58, -0.4, 0.245],
    ...[-4, -3, -2].map((x) => [x, 2.91, 0.2] as Hole),
  ]);
  box(-3, 0.64, 0.63, 5.93, 0.84, 1.05, plastic, 0.046);
  box(-3, 0.676, 0.09, 5.47, 0.245, 0.053, "#08090c");
  for (let i = 0; i < 40; i++)
    box(-5.5 + i * 0.128, 0.25, 1.25, 0.056, 0.08, 0.36, gold);
  cyl(-3, 0.437, -0.37, 0.4, 0.43, plastic);
  ring(-3, 0.663, -0.37, 0.1, 0.02, "#101010");
  box(-4.23, 0.36, -0.56, 0.65, 0.24, 0.31, silver);
  box(-4.3, 0.42, -0.77, 0.13, 0.16, 0.23, plastic);
  chip(-1.83, 0.32, -0.36, 0.54, 0.51, 3);
  for (let i = -2; i < columns.length; i++) {
    const x = columnX(i);
    for (let j = 0; j < 3; j++) {
      const z = 1.87 + 0.254 * j;
      box(
        x,
        0.35,
        z,
        0.245,
        0.28,
        0.245,
        i === -2
          ? "#101318"
          : i === -1
            ? "#cc1c26"
            : ["#ffca11", "#d61423", "#16181c"][j],
        0.018,
      );
      box(x, 0.74, z, 0.068, 0.6, 0.068, gold);
    }
    print(
      i === -2 ? "GND" : i === -1 ? "5V" : String(columns[i]),
      x,
      0.215,
      1.565,
      0.24,
      0.185,
    );
  }
  for (let i = 0; i < 5; i++) {
    const x = -4 + 0.5 * i;
    box(x, 0.22, 3.315, 0.45, 0.02, 0.447, gold);
    print(["0", "3V", "1", "GND", "2"][i], x, 0.235, 3.32, 0.41, 0.21, black);
  }
  box(-5.09, 0.48, 3.07, 1.45, 0.54, 0.85, plastic, 0.06);
  for (let j = 0; j < 3; j++)
    box(-5.49 + j * 0.4, 0.754, 2.92, 0.2, 0.02, 0.35, silver);
  const jack = cyl(-5.79, 0.48, 3.09, 0.255, 0.35, black);
  jack.rotation.z = Math.PI / 2;
  box(-1.22, 0.43, 3.06, 0.76, 0.44, 0.76, "#e6e7df", 0.053);
  box(-1.22, 0.71, 3.06, 0.4, 0.21, 0.42, "#0071c8", 0.044);
  box(-0.45, 0.38, 3.07, 0.56, 0.33, 0.77, silver, 0.033);
  box(-0.16, 0.38, 3.07, 0.024, 0.19, 0.6, black);
  print("IObit   V2.0", -3, 0.07, 0, 2, 0.38, "white", true);

  part("microbit-V2");
  const loose = intro && step === 0,
    offset = intro && step === 1 ? -1.26 : 0;
  const x = loose ? 3 : -3,
    z = loose ? 1.35 : -1.34 + offset,
    y = loose ? 0.52 : 0.755;
  const pads = [-2.14, -1.07, 0, 1.07, 2.14];
  board(
    x,
    y,
    z,
    5.2,
    4.2,
    "#131621",
    pads.map((dx) => [x + dx, z + 1.46, 0.222]),
    0.25,
  );
  for (let i = 0; i < 5; i++) {
    const u = x + pads[i];
    box(u, y + 0.007, z + 1.89, 0.62, 0.016, 0.418, gold);
    ring(u, y + 0.014, z + 1.46, 0.25, 0.033);
    print(
      ["0", "1", "2", "3V", "GND"][i],
      u,
      y + 0.018,
      z + 1.89,
      0.48,
      0.235,
      black,
    );
    if (i < 4)
      for (let j = 0; j < 4; j++)
        box(
          u + 0.364 + 0.115 * j,
          y + 0.006,
          z + 1.89,
          0.083,
          0.015,
          0.42,
          gold,
        );
  }
  for (let i = 0; i < 3; i++) {
    const a = x - 2.55 + i * 0.66,
      b = z - 2.055,
      s = [1.05, 0.69, 0.43][i];
    const shape = new T.Shape();
    shape.moveTo(a, -b);
    shape.lineTo(a + s, -b);
    shape.lineTo(a, -b - s);
    shape.closePath();
    const tri = new T.ShapeGeometry(shape);
    tri.rotateX(-Math.PI / 2);
    mesh(tri, pink, 0, y + 0.012, 0);
  }
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const u = x + i * 0.4,
        v = z + 0.075 + j * 0.382;
      box(u, y + 0.022, v, 0.115, 0.042, 0.222, silver);
      box(u, y + 0.055, v, 0.102, 0.051, 0.14, "#e4cf9e");
      box(u + 0.105, y + 0.005, v - 0.16, 0.014, 0.009, 0.38, "#303342");
      box(u, y + 0.005, v - 0.16, 0.212, 0.009, 0.014, "#303342");
    }
  for (const dir of [-1, 1]) {
    const u = x + dir * 2.05;
    box(u, y + 0.09, z, 0.69, 0.18, 0.69, plastic, 0.05);
    box(u, y + 0.2, z, 0.64, 0.05, 0.64, silver);
    for (const dx of [-0.234, 0.234])
      for (const dz of [-0.234, 0.234])
        cyl(u + dx, y + 0.236, z + dz, 0.05, 0.025, black);
    cyl(u, y + 0.282, z, 0.208, 0.2, black);
    print(dir < 0 ? "A" : "B", u, y + 0.01, z - dir * 0.552, 0.28, 0.29, pink);
  }
  for (const dir of [-1, 1]) {
    ring(x + 0.209 * dir, y + 0.036, z - 1.328, 0.209, 0.041);
    cyl(x + 0.185 * dir, y + 0.02, z - 1.328, 0.052, 0.032, gold);
  }
  box(x, y + 0.04, z - 1.328, 0.416, 0.09, 0.426, "#131621");
  for (const dz of [-0.21, 0.21])
    box(x, y + 0.041, z - 1.328 + dz, 0.425, 0.065, 0.072, gold);
  for (const dx of [-0.183, 0.183])
    cyl(x + dx, y + 0.095, z - 1.328, 0.05, 0.018, gold);
  usb(x, y - 0.287, z - 1.9);
  chip(x + 1.51, y - 0.225, z - 0.48, 0.83, 0.88, 8);
  chip(x - 1.41, y - 0.225, z - 0.48, 0.66, 0.77, 7);
  box(x - 1.92, y - 0.307, z - 1.79, 0.84, 0.34, 0.56, "#ebe6d6");
  box(x - 0.93, y - 0.244, z - 1.79, 0.64, 0.2, 0.56, silver);
  cyl(x - 0.93, y - 0.37, z - 1.8, 0.16, 0.14, black);
  cyl(x, y - 0.29, z, 0.48, 0.28, plastic);
  print("micro:bit    V2", x, y - 0.14, z + 0.86, 2, 0.35, "white", true);
  for (let j = 0; j < 6; j++)
    box(
      x + 1.76 + j * 0.12,
      y - 0.15,
      z - 1.66 - (j % 2) * 0.1,
      0.061,
      0.02,
      0.43,
      gold,
    );

  const { ports } = lesson.steps[step];
  if (intro && ports) {
    part("Laptop");
    group.position.x = laptopOffset;
    box(4, 0.28, 0.1, 6.3, 0.43, 4.7, silver, 0.16);
    box(4, 0.51, -0.41, 5.67, 0.025, 2.37, plastic);
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 5; j++)
        box(
          1.45 + i * 0.46,
          0.561,
          -1.31 + j * 0.45,
          0.413,
          0.085,
          0.38,
          "#434954",
          0.037,
        );
    box(4, 0.501, 1.593, 2.23, 0.03, 1.18, "#94a2b6", 0.05);
    box(4, 2.49, -2.14, 6.29, 4.17, 0.21, black, 0.09);
    box(4, 2.49, -2.02, 5.92, 3.79, 0.028, "#174b68");
    for (let i = 0; i < 4; i++)
      box(
        3.8 + Math.sin(i) * 0.61,
        3.23 - i * 0.49,
        -1.98,
        1.54,
        0.43,
        0.08,
        ["#ffbf2b", "#ff854b", "#2acaaf", "#af92ff"][i],
        0.044,
      );
    box(0.852, 0.29, 0.68, 0.06, 0.34, 1.38, black);
    box(0.82, 0.35, 0.68, 0.02, 0.103, 1.15, blue);
    for (let pin = 0; pin < 4; pin++)
      box(0.807, 0.304, 0.29 + pin * 0.26, 0.008, 0.03, 0.09, gold);
  }
  if (intro && ports?.connected) {
    part("USB-A_micro-USB");
    box(-3, 0.468, -3.99, 0.91, 0.414, 1.03, "#1560b2", 0.098);
    box(laptopOffset + 0.1, 0.29, 0.68, 1.42, 0.478, 1.34, "#185cac", 0.116);
    for (let i = 0; i < 4; i++) {
      box(-3, 0.468, -4.56 - i * 0.102, 0.42, 0.36, 0.06, blue);
      box(laptopOffset - 0.66 - i * 0.1, 0.3, 0.68, 0.085, 0.402, 0.54, blue);
    }
    pipe(
      [
        [-3, 0.47, -4.8],
        [-2.99, 0.3, -5.34],
        [-1.66, 0.26, -5.63],
        [0.64, 0.29, -4.43],
        [0.53, 0.28, -1.6],
        [0.46, 0.28, 0.17],
        [0.8, 0.29, 0.61],
        [laptopOffset - 0.91, 0.29, 0.68],
      ],
      0.14,
      "#146adb",
    );
  }
  if (lesson.id === "den") {
    part("Traffic-LED");
    board(3.15, 0.25, -0.62, 1.69, 3.9, black, [], 0.26);
    board(
      3.15,
      0.25,
      2.01,
      2.34,
      0.81,
      black,
      [
        [2.25, 2, 0.134],
        [4.05, 2, 0.134],
      ],
      0.14,
    );
    box(3.15, 0.18, 1.5, 0.61, 0.14, 0.65, black);
    ["#e51a2b", "#ffbe06", "#00ad61"].forEach((c, i) => {
      const v = -1.89 + i * 1.27;
      cyl(3.15, 0.31, v, 0.565, 0.1, silver);
      cyl(3.15, 0.513, v, 0.524, 0.42, c);
      mesh(
        new T.SphereGeometry(0.527, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        c,
        3.15,
        0.71,
        v,
      );
      box(3.15, 0.294, v + 0.6, 0.28, 0.08, 0.095, silver);
      box(3.15, 0.338, v + 0.6, 0.159, 0.018, 0.095, plastic);
    });
    headers(lampPins, ["GND", "R", "Y", "G"]);
  } else if (lesson.id === "hongngoai") {
    part("IR");
    board(3.15, 0.23, 0.36, 1.7, 3.41, blue, [[3.15, 1.15, 0.146]]);
    headers(irPins, ["VCC", "GND", "DO"]);
    chip(3.51, 0.31, 0.35, 0.39, 0.72);
    for (const dx of [-0.12, 0.12])
      box(3.15 + dx, 0.365, -1.54, 0.047, 0.05, 0.77, silver);
    cyl(3.15, 0.39, -2.01, 0.28, 0.66, black).rotation.x = Math.PI / 2;
    mesh(new T.SphereGeometry(0.28, 20, 16), black, 3.15, 0.39, -2.34);
  } else if (lesson.id === "mua") {
    part("MH-RD");
    board(
      3.56,
      0.24,
      -2.42,
      4.25,
      2.79,
      black,
      [-1.89, 1.89].flatMap((dx) =>
        [-1.15, 1.15].map((dz) => [3.56 + dx, -2.42 + dz, 0.112] as Hole),
      ),
    );
    for (let i = 0; i < 19; i++)
      box(
        1.84 + 0.19 * i,
        0.256,
        -2.42 + (i % 2 ? 0.125 : -0.125),
        0.106,
        0.027,
        2.03,
        "#d58b58",
      );
    for (const v of [-3.55, -1.29])
      box(3.56, 0.256, v, 3.55, 0.026, 0.107, "#d58b58");
    print("MH-RD", 3.56, 0.27, -3.7, 0.73, 0.13);
    part("Rain_controller");
    board(3.56, 0.23, 1.09, 1.74, 2.91, blue);
    headers(rainPins, ["VCC", "GND", "DO", "AO"]);
    chip(3.97, 0.31, 0.66, 0.36, 0.66);
    [...probe, ...plate].forEach(([u, h, v]) =>
      box(u, h, v, 0.23, 0.26, 0.245, plastic),
    );
  } else if (lesson.id === "sieum") {
    part("HC-SR04");
    board(
      3.06,
      0.24,
      -1.42,
      4.57,
      2.16,
      blue,
      [-2.109, 2.109].flatMap((dx) =>
        [-0.9, 0.9].map((dz) => [3.06 + dx, -1.42 + dz, 0.095] as Hole),
      ),
      0.065,
    );
    headers(sonarPins, ["Vcc", "Trig", "Echo", "Gnd"]);
    print("HC-SR04", 3.06, 0.255, -1.55, 0.887, 0.174);
    box(3.06, 0.35, -2.18, 0.967, 0.196, 0.386, silver, 0.094);
    for (const u of [1.76, 4.36]) {
      cyl(u, 0.87, -1.42, 0.857, 1.23, silver);
      cyl(u, 1.49, -1.42, 0.74, 0.021, black);
      ring(u, 1.5, -1.42, 0.79, 0.074, silver);
      for (let i = -10; i <= 10; i++) {
        const s = i * 0.069,
          l = 2 * Math.sqrt(0.535 - s * s);
        box(u + s, 1.512, -1.42, 0.018, 0.014, l, "#56606c");
        box(u, 1.514, -1.42 + s, l, 0.014, 0.016, "#56606c");
      }
    }
    part("Divider");
    board(3.1, 0.24, 1.48, 3.9, 1.98, "#fdfdfd");
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 6; j++)
        box(
          1.53 + i * 0.262,
          0.243,
          0.79 + j * 0.26,
          0.09,
          0.012,
          0.094,
          "#576174",
        );
    for (let i = 0; i < 2; i++) {
      const u = 2.575 + 1.05 * i;
      box(u, 0.55, 1.42, 1.05, 0.035, 0.035, silver);
      cyl(u, 0.55, 1.42, 0.136, 0.64, "#82b4de").rotation.z = Math.PI / 2;
      [
        i ? "#f27826" : "#c12431",
        i ? "#f27826" : "#c12431",
        black,
        "#6b3621",
        "#6b3621",
      ].forEach(
        (c, j) =>
          (cyl(u - 0.214 + 0.098 * j, 0.55, 1.42, 0.139, 0.052, c).rotation.z =
            Math.PI / 2),
      );
      print(i ? "R2" : "R1", u, 0.255, 1.02, 0.4, 0.22, black);
    }
    for (const u of [2.05, 3.1, 4.15]) cyl(u, 0.39, 1.42, 0.064, 0.36, gold);
  }
  if (["mua", "hongngoai"].includes(lesson.id)) {
    const u = lesson.id === "mua" ? 3.2 : 3,
      v = lesson.id === "mua" ? 0.78 : -0.52;
    box(u, 0.463, v, 0.68, 0.44, 0.68, "#157de0", 0.027);
    cyl(u, 0.68, v, 0.196, 0.056, silver);
    for (let i = 0; i < 2; i++)
      box(u, 0.712, v, 0.3, 0.01, 0.046, plastic).rotation.y =
        (i * Math.PI) / 2;
    for (let i = 0; i < 3; i++) {
      box(u, 0.28, v + 0.54 + i * 0.15, 0.206, 0.08, 0.094, silver);
      box(u, 0.324, v + 0.54 + i * 0.15, 0.116, 0.024, 0.09, black);
    }
  }
  lesson.steps.forEach(({ wire }, i) => {
    if (!wire || i > step) return;
    part("Wire_" + i);
    const [a, h, b] = wire.start,
      [c, k, d] = wire.end;
    const short = lesson.id === "mua" && i <= 2;
    const lift = short ? 0.32 : 1.18 + 0.12 * i;
    const mid = short ? (b + d) / 2 : Math.max(b, d) + 0.25 + 0.18 * i;
    const path: Point[] = [
      [a, h, b],
      [a, h + 0.43, b],
      [a + (c - a) * 0.14, h + lift, b + (mid - b) * 0.5],
      [(a + c) / 2, Math.max(h, k) + lift + 0.18, mid],
      [c + (a - c) * 0.13, k + lift, d + (mid - d) * 0.54],
      [c, k + 0.43, d],
      [c, k, d],
    ];
    pipe(path, 0.06, wire.color);
    for (const [u, t, v] of [wire.start, wire.end]) {
      box(u, t + 0.14, v, 0.202, 0.548, 0.2, plastic, 0.02);
      box(u, t + 0.33, v, 0.119, 0.108, 0.217, silver);
    }
  });
  if (separateParts) return root;
  // Batch parts by material so the pin headers and fine electronics share draw calls.
  for (const p of root.children) {
    // Keep the tube and its two plugs separate for the wiring animation.
    if (p.name === "USB-A_micro-USB") continue;
    if (p.name.startsWith("Wire_")) {
      p.children.forEach((child, i) => {
        child.castShadow = true;
        child.name = i === 0 ? "Cable" : i <= 2 ? "StartPlug" : "EndPlug";
      });
      continue;
    }
    const batches = new Map<T.Material, T.BufferGeometry[]>();
    for (const m of [...p.children]) {
      if (!(m instanceof T.Mesh) || m.material.map) continue;
      m.updateMatrix();
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      g.applyMatrix4(m.matrix);
      if (!batches.has(m.material)) batches.set(m.material, []);
      batches.get(m.material)!.push(g);
      p.remove(m);
      m.geometry.dispose();
    }
    for (const [mat, geoms] of batches) {
      const m = new T.Mesh(mergeGeometries(geoms), mat);
      m.name = p.name + "_" + mat.name;
      m.castShadow = true;
      m.receiveShadow = true;
      p.add(m);
      geoms.forEach((g) => g.dispose());
    }
  }
  return root;
}
export function disposeAssembly(root: T.Object3D) {
  const materials = new Set<T.Material>();
  root.traverse((m) => {
    if (m instanceof T.Mesh) {
      if (m instanceof T.InstancedMesh) m.dispose();
      m.geometry.dispose();
      if (!materials.has(m.material)) {
        m.material.map?.dispose();
        m.material.dispose();
        materials.add(m.material);
      }
    }
  });
}
