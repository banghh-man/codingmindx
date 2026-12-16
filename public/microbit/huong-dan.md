# Phòng thí nghiệm micro:bit — hướng dẫn dành cho lớp 5

Ngày soạn: 15/12/2026. Dựa trên 8 ảnh chủ bộ kit cung cấp và tài liệu liên kết cuối file.

**Đây là bản hướng dẫn chuẩn bị và thực hành có giáo viên kiểm tra. Chưa thử trên bộ kit thật.** Các sơ đồ là phương án đề xuất, không phải bằng chứng rằng mạch đã được đấu và đo thành công. Những module không thấy mã hãng phải được kiểm tra thông số trước khi phát cho học viên.

[Xem 5 bước lắp micro:bit và nối với máy tính trên Cadasio](https://instructions.online/?id=26970-ket%20noi%20microbit%20iobit). Bấm ▶ để bắt đầu, kéo để xoay, bấm mũi tên để chuyển bước. Màu hồng và xanh xám giúp phân biệt hai bo trong mô hình. Trên bo thật, hãy tìm hai nút A, B và khe dài.

## 1. Trong bộ đồ có gì?

| Ảnh | Quan sát trực tiếp | Mức xác định |
| --- | --- | --- |
| 1 và 2 | Mạch mở rộng có chữ IObit V2.0 ở mặt sau, cổng ba hàng, khe cắm micro:bit, USB, công tắc | Đọc được tên/phiên bản; phù hợp tài liệu KittenBot IObit V2.0 |
| 3 và 4 | Hai mặt micro:bit, mặt sau ghi V2.21; LED 5×5, A/B, logo cảm ứng, loa, microphone | Xác định micro:bit V2.21 |
| 5 | Chữ HC-SR04; bốn chân Vcc, Trig, Echo, Gnd | Xác định cảm biến khoảng cách siêu âm HC-SR04; chưa xác minh biến thể điện thực tế |
| 6 | Đèn đỏ/vàng/xanh; chân GND, R, Y, G; có linh kiện hạn dòng trên PCB | Xác định chức năng; chưa có hãng/model và giá trị điện trở để chốt dòng GPIO |
| 7 | Tấm MH-RD và mạch so sánh đi kèm, bốn chân AO/DO/GND/VCC | Bộ phát hiện ướt/mưa kiểu điện trở; chưa xác định hãng/phiên bản module điều khiển |
| 8 | Mạch xanh, đầu thu đen, biến trở, ba chân DO/GND/VCC | Hình dạng phù hợp cảm biến lửa hồng ngoại dùng comparator; **chưa chốt model chỉ từ ảnh** |

Ảnh 1–2 là hai mặt của một mạch; ảnh 3–4 cũng vậy. Đèn giao thông là thiết bị nhận lệnh, không phải cảm biến. Module ảnh 8 không đủ cơ sở để gọi là cảm biến nhiệt độ hay cảm biến tránh vật cản.

## 2. Ba ý tưởng dễ nhớ

- **micro:bit là bộ não**: đọc thông tin rồi ra quyết định.
- **Cảm biến là giác quan**: phát hiện ướt, nhận ánh sáng hồng ngoại hoặc đo khoảng cách.
- **Đèn là tín hiệu trả lời**: micro:bit bảo đèn sáng hay tắt.

Một chân có thể mang điện hoặc mang thông tin. Cắm vừa chưa có nghĩa là cắm đúng!

| Chữ trên mạch | Cách hiểu |
| --- | --- |
| GND | Đường chung để mạch điện hoạt động; thường dùng dây đen |
| 3V / 3.3V | Nguồn điện thấp dành cho phần phù hợp |
| 5V | Nguồn khác 3V; không đưa vào chân tín hiệu micro:bit |
| VCC / + | Chân nhận nguồn của module; phải xem module cần bao nhiêu volt |
| P1, P2… | Chân tín hiệu micro:bit, số phải trùng chương trình |
| AO | Tín hiệu thay đổi liên tục, đọc thành số tương đối |
| DO | Tín hiệu hai trạng thái 0/1, không nhất thiết 1 nghĩa là phát hiện |
| G trên đèn | Green: điều khiển đèn xanh; **không phải GND** |

## 3. Quy tắc trước khi bắt đầu

1. Rút USB và tháo nguồn pin trước khi cắm/rút dây hoặc micro:bit.
2. Cầm cạnh bảng, không cầm hoặc bẻ chân kim loại.
3. Không nối 3V với GND; không để mạch trên vật kim loại.
4. Không nối 5V, Echo 5V hoặc đầu ra module cấp 5V thẳng vào GPIO micro:bit.
5. Học từng module riêng trước. Chưa nối tất cả chỉ vì còn cổng trống.
6. Thấy nóng bất thường, mùi lạ, màn hình tắt khi cắm dây: ngắt nguồn và báo giáo viên; không thử cắm đi cắm lại khi còn điện.
7. Chỉ nhỏ nước lên tấm dò mưa; không làm ướt micro:bit, dây USB hay mạch điều khiển.
8. Không dùng nến, bật lửa, bếp hoặc lửa thật trong bài học của học viên. Module hồng ngoại không thay thế thiết bị báo cháy.

Các hạn chế nguồn và chân được đối chiếu với [tài liệu nguồn micro:bit](https://tech.microbit.org/hardware/power-supply/) và [chân micro:bit](https://makecode.microbit.org/device/pins).

## 4. Chuẩn bị của giáo viên

- Máy tính có trình duyệt và cáp **micro-USB truyền dữ liệu**, không chỉ sạc.
- Dây Dupont cái–cái phù hợp các chân đực; breadboard và dây nối cho bài siêu âm.
- Đồng hồ đo điện để kiểm tra rail 3,3V, 5V và đầu ra module.
- Điện trở cho cầu chia Echo: đề xuất R1 = 2,2 kΩ và R2 = 3,3 kΩ, dung sai 1%; module chuyển mức một chiều phù hợp tín hiệu xung là phương án khác.
- Điện trở nối tiếp bổ sung cho đèn nếu chưa xác định dòng; giáo viên có thể bắt đầu bằng 1 kΩ mỗi nhánh, thử từng màu rồi đo. Không tăng dòng để đèn sáng hơn khi chưa kiểm tra giới hạn GPIO.
- Khay nhựa, khăn giấy, ống nhỏ giọt và nước sạch cho bài mưa.
- Nhãn màu ghi P1/P2… và GND, không chỉ dùng màu dây để phân biệt.

Trước buổi học: xác minh đúng tài liệu module 3,3V, đo đầu ra không vượt nguồn logic micro:bit; thử đủ từng bài. Không suy ra khả năng chịu dòng của GPIO từ số ampere ghi cho nguồn mạch mở rộng.

## 5. Đọc mạch mở rộng IObit

Với ảnh 1: khe đen lớn ở trên, jack âm thanh ở dưới trái, USB và nút xanh ở dưới phải:

- Hàng **vàng** là tín hiệu, theo số in ngay trên cột.
- Hàng **đỏ** là nguồn; phải đọc nhãn điện áp, không mặc định mọi chân đỏ là 5V.
- Hàng **đen** là GND.
- Cụm riêng bên trái in **GND/5V** khác các cột GPIO; không đếm từ cụm này để tìm P0.

## Lắp hai bo và kết nối với máy tính

1. Rút pin và USB. Đặt IObit sao cho nút xanh ở góc dưới bên phải. Ngửa mặt có hai nút A và B của micro:bit.
2. Giữ hai bo song song. Đưa cạnh tiếp xúc vàng vào khe đen, trượt đều hai bên. Nếu kẹt, dừng lại và nhờ thầy cô.
3. Khi dùng P0, gạt công tắc loa IObit về hình loa gạch. Chỉ lắp **một bài mỗi lần** vì các bài dùng lại cùng chân.
4. Sau khi thầy cô kiểm tra, dùng dây truyền dữ liệu nối micro-USB trên micro:bit với máy tính. Tìm ổ MICROBIT. Để trống cổng cạnh nút xanh. Bài dùng nguồn 5V cần giáo viên kiểm tra riêng.
5. Trong [MakeCode](https://makecode.microbit.org/) mở Import, chọn tệp .mkcd, tải .hex rồi chép vào ổ MICROBIT. Chờ đèn báo ngừng nháy. Có thể dán mã trong tệp .ts.txt vào mục JavaScript của dự án mới. Buổi 08 cần thêm tiện ích Bluetooth.
6. Khi đổi sang [Scratch](https://scratch.mit.edu/microbit), lưu bài cũ. Mở Scratch Link, bật Bluetooth và nạp tệp .hex của Scratch. Mở tệp .sb3 trong Scratch, thêm tiện ích micro:bit nếu chưa thấy rồi chọn đúng tên bo. Khi trở lại MakeCode, nạp lại bài cũ.

## Bảng dây của từng bài riêng

| Bài | Đầu linh kiện | Đầu IObit |
| --- | --- | --- |
| Đèn | GND, G xanh, Y vàng, R đỏ | GND đen, P0, P1, P2 tương ứng |
| Mưa | Hai chân tấm đồng | Cặp chân dò riêng trên mạch nhỏ |
| Mưa | GND, VCC, DO | GND, 3,3V đã đo, P0. Bỏ trống AO |
| Hồng ngoại | GND, VCC, DO | GND, 3,3V đã đo, P0 |
| Siêu âm | GND, VCC, Trig | GND chung, 5V do giáo viên xác minh, P0 |
| Siêu âm | Echo | Qua cầu chia đã đo đến P1 |

- **Đèn** cần kiểm tra điện trở hạn dòng. G là tín hiệu đèn xanh. GND là đường chung. Không nối cả ba màu với hàng đỏ. Mã mẫu cho xanh 10 giây, vàng 5 giây và đỏ 10 giây.
- **Mưa và hồng ngoại** chỉ dùng sau khi giáo viên xác minh module chạy được ở 3,3 V và chân đỏ dưới cột 2 có đúng điện áp. Đọc DO mỗi nửa giây, so sánh hai trạng thái. Giữ bo, dây và máy tính khô. Chỉ nhỏ hai giọt nước lên tấm dò rồi rút điện và lau khô. Module hồng ngoại chưa rõ mã, không dùng lửa.
- **HC-SR04** cần giáo viên lắp cầu chia. Echo đi qua R1 2,2 kΩ đến điểm giữa. Nối R2 3,3 kΩ từ điểm giữa đến GND. Chỉ nối điểm giữa với P1 sau khi đo và xác nhận mức phù hợp. Không nối Echo 5V thẳng vào micro:bit. Thiếu linh kiện thì chỉ học trên hình.
- **Servo** của buổi 06 và 08 dùng tín hiệu P0. Bài ghép buổi 07 chuyển servo sang P2 để P0 và P1 dành cho siêu âm. Tắt nguồn trước khi đổi dây. Giáo viên chuẩn bị nguồn riêng đúng thông số servo và nối GND chung. Không lấy nguồn servo từ chân tín hiệu hay chân 3V của bo. Thử góc quay với tay đòn rời trước khi gắn vào cửa.

## Tự kiểm tra

Nếu màn hình không đổi, hãy kiểm tra tệp đã nạp và cáp dữ liệu. Nếu đèn sai màu, rút điện rồi so từng chữ G, Y, R với bảng. Nếu không nhận số đo siêu âm, báo thầy cô kiểm tra nguồn và cầu chia. Nếu bo nóng, dừng thực hành và báo giáo viên ngay.

Scratch minh họa kết quả trên sân khấu. Dùng MakeCode để thử cảm biến và đèn thật. Mô hình 3D mô tả cách lắp dựa trên ảnh, không mô phỏng điện.

[Chân micro:bit](https://makecode.microbit.org/device/pins) · [Mạch IObit](https://docs.rs-online.com/a4bf/A700000007295351.pdf) · [Scratch Link](https://support.microbit.org/support/solutions/articles/19000026080-using-the-micro-bit-with-scratch)
