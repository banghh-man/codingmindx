# Cadasio · Bài 02–05

Khi nhập ZIP, tắt Centre Components và Merge Multibody parts. Chọn Glossy và góc nhìn từ trên. Bật Overlay Default, Autostart và chuyển động tiến/lùi. Giữ nguyên vị trí các bo. Mỗi Wire_N gồm dây và hai đầu cắm. Chọn cả nhóm theo tiền tố, ẩn tất cả dây ở bước đầu rồi hiện dần, giữ lại dây đã nối. Ở bước cuối lấy toàn cảnh để đối chiếu. Các vị trí chỉ là minh họa.

## 02-den · Đèn giao thông

Module có chân GND / R / Y / G. G là đèn xanh, không phải GND. Không nối R, Y hoặc G với hàng đỏ nguồn. Model/hãng và dòng điện chưa được xác nhận.

### 1. Ngắt nguồn, chuẩn bị bàn học

Toàn cảnh

Rút USB và pin. Mỗi lần chỉ lắp một bài. Nhờ thầy cô gạt công tắc loa IObit về hình loa bị gạch để dùng chân P0.

USB và pin đã được rút. Không cắm dây khi mạch đang có điện.

### 2. Nối đường chung

Hiện Wire_1_ · #334155 · GND IObit → GND đèn

Dùng dây nối GND hàng đen của IObit với chân ghi GND trên đèn.

Lần theo dây từ GND IObit đến GND đèn. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 3. Nối đèn đỏ

Hiện Wire_2_ · #dc2626 · P2 → R đèn

Nối chân tín hiệu P2 hàng vàng đến R. Giáo viên xác minh điện trở hạn dòng trước khi thử.

Lần theo dây từ P2 đến R đèn. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 4. Nối đèn vàng

Hiện Wire_3_ · #b77906 · P1 → Y đèn

Nối P1 hàng vàng đến Y. Tránh chân đỏ ngay dưới P1.

Lần theo dây từ P1 đến Y đèn. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 5. Nối đèn xanh

Hiện Wire_4_ · #15803d · P0 → G đèn

Nối P0 hàng vàng đến G. Đây là tín hiệu điều khiển xanh.

Lần theo dây từ P0 đến G đèn. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 6. Kiểm tra rồi mới cấp điện

Toàn cảnh

Đọc lại từng đầu dây trong bảng. Giáo viên kiểm tra nguồn, thứ tự chân và mức tín hiệu, sau đó mới cho cấp điện và nạp chương trình qua USB trên micro:bit.

Mô hình chỉ hướng dẫn vị trí và đường dây. Chưa chứng nhận mạch thật đã đấu an toàn.

## 03-mua · Cảm biến mưa

Giáo viên phải xác nhận module hỗ trợ 3,3V. Chỉ nhỏ nước lên tấm dò lớn. Giữ micro:bit, mạch điều khiển và USB khô. Bài này đọc DO (0 hoặc 1). Để chân AO trống.

### 1. Ngắt nguồn, chuẩn bị bàn học

Toàn cảnh

Rút USB và pin. Mỗi lần chỉ lắp một bài. Nhờ thầy cô gạt công tắc loa IObit về hình loa bị gạch để dùng chân P0.

USB và pin đã được rút. Không cắm dây khi mạch đang có điện.

### 2. Nối tấm dò — dây thứ nhất

Hiện Wire_1_ · #b45309 · Tấm dò chân 1 → Đầu dò chân 1

Dây trong ảnh nối tấm dò với cặp chân riêng trên mạch nhỏ. Không nhầm với VCC/GND/AO/DO.

Lần theo dây từ Tấm dò chân 1 đến Đầu dò chân 1. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 3. Nối tấm dò — dây thứ hai

Hiện Wire_2_ · #dc2626 · Tấm dò chân 2 → Đầu dò chân 2

Nối chân còn lại của tấm dò tới chân còn lại của đầu nối tấm dò trên mạch điều khiển.

Lần theo dây từ Tấm dò chân 2 đến Đầu dò chân 2. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 4. Nối GND

Hiện Wire_3_ · #334155 · GND IObit → GND bộ mưa

Nối GND chung. Thứ tự chân mạch thật phải đọc theo chữ, có thể khác hình minh họa.

Lần theo dây từ GND IObit đến GND bộ mưa. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 5. Nối nguồn thấp

Hiện Wire_4_ · #dc2626 · 3V đã kiểm tra → VCC bộ mưa

Nối VCC vào chân đỏ dưới số 2 sau khi thầy cô đo đủ 3,3 V. Tránh cụm 5V bên trái.

Lần theo dây từ 3V đã kiểm tra đến VCC bộ mưa. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 6. Đọc tín hiệu mưa

Hiện Wire_5_ · #7c3aed · P0 → DO bộ mưa

Nối DO đến P0. Để chân AO trống. Chỉ thử một cảm biến mỗi lần.

Lần theo dây từ P0 đến DO bộ mưa. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 7. Kiểm tra rồi mới cấp điện

Toàn cảnh

Đọc lại từng đầu dây trong bảng. Giáo viên kiểm tra nguồn, thứ tự chân và mức tín hiệu, sau đó mới cho cấp điện và nạp chương trình qua USB trên micro:bit.

Mô hình chỉ hướng dẫn vị trí và đường dây. Chưa chứng nhận mạch thật đã đấu an toàn.

## 04-hongngoai · Đầu thu hồng ngoại

Nhận diện từ ảnh chưa đủ chốt model. Chỉ thực hành sau khi xác nhận đây là module hồng ngoại DO/GND/VCC, dùng được ở 3,3V. Không dùng nến hoặc bật lửa. Không coi module là thiết bị báo cháy.

### 1. Ngắt nguồn, chuẩn bị bàn học

Toàn cảnh

Rút USB và pin. Mỗi lần chỉ lắp một bài. Nhờ thầy cô gạt công tắc loa IObit về hình loa bị gạch để dùng chân P0.

USB và pin đã được rút. Không cắm dây khi mạch đang có điện.

### 2. Nối GND

Hiện Wire_1_ · #334155 · GND IObit → GND module

Đọc đúng nhãn GND trên module ba chân.

Lần theo dây từ GND IObit đến GND module. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 3. Nối nguồn 3V

Hiện Wire_2_ · #dc2626 · 3V đã kiểm tra → VCC module

Nhờ thầy cô xác nhận bo dùng được 3,3 V và đo chân đỏ dưới số 2 trước khi nối VCC.

Lần theo dây từ 3V đã kiểm tra đến VCC module. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 4. Nối tín hiệu

Hiện Wire_3_ · #7c3aed · P0 → DO module

Nối DO đến P0. Hãy thử và ghi lại số 0 hoặc 1 ứng với mỗi trạng thái.

Lần theo dây từ P0 đến DO module. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 5. Kiểm tra rồi mới cấp điện

Toàn cảnh

Đọc lại từng đầu dây trong bảng. Giáo viên kiểm tra nguồn, thứ tự chân và mức tín hiệu, sau đó mới cho cấp điện và nạp chương trình qua USB trên micro:bit.

Mô hình chỉ hướng dẫn vị trí và đường dây. Chưa chứng nhận mạch thật đã đấu an toàn.

## 05-sieum · Đo khoảng cách

Echo HC-SR04 loại 5V không được nối trực tiếp GPIO micro:bit. Cầu chia phải lắp và đo trước. Thiếu điện trở/chuyển mức thì chỉ xem hướng dẫn, chưa cấp nguồn.

### 1. Ngắt nguồn, chuẩn bị bàn học

Toàn cảnh

Rút USB và pin. Mỗi lần chỉ lắp một bài. Nhờ thầy cô gạt công tắc loa IObit về hình loa bị gạch để dùng chân P0.

USB và pin đã được rút. Không cắm dây khi mạch đang có điện.

### 2. Nối GND chung

Hiện Wire_1_ · #334155 · GND IObit → GND HC-SR04

Nguồn 5V, HC-SR04 và micro:bit phải chung GND. Không nối đường 5V với 3V.

Lần theo dây từ GND IObit đến GND HC-SR04. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 3. Nguồn riêng 5V

Hiện Wire_2_ · #dc2626 · 5V đã kiểm tra → VCC HC-SR04

Giáo viên xác minh nguồn 5V riêng IObit và cách cấp USB/công tắc. Không lấy từ GPIO, không tự phối hợp hai nguồn dương.

Lần theo dây từ 5V đã kiểm tra đến VCC HC-SR04. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 4. Nối lệnh phát sóng

Hiện Wire_3_ · #b77906 · P0 → Trig HC-SR04

Nối tín hiệu Trig với P0. Nếu biến thể không nhận mức 3,3V ổn định, nhờ giáo viên kiểm tra bộ đệm, không đưa 5V vào GPIO.

Lần theo dây từ P0 đến Trig HC-SR04. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 5. Echo qua điện trở R1

Hiện Wire_4_ · #7c3aed · Echo HC-SR04 → Đầu R1 2,2 kΩ

Echo đi qua R1 đến nút giữa trên breadboard. Không đi thẳng đến P1.

Lần theo dây từ Echo HC-SR04 đến Đầu R1 2,2 kΩ. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 6. Nối R2 về GND

Hiện Wire_5_ · #334155 · Đầu ngoài R2 3,3 kΩ → GND IObit

Nối R2 giữa nút sau R1 và GND. R1/R2 tạo cầu chia. Một điện trở đơn không thay thế được.

Lần theo dây từ Đầu ngoài R2 3,3 kΩ đến GND IObit. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 7. Đưa mức đã hạ về micro:bit

Hiện Wire_6_ · #2563eb · Nút giữa sau R1 → P1

Giáo viên đo nút giữa trước khi cắm P1. Echo 5V cho khoảng 3,0V theo tỉ lệ điện trở. Phải kiểm tra sai số nguồn và linh kiện.

Lần theo dây từ Nút giữa sau R1 đến P1. Đọc chữ trên mạch thật, không đoán theo màu dây.

### 8. Kiểm tra rồi mới cấp điện

Toàn cảnh

Đọc lại từng đầu dây trong bảng. Giáo viên kiểm tra nguồn, thứ tự chân và mức tín hiệu, sau đó mới cho cấp điện và nạp chương trình qua USB trên micro:bit.

Mô hình chỉ hướng dẫn vị trí và đường dây. Chưa chứng nhận mạch thật đã đấu an toàn.
