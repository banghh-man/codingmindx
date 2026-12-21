import type { Block } from "blockly/core";
import type { Output } from "./circuit";
export type Inputs = Record<string, boolean | number>;
export const signalKey = (b: Block) =>
  (({ mưa: "3", "hồng ngoại": "4", "vật gần": "5" }) as Record<string, string>)[
    b.getFieldValue("SENSOR")
  ] ?? b.getFieldValue("KEY");
export function memory(read: () => Inputs, state: () => Output) {
  const vars = new Map<string, string | number | boolean>();
  const lists = new Map<string, (string | number | boolean)[]>();
  let start = performance.now();
  const list = (key: string) => {
    if (!lists.has(key)) lists.set(key, []);
    return lists.get(key)!;
  };
  function val(b: Block | null): string | number | boolean {
    if (!b || b.isDisposed()) return 0;
    const name = b.getFieldValue("NAME"),
      op = b.getFieldValue("OP");
    const x = val(b.getInputTargetBlock("X")),
      y = val(b.getInputTargetBlock("Y"));
    const n = Number(x) || 0,
      m = Number(y) || 0;
    switch (b.type.slice(5)) {
      case "key":
      case "sensor":
        return !!read()[signalKey(b)];
      case "pin":
        return (
          !!read()[b.getFieldValue("PORT")] ||
          state().pins.includes(b.getFieldValue("PORT"))
        );
      case "distance":
        return read().distance ?? -1;
      case "magnetic":
        return read().magnetic ?? 0;
      case "environment":
        if (b.getFieldValue("METRIC") === "hướng (°)")
          return read().heading ?? 0;
        return b.getFieldValue("METRIC") === "ánh sáng"
          ? (read().light ?? 128)
          : (read().temperature ?? 25);
      case "timer":
        return Math.round((performance.now() - start) / 10) / 100;
      case "number":
        return Number(b.getFieldValue("N"));
      case "text":
        return b.getFieldValue("TEXT");
      case "arithmetic":
        return (
          {
            "+": n + m,
            "−": n - m,
            "×": n * m,
            "÷": m ? n / m : 0,
            mod: m ? n % m : 0,
            "^": n ** m,
          } as Record<string, number>
        )[op];
      case "random":
        return (
          Math.floor(
            Math.random() * (Math.abs(Math.round(m) - Math.round(n)) + 1),
          ) + Math.round(Math.min(m, n))
        );
      case "compare": {
        const equal = String(x).toLowerCase() === String(y).toLowerCase();
        return (
          {
            "=": equal,
            "≠": !equal,
            "<": n < m,
            ">": n > m,
            "≤": n <= m,
            "≥": n >= m,
          } as Record<string, boolean>
        )[op];
      }
      case "logic":
        return op === "và" ? !!x && !!y : !!x || !!y;
      case "not":
        return !val(b.getInputTargetBlock("TEST"));
      case "math":
        return (
          {
            "trị tuyệt đối": Math.abs(n),
            "căn bậc hai": Math.sqrt(n),
            "làm tròn xuống": Math.floor(n),
            "làm tròn lên": Math.ceil(n),
            sin: Math.sin((n * Math.PI) / 180),
            cos: Math.cos((n * Math.PI) / 180),
          } as Record<string, number>
        )[op];
      case "round":
        return Math.round(n);
      case "join":
        return (String(x) + String(y)).slice(0, 4096);
      case "letter":
        return String(y)[n - 1] ?? "";
      case "length":
        return String(x).length;
      case "contains":
        return String(x).includes(String(y));
      case "variable":
        return vars.get(name) ?? 0;
      case "list":
        return list(name).join(", ").slice(0, 4096);
      case "item":
        return list(name)[n - 1] ?? "";
      case "count":
        return list(name).length;
    }
    return 0;
  }
  function execute(b: Block) {
    const name = b.getFieldValue("NAME"),
      x = val(b.getInputTargetBlock("X")),
      i = Math.floor(+x) - 1;
    switch (b.type.slice(5)) {
      case "set":
        vars.set(name, x);
        break;
      case "change":
        vars.set(name, Number(vars.get(name) ?? 0) + Number(x));
        break;
      case "resetTimer":
        start = performance.now();
        break;
      case "add":
        if (list(name).length < 1000) list(name).push(x);
        break;
      case "remove":
        if (i >= 0) list(name).splice(i, 1);
        break;
      case "replace":
        if (i >= 0 && i < list(name).length)
          list(name)[i] = val(b.getInputTargetBlock("Y"));
        break;
      case "clearlist":
        lists.delete(name);
        break;
    }
  }
  return { val, execute, vars };
}
export class Sound {
  ctx?: AudioContext;
  volume = 0.4;
  open() {
    if (!this.ctx && window.AudioContext) this.ctx = new AudioContext();
    void this.ctx?.resume();
  }
  close() {
    void this.ctx?.close();
    this.ctx = undefined;
  }
  play(hz: number, seconds: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const oscillator = ctx.createOscillator(),
      gain = ctx.createGain();
    oscillator.frequency.value = Math.max(30, Math.min(4000, hz || 440));
    const end = ctx.currentTime + seconds;
    gain.gain.value = this.volume * 0.12;
    gain.gain.linearRampToValueAtTime(0, end);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(end);
  }
}
