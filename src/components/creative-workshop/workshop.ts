import type { Circuit, Cable } from "./circuit";
import { demo } from "./circuit";

export function initialBoard(n: string): Circuit {
  if (n === "04") return demo;
  if (["06", "07", "08"].includes(n))
    return {
      items: [
        ...demo.items.slice(0, 2).map((item) => ({ ...item, x: -3.45 })),
        { id: 4, kind: 6, x: 1.85, z: 2.25 },
        { id: 5, kind: 8, x: 3.5, z: 2.25, drive: 4 },
        ...(n === "06"
          ? [{ id: 3, kind: 7, x: 0.85, z: -2.55 }]
          : n === "07"
            ? [{ id: 3, kind: 5, x: 4.2, z: -3.85, value: 30, threshold: 20 }]
            : []),
      ],
      links: [
        ["1:GND", "4:GND"],
        ["1:5V", "4:VCC"],
        ["1:P2", "4:SIG"],
        ...(n === "07"
          ? ([
              ["1:GND", "3:GND"],
              ["1:5V", "3:VCC"],
              ["3:Echo", "3:R1"],
              ["1:GND", "3:R2"],
              ["1:P0", "3:Trig"],
              ["1:P1", "3:OUT"],
            ] as Cable[])
          : []),
      ],
    };
  return { items: n ? [{ id: 2, kind: 1, x: 0, z: 0 }] : [], links: [] };
}

export const instructions: Record<string, string> = {
  "01": "Nhấn A để hiện trái tim, B để hiện mặt cười. Thử đổi hai hình cho nhau.",
  "02": "A đi sang phải, B đi xuống. Chạm sao để ghi điểm. Bấm A+B trong Môi trường để xem điểm.",
  "03": "Đổi nhiệt độ và hướng trong Môi trường. A đọc nhiệt độ, B đọc hướng theo độ. A+B giả lập vỗ tay để bật hoặc tắt đèn.",
  "04": "Chạy chu kỳ xanh 6 giây, vàng 3 giây, đỏ 6 giây. Chọn Khối đèn để đổi thời gian và kiểm tra dây.",
  "06": "Khóa từ · Đưa nam châm lên micro:bit để mở cửa (từ 300 µT). Kéo ra xa để đóng.",
  "07": "Kéo thanh khoảng cách dưới bàn. Servo mở cửa khi dưới 20 cm. Thử 19, 20 và 21 cm.",
  "08": "A giả lập nhãn trái, B là phải, A+B là nhãn khác. Chỉ nhãn phải mở cửa 2 giây. Không cần camera.",
};

export const starterCode: Record<string, string> = {
  "01": `input.onButtonPressed(Button.A, function () {
    basic.showIcon(IconNames.Heart)
})
input.onButtonPressed(Button.B, function () {
    basic.showIcon(IconNames.Happy)
})`,
  "02": `let x = 0
let y = 0
let starX = 2
let starY = 1
let score = 0
let showing = false
input.onButtonPressed(Button.A, function () {
    x = (x + 1) % 5
})
input.onButtonPressed(Button.B, function () {
    y = (y + 1) % 5
})
input.onButtonPressed(Button.AB, function () {
    showing = true
    basic.showNumber(score)
    basic.pause(1000)
    showing = false
})
basic.forever(function () {
    if (x == starX && y == starY) {
        score += 1
        starX = (starX + 3) % 5
        starY = (starY + 2) % 5
    }
    if (!showing) {
        basic.clearScreen()
        led.plot(x, y)
        led.plot(starX, starY)
    }
    basic.pause(100)
})`,
  "03": `let lightOn = false
input.onButtonPressed(Button.A, function () {
    basic.showNumber(input.temperature())
})
input.onButtonPressed(Button.B, function () {
    basic.showNumber(input.compassHeading())
})
input.onButtonPressed(Button.AB, function () {
    lightOn = !lightOn
    if (lightOn) {
        basic.showIcon(IconNames.Heart)
    } else {
        basic.clearScreen()
    }
})`,
  "06": `basic.forever(function () {
    if (input.magneticForce(Dimension.Strength) >= 300) {
        pins.servoWritePin(AnalogPin.P2, 90)
    } else {
        pins.servoWritePin(AnalogPin.P2, 0)
    }
    basic.pause(300)
})`,
  "07": `basic.forever(function () {
    if (pins.digitalReadPin(DigitalPin.P1) == 1) {
        pins.servoWritePin(AnalogPin.P2, 90)
        basic.showIcon(IconNames.Yes)
    } else {
        pins.servoWritePin(AnalogPin.P2, 0)
        basic.showIcon(IconNames.No)
    }
    basic.pause(100)
})`,
  "08": `pins.servoWritePin(AnalogPin.P2, 0)
basic.showIcon(IconNames.No)
input.onButtonPressed(Button.A, function () {
    pins.servoWritePin(AnalogPin.P2, 0)
    basic.showIcon(IconNames.No)
})
input.onButtonPressed(Button.B, function () {
    pins.servoWritePin(AnalogPin.P2, 90)
    basic.showIcon(IconNames.Yes)
    basic.pause(2000)
    pins.servoWritePin(AnalogPin.P2, 0)
    basic.showIcon(IconNames.No)
})
input.onButtonPressed(Button.AB, function () {
    pins.servoWritePin(AnalogPin.P2, 0)
    basic.showIcon(IconNames.No)
})`,
};
