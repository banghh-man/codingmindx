export const miniSteps = [
  [
    "Mở MakeCode và tạo dự án mới. Trong khối khi bắt đầu, kéo khối hiện chuỗi và nhập tên em bằng chữ không dấu.",
    "Thêm sự kiện khi nhấn nút A. Hiện một sở thích, ví dụ ROBOT.",
    "Thêm sự kiện khi nhấn nút B để hiện lại tên.",
    "Chạy lại trình mô phỏng. Kiểm tra tên lúc đầu, sau đó bấm A rồi B.",
  ],
  [
    "Tạo biến điểm, đang chơi và thời điểm bắt đầu. Hiện PLAY khi bật bo.",
    "Khi bấm A, nếu chưa chơi, đặt điểm về 0 và ghi thời gian chạy hiện tại (ms).",
    "Mỗi lần bấm B trong 30.000 ms đầu, tăng điểm thêm 1 và hiện một chấm sáng.",
    "Trong vòng lặp mãi mãi, khi đủ 30 giây, dừng tính điểm và hiện tổng điểm. Bấm A để chơi lại, thử một lượt không bấm B.",
  ],
  [
    "Khi khởi động, đặt biến cao nhất bằng nhiệt độ hiện tại.",
    "Trong vòng lặp mãi mãi, đọc nhiệt độ mỗi giây. Nếu số mới lớn hơn cao nhất thì cập nhật biến.",
    "Gán nút A để hiện nhiệt độ, nút B để đọc hướng la bàn. Chia vòng tròn theo các mốc 45°, 135°, 225° và 315° thành N, E, S, W.",
    "Khi lắc, hiện cao nhất. Thử tăng rồi hạ nhiệt độ trên trình mô phỏng trước khi lắc.",
  ],
  [
    "Trên mô hình đã ngắt nguồn, nối G với P0, Y với P1, R với P2 và nối GND chung theo bài đèn giao thông.",
    "Tạo hàm bật đèn. Ghi 0 vào cả ba chân, sau đó ghi 1 vào duy nhất chân được chọn.",
    "Trong vòng lặp mãi mãi, bật xanh 6.000 ms, vàng 3.000 ms rồi đỏ 6.000 ms. Một vòng dài 15 giây.",
    "Trên mô hình, thử đổi dây R và G. Quan sát màu nào sáng đầu tiên, giải thích vì sao rồi trả dây về đúng chân.",
  ],
  [
    "Tạo biến mã nhập, số lần sai và đang khóa. Đặt mã nhập thành chuỗi rỗng.",
    "Khi nhấn A hoặc B, ghép chữ tương ứng vào mã nếu chưa bị khóa. Sau ba ký tự, so sánh với ABA rồi xóa mã nhập.",
    "Nếu đúng, đặt số lần sai về 0 và hiện dấu tích. Nếu sai, tăng số lần sai và hiện dấu X.",
    "Sau ba lần sai, hiện biểu tượng khóa và bỏ qua nút bấm trong 10 giây. Thử AAB ba lượt, chờ mở khóa rồi nhập ABA.",
  ],
  [
    "Giả lập khoảng cách bằng nút A (5 cm) và B (20 cm). Tạo biến có xe và số lượt, ban đầu là sai và 0.",
    "Trong vòng lặp, khi khoảng cách dưới 10 cm và chỗ đang trống, tăng số lượt và đánh dấu có xe.",
    "Khi có xe, bật đỏ ở P2 và tắt xanh ở P0. Khi xe rời đi, đảo hai tín hiệu và đánh dấu trống.",
    "Bấm A hai lần rồi lắc để xem số lượt. Kết quả phải là 1. Bấm B rồi A và lắc lại để kiểm tra số 2.",
  ],
  [
    "Tạo ba biến đúng/sai cho có người ở gần, trời mưa và yêu cầu mở. Khởi đầu với cả ba đều sai.",
    "Dùng A để đổi trạng thái gần hoặc xa, B để bật hoặc tắt mưa. Nghiêng phải để yêu cầu mở, nghiêng trái để đóng.",
    "Trong vòng lặp, xóa yêu cầu mở nếu mưa hoặc không có người. Hiện dấu tích khi mở, dấu X khi đóng.",
    "Bấm A rồi nghiêng phải để mở. Bấm B để giả lập mưa và thử nghiêng phải lần nữa. Cửa phải đóng cho đến khi hết mưa và có lệnh mở mới.",
  ],
];
