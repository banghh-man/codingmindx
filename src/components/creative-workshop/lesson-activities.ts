import { lessons } from "../microbit/lessons";
import { demo, type Circuit } from "./circuit";
import { initialBoard } from "./workshop";
import { lessonBlocks } from "./workshop-blocks";

export type LessonActivity = {
  id: string;
  number: string;
  title: string;
  instructions: string;
  circuit: Circuit;
  code: string;
  blocks: ReturnType<typeof lessonBlocks>;
  lampBlocks?: { pin: number; time: number }[];
};
function sensorCircuit(kind: number): Circuit {
  return {
    items: [
      ...demo.items.slice(0, 2).map((item) => ({ ...item })),
      { id: 3, kind, x: 3, z: 0, value: kind === 5 ? 20 : 0 },
    ],
    links: [
      ["1:GND", "3:GND"],
      [kind === 5 ? "1:5V" : "1:3V", "3:VCC"],
      ...(kind === 5
        ? ([
            ["1:P0", "3:Trig"],
            ["3:Echo", "3:R1"],
            ["1:GND", "3:R2"],
            ["1:P1", "3:OUT"],
          ] as Circuit["links"])
        : ([["1:P0", "3:DO"]] as Circuit["links"])),
      ...(kind === 3
        ? ([
            ["3:D1", "3:IN1"],
            ["3:D2", "3:IN2"],
          ] as Circuit["links"])
        : []),
    ],
  };
}
const prompts: Record<string, string> = {
  ketnoi:
    "Nhấn A để hiện trái tim, B để hiện mặt cười. Thử đổi hai hình cho nhau.",
  den: "Bấm Cờ xanh: xanh 10 giây → vàng 5 giây → đỏ 10 giây. Mỗi lúc chỉ một đèn sáng; thử đổi thời gian trong các khối lệnh.",
  mua: "Bấm Cờ xanh rồi bật/tắt Mưa ở phần cảm biến. Quan sát số 0 hoặc 1 trên micro:bit và so sánh hai trạng thái.",
  hongngoai:
    "Bấm Cờ xanh rồi bật/tắt Tín hiệu IR. Quan sát số 0 hoặc 1 trên micro:bit khi trạng thái thay đổi.",
  sieum:
    "Bấm Cờ xanh và kéo thanh khoảng cách lần lượt đến 10, 20, 30 cm. Đối chiếu số hiển thị trên micro:bit với giá trị cảm biến.",
};
export const lessonActivities: Record<string, LessonActivity> =
  Object.fromEntries(
    lessons.map((lesson, index) => [
      lesson.id,
      {
        id: lesson.id,
        number: String(index + 1).padStart(2, "0"),
        title: lesson.name,
        instructions: prompts[lesson.id],
        circuit:
          lesson.id === "ketnoi"
            ? initialBoard("01")
            : lesson.id === "den"
              ? demo
              : sensorCircuit(
                  lesson.id === "mua" ? 3 : lesson.id === "hongngoai" ? 4 : 5,
                ),
        code: lesson.code,
        blocks: lessonBlocks(lesson.id),
        ...(lesson.id === "den"
          ? {
              lampBlocks: [
                { pin: 3, time: 10 },
                { pin: 2, time: 5 },
                { pin: 1, time: 10 },
              ],
            }
          : {}),
      },
    ]),
  );
