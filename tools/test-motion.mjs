import { registerHooks } from "node:module";
import assert from "node:assert/strict";
registerHooks({
  resolve(id, ctx, next) {
    return next(id === "./lessons" ? "./lessons.ts" : id, ctx);
  },
});
const { lessons } = await import("../src/components/microbit/lessons.ts");
const { createAssembly, disposeAssembly } =
  await import("../src/components/microbit/scene.ts");
const { assemblyMotion, simulation } =
  await import("../src/components/microbit/motion.ts");
for (const lesson of lessons) {
  const last = lesson.steps.length - 1;
  const model = createAssembly(lesson, last);
  const move = assemblyMotion(model),
    simulate = simulation(model, lesson.id);
  const get = (name) => model.getObjectByName(name);
  const wires = model.children.filter((m) => m.name.startsWith("Wire_"));
  assert.equal(wires.length, lesson.steps.filter((s) => s.wire).length);
  for (const value of [
    0,
    ...Array.from({ length: last * 10 }, (_, i) => (i + 1) / 10),
    last,
    1.4,
    2.8,
    0,
    last,
  ]) {
    move(value);
    if (lesson.id === "ketnoi") {
      assert.equal(get("Laptop").visible, value > 2);
      assert.equal(get("USB-A_micro-USB").visible, value > 3);
      if (value >= 2) assert.equal(get("microbit-V2").position.z, 0);
      if (value === 4) {
        const [a, b] = get("USB-A_micro-USB").children;
        assert.equal(a.position.z, -3.99);
        assert.equal(b.position.x, 2.5);
      }
    }
    wires.forEach((wire, i) => {
      assert.equal(wire.visible, value > i);
      const geometry = wire.children[0].geometry;
      if (value >= i + 1)
        assert.equal(geometry.drawRange.count, geometry.index.count);
      if (value <= i) assert.equal(geometry.drawRange.count, 0);
    });
  }
  for (const time of [0, 10, 15, 25]) {
    simulate(true, lesson.id === "sieum" ? 30 : 1, time, false);
    if (lesson.id === "den") {
      const lights = ["00ad61", "ffbe06", "e51a2b"].map(
        (hex) => get("Traffic-LED_mat" + hex).material.emissive.getHex() > 0,
      );
      assert.equal(lights.filter(Boolean).length, 1);
      assert(lights[time === 10 ? 1 : time === 15 ? 2 : 0]);
    }
  }
  simulate(false, 0, 0, true);
  console.log(lesson.id, last + 1, "steps OK");
  disposeAssembly(model);
}
