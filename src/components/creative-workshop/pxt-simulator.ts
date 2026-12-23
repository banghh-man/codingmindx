import {
  parse,
  type AnyNode as Node,
  type Statement,
  type BlockStatement,
} from "acorn";
import { gpio, off, servoAngle, type Output } from "./circuit";
import { digits, pixels, scrollFrames } from "./pixels";
import type { Inputs } from "./runtime";

// Only interpret the supported PXT syntax. Never execute project JavaScript.
type Value = number | string | boolean;
function name(node: Node): string {
  if (node.type === "Identifier") return node.name;
  if (node.type === "MemberExpression" && !node.computed)
    return name(node.object) + "." + name(node.property);
  throw new Error("biểu thức");
}
function body(node: Node) {
  if (
    (node.type === "FunctionExpression" ||
      node.type === "ArrowFunctionExpression") &&
    node.body.type === "BlockStatement"
  )
    return node.body;
  throw new Error("khối sự kiện");
}
const operators: Record<string, (a: number, b: number) => number | boolean> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
  "%": (a, b) => a % b,
  "==": (a, b) => a === b,
  "===": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  "!==": (a, b) => a !== b,
  ">": (a, b) => a > b,
  "<": (a, b) => a < b,
  ">=": (a, b) => a >= b,
  "<=": (a, b) => a <= b,
};
const pictures = new Map(
  Object.entries({
    Heart: "heart",
    Happy: "happy",
    Yes: "yes",
    No: "no",
    SmallHeart: "0000001010011100010000000",
    Sad: "0000001010000000111010001",
    Square: "1111110001100011000111111",
    Diamond: "0010001010100010101000100",
  }),
);
export function simulate(
  code: string,
  inputs: () => Inputs,
  output: (state: Output) => void,
  fail: (message: string) => void,
) {
  if (code.length > 60000) throw new Error("dự án quá lớn");
  const tree = parse(code, { ecmaVersion: 2022 });
  const variables = new Map<string, Value>();
  const loops: BlockStatement[] = [],
    events: { key: string; block: BlockStatement }[] = [],
    start: Statement[] = [];
  const pins = new Set<string>();
  const servos: Record<string, number> = {};
  let display = "",
    previous: Inputs = {},
    dirty = true;
  const started = performance.now();
  function pin(arg: Node) {
    const port = name(arg).replace(/^(Digital|Analog)Pin\./, "");
    if (!gpio.includes(port)) throw new Error(port);
    return port;
  }
  function value(node: Node): Value {
    if (
      node.type === "Literal" &&
      ["number", "string", "boolean"].includes(typeof node.value)
    )
      return node.value as Value;
    if (node.type === "TemplateLiteral" && !node.expressions.length)
      return node.quasis[0].value.raw;
    if (node.type === "Identifier" && variables.has(node.name))
      return variables.get(node.name)!;
    if (node.type === "UnaryExpression") {
      const n = value(node.argument);
      if (node.operator === "!") return !n;
      if (node.operator === "-") return -Number(n);
    }
    if (node.type === "BinaryExpression" && operators[node.operator])
      return operators[node.operator](
        Number(value(node.left)),
        Number(value(node.right)),
      );
    if (node.type === "LogicalExpression") {
      const a = value(node.left);
      return node.operator === "&&"
        ? a && value(node.right)
        : a || value(node.right);
    }
    if (node.type === "CallExpression") {
      const args = node.arguments,
        fn = name(node.callee);
      switch (fn) {
        case "pins.digitalReadPin": {
          const p = pin(args[0]);
          return Number(inputs()[p] ?? pins.has(p));
        }
        case "pins.pulseIn": {
          if (name(args[1]) !== "PulseValue.High")
            throw new Error("đo xung cao");
          const pulse = Number(inputs()["pulse:" + pin(args[0])] ?? 0);
          const timeout = args[2] ? Number(value(args[2])) : 2000000;
          return Number.isFinite(pulse) && pulse > 0 && pulse <= timeout
            ? pulse
            : 0;
        }
        case "Math.round":
          return Math.round(Number(value(args[0])));
        case "input.buttonIsPressed":
          return !!inputs()[
            name(args[0]).replace("Button.", "").replace("AB", "A+B")
          ];
        case "input.temperature":
          return inputs().temperature ?? 25;
        case "input.magneticForce":
          if (name(args[0]) !== "Dimension.Strength")
            throw new Error("Chọn độ mạnh từ trường");
          return inputs().magnetic ?? 0;
        case "input.compassHeading":
          return inputs().heading ?? 0;
        case "input.lightLevel":
          return inputs().light ?? 128;
        case "input.runningTime":
          return Math.floor(performance.now() - started);
        case "randint": {
          const a = Number(value(args[0])),
            b = Number(value(args[1]));
          return a + Math.floor(Math.random() * (b - a + 1));
        }
        default:
          throw new Error(fn);
      }
    }
    throw new Error(node.type);
  }
  for (const stmt of tree.body) {
    if (
      stmt.type === "ExpressionStatement" &&
      stmt.expression.type === "CallExpression"
    ) {
      const fn = name(stmt.expression.callee),
        args = stmt.expression.arguments;
      if (fn === "basic.forever") {
        loops.push(body(args[0]));
        continue;
      }
      if (fn === "input.onButtonPressed" || fn === "input.onGesture") {
        const key = name(args[0])
          .replace("Button.", "")
          .replace("AB", "A+B")
          .replace("Gesture.Shake", "shake");
        if (!["A", "B", "A+B", "shake"].includes(key)) throw new Error(key);
        events.push({ key, block: body(args[1]) });
        continue;
      }
    }
    if (stmt.type === "ImportDeclaration" || stmt.type.startsWith("Export"))
      throw new Error(stmt.type);
    start.push(stmt as Statement);
  }
  function* execute(list: Statement[]): Generator<number> {
    for (const s of list) {
      if (s.type === "EmptyStatement") continue;
      if (s.type === "BlockStatement") {
        yield* execute(s.body);
        continue;
      }
      if (s.type === "IfStatement") {
        const branch = value(s.test) ? s.consequent : s.alternate;
        if (branch) yield* execute([branch]);
        continue;
      }
      if (s.type === "VariableDeclaration") {
        for (const d of s.declarations)
          variables.set(name(d.id), d.init ? value(d.init) : 0);
        continue;
      }
      if (s.type !== "ExpressionStatement") throw new Error(s.type);
      const e = s.expression;
      if (e.type === "AssignmentExpression" && e.left.type === "Identifier") {
        const key = e.left.name,
          n = value(e.right);
        if (e.operator === "=") variables.set(key, n);
        else if (e.operator === "+=" || e.operator === "-=")
          variables.set(
            key,
            Number(variables.get(key) ?? 0) +
              (e.operator === "+=" ? 1 : -1) * Number(n),
          );
        else throw new Error(e.operator);
        continue;
      }
      if (e.type !== "CallExpression") throw new Error(e.type);
      const fn = name(e.callee),
        args = e.arguments;
      switch (fn) {
        case "control.waitMicros":
          // Pulse timing is supplied by the simulated sensor's circuit input.
          break;
        case "pins.servoWritePin":
          servos[pin(args[0])] = servoAngle(Number(value(args[1])));
          break;
        case "pins.digitalWritePin": {
          const p = pin(args[0]);
          if (Number(value(args[1]))) pins.add(p);
          else pins.delete(p);
          break;
        }
        case "basic.pause":
          yield Math.max(1, Math.min(3600000, Number(value(args[0])) || 0));
          continue;
        case "basic.clearScreen":
          display = "";
          break;
        case "basic.showIcon": {
          const icon = name(args[0]).replace("IconNames.", "");
          const img = pictures.get(icon);
          if (!img) throw new Error(icon);
          display = img;
          break;
        }
        case "basic.showLeds": {
          const img = String(value(args[0])).replace(/\s/g, "");
          if (!/^[.#]{25}$/.test(img)) throw new Error(fn);
          display = img.replaceAll("#", "1").replaceAll(".", "0");
          break;
        }
        case "basic.showNumber":
        case "basic.showString": {
          const str = String(value(args[0]));
          if (/^\d$/.test(str)) display = digits[+str];
          else
            for (const frame of scrollFrames(str)) {
              display = frame;
              dirty = true;
              yield 150;
            }
          break;
        }
        case "led.plot":
        case "led.unplot":
        case "led.toggle": {
          const x = Math.floor(+value(args[0])),
            y = Math.floor(+value(args[1]));
          if (x >= 0 && x < 5 && y >= 0 && y < 5) {
            const img = pixels(display).split(""),
              i = y * 5 + x;
            img[i] =
              fn === "led.plot" || (fn === "led.toggle" && img[i] === "0")
                ? "1"
                : "0";
            display = img.join("");
          }
          break;
        }
        default:
          throw new Error(fn);
      }
      dirty = true;
    }
  }
  const tasks = new Map<object, { iterator: Generator<number>; due: number }>();
  const launch = (key: object, stmts: Statement[]) =>
    tasks.set(key, { iterator: execute(stmts), due: 0 });
  launch(start, start);
  let timer = 0,
    initialized = false;
  function tick() {
    try {
      const now = performance.now();
      const current = inputs();
      if (initialized) {
        for (const event of events)
          if (current[event.key] && !previous[event.key])
            launch(event, event.block.body);
        previous = current;
      }
      for (const [key, task] of tasks) {
        if (task.due > now) continue;
        const result = task.iterator.next();
        if (!result.done) {
          task.due = now + result.value;
          continue;
        }
        if (key === start) {
          initialized = true;
          for (const loop of loops) launch(loop, loop.body);
        }
        if (loops.includes(key as BlockStatement)) {
          task.iterator = execute((key as BlockStatement).body);
          task.due = now + 20;
        } else tasks.delete(key);
      }
      if (dirty) {
        output({ pins: [...pins], display, servos: { ...servos } });
        dirty = false;
      }
      if (tasks.size || events.length) timer = window.setTimeout(tick, 16);
    } catch (error) {
      output(off);
      fail(error instanceof Error ? error.message : "khối lệnh");
    }
  }
  timer = window.setTimeout(tick, 0);
  return () => window.clearTimeout(timer);
}
