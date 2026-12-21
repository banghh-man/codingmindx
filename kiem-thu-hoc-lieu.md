# Kiểm thử học liệu micro:bit

Ngày 21/12/2026 · Chrome · [Scratch](https://scratch.mit.edu/projects/editor/) và [MakeCode micro:bit](https://makecode.microbit.org/)

Mỗi buổi có ba cặp tệp Scratch và MakeCode. Tổng cộng có 14 bài mẫu, 14 bài trống và 14 dự án mini. Các bài trống được thử với khối lệnh tạm thời trong trình biên tập. Bản phát cho học viên vẫn để trống.

| Buổi | Bài mẫu Scratch | Bài mẫu MakeCode | Dự án mini |
|---|---|---|---|
| 01 | A và B di chuyển mèo | A hiện tim, B hiện mặt cười | Thẻ tên và sở thích |
| 02 | Di chuyển nhân vật bằng phím mũi tên | Các điểm LED di chuyển trên lưới | Trò chơi tính điểm. Scratch kết thúc sau 30 giây với 2 điểm trong lượt thử |
| 03 | Phím cách bật và tắt đèn | A và B hiển thị dữ liệu mô phỏng | Trạm thời tiết |
| 04 | Đổi phông xanh, vàng, đỏ | Chữ trên LED và nút A | MakeCode lần lượt ghi 100, 010, 001 lên P0, P1, P2 |
| 06 | Đổi giữa đóng và báo động | Chạy chương trình so sánh từ trường | Mã ABA mở két trong cả hai trình biên tập |
| 07 | Các phím A và B đổi trạng thái cửa | A hiện dấu tích, B hiện chữ X | Bãi xe chuyển từ xanh sang đỏ khi xe vào. Scratch đếm một lượt khi bấm A hai lần |
| 08 | Thử B, phím cách và A | A và B đều mở trong bài mẫu | Thử điều kiện mở cửa và mô phỏng cử chỉ |

## Điểm cần lưu ý khi dạy

- Bài mẫu và đề học viên có thể khác nhau có chủ đích. Ví dụ ở buổi 08, học viên cần sửa điều kiện để chỉ nhãn phải mới mở cửa.
- Buổi 06 trong tệp tải về là bài báo động khi nam châm rời cửa. Xưởng 3D dùng mô hình khóa từ mở khi đưa nam châm lại gần.
- Trong MakeCode, chọn Blocks sau khi nhập tệp. Màn hình LED có thể trống khi chương trình chỉ điều khiển chân tín hiệu. Quan sát các giá trị chân trên bo ảo.
- Phạm vi kiểm tra là chạy thử trong trình biên tập và quan sát các thao tác chính. Chưa thử trên phần cứng thật hoặc kiểm tra mọi tổ hợp đầu vào.

## Đóng gói lại

Chạy `node tools/package-homework.mjs` từ thư mục gốc. Gói đầy đủ có 42 tệp dự án, 7 đề và 7 bản mã nguồn dạng văn bản. Gói học viên có 14 tệp trống cùng 7 đề. Công cụ kiểm tra nội dung từng tệp sau khi nén.
