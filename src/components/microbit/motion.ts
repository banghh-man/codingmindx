import * as T from "three";
import { laptopOffset } from "./lessons";

const { smoothstep, lerp } = T.MathUtils;
export function assemblyMotion(model: T.Group) {
  const board = model.getObjectByName("microbit-V2")!;
  const laptop = model.getObjectByName("Laptop");
  const usb = model.getObjectByName("USB-A_micro-USB");
  const plugs = usb?.children.map((part) => ({
    part,
    origin: part.position.clone(),
  }));
  const tube = usb?.children.find(
    (m) => m instanceof T.Mesh && m.geometry instanceof T.TubeGeometry,
  ) as T.Mesh<T.TubeGeometry> | undefined;
  const cableMaterials = new Map<T.Material, T.MeshStandardMaterial>();
  for (const part of usb?.children ?? []) {
    if (!(part instanceof T.Mesh)) continue;
    let material = cableMaterials.get(part.material);
    if (!material) {
      material = (part.material as T.MeshStandardMaterial).clone();
      material.transparent = true;
      cableMaterials.set(part.material, material);
    }
    part.material = material;
  }
  const original = tube?.geometry.attributes.position.clone();
  const wires = model.children.filter((g) => g.name.startsWith("Wire_"));
  return (value: number) => {
    if (laptop && usb && plugs && tube && original) {
      board.position.z =
        lerp(-2.6, -1.05, smoothstep(value, 0, 1)) +
        1.05 * smoothstep(value, 1, 2);
      const reveal = smoothstep(value, 2, 3);
      laptop.visible = reveal > 0;
      laptop.position.x = laptopOffset + 13 * (1 - reveal);
      usb.visible = value > 3;
      if (!usb.visible) return;
      const dz = -1.16 * (1 - smoothstep(value, 3.1, 3.56)),
        dx = -1.05 * (1 - smoothstep(value, 3.52, 4));
      for (const material of cableMaterials.values())
        material.opacity = smoothstep(value, 3, 3.19);
      const lift = 1.6 * (1 - smoothstep(value, 3, 3.28));
      for (const { part, origin } of plugs) {
        if (part === tube) continue;
        part.position.copy(origin);
        part.position.y += lift;
        if (origin.x < 0) part.position.z += dz;
        else part.position.x += dx;
      }
      const pos = tube.geometry.attributes.position;
      const { radialSegments, tubularSegments } = tube.geometry.parameters;
      for (let i = 0; i < pos.count; i++) {
        const u = Math.floor(i / (radialSegments + 1)) / tubularSegments;
        pos.setXYZ(
          i,
          original.getX(i) + dx * smoothstep(u, 0.55, 1),
          original.getY(i) + lift,
          original.getZ(i) + dz * (1 - smoothstep(u, 0, 0.5)),
        );
      }
      pos.needsUpdate = true;
      tube.frustumCulled = false;
      return;
    }
    for (const group of wires) {
      const n = Number(group.name.slice(5));
      const fraction = smoothstep(value, n - 1, n);
      group.visible = fraction > 0;
      const cable = group.children[0] as T.Mesh<T.TubeGeometry>;
      const { tubularSegments, radialSegments, path } =
        cable.geometry.parameters;
      cable.geometry.setDrawRange(
        0,
        Math.floor(tubularSegments * fraction) * radialSegments * 6,
      );
      const offset = path.getPointAt(fraction).sub(path.getPointAt(1));
      for (const plug of group.children) {
        if (plug.name !== "EndPlug") continue;
        plug.userData.origin ??= plug.position.clone();
        plug.position.copy(plug.userData.origin).add(offset);
        plug.visible = fraction > 0.06;
      }
    }
  };
}

const icons = [
  "0101011111111110111000100",
  "0000001010000001000101110",
  "0111010001100011000101110",
  "0010001100001000010001110",
];
export function simulation(model: T.Group, id: string) {
  const fx = new T.Group();
  model.add(fx);
  const pixels = new T.InstancedMesh(
    new T.BoxGeometry(0.118, 0.016, 0.16),
    new T.MeshBasicMaterial({ color: 0xff1746 }),
    25,
  );
  fx.add(pixels);
  let previous = -1;
  function display(index: number) {
    if (index === previous) return;
    previous = index;
    pixels.count = 0;
    for (let i = 0; i < 25; i++)
      if (icons[index]?.[i] === "1")
        pixels.setMatrixAt(
          pixels.count++,
          new T.Matrix4().makeTranslation(
            -3 + ((i % 5) - 2) * 0.4,
            0.847,
            -1.265 + (Math.floor(i / 5) - 2) * 0.382,
          ),
        );
    pixels.instanceMatrix.needsUpdate = true;
    pixels.computeBoundingSphere();
  }
  pixels.count = 0;
  const lamps = ["e51a2b", "ffbe06", "00ad61"].map((hex) => {
    const m = model.getObjectByName("Traffic-LED_mat" + hex) as T.Mesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >;
    if (!m) return;
    m.material = m.material.clone();
    return { mat: m.material, color: new T.Color("#" + hex) };
  });
  const sonar = id === "sieum";
  const rain = id === "mua";
  const effects = Array.from({ length: rain ? 2 : 3 }, () => {
    const m = new T.Mesh(
      rain
        ? new T.SphereGeometry(0.21)
        : new T.TorusGeometry(0.42, 0.043, 8, 40),
      new T.MeshBasicMaterial({
        color: id === "hongngoai" ? 0xf12545 : 0x079dec,
        transparent: true,
        opacity: 0.84,
      }),
    );
    fx.add(m);
    if (sonar) m.rotation.x = Math.PI / 2;
    return m;
  });
  const wall = new T.Mesh(
    new T.BoxGeometry(4.5, 0.07, 1.85),
    new T.MeshStandardMaterial({
      color: 0x3692d3,
      transparent: true,
      opacity: 0.4,
    }),
  );
  if (sonar) fx.add(wall);
  else {
    wall.geometry.dispose();
    wall.material.dispose();
  }
  return (active: boolean, input: number, time: number, reduced: boolean) => {
    fx.visible = active;
    const phase = time % 25;
    const light = phase < 10 ? 2 : phase < 15 ? 1 : 0;
    lamps.forEach((lamp, i) => {
      if (!lamp) return;
      const on = active && i === light;
      lamp.mat.color.copy(lamp.color).multiplyScalar(!active || on ? 1 : 0.11);
      lamp.mat.emissive.copy(lamp.color).multiplyScalar(on ? 1.3 : 0);
    });
    if (!active) return;
    const height = 1.4 + input * 0.085;
    wall.position.set(3.06, 1.55 + height, -1.42);
    display(
      id === "ketnoi"
        ? input
        : rain || id === "hongngoai"
          ? input
            ? 2
            : 3
          : -1,
    );
    effects.forEach((m, i) => {
      m.visible = sonar || (!!input && (rain || id === "hongngoai"));
      if (!m.visible) return;
      const t = ((reduced ? 0.12 : time * 1.2) + i / 3) % 1;
      if (rain) {
        const drop = reduced ? 1 : smoothstep(time, i * 0.32, i * 0.32 + 0.56);
        m.position.set(3.05 + i, 0.43 + 2 * (1 - drop), -2.88 + i * 0.83);
        m.scale.set(1.1, 1.4 - drop, 1.1);
      } else if (sonar) {
        m.position.set(
          t < 0.5 ? 1.76 : 4.36,
          1.55 + height * (1 - Math.abs(2 * t - 1)),
          -1.42,
        );
        m.material.color.setHex(t < 0.5 ? 0x078be6 : 0x009970);
        m.scale.setScalar(1.2 + t * 0.6);
      } else {
        m.position.set(3.15, 0.48, -4.4 + t * 1.8);
        m.scale.setScalar(1.25 - t * 0.7);
      }
    });
  };
}
