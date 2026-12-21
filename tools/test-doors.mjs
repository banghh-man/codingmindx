// node --experimental-strip-types tools/test-doors.mjs
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
registerHooks({
  resolve(id, context, next) {
    return next(
      ["./lessons", "./circuit", "./pixels"].includes(id) ? id + ".ts" : id,
      context,
    );
  },
});
const { initialBoard, starterCode } =
  await import("../src/components/microbit/workshop.ts");
const { simulate } =
  await import("../src/components/microbit/pxt-simulator.ts");
const { evaluate, snap, servoAngle } =
  await import("../src/components/microbit/circuit.ts");
const turn = { 2: { pins: [], display: "", servos: { P2: 90 } } };
for (const id of ["06", "07", "08"]) {
  const board = initialBoard(id);
  const result = evaluate(board, turn);
  assert.deepEqual(result.faults, {});
  assert.equal(result.angles[4], 90);
  assert.equal(evaluate(board, {}).angles[4], 0);
  for (const wire of board.links.filter(
    (link) =>
      link.includes("4:SIG") ||
      link.includes("4:GND") ||
      link.includes("4:VCC"),
  )) {
    const disconnected = evaluate(
      { ...board, links: board.links.filter((w) => w !== wire) },
      turn,
    );
    assert.ok(disconnected.faults[4]);
    assert.equal(disconnected.angles[4], undefined);
  }
  const door = board.items.find((p) => p.kind === 8);
  const barrier = { ...door, kind: 9, id: 15, drive: undefined };
  assert.equal(snap(barrier, board.items).drive, undefined);
  assert.equal(
    snap(
      barrier,
      board.items.filter((p) => p !== door),
    ).drive,
    4,
  );
  assert.equal(snap({ ...door, x: 20 }, board.items).drive, undefined);
  if (id === "06") {
    assert.ok(result.inputs[2].magnetic < 300);
    const magnet = board.items.find((t) => t.kind === 7);
    for (const target of board.items.filter((t) => t.kind !== 7)) {
      magnet.x = target.x;
      magnet.z = target.z;
      assert.equal(
        evaluate(board, turn).inputs[2].magnetic >= 300,
        target.kind === 1,
      );
    }
    assert.equal(
      evaluate(
        { ...board, items: board.items.filter((t) => t !== magnet) },
        turn,
      ).inputs[2].magnetic,
      0,
    );
  }
  if (id === "07") {
    for (const distance of [19, 20, 21]) {
      board.items.find((t) => t.kind === 5).value = distance;
      assert.equal(evaluate(board, turn).inputs[2].P1, distance < 20);
    }
  }
}
assert.equal(servoAngle(-1), 0);
assert.equal(servoAngle(181), 180);
// Check the actual servo output, including threshold equality and removal.
globalThis.window = { setTimeout, clearTimeout };
const board = initialBoard("06");
const magnet = board.items.find((t) => t.kind === 7);
let inputs = evaluate(board, {}).inputs[2];
let angle;
const stop = simulate(
  starterCode["06"],
  () => inputs,
  (state) => {
    angle = evaluate(board, { 2: state }).angles[4];
  },
  (reason) => assert.fail(reason),
);
try {
  for (const [field, expected] of [
    [299, 0],
    [300, 90],
    [1200, 90],
    [0, 0],
  ]) {
    inputs = { ...inputs, magnetic: field };
    await new Promise((resolve) => setTimeout(resolve, 400));
    assert.equal(angle, expected);
  }
  for (const [kind, expected] of [
    [1, 90],
    [6, 0],
    [1, 90],
    [0, 0],
  ]) {
    const part = board.items.find((t) => t.kind === kind);
    Object.assign(magnet, { x: part.x, z: part.z });
    inputs = evaluate(board, {}).inputs[2];
    await new Promise((resolve) => setTimeout(resolve, 400));
    assert.equal(angle, expected);
  }
} finally {
  stop();
  delete globalThis.window;
}
console.log("Door circuits, snap, magnetic field and distance checks passed.");
