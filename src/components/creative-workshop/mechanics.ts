import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { contacts, hingeOffset } from "./circuit";

export function mechanism(kind: number) {
  const group = new T.Group();
  const pivot = new T.Group();
  pivot.name = "shaft";
  group.add(pivot);
  const metal = 0x9caabd,
    navy = 0x182d47,
    brass = 0xf5bb4a,
    white = 0xf8f6ed;
  function box(
    parent: T.Group,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.035,
  ) {
    const shape = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 1, r),
      new T.MeshStandardMaterial({ color, roughness: 0.52 }),
    );
    shape.position.set(x, y, z);
    parent.add(shape);
    return shape;
  }
  function cylinder(
    parent: T.Group,
    color: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    const shape = new T.Mesh(
      new T.CylinderGeometry(r, r, h, 24),
      new T.MeshStandardMaterial({ color, metalness: 0.2 }),
    );
    shape.position.set(x, y, z);
    parent.add(shape);
    return shape;
  }
  if (kind === 6) {
    box(group, 0x1660ba, -0.36, 0.65, 0, 1.94, 1.22, 1.06, 0.1);
    box(group, 0x204778, -0.36, 0.95, 0, 2.53, 0.16, 1.14);
    for (const x of [-1.46, 0.74])
      cylinder(group, metal, x, 1.05, 0, 0.09, 0.08);
    box(group, 0x2381de, -0.36, 1.18, 0, 1.9, 0.28, 1.04);
    cylinder(group, 0x103d78, 0, 1.35, 0, 0.46, 0.2);
    cylinder(group, white, 0, 1.5, 0, 0.23, 0.2);
    cylinder(pivot, metal, 0, 1.64, 0, 0.085, 0.1);
    box(pivot, white, 0.4, 1.59, 0, 1.12, 0.09, 0.22);
    for (let i = 0; i < 4; i++)
      cylinder(pivot, navy, 0.33 + i * 0.16, 1.64, 0, 0.04, 0.015);
    box(group, navy, 0, 0.18, 1.22, 1.78, 0.32, 0.42);
    Object.values(contacts[6]).forEach(([x, y, z], i) => {
      const path = new T.CatmullRomCurve3([
        new T.Vector3(-0.65 + i * 0.18, 0.45, 0.45),
        new T.Vector3(x, 0.2, 0.86),
        new T.Vector3(x, y, z),
      ]);
      group.add(
        new T.Mesh(
          new T.TubeGeometry(path, 10, 0.055, 7),
          new T.MeshStandardMaterial({
            color: [0x33211c, 0xdd3047, 0xffa320][i],
          }),
        ),
      );
      cylinder(group, brass, x, y, z, 0.088, 0.18);
    });
  } else if (kind === 7) {
    for (const sign of [-1, 1]) {
      box(
        group,
        sign === 1 ? 0x076dc2 : 0xd12538,
        sign * 0.56,
        0.3,
        0,
        1.12,
        0.6,
        1,
        0.06,
      );
      box(group, metal, sign * 1.12, 0.3, 0, 0.1, 0.58, 0.98);
    }
    // Pole lettering is geometry so the labels stay sharp when zooming.
    for (const x of [-0.74, -0.38])
      box(group, white, x, 0.61, 0, 0.065, 0.025, 0.53);
    box(group, white, -0.56, 0.61, 0, 0.065, 0.025, 0.63).rotation.y = 0.62;
    for (const z of [-0.23, 0, 0.23])
      box(group, white, 0.56, 0.61, z, 0.4, 0.025, 0.065);
    for (const s of [-1, 1])
      box(group, white, 0.56 + s * 0.17, 0.61, s * 0.115, 0.065, 0.025, 0.25);
  } else {
    pivot.position.set(-hingeOffset, 1.63, 0);
    if (kind === 8) {
      for (const x of [-hingeOffset, hingeOffset + 0.27]) {
        box(group, navy, x, 2.32, -0.24, 0.19, 4.6, 0.23);
        box(group, navy, x, 0.09, -0.24, 0.49, 0.18, 0.8);
      }
      box(group, navy, 0.135, 4.56, -0.24, 3.98, 0.2, 0.32);
      for (const y of [0.2, 2.53]) cylinder(pivot, brass, 0, y, 0, 0.115, 0.36);
      box(pivot, 0xb35827, 1.7, 1.4, 0, 3.33, 2.79, 0.16);
      for (const x of [0.86, 2.54]) {
        box(pivot, 0x804424, x, 1.96, 0.09, 1.44, 1.32, 0.06);
        box(pivot, 0x88c8da, x, 1.96, 0.13, 1.27, 1.16, 0.04);
        box(pivot, white, x, 1.96, 0.16, 0.06, 1.16, 0.04);
        box(pivot, 0xda8b48, x, 0.63, 0.1, 1.39, 0.94, 0.05);
      }
      box(pivot, brass, 3.06, 1.19, 0.2, 0.14, 0.45, 0.13);
      box(pivot, brass, 2.87, 1.24, 0.31, 0.49, 0.09, 0.09);
    } else {
      box(pivot, white, 1.64, 0, 0, 3.84, 0.38, 0.32);
      for (let i = 0; i < 5; i++)
        box(pivot, 0xd22b32, 0.32 + i * 0.72, 0, 0, 0.34, 0.39, 0.34);
      cylinder(pivot, navy, 0, 0, 0, 0.29, 0.44).rotation.x = Math.PI / 2;
      cylinder(pivot, brass, 0, 0, 0.24, 0.12, 0.06).rotation.x = Math.PI / 2;
    }
  }
  return { group, full: new T.Group() };
}
