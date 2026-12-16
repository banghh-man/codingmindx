export type Point = [number, number, number];
export type Wire = {
  from: string;
  to: string;
  color: string;
  start: Point;
  end: Point;
  via?: Point;
  label: string;
};
export type Step = {
  title: string;
  text: string;
  check: string;
  wire?: Wire;
  ports?: Pick<Wire, "from" | "to" | "start" | "end"> & { connected: boolean };
  program?: "MakeCode" | "Scratch";
};
export type Lesson = {
  id: string;
  name: string;
  subtitle: string;
  caution: string;
  steps: Step[];
  code: string;
  result: string;
  materials: string;
};
// Units are cm. Origin is the centre of the workspace, Y is up.
export const columns = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 19, 20,
];
export const columnX = (index: number) => -5.03 + index * 0.254;
export function port(pin: string): Point {
  return [columnX(columns.indexOf(Number(pin.slice(1)))), 1.04, 1.87];
}
export const ground: Point = [columnX(16), 1.04, 2.378];
export const power3: Point = [columnX(2), 1.04, 2.124];
export const power5: Point = [columnX(-1), 1.04, 1.87];
export const lampPins: Point[] = [3.65, 3.32, 2.99, 2.66].map((x) => [
  x,
  0.39,
  2.42,
]);
export const rainPins: Point[] = [4.05, 3.72, 3.39, 3.06].map((x) => [
  x,
  0.36,
  2.52,
]);
export const irPins: Point[] = [3.48, 3.15, 2.82].map((x) => [x, 0.36, 1.99]);
export const sonarPins: Point[] = [2.52, 2.88, 3.24, 3.6].map((x) => [
  x,
  0.37,
  -0.35,
]);
export const plate: Point[] = [
  [3.38, 0.37, -1.07],
  [3.73, 0.37, -1.07],
];
export const probe: Point[] = [
  [3.38, 0.37, -0.33],
  [3.73, 0.37, -0.33],
];
const prepare: Step = {
  title: "Ngắt nguồn, chuẩn bị bàn học",
  text: "Rút USB và pin. Mỗi lần chỉ lắp một bài. Nhờ thầy cô gạt công tắc loa IObit về hình loa bị gạch để dùng chân P0.",
  check: "USB và pin đã được rút. Không cắm dây khi mạch đang có điện.",
};
const finish: Step = {
  title: "Kiểm tra rồi mới cấp điện",
  text: "Đọc lại từng đầu dây trong bảng. Giáo viên kiểm tra nguồn, thứ tự chân và mức tín hiệu, sau đó mới cho cấp điện và nạp chương trình qua USB trên micro:bit.",
  check:
    "Mô hình chỉ hướng dẫn vị trí và đường dây. Chưa chứng nhận mạch thật đã đấu an toàn.",
};
function connect(
  title: string,
  from: string,
  to: string,
  color: string,
  start: Point,
  end: Point,
  text: string,
  via?: Point,
): Step {
  return {
    title,
    text,
    check: `Lần theo dây từ ${from} đến ${to}. Đọc chữ trên mạch thật, không đoán theo màu dây.`,
    wire: { from, to, color, start, end, via, label: title },
  };
}
export const laptopOffset = 2.4;
const usbPorts: NonNullable<Step["ports"]> = {
  connected: false,
  from: "micro:bit",
  to: "Máy tính",
  start: [-3, 0.468, -3.51],
  end: [0.82 + laptopOffset, 0.29, 0.68],
};

export const lessons: Lesson[] = [
  {
    id: "ketnoi",
    name: "Kết nối micro:bit",
    subtitle: "Lắp bo mạch và thử chương trình đầu tiên",
    materials:
      "Một micro:bit V2, mạch IObit V2.0, máy tính và cáp USB-A sang micro-USB có truyền dữ liệu. Khi dùng Scratch, máy cần Bluetooth.",
    caution:
      "Rút pin và cáp USB trước khi lắp hoặc tháo bo. Cầm hai mép bo, không ấn vào màn hình.",
    steps: [
      {
        title: "Tìm đúng hai bo mạch",
        text: "Tìm bo micro:bit có hai nút A, B và 25 đèn nhỏ. Đặt cạnh mạch IObit có khe đen dài và ba hàng chân màu.",
        check: "Đặt cả hai mặt có nút hướng lên. Rút hết nguồn điện.",
      },
      {
        title: "Căn cạnh tiếp xúc",
        text: "Đặt IObit với nút xanh ở góc dưới bên phải. Giữ mặt A, B hướng lên. Đưa cạnh vàng có 5 lỗ tròn đến sát miệng khe đen.",
        check:
          "Hai bo nằm song song. Nhờ thầy cô kiểm tra chiều trước khi đẩy.",
      },
      {
        title: "Trượt micro:bit vào IObit",
        text: "Cầm hai bên micro:bit, đẩy thẳng và đều vào khe. Dừng lại nếu thấy kẹt hoặc lệch.",
        check: "Em vẫn nhìn thấy hai nút A, B và ba hàng chân màu trên IObit.",
      },
      {
        title: "Tìm hai cổng USB",
        text: "Bấm 1 để xem cổng nhỏ ở cạnh trên của micro:bit. Bấm 2 để xem cổng USB-A bên hông máy tính.",
        check:
          "Để trống cổng cạnh nút xanh của IObit. Nhờ thầy cô kiểm tra trước khi cắm dây.",
        ports: usbPorts,
      },
      {
        title: "Nối với máy tính",
        text: "Dùng dây truyền dữ liệu. Cắm đầu nhỏ vào micro:bit (1), đầu USB-A vào máy tính (2).",
        ports: { ...usbPorts, connected: true },
        check:
          "Mở máy tính và tìm ổ MICROBIT. Nếu chưa thấy, nhờ thầy cô đổi cáp truyền dữ liệu.",
      },
      {
        title: "Thử với MakeCode",
        program: "MakeCode",
        text: "Mở MakeCode, chọn Dự án mới rồi dùng mã bên dưới. Chọn Tải xuống và chép tệp .hex vào ổ MICROBIT. Chờ đèn báo ngừng nháy.",
        check: "Nhấn A để thấy trái tim. Nhấn B để thấy mặt cười.",
      },
      {
        title: "Thử với Scratch",
        program: "Scratch",
        text: "Lưu bài MakeCode trước. Cùng thầy cô mở mục Scratch bên dưới, nạp tệp riêng của Scratch rồi kết nối qua Bluetooth.",
        check:
          "Bấm A trên bo. Nếu sân khấu đổi hình, máy tính đã nhận được nút bấm.",
      },
    ],
    code: `input.onButtonPressed(Button.A, function () {
    basic.showIcon(IconNames.Heart)
})
input.onButtonPressed(Button.B, function () {
    basic.showIcon(IconNames.Happy)
})`,
    result:
      "Ở MakeCode, biểu tượng hiện trên bo. Với bài Scratch, nút A và B đổi hình trên màn hình máy tính. Nạp tệp mới sẽ thay chương trình cũ trên bo.",
  },
  {
    id: "den",
    name: "Đèn giao thông",
    subtitle: "Ra lệnh cho ba màu đèn",
    materials:
      "micro:bit + IObit, module đèn, 4 dây cái–cái. Giáo viên kiểm tra điện trở hạn dòng. Thêm điện trở nối tiếp nếu cần.",
    caution:
      "Module có chân GND / R / Y / G. G là đèn xanh, không phải GND. Không nối R, Y hoặc G với hàng đỏ nguồn. Model/hãng và dòng điện chưa được xác nhận.",
    steps: [
      prepare,
      connect(
        "Nối đường chung",
        "GND IObit",
        "GND đèn",
        "#334155",
        ground,
        lampPins[0],
        "Dùng dây nối GND hàng đen của IObit với chân ghi GND trên đèn.",
      ),
      connect(
        "Nối đèn đỏ",
        "P2",
        "R đèn",
        "#dc2626",
        port("P2"),
        lampPins[1],
        "Nối chân tín hiệu P2 hàng vàng đến R. Giáo viên xác minh điện trở hạn dòng trước khi thử.",
      ),
      connect(
        "Nối đèn vàng",
        "P1",
        "Y đèn",
        "#b77906",
        port("P1"),
        lampPins[2],
        "Nối P1 hàng vàng đến Y. Tránh chân đỏ ngay dưới P1.",
      ),
      connect(
        "Nối đèn xanh",
        "P0",
        "G đèn",
        "#15803d",
        port("P0"),
        lampPins[3],
        "Nối P0 hàng vàng đến G. Đây là tín hiệu điều khiển xanh.",
      ),
      finish,
    ],
    code: `function den(r: number, y: number, g: number) {
    pins.digitalWritePin(DigitalPin.P2, r)
    pins.digitalWritePin(DigitalPin.P1, y)
    pins.digitalWritePin(DigitalPin.P0, g)
}
den(0, 0, 0)
basic.forever(function () {
    den(0, 0, 1)
    basic.pause(10000)
    den(0, 1, 0)
    basic.pause(5000)
    den(1, 0, 0)
    basic.pause(10000)
})`,
    result:
      "Xanh 10 giây → vàng 5 giây → đỏ 10 giây. Chỉ một đèn sáng mỗi lúc. Nếu đèn không sáng, ngắt nguồn và kiểm tra dây. Không tự tăng lên 5V.",
  },
  {
    id: "mua",
    name: "Cảm biến mưa",
    subtitle: "Khám phá khi tấm dò bị ướt",
    materials:
      "Bộ mưa gồm tấm dò + mạch điều khiển, 2 dây sẵn có giữa hai phần và 3 dây cái–cái bổ sung, khay, khăn, ống nhỏ giọt.",
    caution:
      "Giáo viên phải xác nhận module hỗ trợ 3,3V. Chỉ nhỏ nước lên tấm dò lớn. Giữ micro:bit, mạch điều khiển và USB khô. Bài này đọc DO (0 hoặc 1). Để chân AO trống.",
    steps: [
      prepare,
      connect(
        "Nối tấm dò — dây thứ nhất",
        "Tấm dò chân 1",
        "Đầu dò chân 1",
        "#b45309",
        plate[0],
        probe[0],
        "Dây trong ảnh nối tấm dò với cặp chân riêng trên mạch nhỏ. Không nhầm với VCC/GND/AO/DO.",
      ),
      connect(
        "Nối tấm dò — dây thứ hai",
        "Tấm dò chân 2",
        "Đầu dò chân 2",
        "#dc2626",
        plate[1],
        probe[1],
        "Nối chân còn lại của tấm dò tới chân còn lại của đầu nối tấm dò trên mạch điều khiển.",
      ),
      connect(
        "Nối GND",
        "GND IObit",
        "GND bộ mưa",
        "#334155",
        ground,
        rainPins[1],
        "Nối GND chung. Thứ tự chân mạch thật phải đọc theo chữ, có thể khác hình minh họa.",
      ),
      connect(
        "Nối nguồn thấp",
        "3V đã kiểm tra",
        "VCC bộ mưa",
        "#dc2626",
        power3,
        rainPins[0],
        "Nối VCC vào chân đỏ dưới số 2 sau khi thầy cô đo đủ 3,3 V. Tránh cụm 5V bên trái.",
      ),
      connect(
        "Đọc tín hiệu mưa",
        "P0",
        "DO bộ mưa",
        "#7c3aed",
        port("P0"),
        rainPins[2],
        "Nối DO đến P0. Để chân AO trống. Chỉ thử một cảm biến mỗi lần.",
      ),
      finish,
    ],
    code: `basic.forever(function () {
    basic.showNumber(pins.digitalReadPin(DigitalPin.P0))
    basic.pause(500)
})`,
    result:
      "Ghi số khi khô. Nhỏ hai giọt nước lên tấm dò rồi ghi số mới. Nếu số không đổi, nhờ thầy cô kiểm tra ngưỡng. Ngắt nguồn và lau khô sau bài.",
  },
  {
    id: "hongngoai",
    name: "Đầu thu hồng ngoại",
    subtitle: "Đọc tín hiệu 0 và 1",
    materials:
      "Mạch thu hồng ngoại, 3 dây cái–cái, nguồn IR thử đã được giáo viên kiểm tra. Cần xác nhận đúng model trước thực hành.",
    caution:
      "Nhận diện từ ảnh chưa đủ chốt model. Chỉ thực hành sau khi xác nhận đây là module hồng ngoại DO/GND/VCC, dùng được ở 3,3V. Không dùng nến hoặc bật lửa. Không coi module là thiết bị báo cháy.",
    steps: [
      prepare,
      connect(
        "Nối GND",
        "GND IObit",
        "GND module",
        "#334155",
        ground,
        irPins[1],
        "Đọc đúng nhãn GND trên module ba chân.",
      ),
      connect(
        "Nối nguồn 3V",
        "3V đã kiểm tra",
        "VCC module",
        "#dc2626",
        power3,
        irPins[0],
        "Nhờ thầy cô xác nhận bo dùng được 3,3 V và đo chân đỏ dưới số 2 trước khi nối VCC.",
      ),
      connect(
        "Nối tín hiệu",
        "P0",
        "DO module",
        "#7c3aed",
        port("P0"),
        irPins[2],
        "Nối DO đến P0. Hãy thử và ghi lại số 0 hoặc 1 ứng với mỗi trạng thái.",
      ),
      finish,
    ],
    code: `basic.forever(function () {
    basic.showNumber(pins.digitalReadPin(DigitalPin.P0))
    basic.pause(500)
})`,
    result:
      "So sánh số khi không có/có nguồn IR thử phù hợp. Remote có thể không kích hoạt do đặc tính tín hiệu. Không đổi sang dùng lửa. Giáo viên chỉnh biến trở nếu cần.",
  },
  {
    id: "sieum",
    name: "Đo khoảng cách",
    subtitle: "Thử thách có giáo viên hỗ trợ",
    materials:
      "HC-SR04, nguồn 5V đã kiểm tra, breadboard, dây nối, R1 2,2 kΩ + R2 3,3 kΩ (1%) hoặc chuyển mức đúng loại. Chưa thấy các điện trở này trong ảnh.",
    caution:
      "Echo HC-SR04 loại 5V không được nối trực tiếp GPIO micro:bit. Cầu chia phải lắp và đo trước. Thiếu điện trở/chuyển mức thì chỉ xem hướng dẫn, chưa cấp nguồn.",
    steps: [
      prepare,
      connect(
        "Nối GND chung",
        "GND IObit",
        "GND HC-SR04",
        "#334155",
        ground,
        sonarPins[3],
        "Nguồn 5V, HC-SR04 và micro:bit phải chung GND. Không nối đường 5V với 3V.",
      ),
      connect(
        "Nguồn riêng 5V",
        "5V đã kiểm tra",
        "VCC HC-SR04",
        "#dc2626",
        power5,
        sonarPins[0],
        "Giáo viên xác minh nguồn 5V riêng IObit và cách cấp USB/công tắc. Không lấy từ GPIO, không tự phối hợp hai nguồn dương.",
      ),
      connect(
        "Nối lệnh phát sóng",
        "P0",
        "Trig HC-SR04",
        "#b77906",
        port("P0"),
        sonarPins[1],
        "Nối tín hiệu Trig với P0. Nếu biến thể không nhận mức 3,3V ổn định, nhờ giáo viên kiểm tra bộ đệm, không đưa 5V vào GPIO.",
      ),
      connect(
        "Echo qua điện trở R1",
        "Echo HC-SR04",
        "Đầu R1 2,2 kΩ",
        "#7c3aed",
        sonarPins[2],
        [2.05, 0.55, 1.42],
        "Echo đi qua R1 đến nút giữa trên breadboard. Không đi thẳng đến P1.",
      ),
      connect(
        "Nối R2 về GND",
        "Đầu ngoài R2 3,3 kΩ",
        "GND IObit",
        "#334155",
        [4.15, 0.55, 1.42],
        [columnX(15), 1.04, 2.378],
        "Nối R2 giữa nút sau R1 và GND. R1/R2 tạo cầu chia. Một điện trở đơn không thay thế được.",
      ),
      connect(
        "Đưa mức đã hạ về micro:bit",
        "Nút giữa sau R1",
        "P1",
        "#2563eb",
        [3.1, 0.55, 1.42],
        port("P1"),
        "Giáo viên đo nút giữa trước khi cắm P1. Echo 5V cho khoảng 3,0V theo tỉ lệ điện trở. Phải kiểm tra sai số nguồn và linh kiện.",
      ),
      finish,
    ],
    code: `basic.forever(function () {
    pins.digitalWritePin(DigitalPin.P0, 0)
    control.waitMicros(2)
    pins.digitalWritePin(DigitalPin.P0, 1)
    control.waitMicros(10)
    pins.digitalWritePin(DigitalPin.P0, 0)
    let t = pins.pulseIn(DigitalPin.P1, PulseValue.High, 30000)
    if (t == 0) {
        basic.showString("?")
    } else {
        basic.showNumber(Math.round(t / 58))
    }
    basic.pause(1000)
})`,
    result:
      "Đặt bìa phẳng cách đầu cảm biến 10, 20, 30cm và so sánh với thước. ? là chưa có xung hợp lệ, không phải 0cm. Mô phỏng MakeCode không kiểm chứng được pulseIn.",
  },
];
