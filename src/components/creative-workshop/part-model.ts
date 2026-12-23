import * as T from "three";
import { createAssembly } from "./scene";
import { lessons } from "./lessons";
import { mechanism } from "./mechanics";
import { origins } from "./circuit";

const pieces = [
  ["IObit-V2"],
  ["microbit-V2"],
  ["Traffic-LED"],
  ["MH-RD", "Rain_controller"],
  ["IR"],
  ["HC-SR04", "Divider"],
];
export function model(kind: number) {
  if (kind >= 6) return mechanism(kind);
  const full = createAssembly(lessons[Math.max(1, kind - 1)], 0);
  const root = new T.Group();
  for (const name of pieces[kind]) root.add(full.getObjectByName(name)!);
  const [x, z] = origins[kind];
  root.position.set(-x, 0, -z);
  const group = new T.Group();
  group.add(root);
  if (kind === 1) {
    for (let i = 0; i < 25; i++) {
      const dot = new T.Mesh(
        new T.BoxGeometry(0.22, 0.05, 0.24),
        new T.MeshBasicMaterial({ color: 0xff3444 }),
      );
      dot.position.set(
        ((i % 5) - 2) * 0.4,
        0.87,
        0.075 + (Math.floor(i / 5) - 2) * 0.382,
      );
      dot.name = "led" + i;
      group.add(dot);
    }
  }
  return { group, full };
}
