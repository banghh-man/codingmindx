"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableCell, TableHead } from "@/components/ui/table";

type Part = {
  id: string;
  name: string;
  kind: string;
  desc: string;
  details: { label: string; value: string }[];
};

type PartPhoto = { src: string; href: string; alt: string };

const partImages: Record<
  string,
  { src: string; href: string; rearSrc?: string; detailImages?: PartPhoto[] }
> = {
  bo: {
    src: "https://cdn.sanity.io/images/ajwvhvgo/production/97d0aae4483c6acae040ee34512ae1459073455d-800x653.png?q=85&fit=max&auto=format",
    rearSrc:
      "https://cdn.sanity.io/images/ajwvhvgo/production/e87a84e4547c396feba8e2f59f72cc3fdd332a65-800x646.png?q=85&fit=max&auto=format",
    href: "https://microbit.org/get-started/features/overview/",
  },
  io: {
    src: "https://www.kittenbot.cc/cdn/shop/products/1_1.jpg?v=1555993766",
    detailImages: [
      {
        src: "https://www.kittenbot.cc/cdn/shop/products/2_1.jpg?v=1555993767",
        href: "https://www.kittenbot.cc/products/kittenbot-iobit-v2-0-for-microbit",
        alt: "IObit V2.0 · góc chụp bổ sung 1",
      },
      {
        src: "https://www.kittenbot.cc/cdn/shop/products/3_3.jpg?v=1555993770",
        href: "https://www.kittenbot.cc/products/kittenbot-iobit-v2-0-for-microbit",
        alt: "IObit V2.0 · góc chụp bổ sung 2",
      },
    ],
    href: "https://www.kittenbot.cc/products/kittenbot-iobit-v2-0-for-microbit",
  },
  usb: {
    src: "https://cdn.sanity.io/images/ajwvhvgo/production/9fe5a5b010975228e4b6c1b79e5e73a3be2c370c-1050x795.jpg?w=800&q=90&fit=min&auto=format",
    href: "https://microbit.org/buy/",
  },
  day: {
    src: "/microbit/mua.png",
    href: "/microbit/mua.png",
    detailImages: [
      {
        src: "https://makersupplies.sg/cdn/shop/products/rain3.JPG?v=1571739317",
        href: "https://makersupplies.sg/products/mh-rd-raindrop-sensor",
        alt: "Ảnh tham khảo dây và cảm biến MH-RD",
      },
      {
        src: "https://makersupplies.sg/cdn/shop/products/rain4.JPG?v=1571739317",
        href: "https://makersupplies.sg/products/mh-rd-raindrop-sensor",
        alt: "Ảnh tham khảo cảm biến MH-RD",
      },
    ],
  },
  den: {
    src: "/microbit/den.png",
    href: "/microbit/den.png",
    detailImages: [
      {
        src: "https://kittenbothk-eng.readthedocs.io/en/latest/_images/trafficlight.png",
        href: "https://kittenbothk-eng.readthedocs.io/en/latest/",
        alt: "Mô-đun đèn giao thông · ảnh tham khảo KittenBot",
      },
    ],
  },
  rain: {
    src: "/microbit/mua.png",
    href: "/microbit/mua.png",
    detailImages: [
      {
        src: "https://makersupplies.sg/cdn/shop/products/MH-RD_Raindrop_Sensor_Module_-_BC.png?v=1571739317",
        href: "https://makersupplies.sg/products/mh-rd-raindrop-sensor",
        alt: "Ảnh tham khảo cảm biến MH-RD",
      },
      {
        src: "https://makersupplies.sg/cdn/shop/products/rain3.JPG?v=1571739317",
        href: "https://makersupplies.sg/products/mh-rd-raindrop-sensor",
        alt: "Ảnh tham khảo cảm biến MH-RD · góc khác",
      },
    ],
  },
  ir: { src: "/microbit/ir.png", href: "/microbit/ir.png" },
  sonar: {
    src: "https://components101.com/sites/default/files/components/Ultrasonic-Sensor.jpg",
    href: "https://components101.com/sensors/ultrasonic-sensor-working-pinout-datasheet",
    detailImages: [
      {
        src: "https://components101.com/sites/default/files/component_pin/Ultrasonic-sensor-pinout.png",
        href: "https://components101.com/sensors/ultrasonic-sensor-working-pinout-datasheet",
        alt: "Sơ đồ chân cảm biến HC-SR04",
      },
    ],
  },
};

const parts: Part[] = [
  {
    id: "bo",
    name: "micro:bit V2.21",
    kind: "Bo điều khiển",
    desc: "Bo nhỏ có màn hình đèn, nút bấm và cảm biến để em tạo chương trình tương tác.",
    details: [
      {
        label: "Công dụng",
        value:
          "Chạy chương trình, nhận thao tác và đọc cảm biến để tạo các dự án tương tác.",
      },
      {
        label: "Mặt trước",
        value: "25 đèn LED dạng lưới 5 × 5 và hai nút bấm A, B.",
      },
      { label: "Chân nối", value: "Các chân lớn gồm P0, P1, P2, 3V và GND." },
      {
        label: "Mặt sau",
        value: "Có cổng micro-USB, nút đặt lại, loa và micro.",
      },
      {
        label: "Phiên bản",
        value: "V2.21, theo ký hiệu trên bo trong bộ lớp học.",
      },
    ],
  },
  {
    id: "io",
    name: "Mạch mở rộng IObit V2.0",
    kind: "Khe cắm và chân nối",
    desc: "Mạch giúp gắn micro:bit và đưa các chân tín hiệu ra hàng cắm cảm biến.",
    details: [
      {
        label: "Công dụng",
        value:
          "Giữ micro:bit và đưa các chân vào/ra ra cổng cắm để kết nối cảm biến, đèn và linh kiện.",
      },
      {
        label: "Cổng cảm biến",
        value:
          "Các cổng ba chân có tín hiệu, nguồn và GND; đọc nhãn in trên mạch trước khi cắm.",
      },
      {
        label: "Chân mở rộng",
        value:
          "Mạch có các chân analog và digital được đánh số, trong đó có P0–P20.",
      },
      {
        label: "An toàn",
        value: "Rút USB và pin trước khi thay đổi kết nối hoặc công tắc.",
      },
    ],
  },
  {
    id: "usb",
    name: "Cáp USB-A và micro-USB",
    kind: "Nguồn và nạp chương trình",
    desc: "Đầu lớn nối máy tính, đầu nhỏ nối cổng micro-USB trên micro:bit.",
    details: [
      {
        label: "Công dụng",
        value: "Cấp nguồn và truyền chương trình giữa máy tính và micro:bit.",
      },
      {
        label: "Đầu cắm",
        value: "Đầu USB-A nối máy tính; đầu micro-USB nối bo micro:bit.",
      },
      {
        label: "Lưu ý",
        value:
          "Một số cáp chỉ sạc. Nếu máy tính không nhận bo, hãy thử cáp có truyền dữ liệu.",
      },
      { label: "Cách rút", value: "Cầm phần đầu nối, không kéo vào sợi dây." },
    ],
  },
  {
    id: "day",
    name: "Dây nối đi kèm cảm biến mưa",
    kind: "Dây cắm",
    desc: "Dây nối tấm dò với mạch đọc của cảm biến mưa. Cầm vào đầu nhựa khi tháo dây.",
    details: [
      {
        label: "Công dụng",
        value: "Nối tấm dò với mạch đọc của bộ cảm biến mưa.",
      },
      {
        label: "Cách tháo",
        value: "Giữ phần đầu nhựa và rút thẳng; không kéo vào sợi dây.",
      },
      {
        label: "Khi lắp",
        value:
          "Giữ nguyên dây giữa tấm dò và mạch xanh, sau đó đối chiếu nhãn chân trong hướng dẫn.",
      },
    ],
  },
  {
    id: "den",
    name: "Đèn giao thông",
    kind: "Thiết bị phát sáng",
    desc: "Ba đèn đỏ, vàng, xanh giúp em luyện vòng lặp và thời gian chờ.",
    details: [
      {
        label: "Công dụng",
        value:
          "Phát tín hiệu đèn đỏ, vàng, xanh để học trình tự và thời gian chờ trong vòng lặp.",
      },
      { label: "Chân nối", value: "Mô-đun ghi R, Y, G và GND." },
      {
        label: "Ý nghĩa",
        value:
          "R là đỏ, Y là vàng, G là xanh; GND là chân chung theo ký hiệu trên mô-đun.",
      },
      {
        label: "An toàn",
        value:
          "Ngắt nguồn trước khi cắm và nhờ giáo viên kiểm tra trước khi cấp điện.",
      },
    ],
  },
  {
    id: "rain",
    name: "Cảm biến mưa MH-RD",
    kind: "Tấm dò và mạch đọc",
    desc: "Tấm đồng phát hiện nước; mạch xanh chuyển tín hiệu để chương trình đọc.",
    details: [
      {
        label: "Công dụng",
        value:
          "Nhận biết nước chạm vào tấm dò và gửi tín hiệu để chương trình phản hồi.",
      },
      {
        label: "Bộ phận",
        value: "Gồm tấm dò có các đường đồng và mạch đọc màu xanh.",
      },
      {
        label: "Điều chỉnh",
        value:
          "Núm trên mạch xanh thay đổi ngưỡng phát hiện; đọc nhãn chân ngay trên mô-đun.",
      },
      {
        label: "An toàn",
        value:
          "Chỉ nhỏ nước lên tấm dò khi có giáo viên; không làm ướt mạch xanh hoặc IObit.",
      },
      {
        label: "Trước khi nối",
        value: "Giáo viên kiểm tra mức điện áp tín hiệu.",
      },
    ],
  },
  {
    id: "ir",
    name: "Cảm biến hồng ngoại",
    kind: "Tín hiệu số",
    desc: "Mô-đun nhận tín hiệu hồng ngoại và đưa trạng thái ra chân DO.",
    details: [
      {
        label: "Công dụng",
        value:
          "Nhận tín hiệu hồng ngoại để chương trình phát hiện trạng thái của cảm biến.",
      },
      {
        label: "Chân DO",
        value: "Đưa tín hiệu số về bo; trạng thái tương ứng tùy loại mô-đun.",
      },
      {
        label: "Khi lắp",
        value: "Đọc ký hiệu chân và kiểm tra chiều cắm trước khi cấp nguồn.",
      },
      { label: "An toàn", value: "Không dùng lửa thật để thử cảm biến." },
    ],
  },
  {
    id: "sonar",
    name: "Cảm biến HC-SR04",
    kind: "Đo khoảng cách",
    desc: "Hai đầu tròn phát và nhận sóng siêu âm để ước tính khoảng cách đến vật.",
    details: [
      {
        label: "Công dụng",
        value:
          "Ước tính khoảng cách đến vật bằng thời gian sóng siêu âm đi và quay lại.",
      },
      {
        label: "VCC / GND",
        value: "Cấp nguồn và nối đất theo nhãn trên mô-đun.",
      },
      { label: "Trig", value: "Nhận xung bắt đầu phép đo." },
      {
        label: "Echo",
        value:
          "Báo thời gian sóng phản hồi; tín hiệu có thể cao hơn mức chân micro:bit chịu được.",
      },
      {
        label: "An toàn",
        value:
          "Cần mạch chia áp; giáo viên kiểm tra trước khi nối Echo với micro:bit.",
      },
    ],
  },
];

const tips: Record<string, string> = {
  bo: "Trong MakeCode, cho nút A hiện trái tim và nút B hiện mặt cười. Bấm thử hai nút trên bo ảo.",
  io: "Tìm số 2 trên mạch rồi lần theo cột đó. Em có nhận ra ba hàng màu vàng, đỏ và đen không?",
  usb: "So sánh hai đầu cáp trong ảnh. Tìm đầu nhỏ vừa với cổng trên đỉnh micro:bit.",
  day: "Lần theo dây đỏ từ tấm dò tới mạch xanh. Sau đó tìm hai đầu của dây nâu.",
  den: "Vẽ ba ô màu xanh, vàng, đỏ. Nếu mỗi màu sáng lần lượt 6, 3 và 6 giây, một vòng kéo dài bao lâu?",
  rain: "Quan sát các đường đồng trên tấm dò. Em hãy chỉ vị trí có thể nhỏ nước và phần cần giữ khô.",
  ir: "Phóng to ảnh và tìm ba chữ DO, GND, VCC. Chân nào gửi tín hiệu về micro:bit?",
  sonar:
    "Hãy tưởng tượng em vỗ tay trước một bức tường. Khi em đứng xa hơn, tiếng vọng đến sớm hay muộn hơn?",
};

export function Catalog() {
  const [selected, setSelected] = useState<Part | null>(null);
  const [active, setActive] = useState(0);
  const [large, setLarge] = useState(false);
  function openPart(part: Part) {
    setActive(0);
    setLarge(false);
    setSelected(part);
  }
  const selectedImage = selected ? partImages[selected.id] : null;

  const photos =
    selectedImage && selected
      ? [
          {
            src: selectedImage.src,
            alt: selectedImage.rearSrc ? "Mặt trước" : selected.name,
          },
          ...(selectedImage.rearSrc
            ? [{ src: selectedImage.rearSrc, alt: "Mặt sau" }]
            : []),
          ...(selectedImage.detailImages ?? []),
        ]
      : [];
  const photo = photos[active];
  return (
    <main>
      <header className="lab-title" data-banner="kit">
        <div>
          <div className="lab-overline">Bài 00</div>
          <h1>Giới thiệu linh kiện</h1>
          <p>Khám phá các bo mạch, cảm biến và dây nối trong bộ kit.</p>
        </div>
      </header>
      <p>
        Chọn linh kiện để xem công dụng và phóng to ảnh. Rút nguồn trước khi
        lắp.
      </p>
      <div className="catalog-grid">
        {parts.map((part) => {
          const image = partImages[part.id];
          return (
            <article className="lab-paper part-card" key={part.id}>
              <button
                type="button"
                className="part-card-image"
                onClick={() => openPart(part)}
                aria-label={"Xem " + part.name}
                aria-haspopup="dialog"
              >
                {image.rearSrc ? (
                  <span className="part-image-pair">
                    <span>
                      <Image
                        alt={`${part.name}, mặt trước`}
                        width={400}
                        height={326}
                        src={image.src}
                        unoptimized
                      />
                      <small>Mặt trước</small>
                    </span>
                    <span>
                      <Image
                        alt={`${part.name}, mặt sau`}
                        width={400}
                        height={323}
                        src={image.rearSrc}
                        unoptimized
                      />
                      <small>Mặt sau</small>
                    </span>
                  </span>
                ) : (
                  <Image
                    alt={part.name}
                    width={640}
                    height={400}
                    sizes="(max-width:700px) 95vw, (max-width:1100px) 45vw, 30vw"
                    src={image.src}
                    unoptimized
                  />
                )}
              </button>
              <button
                className="part-card-open"
                type="button"
                onClick={() => openPart(part)}
                aria-haspopup="dialog"
              >
                <span className="part-card-kind">{part.kind}</span>
                <span className="part-card-title">{part.name}</span>
                <span className="part-card-description">{part.desc}</span>
                <span className="part-card-prompt">
                  Nhấn để xem thông tin chi tiết
                </span>
              </button>
            </article>
          );
        })}
      </div>
      <section className="lab-paper mt-5">
        <h2>Phụ kiện trong bài nâng cao</h2>
        <p>
          Nam châm giúp nhận biết cửa đóng hay mở. Động cơ servo quay cánh cửa
          theo góc đã đặt. Hai điện trở trong cầu chia giúp giảm điện áp tín
          hiệu Echo. Thầy cô sẽ chuẩn bị những món này khi học trên lớp.
        </p>
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        {selected && selectedImage && (
          <DialogContent
            className={large ? "part-dialog is-large" : "part-dialog"}
            onEscapeKeyDown={(event) => {
              if (large) {
                event.preventDefault();
                setLarge(false);
              }
            }}
          >
            {!large && (
              <div
                aria-hidden="true"
                className="part-backdrop"
                style={{ backgroundImage: 'url("' + selectedImage.src + '")' }}
              />
            )}
            <div className="part-layout">
              <div className="part-gallery">
                <button
                  type="button"
                  className="part-preview"
                  aria-pressed={large}
                  onClick={() => setLarge(!large)}
                >
                  <Image src={photo.src} alt={photo.alt} fill unoptimized />
                  <span>
                    {large ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                    {large ? "Thu nhỏ" : "Phóng to"}
                  </span>
                </button>
                {photos.length > 1 && (
                  <div className="part-thumbs">
                    {photos.map((p, i) => (
                      <button
                        type="button"
                        key={p.src}
                        aria-pressed={active === i}
                        onClick={() => setActive(i)}
                      >
                        <Image src={p.src} alt={p.alt} fill unoptimized />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <section>
                <header>
                  <span className="part-dialog-kind">{selected.kind}</span>
                  <DialogTitle className="mt-2 text-2xl font-bold md:text-3xl">
                    {selected.name}
                  </DialogTitle>
                  <DialogDescription className="mt-2 text-base text-muted-foreground">
                    {selected.details[0].value}
                  </DialogDescription>
                </header>

                <Table className="part-details-table">
                  <thead>
                    <tr>
                      <TableHead>Thông tin</TableHead>
                      <TableHead>Chi tiết</TableHead>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.details.slice(1).map(({ label, value }) => (
                      <tr key={label}>
                        <TableCell className="font-semibold">{label}</TableCell>
                        <TableCell>{value}</TableCell>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <aside className="part-tip">
                  <strong>Em thử nhé</strong>
                  <p>{tips[selected.id]}</p>
                </aside>
              </section>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}
