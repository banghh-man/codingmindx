# microLAB · 35 bài thực hành với micro:bit 3D

Mở Bài tập về nhà và chạm MIBOT để chọn bài. Mạch đã được lắp trên bàn mô phỏng. Dùng MindBlocks hoặc MakeCode để lập trình. Mở Thử mạch để thay đổi tín hiệu. Các chân nối trong tài liệu dùng cho mô phỏng.

## Buổi 01 · Hai nút A và B

### 1. Hai nút, hai biểu tượng · Bài chính

micro:bit · LED 5 × 5 và nút A, B

1. Dùng hai nút trên micro:bit để gửi tín hiệu bằng hình.
2. Tạo hai sự kiện. Khi bấm A, hiện trái tim. Khi bấm B, hiện mặt cười.
3. Chạy rồi bấm A, B, A trên bo. Hình cuối phải là trái tim.

### 2. Trái tim đập · Luyện thêm

micro:bit · LED 5 × 5 và nút A, B

1. Làm trái tim trên lưới LED đập 5 nhịp.
2. Khi bấm A, lặp 5 lần. Vẽ tim lớn, đợi 0,5 giây, vẽ tim nhỏ rồi đợi 0,5 giây.
3. Bấm A và đếm 5 nhịp trong 5 giây. Sau đó xóa LED.

### 3. Xúc xắc · Thử thách

micro:bit · LED 5 × 5 và nút A, B

1. Biến bo micro:bit thành xúc xắc khi lắc.
2. Trong sự kiện lắc, lấy số ngẫu nhiên từ 1 đến 6 rồi hiện số đó lên LED.
3. Mở Thử mạch, chọn Lắc rồi nhả. Thử 10 lần, không được có 0 hoặc 7.

### 4. Máy biểu cảm · Tổng hợp

micro:bit · LED 5 × 5 và nút A, B

1. Cho micro:bit đổi cảm xúc và xóa màn hình.
2. Nút A vẽ mặt cười, B vẽ mặt buồn. Khi lắc, xóa toàn bộ LED.
3. Bấm A rồi B, sau đó chọn Lắc trong Thử mạch. Kiểm tra cả 25 LED đã tắt.

### 5. Thẻ tên thông minh · Dự án mini

micro:bit · LED 5 × 5 và nút A, B

1. Làm thẻ tên điện tử có hai chế độ trên micro:bit.
2. Khi bắt đầu, chạy chữ tên em không dấu. Bấm A để hiện sở thích, B để hiện tên. A+B xóa LED.
3. Chạy lại, thử A, B rồi A+B trong Thử mạch. Kiểm tra từng thông điệp.

## Buổi 02 · Di chuyển nhặt sao

### 6. Điều khiển điểm sáng · Bài chính

micro:bit · LED 5 × 5 và nút A, B

1. Di chuyển một điểm sáng trên lưới 5 × 5.
2. Đặt x và y bằng 0. A tăng x, B tăng y. Sau 4 quay về 0. Xóa LED rồi vẽ điểm mới.
3. Bấm A 5 lần rồi B 5 lần. Điểm trở lại góc trên trái.

### 7. Hứng sao · Luyện thêm

micro:bit · LED 5 × 5 và nút A, B

1. Đưa điểm sáng đến ngôi sao ở (2,1).
2. Vẽ sao và người chơi. A đi phải, B đi xuống. Khi trùng tọa độ, tăng điểm và chuyển sao sang (4,3).
3. Từ (0,0), bấm A, A, B. Kiểm tra điểm chỉ tăng một lần.

### 8. Né thiên thạch · Thử thách

micro:bit · LED 5 × 5 và nút A, B

1. Né chấm sáng rơi trên màn hình micro:bit.
2. Cho người chơi ở hàng 4, A đi trái và B đi phải. Mỗi 0,5 giây tăng hàng của thiên thạch. Khi va chạm hiện X và dừng.
3. Thử đứng đúng cột rơi rồi chạy lại và né sang bên. So sánh hai kết quả.

### 9. Đua điểm · Tổng hợp

micro:bit · LED 5 × 5 và nút A, B

1. Thu đủ 5 sao để bật biểu tượng chiến thắng.
2. Mỗi lần chạm sao, cộng 1 và chọn vị trí khác. Đủ 5 điểm thì vẽ cúp. Khi lắc, đặt điểm về 0.
3. Dùng A, B để nhặt sao. Chọn Lắc trong Thử mạch để bắt đầu lại.

### 10. Máy chơi game mini · Dự án mini

micro:bit · LED 5 × 5 và nút A, B

1. Làm trò chơi nhặt sao trong 30 giây trên micro:bit.
2. A+B bắt đầu và đặt lại điểm. Dùng A, B di chuyển. Đếm 30 lượt đợi 1 giây song song với việc nhận nút. Hết giờ, ngừng tính điểm và hiện tổng.
3. Chơi hai lượt. Lượt thứ hai không di chuyển và kiểm tra điểm bằng 0.

## Buổi 03 · Cảm biến trên bo

### 11. Trạm đo trên bo · Bài chính

micro:bit · nhiệt độ, hướng và ánh sáng trong Thử mạch

1. Đọc nhiệt độ và hướng bằng hai nút micro:bit.
2. Nút A hiện nhiệt độ, B hiện góc la bàn. A+B đảo biến bật đèn và cập nhật LED.
3. Mở Thử mạch, đặt 28 °C và 90°. Thử A, B rồi A+B hai lần.

### 12. La bàn bỏ túi · Luyện thêm

micro:bit · nhiệt độ, hướng và ánh sáng trong Thử mạch

1. Hiện N, E, S hoặc W theo hướng của bo.
2. Đọc hướng khi nhấn A. Chia các vùng theo mốc 45°, 135°, 225° và 315°. Vùng quanh 0° là N.
3. Đổi hướng trong Thử mạch. Kiểm tra 0°, 90°, 180°, 270° và 359°.

### 13. Đèn cảm ứng ánh sáng · Thử thách

micro:bit · nhiệt độ, hướng và ánh sáng trong Thử mạch

1. Cho LED trên bo tự bật khi tối và tắt khi sáng.
2. Trong vòng lặp đọc ánh sáng, dưới 80 thì vẽ mặt trăng, từ 80 trở lên thì xóa LED.
3. Trong Thử mạch, chuyển ánh sáng từ 79 sang 80 rồi trở về 79.

### 14. Cảnh báo nóng · Tổng hợp

micro:bit · nhiệt độ, hướng và ánh sáng trong Thử mạch

1. Cho bo cảnh báo khi nhiệt độ vượt 30 °C.
2. Trong vòng lặp, đọc nhiệt độ. Nếu lớn hơn 30 thì hiện mặt buồn, ngược lại hiện mặt cười.
3. Trong Thử mạch, thử 29, 30 và 31 °C rồi hạ về 30 °C.

### 15. Trạm thời tiết · Dự án mini

micro:bit · nhiệt độ, hướng và ánh sáng trong Thử mạch

1. Ghi nhiệt độ cao nhất bằng micro:bit và xem lại khi lắc.
2. Gán kỷ lục bằng nhiệt độ lúc bắt đầu. Cập nhật khi số đo lớn hơn. A xem nhiệt độ, B xem hướng, lắc để xem kỷ lục.
3. Trong Thử mạch, đặt 27, 35 rồi 24 °C. Lắc bo, LED phải hiện 35.

## Buổi 04 · Ba màu đèn

### 16. Đèn giao thông ba màu · Bài chính

micro:bit + IObit · đèn xanh P0, vàng P1, đỏ P2

1. Điều khiển ba bóng đèn trên IObit.
2. Lặp mãi: bật P0 trong 6 giây, P1 trong 3 giây, P2 trong 6 giây. Tắt chân cũ trước khi bật chân mới.
3. Quan sát hai chu kỳ. Mỗi lúc chỉ một đèn sáng.

### 17. Đèn ban đêm · Luyện thêm

micro:bit + IObit · đèn xanh P0, vàng P1, đỏ P2

1. Điều khiển đèn vàng bằng cảm biến ánh sáng trên bo.
2. Đọc ánh sáng liên tục. Dưới 80 ghi 1 lên P1, ngược lại ghi 0. Giữ P0 và P2 tắt.
3. Mở Thử mạch. Thử 79 và 80, kiểm tra đèn vàng đổi trạng thái.

### 18. Đổi nhịp · Thử thách

micro:bit + IObit · đèn xanh P0, vàng P1, đỏ P2

1. Rút ngắn chu kỳ đèn còn 10 giây.
2. Bật lần lượt P0, P1 và P2 trong 4, 2 và 4 giây. Tắt từng đèn trước khi chuyển màu.
3. Đếm ba chu kỳ trong 30 giây ở tốc độ thường.

### 19. Nút qua đường · Tổng hợp

micro:bit + IObit · đèn xanh P0, vàng P1, đỏ P2

1. Ghi yêu cầu qua đường bằng nút A trên micro:bit.
2. Nút A đặt biến yêu cầu bằng 1. Hết xanh và vàng, bật P2. Nếu có yêu cầu, hiện dấu tích rồi xóa yêu cầu trước khi về xanh.
3. Bấm A lúc xanh. Dấu tích chỉ xuất hiện khi đỏ và không tự lặp lại ở lượt sau.

### 20. Ngã tư thông minh · Dự án mini

micro:bit + IObit · đèn xanh P0, vàng P1, đỏ P2

1. Tạo hai chế độ ngày và đêm cho cụm đèn.
2. Đầu mỗi chu kỳ, đọc ánh sáng. Từ 80 trở lên chạy xanh 6, vàng 3, đỏ 6 giây. Khi tối, tắt xanh và đỏ rồi nháy vàng mỗi nửa giây.
3. Đặt ánh sáng 120 rồi 40 trong Thử mạch. Chờ hết chu kỳ và kiểm tra chế độ đêm. Đổi lại 120.

## Buổi 06 · Nam châm và servo

### 21. Khóa từ thông minh · Bài chính

micro:bit + IObit · nam châm, servo P2 và cửa

1. Dùng nam châm để điều khiển servo cửa.
2. Đọc độ mạnh từ trường trong vòng lặp. Từ 300 µT, xoay servo P2 tới 90°. Dưới ngưỡng, trả về 0°.
3. Kéo nam châm lên micro:bit rồi kéo ra xa. Xem số đo trong Thử mạch và quan sát cửa.

### 22. Mật mã · Luyện thêm

micro:bit + IObit · servo P2 và cửa

1. Mở cửa bằng chuỗi A, B, A trên bo.
2. Lưu bước nhập bằng biến. Đúng thứ tự thì tăng bước, sai thì đặt lại. Đủ ba bước, mở P2 tới 90° trong 3 giây rồi đóng về 0°.
3. Thử A, A, B và A, B, A từ trạng thái ban đầu. Chỉ chuỗi đúng mở cửa.

### 23. Khóa tạm thời · Thử thách

micro:bit + IObit · servo P2 và cửa

1. Ngăn mở cửa trong 10 giây sau ba lần nhập sai.
2. Dùng A là sai, B là đúng. Đếm lần sai. Khi đủ 3, đặt biến khóa, giữ P2 ở 0°, đợi 10 giây rồi xóa khóa và bộ đếm.
3. Bấm A ba lần rồi B ngay. Cửa vẫn đóng. Sau 10 giây bấm B để mở.

### 24. Chuông cửa · Tổng hợp

micro:bit + IObit · servo P2 và cửa

1. Chỉ mở cửa sau khi có khách gọi.
2. A hiện chuông trên LED và ghi nhận khách. B kiểm tra biến khách, mở P2 tới 90° trong 3 giây, đóng rồi xóa biến.
3. Bấm B trước khi bấm A. Sau đó thử A rồi B và quan sát cửa tự đóng.

### 25. Két sắt điện tử · Dự án mini

micro:bit + IObit · nam châm, servo P2 và cửa

1. Kết hợp chìa nam châm và mật mã để bảo vệ két.
2. Chỉ nhận chuỗi A, B, A khi từ trường từ 300 µT. Nếu đúng, hiện dấu tích và mở servo P2. Khi rút chìa, đóng cửa và xóa tiến trình.
3. Nhập đúng khi chưa có nam châm, rồi thử lại khi có. Rút nam châm lúc cửa mở.

## Buổi 07 · Cửa tự động

### 26. Cửa tự động · Bài chính

micro:bit + IObit · siêu âm P0/P1, servo P2 và cửa

1. Dùng cảm biến siêu âm để mở cửa dưới 20 cm.
2. Lặp đọc khoảng cách. Dưới 20 cm, xoay servo P2 tới 90°, còn lại đặt 0°. Trong MakeCode dùng Trig P0, đọc xung P1 và chia cho 58.
3. Mở Thử mạch, thử 19, 20, 21 cm. Chỉ 19 cm mở cửa.

### 27. Không chạm · Luyện thêm

micro:bit + IObit · siêu âm P0/P1, servo P2 và cửa

1. Chỉnh ngưỡng mở cửa xuống dưới 10 cm.
2. So sánh khoảng cách với 10, đặt P2 ở 90° khi gần, 0° khi xa. Hiện khoảng cách lên LED khi nhấn A.
3. Dùng Thử mạch để thử 9, 10 và 11 cm. Đối chiếu số trên LED với cửa.

### 28. Báo mưa · Thử thách

micro:bit + IObit · cảm biến mưa P0

1. Dùng tấm cảm biến thay vì phím giả lập mưa.
2. Đọc P0 liên tục. Khi chuyển từ 0 sang 1, nháy biểu tượng giọt nước ba lần. Nhớ trạng thái trước để tránh báo lặp.
3. Bật Mưa trong Thử mạch, giữ nguyên rồi tắt và bật lại. Mỗi đợt mưa chỉ báo một lần.

### 29. Cửa tránh mưa · Tổng hợp

micro:bit + IObit · siêu âm P0/P1, mưa P8, servo P2 và cửa

1. Chỉ mở cửa khi khách đứng gần và trời khô.
2. Đọc khoảng cách và chân P8. Nếu dưới 20 cm và P8 bằng 0, mở servo P2 tới 90°. Các trường hợp còn lại đóng về 0°.
3. Thử cả bốn tổ hợp 15 hoặc 25 cm với Mưa bật hoặc tắt.

### 30. Bãi đỗ xe · Dự án mini

micro:bit + IObit · siêu âm P0/P1, servo P2, thanh chắn và đèn xanh P8, vàng P12, đỏ P13

1. Dùng siêu âm, thanh chắn và cụm đèn để đếm xe.
2. Khi xe dưới 15 cm, bật đỏ P13, nâng thanh chắn P2 tới 90° và cộng một lượt nếu trước đó trống. Khi xe rời, hạ chắn, bật xanh P8 và tắt đỏ. A hiện số lượt.
3. Thử 30 → 10 → 8 → 30 → 10 cm. Bộ đếm phải là 2, không phải 3.

## Buổi 08 · Cửa nhận lệnh AI

### 31. Cửa nhận nhãn cử chỉ · Bài chính

micro:bit + IObit · servo P2 và cửa

1. Mô phỏng nhãn trái bằng A, phải bằng B và không xác định bằng A+B.
2. Khi nhận B, mở servo P2 tới 90° trong 2 giây rồi đóng về 0°. A và A+B giữ cửa đóng.
3. Thử cả ba nhãn trong Thử mạch. Chỉ nhãn phải được mở cửa.

### 32. Nhận cử chỉ · Luyện thêm

micro:bit + IObit · servo P2 và cửa

1. Hiển thị phản hồi cho mỗi nhãn trên màn hình bo.
2. A vẽ mũi tên trái và đóng cửa. B vẽ mũi tên phải và mở servo P2. A+B xóa hình và đóng cửa.
3. Thử B, A rồi A+B. So sánh góc cửa với từng hình LED.

### 33. Lệnh lạ · Thử thách

micro:bit + IObit · servo P2 và cửa

1. Đóng cửa ngay khi gặp nhãn lạ.
2. B mở cửa. A đóng cửa. Trong sự kiện A+B, đặt P2 về 0° và vẽ dấu hỏi trên micro:bit.
3. Dùng Thử mạch để gửi B rồi A+B. Cửa phải đóng ngay và LED hiện dấu hỏi.

### 34. Xác thực hai bước · Tổng hợp

micro:bit + IObit · servo P2 và cửa

1. Kết hợp nhãn phải với nút xác nhận trong 5 giây.
2. B bật biến chờ trong 5 giây. Chỉ khi đang chờ, A mới được mở servo P2. Sau khi dùng, xóa chờ. A+B đóng và hủy.
3. Thử xác nhận sau 2 giây và sau 6 giây. Chỉ lần đầu được mở.

### 35. Nhà thông minh · Dự án mini

micro:bit + IObit · siêu âm P0/P1, mưa P8, servo P2 và cửa

1. Kết hợp nhãn cử chỉ, khoảng cách và mưa để bảo vệ cửa.
2. B ghi yêu cầu, A hoặc A+B hủy. Trong vòng lặp, chỉ mở P2 khi có yêu cầu, dưới 20 cm và P8 bằng 0. Nếu mưa, đóng ngay và xóa yêu cầu.
3. Đặt 15 cm, trời khô rồi bấm B. Bật Mưa khi cửa đang mở. Tắt mưa, cửa phải chờ lệnh B mới.
