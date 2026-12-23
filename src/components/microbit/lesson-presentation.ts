type Material = {
  name: string;
  src?: string;
  icon?: "laptop" | "wires" | "divider" | "water";
};
type Presentation = {
  number: string;
  viewerTitle: string;
  headerImage?: string;
  materials: Material[];
  materialNote: string;
  scratchResults: [string, string];
};

const board: Material = {
  name: "micro:bit V2",
  src: "/catalog/covers/microbit-v2.webp",
};
const expansion: Material = {
  name: "IObit V2.0",
  src: "/catalog/covers/iobit-v2.webp",
};
const wires: Material = { name: "Dây kết nối", icon: "wires" };

export const lessonPresentations: Record<string, Presentation> = {
  ketnoi: {
    number: "01",
    viewerTitle: "Lắp ráp micro:bit với IObit V2.0",
    materials: [
      board,
      expansion,
      { name: "Máy tính", icon: "laptop" },
      { name: "Cáp USB (A → micro)", src: "/catalog/covers/usb-v2.webp" },
    ],
    materialNote: "Dùng Scratch: máy tính cần Bluetooth.",
    scratchResults: ["Trái tim", "Mặt cười"],
  },
  den: {
    number: "02",
    viewerTitle: "Lắp mạch đèn giao thông",
    headerImage: "/microbit/banner-den.png",
    materials: [
      board,
      expansion,
      { name: "Đèn giao thông", src: "/catalog/covers/traffic-v2.webp" },
      { ...wires, name: "4 dây cái–cái" },
    ],
    materialNote:
      "Giáo viên kiểm tra điện trở hạn dòng trước khi cấp nguồn. Không tự tăng lên 5V.",
    scratchResults: ["Đèn xanh", "Đèn đỏ"],
  },
  mua: {
    number: "03",
    viewerTitle: "Lắp mạch cảm biến mưa",
    headerImage: "/microbit/banner-mua.png",
    materials: [
      board,
      expansion,
      { name: "Bộ cảm biến mưa", src: "/microbit/mua.png" },
      { ...wires, name: "2 dây sẵn có + 3 dây bổ sung" },
      { name: "Khay, khăn, ống nhỏ giọt", icon: "water" },
    ],
    materialNote:
      "Chỉ nhỏ nước lên tấm dò lớn. Giữ micro:bit, mạch điều khiển và USB khô.",
    scratchResults: ["Trời khô", "Trời mưa"],
  },
  hongngoai: {
    number: "04",
    viewerTitle: "Lắp mạch thu hồng ngoại",
    headerImage: "/microbit/banner-hongngoai.png",
    materials: [
      board,
      expansion,
      { name: "Mạch thu hồng ngoại", src: "/catalog/covers/infrared-v2.webp" },
      { ...wires, name: "3 dây cái–cái" },
    ],
    materialNote:
      "Chỉ dùng nguồn IR thử đã được giáo viên kiểm tra. Không dùng lửa để thử module.",
    scratchResults: ["Có tín hiệu", "Chưa có tín hiệu"],
  },
  sieum: {
    number: "05",
    viewerTitle: "Lắp mạch đo khoảng cách",
    headerImage: "/microbit/banner-sieum.png",
    materials: [
      board,
      expansion,
      { name: "HC-SR04", src: "/catalog/covers/ultrasonic-v2.webp" },
      { name: "Cầu chia R1 / R2 và breadboard", icon: "divider" },
      wires,
    ],
    materialNote:
      "Echo 5V phải được hạ mức trước khi nối P1. Giáo viên lắp và đo cầu chia trước khi cấp nguồn.",
    scratchResults: ["Ở gần", "Ở xa"],
  },
};
