import {
  columnX,
  port,
  irPins,
  lampPins,
  rainPins,
  sonarPins,
  plate,
  probe,
  type Point,
} from "./lessons";
export const names = [
  "IObit",
  "micro:bit",
  "Đèn giao thông",
  "Cảm biến mưa",
  "Hồng ngoại",
  "Khoảng cách",
  "Servo",
  "Nam châm",
  "Cánh cửa",
  "Thanh chắn",
];
export type Item = {
  id: number;
  kind: number;
  x: number;
  z: number;
  dock?: number;
  drive?: number;
  value?: number;
  temperature?: number;
  heading?: number;
  threshold?: number;
  light?: number;
};
export type Cable = [string, string];
export type Circuit = { items: Item[]; links: Cable[] };
export type Output = {
  pins: string[];
  display: string;
  servos?: Record<string, number>;
};
export const servoAngle = (angle: number) =>
  Math.min(180, Math.max(0, Number.isFinite(angle) ? angle : 0));
export const hingeOffset = 1.65;
export function mount(part: Item, servo?: Item): Item {
  return servo
    ? { ...part, drive: servo.id, x: servo.x + hingeOffset, z: servo.z }
    : { ...part, drive: undefined };
}
export function snap(part: Item, items: Item[]) {
  if (part.kind !== 8 && part.kind !== 9) return part;
  const servo = items.find(
    (s) =>
      s.kind === 6 &&
      Math.hypot(s.x - part.x + hingeOffset, s.z - part.z) < 1.95 &&
      !items.some((t) => t.id !== part.id && t.drive === s.id),
  );
  return mount(part, servo);
}
export const off: Output = { pins: [], display: "" };
// Approximate the rectangular sensing area of the virtual board in table units.
// A magnet over the extension board (2.69 units below) is outside this area.
export function magneticField(board: Item, items: Item[]) {
  let strongest = 0;
  for (const magnet of items) {
    if (magnet.kind !== 7) continue;
    const dx = Math.abs(magnet.x - board.x) / 2.9;
    const dz = Math.abs(magnet.z - board.z) / 2.1;
    const distance = Math.hypot(dx ** 2, dz ** 2);
    strongest = Math.max(strongest, Math.round(1200 / (1 + 3 * distance)));
  }
  return strongest;
}
export const gpio = ["P0", "P1", "P2", "P8", "P12", "P13", "P14", "P15", "P16"];
export const powerPins = ["3V", "5V", "GND"] as const;
export const origins = [
  [-3, 1.35],
  [-3, -1.34],
  [3.15, 0],
  [3.56, -0.6],
  [3.15, 0],
  [3, 0],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
];
function row(labels: string[], positions: Point[]): Record<string, Point> {
  return Object.fromEntries(labels.map((label, i) => [label, positions[i]]));
}
export const contacts: Record<string, Point>[] = [
  {
    ...row(gpio, gpio.map(port)),
    GND: [columnX(16), 1.04, 2.378],
    "3V": [columnX(7), 1.04, 2.124],
    "5V": [columnX(-1), 1.04, 1.87],
  },
  row(
    ["P0", "P1", "P2", "3V", "GND"],
    [-2.14, -1.07, 0, 1.07, 2.14].map((x) => [x - 3, 0.8, 0.12]),
  ),
  row(["GND", "R", "Y", "G"], lampPins),
  {
    ...row(["VCC", "GND", "DO"], rainPins),
    ...row(["D1", "D2", "IN1", "IN2"], [...plate, ...probe]),
  },
  row(["VCC", "GND", "DO"], irPins),
  {
    ...row(["VCC", "Trig", "Echo", "GND"], sonarPins),
    R1: [2.05, 0.55, 1.42],
    OUT: [3.1, 0.55, 1.42],
    R2: [4.15, 0.55, 1.42],
  },
  { GND: [-0.64, 0.36, 1.22], VCC: [0, 0.36, 1.22], SIG: [0.64, 0.36, 1.22] },
  {},
  {},
  {},
];
export const label = (p: Item) => names[p.kind] + " #" + p.id;
export const terminal = (id: number, name: string) => id + ":" + name;
export function mate(links: Cable[], key: string) {
  const wire = links.find((w) => w.includes(key));
  return wire?.find((v) => v !== key);
}
export function boardFor(c: Circuit, p: Item) {
  return p.kind === 1
    ? p
    : c.items.find((b) => b.kind === 1 && b.dock === p.id);
}
export function evaluate(c: Circuit, outputs: Record<number, Output>) {
  const angles: Record<number, number> = {};
  const lights: Record<number, string[]> = {};
  const inputs: Record<number, Record<string, boolean | number>> = {};
  const faults: Record<number, string> = {};
  for (const b of c.items.filter((p) => p.kind === 1))
    inputs[b.id] = {
      A: b.value === 1,
      B: b.value === 2,
      "A+B": b.value === 3,
      shake: b.value === 4,
      temperature: b.temperature ?? 25,
      heading: b.heading ?? 0,
      magnetic: magneticField(b, c.items),
      light: b.light ?? 128,
    };
  for (const p of c.items.filter((p) => p.kind >= 2 && p.kind <= 6)) {
    const end = (pin: string) => mate(c.links, terminal(p.id, pin));
    const ground = end("GND")?.split(":");
    const base = c.items.find(
      (t) => t.id === Number(ground?.[0]) && t.kind < 2,
    );
    const board = base && boardFor(c, base);
    if (!base || ground?.[1] !== "GND" || !board) {
      faults[p.id] = "Nối GND với bo có micro:bit.";
      continue;
    }
    const signal = (pin: string) => {
      const [id, name] = end(pin)?.split(":") ?? [];
      return Number(id) === base.id ? name : "";
    };
    if (p.kind === 2) {
      const legs = ["R", "Y", "G"];
      lights[p.id] = legs.filter((leg) =>
        outputs[board.id]?.pins.includes(signal(leg)),
      );
      if (legs.some((leg) => !gpio.includes(signal(leg))))
        faults[p.id] = "Nối R, Y, G tới ba chân tín hiệu.";
      continue;
    }
    if (p.kind === 6) {
      const port = signal("SIG");
      if (signal("VCC") !== "5V" || !gpio.includes(port))
        faults[p.id] =
          "Nối VCC với 5V giả lập và SIG với chân tín hiệu trên cùng IObit.";
      else angles[p.id] = servoAngle(outputs[board.id]?.servos?.[port] ?? 0);
      continue;
    }
    const sonar = p.kind === 5;
    if (signal("VCC") !== (sonar ? "5V" : "3V")) {
      faults[p.id] = sonar
        ? "VCC cần chân 5V giả lập."
        : "VCC cần chân 3V giả lập.";
      continue;
    }
    if (
      p.kind === 3 &&
      ["1", "2"].some((i) => end("D" + i) !== terminal(p.id, "IN" + i))
    ) {
      faults[p.id] = "Nối D1 → IN1, D2 → IN2.";
      continue;
    }
    if (
      sonar &&
      (end("Echo") !== terminal(p.id, "R1") ||
        signal("R2") !== "GND" ||
        !gpio.includes(signal("Trig")))
    ) {
      faults[p.id] = "Nối Echo → R1, R2 → GND, Trig → chân tín hiệu.";
      continue;
    }
    const pin = signal(sonar ? "OUT" : "DO");
    if (!gpio.includes(pin)) {
      faults[p.id] = "Nối " + (sonar ? "OUT" : "DO") + " tới chân tín hiệu.";
      continue;
    }
    const active = sonar ? (p.value ?? 30) < (p.threshold ?? 15) : !!p.value;
    if (sonar) {
      inputs[board.id].distance = Math.min(
        Number(inputs[board.id].distance ?? Infinity),
        p.value ?? 30,
      );
      inputs[board.id]["pulse:" + pin] = Math.round(
        Math.max(0, p.value ?? 30) * 58,
      );
    }
    inputs[board.id][p.kind] ||= active;
    inputs[board.id][pin] = active;
  }
  return { lights, inputs, faults, angles };
}
export const demo: Circuit = {
  items: [
    { kind: 0, id: 1, x: -3, z: 1.35 },
    { kind: 1, id: 2, x: -3, z: -1.34, dock: 1 },
    { kind: 2, id: 3, x: 3, z: 0 },
  ],
  links: [
    ["1:GND", "3:GND"],
    ["1:P0", "3:G"],
    ["1:P1", "3:Y"],
    ["1:P2", "3:R"],
  ],
};
