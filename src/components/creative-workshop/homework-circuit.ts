import { demo, type Circuit } from "./circuit";
import { initialBoard } from "./workshop";
import type { Kit } from "../microbit/homework";

export function homeworkCircuit(kit?: Kit): Circuit {
  if (!kit) return { items: [], links: [] };
  if (kit === "board" || kit === "sensors") return initialBoard("01");
  if (kit === "traffic") return structuredClone(demo);
  if (kit === "door") return initialBoard("08");
  if (kit === "magnet") return initialBoard("06");
  const circuit = kit === "rain" ? initialBoard("01") : initialBoard("07");
  if (kit === "parking") {
    const gate = circuit.items.find((p) => p.kind === 8)!;
    gate.kind = 9;
    circuit.items.find((p) => p.kind === 5)!.threshold = 15;
    circuit.items.push({ id: 6, kind: 2, x: -3.45, z: -7 });
    circuit.links.push(
      ["1:GND", "6:GND"],
      ["1:P8", "6:G"],
      ["1:P12", "6:Y"],
      ["1:P13", "6:R"],
    );
  }
  if (kit === "rain" || kit === "smart") {
    const single = kit === "rain";
    if (single) circuit.items = structuredClone(demo.items.slice(0, 2));
    circuit.items.push({
      id: 6,
      kind: 3,
      x: single ? 3 : -3.45,
      z: single ? 0 : -8,
    });
    circuit.links.push(
      ["1:GND", "6:GND"],
      ["1:3V", "6:VCC"],
      [single ? "1:P0" : "1:P8", "6:DO"],
      ["6:D1", "6:IN1"],
      ["6:D2", "6:IN2"],
    );
  }
  return circuit;
}
