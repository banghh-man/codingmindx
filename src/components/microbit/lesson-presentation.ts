type Material = {
  name: string;
  src: string;
};
type Presentation = {
  number: string;
  viewerTitle: string;
  headerImage?: string;
  banner: string;
  bannerWidth: number;
  bannerHeight: number;
  titleLead: string;
  titleAccent: string;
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
const wires: Material = {
  name: "Dây kết nối",
  src: "/microbit/materials/jumper-4-v1.webp",
};

export const lessonPresentations: Record<string, Presentation> = {
  ketnoi: {
    titleLead: "Kết nối",
    titleAccent: "micro:bit.",
    banner: "/microbit/connection-banner-v3.png",
    bannerWidth: 2172,
    bannerHeight: 724,
    number: "01",
    viewerTitle: "Lắp ráp micro:bit với IObit V2.0",
    materials: [
      board,
      expansion,
      { name: "Máy tính", src: "/catalog/covers/laptop-v1.webp" },
      { name: "Cáp USB (A → micro)", src: "/catalog/covers/usb-v2.webp" },
    ],
    materialNote: "Dùng Scratch: máy tính cần Bluetooth.",
    scratchResults: ["Trái tim", "Mặt cười"],
  },
  den: {
    titleLead: "Đèn",
    titleAccent: "giao thông.",
    banner: "/microbit/banners/lesson-den-6x1-v2.webp",
    bannerWidth: 1920,
    bannerHeight: 320,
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
    titleLead: "Cảm biến",
    titleAccent: "mưa.",
    banner: "/microbit/banners/lesson-mua-6x1-v2.webp",
    bannerWidth: 1920,
    bannerHeight: 320,
    number: "03",
    viewerTitle: "Lắp mạch cảm biến mưa",
    headerImage: "/microbit/banner-mua.png",
    materials: [
      board,
      expansion,
      { name: "Bộ cảm biến mưa", src: "/microbit/mua.png" },
      {
        name: "2 dây sẵn có + 3 dây bổ sung",
        src: "/microbit/materials/jumper-5-v1.webp",
      },
      {
        name: "Khay, khăn, ống nhỏ giọt",
        src: "/microbit/materials/rain-test-kit-v1.webp",
      },
    ],
    materialNote:
      "Chỉ nhỏ nước lên tấm dò lớn. Giữ micro:bit, mạch điều khiển và USB khô.",
    scratchResults: ["Trời khô", "Trời mưa"],
  },
  hongngoai: {
    titleLead: "Cảm biến",
    titleAccent: "hồng ngoại.",
    banner: "/microbit/banners/lesson-hongngoai-6x1-v2.webp",
    bannerWidth: 1920,
    bannerHeight: 320,
    number: "04",
    viewerTitle: "Lắp mạch thu hồng ngoại",
    headerImage: "/microbit/banner-hongngoai.png",
    materials: [
      board,
      expansion,
      { name: "Mạch thu hồng ngoại", src: "/catalog/covers/infrared-v2.webp" },
      {
        name: "3 dây cái–cái",
        src: "/microbit/materials/jumper-3-v1.webp",
      },
    ],
    materialNote:
      "Chỉ dùng nguồn IR thử đã được giáo viên kiểm tra. Không dùng lửa để thử module.",
    scratchResults: ["Có tín hiệu", "Chưa có tín hiệu"],
  },
  sieum: {
    titleLead: "Đo",
    titleAccent: "khoảng cách.",
    banner: "/microbit/banners/lesson-sieum-6x1-v2.webp",
    bannerWidth: 1920,
    bannerHeight: 320,
    number: "05",
    viewerTitle: "Lắp mạch đo khoảng cách",
    headerImage: "/microbit/banner-sieum.png",
    materials: [
      board,
      expansion,
      { name: "HC-SR04", src: "/catalog/covers/ultrasonic-v2.webp" },
      {
        name: "Cầu chia R1 / R2 và breadboard",
        src: "/microbit/materials/voltage-divider-v1.webp",
      },
      wires,
    ],
    materialNote:
      "Echo 5V phải được hạ mức trước khi nối P1. Giáo viên lắp và đo cầu chia trước khi cấp nguồn.",
    scratchResults: ["Ở gần", "Ở xa"],
  },
};
