import * as B from "blockly/core";
import { gpio } from "./circuit";

export const groups = [
  ["Chuyển động", "#4C97FF", "walk spin"],
  [
    "Hiển thị",
    "#9966FF",
    "say log matrix digit scroll pixel toggle erase pattern",
  ],
  ["Âm thanh", "#CF63CF", "sound note mute volume"],
  ["Sự kiện", "#FFBF00", "flag button trigger receive broadcast"],
  [
    "Điều khiển",
    "#FFAB19",
    "wait repeat forever if ifelse when waitfor while stop delay times",
  ],
  ["Cảm biến", "#5CB1D6", "key sensor distance environment timer resetTimer"],
  [
    "Các phép toán",
    "#59C059",
    "arithmetic random compare logic not join letter length contains round math number text",
  ],
  [
    "Các biến số",
    "#FF8C1A",
    "variable set change monitor list add remove replace item count clearlist",
  ],
  ["Khối của tôi", "#FF6680", "define call"],
  [
    "micro:bit",
    "#0FBD8C",
    "servo magnetic lamp write level pulse read pin until matrix pixel erase digit key sensor distance button pattern toggle scroll environment",
  ],
];
const field = (name: string, text: string) => ({
  type: "field_input",
  name,
  text,
});
const menu = (name: string, choices: string[]) => ({
  type: "field_dropdown",
  name,
  options: choices.map((c) => [c, c]),
});
const port = menu("PORT", gpio);
const sensor = menu("SENSOR", ["mưa", "hồng ngoại", "vật gần"]);
const body = { type: "input_statement", name: "BODY" };
const value = (name: string) => ({ type: "input_value", name });
const rowLabel = { type: "input_dummy" };
const check = { ...value("TEST"), check: "Boolean" };
const x = value("X"),
  y = value("Y"),
  variable = field("NAME", "điểm"),
  list = field("NAME", "dãy"),
  message = field("NAME", "bắt đầu");
type Spec = [
  string,
  string,
  unknown[]?,
  ("Boolean" | "Number" | "String" | "hat")?,
  (number | string)[]?,
];
const specs: Spec[] = [
  ["servo", "xoay servo %1 đến %2 độ", [port, x], undefined, [90]],
  ["magnetic", "độ mạnh từ trường (µT)", [], "Number"],
  ["trigger", "khi phát hiện %1", [sensor], "hat"],
  ["receive", "khi nhận %1", [message], "hat"],
  ["broadcast", "phát tin %1", [message]],
  ["delay", "đợi %1 giây", [x], undefined, [1]],
  ["times", "lặp %1 lần %2 %3", [x, rowLabel, body], undefined, [10]],
  [
    "ifelse",
    "nếu %1 thì %2 %3 nếu không %4 %5",
    [check, rowLabel, body, rowLabel, { ...body, name: "ELSE" }],
  ],
  ["if", "nếu %1 thì %2 %3", [check, rowLabel, body]],
  ["waitfor", "đợi đến khi %1", [check]],
  ["while", "lặp đến khi %1 %2", [check, body]],
  ["stop", "dừng %1", [menu("STOP", ["tất cả", "kịch bản này"])]],
  ["key", "nút %1 đang nhấn?", [menu("KEY", ["A", "B", "A+B"])], "Boolean"],
  ["sensor", "phát hiện %1 ?", [sensor], "Boolean"],
  ["distance", "khoảng cách (cm)", [], "Number"],
  [
    "environment",
    "%1",
    [menu("METRIC", ["nhiệt độ (°C)", "ánh sáng", "hướng (°)"])],
    "Number",
  ],
  ["timer", "đồng hồ (giây)", [], "Number"],
  ["resetTimer", "đặt lại đồng hồ"],
  ["number", "%1", [{ type: "field_number", name: "N", value: 1 }], "Number"],
  ["text", "%1", [field("TEXT", "Xin chào")], "String"],
  [
    "arithmetic",
    "%1 %2 %3",
    [x, menu("OP", ["+", "−", "×", "÷", "mod", "^"]), y],
    "Number",
    [1, 2],
  ],
  ["random", "ngẫu nhiên từ %1 đến %2", [x, y], "Number", [1, 10]],
  [
    "compare",
    "%1 %2 %3",
    [x, menu("OP", ["=", "<", ">", "≤", "≥", "≠"]), y],
    "Boolean",
    [1, 2],
  ],
  [
    "logic",
    "%1 %2 %3",
    [
      { ...x, check: "Boolean" },
      menu("OP", ["và", "hoặc"]),
      { ...y, check: "Boolean" },
    ],
    "Boolean",
  ],
  ["not", "không %1", [check], "Boolean"],
  [
    "math",
    "%1 của %2",
    [
      menu("OP", [
        "trị tuyệt đối",
        "căn bậc hai",
        "làm tròn xuống",
        "làm tròn lên",
        "sin",
        "cos",
      ]),
      x,
    ],
    "Number",
    [9],
  ],
  ["round", "làm tròn %1", [x], "Number", [2.5]],
  ["join", "nối %1 và %2", [x, y], "String", ["Xin", " chào"]],
  ["letter", "ký tự thứ %1 của %2", [x, y], "String", [1, "MindX"]],
  ["length", "độ dài %1", [x], "Number", ["MindX"]],
  ["contains", "%1 chứa %2 ?", [x, y], "Boolean", ["MindX", "X"]],
  ["variable", "giá trị %1", [variable], "Number"],
  ["set", "đặt %1 thành %2", [variable, x], undefined, [0]],
  ["change", "thay đổi %1 một lượng %2", [variable, x], undefined, [1]],
  ["monitor", "hiện biến %1", [variable]],
  ["list", "danh sách %1", [list], "String"],
  ["add", "thêm %1 vào %2", [x, list], undefined, [1]],
  ["remove", "xóa thứ %1 khỏi %2", [x, list], undefined, [1]],
  ["replace", "đổi thứ %1 của %2 thành %3", [x, list, y], undefined, [1, 2]],
  ["item", "phần tử %1 của %2", [x, list], "String", [1]],
  ["count", "số phần tử %1", [list], "Number"],
  ["clearlist", "xóa hết %1", [list]],
  ["note", "phát %1 Hz trong %2 giây", [x, y], undefined, [440, 0.5]],
  ["sound", "phát âm %1", [menu("SOUND", ["ting", "bíp", "trầm"])]],
  ["volume", "âm lượng %1 phần trăm", [x], undefined, [50]],
  ["mute", "ngừng âm thanh"],
  ["scroll", "chạy chữ %1 trên LED", [x], undefined, ["Xin chào!"]],
  ["digit", "hiện chữ số %1", [x], undefined, [5]],
  [
    "pixel",
    "LED x %1 y %2 %3",
    [x, y, menu("ON", ["bật", "tắt"])],
    undefined,
    [2, 2],
  ],
  ["toggle", "đảo LED x %1 y %2", [x, y], undefined, [2, 2]],
  ["erase", "xóa LED 5 × 5"],
  ["log", "hiện giá trị %1", [x], undefined, ["Xin chào!"]],
  [
    "pattern",
    "vẽ LED %1 %2 %3 %4 %5 %6 %7 %8 %9 %10 %11 %12 %13 %14 %15 %16 %17 %18 %19 %20 %21 %22 %23 %24 %25 %26 %27 %28 %29 %30",
    Array.from({ length: 30 }, (_, i) =>
      i % 6 === 0
        ? { type: "input_dummy" }
        : {
            type: "field_checkbox",
            name: "L" + (i - 1 - Math.floor(i / 6)),
            checked: false,
          },
    ),
  ],
  ["define", "định nghĩa %1", [field("NAME", "nhấp nháy")], "hat"],
  ["call", "chạy khối %1", [field("NAME", "nhấp nháy")]],
  ["level", "ghi %1 giá trị %2", [port, x], undefined, [1]],
  ["pulse", "bật %1 trong %2 giây", [port, x], undefined, [1]],
  ["pin", "chân %1 đang bật?", [port], "Boolean"],
];
export const colorOf = (type: string) =>
  groups.find((g) => g[2].split(" ").includes(type))?.[1] ?? "#548ae3";
export function register() {
  if (B.Blocks.mind_number) return;
  B.Extensions.register("mind_start_hat", function (this: B.Block) {
    this.hat = "cap";
  });
  B.common.defineBlocksWithJsonArray(
    specs.map(([type, message0, args0 = [], output]) => ({
      type: "mind_" + type,
      message0,
      args0,
      colour: colorOf(type),
      inputsInline: type !== "pattern",
      ...(output === "hat"
        ? { extensions: ["mind_start_hat"], nextStatement: null }
        : output
          ? { output }
          : {
              previousStatement: null,
              ...(type === "stop" ? {} : { nextStatement: null }),
            }),
    })),
  );
}
export const makeGroups = [
  [
    "Cơ bản",
    "#1e72e8",
    "start continuous matrix pattern digit scroll erase pause",
  ],
  [
    "Đầu vào",
    "#bd35ac",
    "button key sensor distance environment timer resetTimer",
  ],
  ["Nhạc", "#cb315c", "sound note mute volume"],
  ["LED", "#5842bf", "pixel toggle pattern erase matrix"],
  ["Vòng lặp", "#168551", "repeat times while waitfor pause stop"],
  ["Logic", "#247c98", "if ifelse when compare logic not"],
  ["Biến", "#c93752", groups[7][2]],
  ["Toán học", "#784bc1", groups[6][2]],
  ["Chân", "#986224", "write level pulse pin read until lamp servo magnetic"],
  ["Hàm", "#415682", "define call"],
  [
    "Nâng cao",
    "#414954",
    "log say trigger broadcast receive wait delay walk spin",
  ],
];
export function palette(index: number, categories = groups) {
  return {
    kind: "flyoutToolbox",
    contents: [
      { kind: "label", text: categories[index][0] },
      ...categories[index][2].split(" ").map((name) => {
        const defaults = specs.find((s) => s[0] === name)?.[4] ?? [];
        const inputs = Object.fromEntries(
          defaults.map((v, i) => [
            i ? "Y" : "X",
            {
              shadow:
                typeof v === "number"
                  ? { type: "mind_number", fields: { N: v } }
                  : { type: "mind_text", fields: { TEXT: v } },
            },
          ]),
        );
        return { kind: "block", type: "mind_" + name, inputs };
      }),
    ],
  };
}
