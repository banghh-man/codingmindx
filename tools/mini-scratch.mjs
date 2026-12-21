// Run from the project root with node tools/mini-scratch.mjs
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { zipSync, strToU8 } from "three/addons/libs/fflate.module.js";
import assert from "node:assert/strict";

function project(number, title, help, states, build) {
  const blocks = {},
    variables = {},
    assets = {},
    monitors = [];
  const costumes = states.map((name, i) => {
    const lights =
      number === "04"
        ? ["#22c55e", "#ffbe20", "#ef4444"]
            .map(
              (c, k) =>
                '<circle cx="' +
                (180 + 60 * k) +
                '" cy="225" r="21" fill="' +
                (i === k ? c : "#d6d7db") +
                '"/>',
            )
            .join("")
        : "";
    const data =
      strToU8(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
 <rect width="480" height="360" fill="#831d20"/><rect x="16" y="16" width="448" height="328" rx="18" fill="#fff9f7"/>
 <g text-anchor="middle" font-family="Cambria, Georgia, serif" fill="#841e21"><text x="240" y="93" font-size="20">MindX · ${title}</text>
 <text x="240" y="173" font-weight="bold" font-size="32">${name}</text>${lights}
 ${help.map((line, j) => '<text x="240" y="' + (275 + j * 24) + '" font-size="16">' + line + "</text>").join("")}</g></svg>`);
    const assetId = createHash("md5").update(data).digest("hex");
    const md5ext = assetId + ".svg";
    assets[md5ext] = data;
    return {
      name,
      assetId,
      md5ext,
      dataFormat: "svg",
      bitmapResolution: 1,
      rotationCenterX: 240,
      rotationCenterY: 180,
    };
  });
  let count = 0,
    script = 0;
  function block(opcode, inputs = {}, fields = {}, shadow = false) {
    const id = "b" + ++count;
    blocks[id] = {
      opcode,
      inputs,
      fields,
      next: null,
      parent: null,
      shadow,
      topLevel: false,
    };
    for (const [, child] of Object.values(inputs))
      if (typeof child === "string") blocks[child].parent = id;
    return id;
  }
  function chain(ids) {
    ids.forEach((id, i) => {
      if (i) {
        blocks[id].parent = ids[i - 1];
        blocks[ids[i - 1]].next = id;
      }
    });
    return ids[0];
  }
  function on(k, ...body) {
    const id = k
      ? block("event_whenkeypressed", {}, { KEY_OPTION: [k, null] })
      : block("event_whenflagclicked");
    Object.assign(blocks[id], {
      topLevel: true,
      x: 40 + 480 * (script % 2),
      y: 40 + 620 * Math.floor(script++ / 2),
    });
    chain([id, ...body]);
  }
  const arg = (v) =>
    typeof v === "object"
      ? [3, v.id, [10, ""]]
      : [1, [typeof v === "number" ? 4 : 10, String(v)]];
  function variable(name, value = 0) {
    const id = "v" + monitors.length;
    variables[id] = [name, value];
    monitors.push({
      id,
      mode: "default",
      opcode: "data_variable",
      params: { VARIABLE: name },
      spriteName: null,
      value,
      width: 0,
      height: 0,
      x: 22 + 145 * monitors.length,
      y: 26,
      visible: true,
      sliderMin: 0,
      sliderMax: 100,
      isDiscrete: true,
    });
    return {
      read: () => ({ id: [12, name, id] }),
      set: (v) =>
        block(
          "data_setvariableto",
          { VALUE: arg(v) },
          { VARIABLE: [name, id] },
        ),
      add: (v) =>
        block(
          "data_changevariableby",
          { VALUE: arg(v) },
          { VARIABLE: [name, id] },
        ),
    };
  }
  const show = (i) =>
    block("looks_switchbackdropto", {
      BACKDROP: [
        1,
        block("looks_backdrops", {}, { BACKDROP: [states[i], null] }, true),
      ],
    });
  const wait = (n) => block("control_wait", { DURATION: arg(n) });
  const eq = (a, b) =>
    block("operator_equals", { OPERAND1: arg(a), OPERAND2: arg(b) });
  const branch = (test, yes, no) =>
    block(no ? "control_if_else" : "control_if", {
      CONDITION: [2, test],
      SUBSTACK: [2, chain(yes)],
      ...(no ? { SUBSTACK2: [2, chain(no)] } : {}),
    });
  build({ on, show, wait, variable, branch, eq, block, chain, arg });
  for (const [id, b] of Object.entries(blocks)) {
    assert.equal(b.topLevel, b.parent === null);
    if (b.next) assert.equal(blocks[b.next].parent, id);
    for (const [, child] of Object.values(b.inputs))
      if (typeof child === "string") assert.equal(blocks[child].parent, id);
  }
  const stage = {
    isStage: true,
    name: "Stage",
    variables,
    lists: {},
    broadcasts: {},
    blocks,
    comments: {},
    currentCostume: 0,
    costumes,
    sounds: [],
    volume: 100,
    layerOrder: 0,
    tempo: 60,
    videoTransparency: 50,
    videoState: "on",
    textToSpeechLanguage: null,
  };
  assets["project.json"] = strToU8(
    JSON.stringify({
      targets: [stage],
      monitors,
      extensions: [],
      meta: { semver: "3.0.0", vm: "0.2.0", agent: "MindX" },
    }),
  );
  writeFileSync("public/microbit/mini-" + number + ".sb3", zipSync(assets));
}
project(
  "01",
  "Thẻ tên thông minh",
  ["A · Xem sở thích     B · Xem tên"],
  ["AN", "Em thích robot"],
  ({ on, show }) => {
    on("", show(0));
    on("a", show(1));
    on("b", show(0));
  },
);
project(
  "02",
  "Máy chơi game mini",
  ["A · Bắt đầu     B · Ghi điểm", "Ghi thật nhiều điểm trong 30 giây!"],
  ["Chơi thôi!", "Bấm B thật nhanh", "Hết giờ!"],
  ({ on, show, wait, variable, branch, eq }) => {
    const points = variable("Điểm"),
      run = variable("Đang chơi");
    on("", points.set(0), run.set(0), show(0));
    on(
      "a",
      branch(eq(run.read(), 0), [
        points.set(0),
        run.set(1),
        show(1),
        wait(30),
        run.set(0),
        show(2),
      ]),
    );
    on("b", branch(eq(run.read(), 1), [points.add(1)]));
  },
);
project(
  "03",
  "Trạm thời tiết",
  [
    "↑ ↓ · Đổi nhiệt độ     → · Xoay la bàn",
    "A · Nhiệt độ     B · Hướng     L · Mức cao nhất",
  ],
  ["Nhiệt độ (°C)", "Bắc", "Đông", "Nam", "Tây", "Cao nhất (°C)"],
  ({ on, show, variable, branch, eq, block, arg }) => {
    const temp = variable("Nhiệt độ", 25),
      max = variable("Cao nhất", 25),
      dir = variable("Góc");
    on("", temp.set(25), max.set(25), dir.set(0), show(0));
    on(
      "up arrow",
      temp.add(1),
      branch(
        block("operator_gt", {
          OPERAND1: arg(temp.read()),
          OPERAND2: arg(max.read()),
        }),
        [max.set(temp.read())],
      ),
      show(0),
    );
    on("down arrow", temp.add(-1), show(0));
    on(
      "right arrow",
      dir.add(90),
      branch(eq(dir.read(), 360), [dir.set(0)]),
      show(0),
    );
    on("a", show(0));
    on("l", show(5));
    on(
      "b",
      ...[0, 90, 180, 270].map((n, i) =>
        branch(eq(dir.read(), n), [show(i + 1)]),
      ),
    );
  },
);
project(
  "04",
  "Ngã tư thông minh",
  ["Xanh 6 giây · Vàng 3 giây · Đỏ 6 giây", "Bấm cờ xanh để chạy chu kỳ."],
  ["Xanh", "Vàng", "Đỏ"],
  ({ on, block, chain, show, wait }) => {
    on(
      "",
      block("control_forever", {
        SUBSTACK: [
          2,
          chain([show(0), wait(6), show(1), wait(3), show(2), wait(6)]),
        ],
      }),
    );
  },
);
project(
  "06",
  "Két sắt điện tử",
  [
    "Nhập ba phím A hoặc B · Mã đúng là ABA",
    "Sai 3 lần sẽ khóa trong 10 giây.",
  ],
  ["Nhập mã", "Đã mở", "Sai mã", "Khóa 10 giây"],
  ({ on, variable, show, branch, eq, block, arg, wait }) => {
    const code = variable("Mã", ""),
      errors = variable("Sai"),
      locked = variable("Khóa");
    on("", code.set(""), errors.set(0), locked.set(0), show(0));
    for (const k of ["a", "b"])
      on(
        k,
        branch(eq(locked.read(), 0), [
          show(0),
          code.set({
            id: block("operator_join", {
              STRING1: arg(code.read()),
              STRING2: arg(k),
            }),
          }),
          branch(
            eq(
              { id: block("operator_length", { STRING: arg(code.read()) }) },
              3,
            ),
            [
              branch(
                eq(code.read(), "aba"),
                [code.set(""), errors.set(0), show(1)],
                [
                  code.set(""),
                  errors.add(1),
                  show(2),
                  branch(eq(errors.read(), 3), [
                    locked.set(1),
                    show(3),
                    wait(10),
                    errors.set(0),
                    locked.set(0),
                    show(0),
                  ]),
                ],
              ),
            ],
          ),
        ]),
      );
  },
);
project(
  "07",
  "Bãi đỗ xe",
  [
    "A · Xe vào (5 cm)     B · Xe ra (20 cm)",
    "Mỗi lượt xe vào chỉ được tính một lần.",
  ],
  ["Xanh · Còn trống", "Đỏ · Đã có xe"],
  ({ on, variable, show, branch, eq }) => {
    const cars = variable("Lượt xe"),
      distance = variable("cm", 20);
    on("", cars.set(0), distance.set(20), show(0));
    on(
      "a",
      branch(eq(distance.read(), 20), [cars.add(1), distance.set(5), show(1)]),
    );
    on("b", distance.set(20), show(0));
  },
);
project(
  "08",
  "Nhà thông minh",
  ["A · Gần / xa     B · Mưa / khô", "→ · Yêu cầu mở     ← · Đóng"],
  ["Cửa đóng", "Cửa mở", "Đóng vì mưa"],
  ({ on, variable, show, branch, eq }) => {
    const near = variable("Ở gần"),
      rain = variable("Mưa");
    const closed = () => branch(eq(rain.read(), 1), [show(2)], [show(0)]);
    on("", near.set(0), rain.set(0), show(0));
    on("a", branch(eq(near.read(), 1), [near.set(0)], [near.set(1)]), closed());
    on("b", branch(eq(rain.read(), 1), [rain.set(0)], [rain.set(1)]), closed());
    on("left arrow", closed());
    on(
      "right arrow",
      branch(
        eq(rain.read(), 1),
        [show(2)],
        [branch(eq(near.read(), 1), [show(1)], [show(0)])],
      ),
    );
  },
);
