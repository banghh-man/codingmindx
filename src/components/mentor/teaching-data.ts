export type PracticeAnswer = {
  title: string;
  task: string;
  solution: string;
  expected: string;
  test: string;
};
export const extraAnswers: Record<string, PracticeAnswer[]> = {
  ketnoi: [
    {
      title: "Đổi hai biểu tượng",
      task: "Đổi chức năng của nút A và B.",
      solution:
        "Trong hai sự kiện riêng: A hiển thị Happy, B hiển thị Heart. Với Scratch, đổi tên phông nền tương ứng.",
      expected: "A hiện mặt cười, B hiện trái tim.",
      test: "Nhấn A → B → A; không cần giữ nút.",
    },
    {
      title: "Xóa màn hình bằng A+B",
      task: "Giữ hai sự kiện A, B và bổ sung A+B.",
      solution:
        "Tạo sự kiện input.onButtonPressed(Button.AB), gọi basic.clearScreen(). Trong Scratch, thêm trạng thái phông nền trống.",
      expected: "A/B đổi hình; A+B làm trống màn hình.",
      test: "Bấm A, A+B, B. Kiểm tra màn hình trống ở bước giữa.",
    },
  ],
  den: [
    {
      title: "Thay đổi thời gian đèn",
      task: "Đặt xanh 5 giây, vàng 2 giây, đỏ 5 giây.",
      solution:
        "Giữ hàm bật ba chân như mã mẫu. Chỉ thay pause thành 5000, 2000, 5000 ms theo từng pha.",
      expected: "Một chu kỳ 12 giây; mỗi pha chỉ một đèn sáng.",
      test: "Dùng đồng hồ, quan sát ít nhất hai chu kỳ.",
    },
    {
      title: "Chớp đèn vàng",
      task: "Cho đèn vàng chớp ba lần trước khi chuyển sang đỏ.",
      solution:
        "Sau pha xanh, lặp 3 lần: tắt đỏ/xanh, bật vàng 500 ms; tắt vàng 500 ms. Kết thúc vòng lặp mới bật đỏ.",
      expected: "Ba lần chớp vàng trong 3 giây rồi chuyển đỏ.",
      test: "Đếm đủ ba lần sáng; đỏ và xanh không sáng đồng thời.",
    },
  ],
  mua: [
    {
      title: "Ghi nhận trạng thái khô và ướt",
      task: "So sánh tín hiệu trong hai trạng thái.",
      solution:
        "Đọc digitalReadPin(P0), ghi giá trị lúc khô, nhỏ 1–2 giọt lên tấm dò, ghi giá trị mới. Dựa vào giá trị đo được để viết if/else.",
      expected:
        "Phân biệt hai trạng thái sau khi giáo viên chỉnh ngưỡng; không giả định cố định 0 là ướt.",
      test: "Thử khô → ướt → lau khô, chỉ làm ướt tấm dò lớn.",
    },
    {
      title: "Biểu tượng báo mưa",
      task: "Đổi số 0/1 thành hai biểu tượng.",
      solution:
        "Giữ phép đọc P0. So sánh với giá trị ướt đã quan sát; đúng thì hiện Umbrella, còn lại hiện Happy.",
      expected: "Biểu tượng đổi đúng theo trạng thái đã hiệu chỉnh.",
      test: "Thử ít nhất hai lần khô/ướt và ghi kết quả.",
    },
  ],
  hongngoai: [
    {
      title: "Bảng hai trạng thái IR",
      task: "Ghi tín hiệu khi không có và có nguồn IR thử.",
      solution:
        "Đọc P0; giáo viên thử nguồn IR phù hợp và chỉnh ngưỡng. Ghi cặp giá trị, rồi dùng if/else để chọn biểu tượng.",
      expected:
        "Hai phản hồi khác nhau khi đầu vào thay đổi; không coi mọi remote là nguồn thử tương đương.",
      test: "Thử không tín hiệu → có tín hiệu → không tín hiệu. Không dùng lửa.",
    },
    {
      title: "Đếm lần tín hiệu xuất hiện",
      task: "Mỗi lần tín hiệu chuyển sang trạng thái phát hiện thì tăng bộ đếm.",
      solution:
        "Lưu giá trị trước và hiện tại. Chỉ tăng đếm khi trước khác trạng thái phát hiện và hiện tại bằng trạng thái phát hiện. Cập nhật giá trị trước ở cuối vòng lặp.",
      expected:
        "Giữ tín hiệu không làm tăng liên tục; bỏ tín hiệu rồi kích lại sẽ tăng một lần.",
      test: "Kích hoạt ba lượt, có khoảng nghỉ; bộ đếm tăng ba.",
    },
  ],
  sieum: [
    {
      title: "Đối chiếu với thước",
      task: "Đo ở 10, 20, 30 cm.",
      solution:
        "Dùng mạch chia áp đã được giáo viên kiểm tra. Lấy độ rộng xung Echo, chia 58 và làm tròn. Nếu không có xung hợp lệ, hiển thị dấu hỏi.",
      expected:
        "Giá trị tăng khi đưa bìa ra xa, gần các mốc thước; không có xung không hiển thị như 0 cm.",
      test: "Ghi ba cặp khoảng cách thực/đo; giáo viên đánh giá sai lệch theo thiết bị.",
    },
    {
      title: "Cảnh báo ở gần",
      task: "Báo khi vật cách dưới 15 cm.",
      solution:
        "Chỉ so ngưỡng sau khi xác nhận xung hợp lệ. Nếu khoảng cách < 15 thì hiện cảnh báo, ngược lại hiện dấu kiểm. Giữ nhánh lỗi riêng.",
      expected:
        "Vật ở 10 cm có cảnh báo, ở 20 cm không cảnh báo; mất xung hiện trạng thái chưa đo được.",
      test: "Thử 10 cm, 20 cm rồi bỏ vật. Giáo viên kiểm tra mức Echo trước khi cấp nguồn.",
    },
  ],
};
export const difficulties: Record<
  string,
  { symptom: string; check: string; fix: string; prompt: string }[]
> = {
  common: [
    {
      symptom: "Máy tính không nhận micro:bit",
      check: "Bo có được cấp điện? Cáp có truyền dữ liệu? Có ổ MICROBIT không?",
      fix: "Rút nguồn, đổi cáp dữ liệu đã kiểm chứng và cổng USB khác. Nạp tệp vào ổ MICROBIT, không vào ổ máy tính.",
      prompt: "Con đã thấy ổ MICROBIT xuất hiện ở đâu?",
    },
    {
      symptom: "Chương trình chạy trên mô phỏng nhưng thiết bị không đổi",
      check: "Đã tải đúng dự án và nạp đúng bo chưa?",
      fix: "Kiểm tra tên dự án, nạp lại, chờ đèn ghi tệp dừng nhấp nháy. Thử chương trình tối thiểu trước khi ghép mạch.",
      prompt: "Mình có thể thử một biểu tượng đơn giản trước không?",
    },
    {
      symptom: "Thiết bị nóng, có mùi hoặc nghi chập nguồn",
      check: "Kiểm tra nguồn và đấu nối sau khi đã ngắt USB/pin.",
      fix: "Dừng hoạt động, ngắt toàn bộ nguồn, để giáo viên kiểm tra. Không thử tăng điện áp hay cấp nguồn lại khi chưa tìm nguyên nhân.",
      prompt: "Trước khi đổi dây, mình cần làm bước nào?",
    },
  ],
  ketnoi: [
    {
      symptom: "Scratch không ghép nối Bluetooth",
      check:
        "Scratch Link đã chạy? Extension micro:bit đã thêm? Bo đã nạp tệp kết nối Scratch?",
      fix: "Đóng các kết nối bo khác, mở Scratch Link, thêm đúng extension, nạp lại tệp kết nối rồi ghép đúng tên bo. Đảm bảo máy có Bluetooth.",
      prompt: "Nạp MakeCode và nạp tệp kết nối Scratch có cùng mục đích không?",
    },
    {
      symptom: "Nhấn A/B không đổi hình",
      check:
        "Đang thử MakeCode trên bo hay Scratch trên máy? Hai sự kiện có tách riêng?",
      fix: "Kiểm tra từng sự kiện A/B, đúng tên phông nền hoặc IconNames. Cho học sinh kiểm thử từng nút trước.",
      prompt: "Kết quả cần nhìn trên bo hay trên màn hình máy tính?",
    },
  ],
  den: [
    {
      symptom: "Đèn sáng sai màu hoặc cùng sáng",
      check:
        "Đối chiếu chân tín hiệu với bảng nối dây, GND và thứ tự chân trên module.",
      fix: "Ngắt nguồn; lần lượt kiểm tra mỗi đèn bằng chương trình bật một chân. Trong từng pha, đặt cả ba đầu ra để tắt hai đèn còn lại.",
      prompt: "Pha này cần bật chân nào và tắt những chân nào?",
    },
  ],
  mua: [
    {
      symptom: "Giá trị không đổi khi nhỏ nước",
      check:
        "Dùng DO hay AO? DO có vào P0? Dây hai cực tấm dò đã cắm? Loa IObit có chiếm P0?",
      fix: "Ngắt nguồn và kiểm tra dây; dùng DO cho bài đọc digital. Giáo viên chỉnh biến trở, thử khô/ướt. Giữ bo điều khiển và USB khô.",
      prompt: "Con đã ghi số lúc khô để so sánh chưa?",
    },
  ],
  hongngoai: [
    {
      symptom: "Remote không kích hoạt cảm biến",
      check:
        "Kiểm tra loại module, nguồn IR thử và chế độ tín hiệu tương thích.",
      fix: "Dùng nguồn IR thử đã được giáo viên kiểm tra; điều chỉnh ngưỡng và ánh sáng môi trường. Không dùng lửa làm nguồn thử.",
      prompt: "Một lần không nhận tín hiệu đã đủ kết luận mạch hỏng chưa?",
    },
  ],
  sieum: [
    {
      symptom: "Hiện dấu hỏi hoặc số không ổn định",
      check: "Kiểm tra Trig/Echo, GND chung, vật phẳng và mạch chia áp Echo.",
      fix: "Ngắt nguồn; giáo viên đo cầu chia áp trước khi nối P1. Thử bìa phẳng ở khoảng đo phù hợp; giữ hướng ổn định. Mô phỏng không thay việc kiểm tra điện áp thật.",
      prompt: "Dấu hỏi có nghĩa là chưa có xung hay vật ở 0 cm?",
    },
  ],
};
