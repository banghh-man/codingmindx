import { registerHooks } from "node:module";
import { writeFileSync } from "node:fs";
import * as T from "three";
import { zipSync, strToU8 } from "three/addons/libs/fflate.module.js";

// Run from the repository root with Node 22.15+ and --experimental-strip-types.
registerHooks({
  resolve(id, ctx, next) {
    return next(
      id === "./lessons" && ctx.parentURL?.endsWith("/microbit/scene.ts")
        ? "./lessons.ts"
        : id,
      ctx,
    );
  },
});
const { createAssembly } = await import("../src/components/microbit/scene.ts");
const { lessons } = await import("../src/components/microbit/lessons.ts");
const intro = createAssembly(
  { id: "ketnoi", steps: [{}, {}, { ports: { connected: true } }] },
  2,
  true,
);
const glyphs = {
  0: "75557",
  1: "26227",
  2: "71747",
  3: "71717",
  4: "55711",
  5: "74717",
  6: "74757",
  7: "71111",
  8: "75757",
  9: "75717",
  A: "25755",
  B: "65656",
  D: "65556",
  G: "34553",
  I: "72227",
  M: "57755",
  N: "57775",
  O: "75557",
  R: "65655",
  T: "72222",
  V: "55552",
  C: "34443",
  U: "55557",
  " ": "00000",
  ".": "00002",
  ":": "02020",
  "-": "00700",
  H: "55755",
  E: "74647",
  S: "74717",
  Y: "55222",
};
function lettering(group) {
  for (const { s, x, y, z, w, d, color, back } of group.userData.labels ?? []) {
    const pitch = Math.min(w / (4 * s.length - 1), d / 5);
    Array.from(s.toUpperCase()).forEach((c, i) => {
      const pattern = glyphs[c];
      if (!pattern) throw Error(c);
      Array.from(pattern).forEach((bits, j) => {
        for (let k = 0; k < 3; k++)
          if (+bits & (4 >> k)) {
            const m = new T.Mesh(
              new T.BoxGeometry(pitch * 1.01, 0.006, (d / 5) * 1.01),
              new T.MeshBasicMaterial({ color }),
            );
            m.name = "Labels";
            m.position.set(
              x + (4 * i + k - 2 * s.length + 1) * pitch,
              y + (back ? -0.004 : 0.004),
              z + ((back ? -1 : 1) * (j - 2) * d) / 5,
            );
            group.add(m);
          }
      });
    });
  }
}
const names = {
  161923: "Board",
  131621: "PCB",
  "272a33": "Socket",
  ffca11: "Signal",
  d61423: "VCC",
  "16181c": "GND",
  "0071c8": "Switch",
  e4b453: "Gold",
  d20d53: "Artwork",
  e4cf9e: "LED",
  b1bdcb: "Steel",
  "146adb": "Cable",
  434954: "Keys",
};
function exportKit(root, filename) {
  let obj = "mtllib kit.mtl\n",
    mtl = "",
    base = 1;
  const mats = new Set();
  for (const group of root.children) {
    lettering(group);
    const parts = new Map();
    for (const m of group.children) {
      const { x, y, z } = m.position;
      let hex = m.material.color.getHexString();
      let tag = m.name || names[hex] || "Detail";
      if (!m.name && group.name === "microbit-V2") {
        if (Math.abs(z + 1.34) < 0.33 && Math.abs(x + 3) > 1.6)
          tag = x < -3 ? "Button_A" : "Button_B";
        if (hex === "e4cf9e") {
          tag =
            "LED_" +
            Math.round((x + 3) / 0.4 + 3) +
            "_" +
            Math.round((z + 1.265) / 0.382 + 3);
          hex = "ff3854";
        }
        if (z < -3 && Math.abs(x + 3) < 0.65) tag = "USB";
      }
      if (
        !m.name &&
        group.name === "IObit-V2" &&
        hex === "e4b453" &&
        y === 0.74
      )
        tag = "Pin_" + Math.round((x + 5.538) / 0.254);
      const key = group.name + "_" + tag + "_" + hex;
      if (!parts.has(key)) parts.set(key, []);
      parts.get(key).push(m);
    }
    console.log(group.name, parts.size, group.userData.labels?.length);
    for (const [name, meshes] of parts) {
      const hex = name.slice(-6);
      if (!mats.has(hex)) {
        const rgb = hex
          .match(/../g)
          .map((v) => (parseInt(v, 16) / 255).toFixed(5))
          .join(" ");
        mtl +=
          "newmtl c" +
          hex +
          "\nKa " +
          rgb +
          "\nKd " +
          rgb +
          "\nKs 0.15 0.15 0.15\nNs 20\nd 1\nillum 2\n\n";
        mats.add(hex);
      }
      obj += "o " + name + "\nusemtl c" + hex + "\n";
      const verts = new Map(),
        faces = [];
      for (const m of meshes) {
        m.updateWorldMatrix(true, false);
        const geom = m.geometry,
          pos = geom.attributes.position,
          v = new T.Vector3();
        const idx = [];
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i)
            .applyMatrix4(m.matrixWorld)
            .multiplyScalar(10);
          const key = [v.x, v.y, v.z].map((n) => +n.toFixed(4)).join(" ");
          if (!verts.has(key)) verts.set(key, base++);
          idx.push(verts.get(key));
        }
        const indices = geom.index
          ? Array.from(geom.index.array, (i) => idx[i])
          : idx;
        for (let i = 0; i < indices.length; i += 3) {
          const a = indices.slice(i, i + 3);
          if (new Set(a).size === 3) faces.push("f " + a.join(" "));
        }
      }
      obj +=
        Array.from(verts.keys(), (k) => "v " + k + "\n").join("") +
        faces.join("\n") +
        "\n";
    }
  }
  if (/NaN|undefined/.test(obj)) throw Error("Invalid geometry");
  writeFileSync(
    filename,
    zipSync({ "kit.obj": strToU8(obj), "kit.mtl": strToU8(mtl) }),
  );
  console.log("materials", mats.size, "vertices", base - 1);
}

exportKit(intro, "cad/microbit-kit.zip");
const guide = [
  "# Cadasio · Bài 02–05",
  "Khi nhập ZIP, tắt Centre Components và Merge Multibody parts. Chọn Glossy và góc nhìn từ trên. Bật Overlay Default, Autostart và chuyển động tiến/lùi. Giữ nguyên vị trí các bo. Mỗi Wire_N gồm dây và hai đầu cắm. Chọn cả nhóm theo tiền tố, ẩn tất cả dây ở bước đầu rồi hiện dần, giữ lại dây đã nối. Ở bước cuối lấy toàn cảnh để đối chiếu. Các vị trí chỉ là minh họa.",
];
for (const [i, lesson] of lessons.entries()) {
  if (!i) continue;
  const name = "0" + (i + 1) + "-" + lesson.id;
  const root = createAssembly(lesson, lesson.steps.length - 1, true);
  exportKit(root, "cad/" + name + ".zip");
  guide.push("## " + name + " · " + lesson.name, lesson.caution);
  for (const [index, step] of lesson.steps.entries()) {
    const wire = step.wire;
    guide.push(
      "### " + (index + 1) + ". " + step.title,
      wire
        ? "Hiện Wire_" +
            index +
            "_ · " +
            wire.color +
            " · " +
            wire.from +
            " → " +
            wire.to
        : "Toàn cảnh",
      step.text,
      step.check,
    );
  }
}
writeFileSync("cad/huong-dan.md", guide.join("\n\n") + "\n");
