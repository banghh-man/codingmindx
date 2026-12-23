import type { serialization } from "blockly/core";
type Block = serialization.blocks.State;
function block(
  name: string,
  fields: Record<string, string | number> = {},
  slots: Record<string, Block> = {},
): Block {
  return {
    type: "mind_" + name,
    fields,
    inputs: Object.fromEntries(
      Object.entries(slots).map(([key, child]) => [key, { block: child }]),
    ),
  };
}
function chain(...items: Block[]): Block {
  return items.reduceRight((next, item) => ({
    ...item,
    next: { block: next },
  }));
}
const key = (KEY: string, ...items: Block[]) =>
  chain(block("button", { KEY }), ...items);
const flag = (...items: Block[]) => chain(block("flag"), ...items);
const icon = (ICON: string) => block("matrix", { ICON });
const num = (N: number) => block("number", { N });
const read = (NAME: string) => block("variable", { NAME });
const set = (NAME: string, X: Block) => block("set", { NAME }, { X });
const compare = (X: Block, OP: string, Y: Block) =>
  block("compare", { OP }, { X, Y });
const branch = (TEST: Block, BODY: Block, ELSE: Block) =>
  block("ifelse", {}, { TEST, BODY, ELSE });
const scroll = (X: Block) => block("scroll", {}, { X });
const wait = (N: number) => block("wait", { N });
const addMod = (name: string, step: number) =>
  set(
    name,
    block(
      "arithmetic",
      { OP: "mod" },
      {
        X: block("arithmetic", { OP: "+" }, { X: read(name), Y: num(step) }),
        Y: num(5),
      },
    ),
  );
const draw = () =>
  chain(
    block("erase"),
    block("pixel", { ON: "bật" }, { X: read("x"), Y: read("y") }),
    block("pixel", { ON: "bật" }, { X: read("sao x"), Y: read("sao y") }),
  );
const door = (open: boolean) =>
  chain(
    block("servo", { PORT: "P2" }, { X: num(open ? 90 : 0) }),
    icon(open ? "yes" : "no"),
  );
export function lessonBlocks(id: string): Block[] {
  if (id === "ketnoi") return workshopBlocks("01");
  const repeated = (BODY: Block) => [flag(block("forever", {}, { BODY }))];
  if (id === "den")
    return repeated(
      chain(
        block("lamp", { PIN: "3" }),
        wait(10),
        block("lamp", { PIN: "2" }),
        wait(5),
        block("lamp", { PIN: "1" }),
        wait(10),
      ),
    );
  if (id === "mua" || id === "hongngoai")
    return repeated(
      chain(
        branch(
          block("pin", { PORT: "P0" }),
          block("digit", {}, { X: num(1) }),
          block("digit", {}, { X: num(0) }),
        ),
        wait(0.5),
      ),
    );
  if (id === "sieum")
    return repeated(chain(scroll(block("distance")), wait(1)));
  return [block("flag")];
}
export function workshopBlocks(id: string): Block[] {
  switch (id) {
    case "01":
      return [key("A", icon("heart")), key("B", icon("happy"))];
    case "02":
      return [
        flag(
          set("x", num(0)),
          set("y", num(0)),
          set("sao x", num(2)),
          set("sao y", num(1)),
          set("điểm", num(0)),
          draw(),
        ),
        ...["x", "y"].map((axis, i) =>
          key(
            i === 0 ? "A" : "B",
            addMod(axis, 1),
            block(
              "if",
              {},
              {
                TEST: block(
                  "logic",
                  { OP: "và" },
                  {
                    X: compare(read("x"), "=", read("sao x")),
                    Y: compare(read("y"), "=", read("sao y")),
                  },
                ),
                BODY: chain(
                  block("change", { NAME: "điểm" }, { X: num(1) }),
                  addMod("sao x", 3),
                  addMod("sao y", 2),
                ),
              },
            ),
            draw(),
          ),
        ),
        key("A+B", scroll(read("điểm")), wait(1), draw()),
      ];
    case "03":
      return [
        key("A", scroll(block("environment", { METRIC: "nhiệt độ (°C)" }))),
        key("B", scroll(block("environment", { METRIC: "hướng (°)" }))),
        key(
          "A+B",
          branch(
            compare(read("đèn"), "=", num(0)),
            chain(set("đèn", num(1)), icon("heart")),
            chain(set("đèn", num(0)), icon("clear")),
          ),
        ),
      ];
    case "04":
      return [
        flag(
          block(
            "forever",
            {},
            {
              BODY: chain(
                block("lamp", { PIN: "3" }),
                wait(6),
                block("lamp", { PIN: "2" }),
                wait(3),
                block("lamp", { PIN: "1" }),
                wait(6),
              ),
            },
          ),
        ),
      ];
    case "06":
      return [
        flag(
          block(
            "forever",
            {},
            {
              BODY: branch(
                compare(block("magnetic"), "≥", num(300)),
                door(true),
                door(false),
              ),
            },
          ),
        ),
      ];
    case "07":
      return [
        flag(
          block(
            "forever",
            {},
            {
              BODY: branch(
                block("pin", { PORT: "P1" }),
                door(true),
                door(false),
              ),
            },
          ),
        ),
      ];
    case "08":
      return [
        flag(door(false)),
        key("A", door(false)),
        key(
          "B",
          block("servo", { PORT: "P2" }, { X: num(90) }),
          icon("yes"),
          wait(2),
          door(false),
        ),
        key("A+B", door(false)),
      ];
    default:
      return [block("flag")];
  }
}
