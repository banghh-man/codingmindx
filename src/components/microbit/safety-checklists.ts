export type SafetyRiskLevel = "standard" | "high" | "critical";

export type SafetyCheckItem = {
  id: string;
  label: string;
  detail: string;
  critical?: boolean;
};

export type LessonSafetyConfig = {
  lessonId: string;
  riskLevel: SafetyRiskLevel;
  badge: string;
  warningTitle: string;
  warningBody: string;
  completionTitle: string;
  completionNote: string;
  items: SafetyCheckItem[];
};

const STORAGE_KEY = "mindx-safety-checklist-v1";

export const lessonSafetyChecklists: Record<string, LessonSafetyConfig> = {
  ketnoi: {
    lessonId: "ketnoi",
    riskLevel: "standard",
    badge: "An toàn lắp bo",
    warningTitle: "Ngắt nguồn và cầm hai mép bo khi lắp micro:bit vào IObit",
    warningBody:
      "Không ấn tay trực tiếp vào lưới 25 LED trên micro:bit. Chỉ cắm cáp USB truyền dữ liệu vào cổng trên micro:bit và để trống cổng nguồn trên IObit.",
    completionTitle: "Đã rà soát an toàn kết nối bo mạch",
    completionNote:
      "Em đã kiểm tra đủ các điểm an toàn cơ bản. Giờ có thể nối cáp USB với máy tính và nạp chương trình đầu tiên.",
    items: [
      {
        id: "power-off",
        label: "Đã rút cáp USB và tháo pin trước khi lắp hoặc tháo bo",
        detail: "Không lắp bo khi mạch đang có điện; đặt bo trên mặt bàn khô.",
        critical: true,
      },
      {
        id: "edge-alignment",
        label: "Mặt nút A, B hướng lên và cạnh vàng căn thẳng khe đen IObit",
        detail: "Hai đầu cạnh vàng nằm đều với khe cắm, không bị lệch sang một bên.",
      },
      {
        id: "no-led-press",
        label: "Cầm hai mép bo đẩy nhẹ đều hai bên, không ấn vào màn hình LED",
        detail: "Dừng lại ngay nếu cảm thấy kẹt để tránh cong chân tiếp xúc.",
      },
      {
        id: "usb-port",
        label: "Cắm cáp USB truyền dữ liệu đúng cổng micro-USB trên micro:bit",
        detail: "Để trống cổng trên bo mở rộng IObit; tránh dùng cáp chỉ sạc.",
        critical: true,
      },
    ],
  },
  den: {
    lessonId: "den",
    riskLevel: "high",
    badge: "Chú ý nhầm chân G / GND",
    warningTitle: "Chân G trên module là đèn Xanh (Green), KHÔNG phải chân GND!",
    warningBody:
      "Tuyệt đối không nối các chân R, Y, G vào hàng đỏ nguồn trên IObit và không tự tăng lên 5V. Nhớ gạt công tắc loa IObit sang vị trí tắt để sử dụng chân P0.",
    completionTitle: "Đã rà soát an toàn mạch Đèn giao thông",
    completionNote:
      "Các dây điều khiển R / Y / G và GND đã được kiểm tra kỹ. Nếu đèn không sáng khi chạy thử, hãy rút nguồn trước khi đổi dây.",
    items: [
      {
        id: "power-off",
        label: "Đã rút cáp USB & pin, gạt công tắc loa IObit về hình loa bị gạch",
        detail: "Tắt loa IObit giúp giải phóng chân P0 và tránh nhiễu tín hiệu.",
        critical: true,
      },
      {
        id: "gnd-check",
        label: "Nối GND (hàng đen IObit) tới đúng chân ghi GND trên module đèn",
        detail: "Đọc đúng chữ in trên mạch thật, không đoán theo màu dây.",
        critical: true,
      },
      {
        id: "g-not-gnd",
        label: "Chân G (đèn xanh) nối vào P0 hàng vàng — không nhầm với GND",
        detail: "Lỗi phổ biến nhất là cắm nhầm chân G đèn xanh sang hàng đen GND.",
        critical: true,
      },
      {
        id: "signal-pins",
        label: "Nối P2 → R (đỏ) và P1 → Y (vàng) đúng hàng vàng tín hiệu",
        detail: "Tránh cắm nhầm sang hàng chân đỏ cấp nguồn ngay bên dưới P0–P2.",
      },
      {
        id: "resistor-check",
        label: "Mạch đặt trên bàn khô và đã kiểm tra điện trở hạn dòng của đèn",
        detail: "Không tự chuyển dây đèn sang nguồn 5V nếu đèn sáng yếu hoặc không sáng.",
      },
    ],
  },
  mua: {
    lessonId: "mua",
    riskLevel: "high",
    badge: "Chú ý nước & nguồn 3,3V",
    warningTitle: "Chỉ nhỏ nước lên tấm dò lớn — giữ khô micro:bit, mạch điều khiển và USB",
    warningBody:
      "Chỉ cấp nguồn 3,3V ở chân đỏ dưới số 2 (tránh cụm 5V bên trái). Bài này đọc tín hiệu số tại chân DO → P0 và để trống chân AO.",
    completionTitle: "Đã rà soát an toàn mạch Cảm biến mưa",
    completionNote:
      "Mạch cảm biến mưa đã sẵn sàng. Chỉ dùng ống nhỏ 1–2 giọt nước lên tấm dò và nhớ rút nguồn, lau khô sau khi thử xong.",
    items: [
      {
        id: "power-off",
        label: "Đã rút cáp USB & pin, gạt công tắc loa IObit về vị trí tắt",
        detail: "Đảm bảo không có điện trên bo trước khi cắm hoặc tháo dây.",
        critical: true,
      },
      {
        id: "plate-wires",
        label: "Hai dây tấm dò nối đúng cặp chân riêng trên mạch điều khiển",
        detail: "Không cắm nhầm 2 dây tấm dò sang phía cụm 4 chân VCC / GND / AO / DO.",
      },
      {
        id: "gnd-vcc-3v",
        label: "GND nối hàng đen IObit; VCC nối nguồn 3,3V (tránh cụm 5V)",
        detail: "Xác nhận thứ tự chữ trên mạch thật trước khi cắm nguồn 3,3V.",
        critical: true,
      },
      {
        id: "do-p0",
        label: "Nối chân tín hiệu DO → P0 hàng vàng và để trống chân AO",
        detail: "Chỉ thử một cảm biến mỗi lần để tránh xung đột chân P0.",
      },
      {
        id: "keep-dry",
        label: "Đặt tấm dò trên khay riêng, giữ bo mạch và cáp USB hoàn toàn khô ráo",
        detail: "Chuẩn bị sẵn khăn giấy để lau khô ngay nếu nước tràn ra ngoài khay.",
        critical: true,
      },
    ],
  },
  hongngoai: {
    lessonId: "hongngoai",
    riskLevel: "high",
    badge: "Chú ý nguồn 3,3V & không dùng lửa",
    warningTitle: "Tuyệt đối không dùng lửa thật (nến, bật lửa) để thử cảm biến hồng ngoại",
    warningBody:
      "Chỉ sử dụng nguồn phát IR thử an toàn và chắc chắn module hỗ trợ 3,3V (DO / GND / VCC). Không coi module thực hành này là thiết bị báo cháy.",
    completionTitle: "Đã rà soát an toàn mạch Cảm biến hồng ngoại",
    completionNote:
      "Em đã kiểm tra đủ an toàn cho mạch hồng ngoại. Có thể cấp nguồn qua USB để quan sát giá trị 0 / 1 tại chân P0.",
    items: [
      {
        id: "power-off",
        label: "Đã rút cáp USB & pin, gạt công tắc loa IObit về vị trí tắt",
        detail: "Không thay đổi dây nối khi micro:bit đang được cấp điện.",
        critical: true,
      },
      {
        id: "gnd-vcc-3v",
        label: "Đọc đúng nhãn chân: GND → hàng đen IObit, VCC → nguồn 3,3V",
        detail: "Tránh nối VCC sang cụm 5V và không nối nhầm 3V với GND.",
        critical: true,
      },
      {
        id: "do-p0",
        label: "Nối chân tín hiệu DO → P0 hàng vàng trên IObit",
        detail: "Đảm bảo cắm chắc đầu dây vào hàng vàng tín hiệu, tránh hàng đỏ nguồn.",
      },
      {
        id: "no-fire",
        label: "Chỉ dùng nguồn IR thử an toàn — không dùng nến hoặc bật lửa",
        detail: "Nếu mạch nóng hoặc có mùi lạ khi cấp điện, ngắt nguồn ngay lập tức.",
        critical: true,
      },
    ],
  },
  sieum: {
    lessonId: "sieum",
    riskLevel: "critical",
    badge: "Cảnh báo điện áp 5V · HC-SR04",
    warningTitle: "CẢNH BÁO QUAN TRỌNG: Tuyệt đối KHÔNG nối thẳng Echo 5V vào chân P1!",
    warningBody:
      "HC-SR04 dùng nguồn 5V nên chân Echo xuất tín hiệu 5V có thể làm hỏng chân GPIO 3,3V của micro:bit. Bắt buộc lắp cầu chia áp R1 (2,2 kΩ) + R2 (3,3 kΩ) và kiểm tra mức điện áp nút giữa (~3,0V) trước khi cắm P1 và cấp nguồn. Nếu thiếu điện trở, chỉ xem hướng dẫn 3D, chưa cấp điện.",
    completionTitle: "Đã rà soát đủ 6 điểm an toàn cho mạch HC-SR04",
    completionNote:
      "Trước khi cấp điện thật lần đầu cho Bài 05, em hãy nhờ thầy cô nhìn lại cầu chia áp R1/R2 và đo nút giữa (~3,0V) một lần cho thật chắc chắn nhé!",
    items: [
      {
        id: "power-off",
        label: "Đã rút cáp USB và nguồn 5V trước khi đấu; không nối chập 5V với 3V",
        detail: "Kiểm tra kỹ hai đường nguồn dương riêng biệt, không để dây chạm nhau.",
        critical: true,
      },
      {
        id: "common-gnd",
        label: "Đã nối chung GND giữa nguồn 5V, HC-SR04 và IObit / micro:bit",
        detail: "Tất cả phần tử trong mạch phải dùng chung một điểm GND hàng đen.",
        critical: true,
      },
      {
        id: "vcc-5v",
        label: "Chân VCC của HC-SR04 nối nguồn 5V riêng đã kiểm tra",
        detail: "Không lấy nguồn nuôi HC-SR04 từ chân tín hiệu GPIO của micro:bit.",
        critical: true,
      },
      {
        id: "trig-p0",
        label: "Chân Trig của HC-SR04 nối đúng vào chân P0 hàng vàng",
        detail: "Trig là tín hiệu phát lệnh từ micro:bit sang cảm biến siêu âm.",
      },
      {
        id: "divider-r1-r2",
        label: "Echo qua R1 (2,2 kΩ) tới nút giữa, và R2 (3,3 kΩ) từ nút giữa về GND",
        detail: "Không nối thẳng Echo tới P1; một điện trở đơn lẻ không tạo được cầu chia áp.",
        critical: true,
      },
      {
        id: "measure-p1",
        label: "Chỉ cắm dây từ nút giữa sau R1 vào P1 sau khi xác nhận mức áp ≤ 3,3V (~3,0V)",
        detail: "Nhờ thầy cô đo kiểm tra nút giữa trước khi cấp nguồn thật để bảo vệ micro:bit.",
        critical: true,
      },
    ],
  },
};

function readStorageMap(): Record<string, string[]> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, string[]>;
  } catch {
    return {};
  }
}

export function readCheckedSafetyItems(lessonId: string): string[] {
  const config = lessonSafetyChecklists[lessonId];
  if (!config) return [];
  const validIds = new Set(config.items.map((item) => item.id));
  const saved = readStorageMap()[lessonId];
  if (!Array.isArray(saved)) return [];
  return saved.filter((id): id is string => typeof id === "string" && validIds.has(id));
}

export function writeCheckedSafetyItems(
  lessonId: string,
  checkedIds: string[],
): void {
  try {
    const current = readStorageMap();
    if (checkedIds.length === 0) {
      delete current[lessonId];
    } else {
      current[lessonId] = checkedIds;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}
