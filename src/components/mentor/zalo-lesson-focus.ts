// Concise parent-facing summaries, based on the supplied SI lesson plan.
// Keep source lesson-plan.json intact; never infer individual achievement.
type LessonFocus = {
  summary: [string, string];
  goals: [string, string];
  questions: [string, string];
};
export const zaloLessonFocus: Record<number, LessonFocus> = {
  1: {
    summary: [
      "Làm quen với các bộ phận và cách kết nối micro:bit với máy tính.",
      "Thực hành điều khiển nhân vật Scratch và nạp chương trình đơn giản bằng MakeCode.",
    ],
    goals: [
      "Nhận biết các bộ phận chính và sử dụng micro:bit an toàn.",
      "Thực hiện kết nối, chạy thử và lưu chương trình.",
    ],
    questions: [
      "Nút A, B và màn hình LED trên micro:bit dùng để làm gì?",
      "Con cần làm những bước nào để nạp chương trình vào bo?",
    ],
  },
  2: {
    summary: [
      "Tạo game Pacman trên ma trận LED, dùng thao tác nghiêng bo để điều khiển nhân vật.",
      "Lập trình Ghost đuổi theo Pacman, xử lý ăn Food, tăng điểm và kết thúc game.",
    ],
    goals: [
      "Vận dụng biến, tọa độ và cảm biến gia tốc để điều khiển game.",
      "Kiểm thử và xử lý các tình huống va chạm.",
    ],
    questions: [
      "Nghiêng bo làm Pacman thay đổi vị trí như thế nào?",
      "Điều gì xảy ra khi Pacman chạm Food hoặc Ghost?",
    ],
  },
  3: {
    summary: [
      "Khám phá cảm biến nhiệt độ, la bàn và âm thanh tích hợp trên micro:bit.",
      "Thực hành nhiệt kế, nhận biết hướng và bật/tắt LED bằng tiếng vỗ tay.",
    ],
    goals: [
      "Đọc và giải thích dữ liệu của ba cảm biến.",
      "Dùng điều kiện và ngưỡng cảm biến để tạo phản hồi phù hợp.",
    ],
    questions: [
      "La bàn trên micro:bit cho con biết thông tin gì?",
      "Vì sao cần chọn ngưỡng âm thanh khi làm đèn vỗ tay?",
    ],
  },
  4: {
    summary: [
      "Đọc mức ánh sáng và dùng If…Else để phân biệt sáng, tối.",
      "Kết nối micro:bit với mạch mở rộng, lập trình module đèn giao thông.",
    ],
    goals: [
      "Vận dụng điều kiện để xử lý dữ liệu cảm biến ánh sáng.",
      "Kết nối đúng nguồn, tín hiệu và điều khiển các trạng thái đèn.",
    ],
    questions: [
      "Khi che cảm biến ánh sáng, chương trình phản hồi thế nào?",
      "Trước khi đổi dây trên mạch, con cần làm gì?",
    ],
  },
  5: {
    summary: [
      "Ôn tập và kiểm tra giữa khóa về micro:bit, MakeCode, game và cảm biến.",
      "Tìm hiểu sáu bước tạo dự án và phân công vai trò trong nhóm.",
    ],
    goals: [
      "Hệ thống kiến thức đã học và vận dụng vào bài kiểm tra.",
      "Xác định vấn đề, ý tưởng sản phẩm và trách nhiệm của từng thành viên.",
    ],
    questions: [
      "Một dự án công nghệ bắt đầu từ vấn đề nào?",
      "Con dự định đảm nhận phần việc gì trong nhóm?",
    ],
  },
  6: {
    summary: [
      "Tìm hiểu cảm biến từ trường và cách phát hiện trạng thái cửa mở.",
      "Kết nối Servo, lập trình góc quay và cảnh báo cho mô hình cửa thông minh.",
    ],
    goals: [
      "So sánh dữ liệu từ trường khi ở gần và xa nam châm.",
      "Điều khiển Servo và kiểm thử phản hồi của mô hình.",
    ],
    questions: [
      "Nam châm làm dữ liệu từ trường thay đổi ra sao?",
      "Thay đổi góc quay Servo có tác dụng gì với cánh cửa?",
    ],
  },
  7: {
    summary: [
      "Dùng cảm biến siêu âm đo khoảng cách, điều khiển cửa mở khi có người đến gần.",
      "Thiết lập góc Servo đóng/mở và làm quen cảm biến hồng ngoại.",
    ],
    goals: [
      "Đọc khoảng cách và xác định ngưỡng kích hoạt cửa.",
      "Kết hợp cảm biến với Servo, kiểm thử khi vật tiến gần hoặc rời xa.",
    ],
    questions: [
      "Cảm biến siêu âm giúp cánh cửa biết điều gì?",
      "Con chọn khoảng cách nào để cửa tự mở?",
    ],
  },
  8: {
    summary: [
      "Thu thập hình ảnh, tạo hai lớp dữ liệu và huấn luyện AI bằng Teachable Machine.",
      "Kiểm thử nhận diện động tác, kết nối kết quả AI với mô hình cửa thông minh.",
    ],
    goals: [
      "Thực hiện quy trình thu thập dữ liệu, huấn luyện và kiểm thử mô hình.",
      "Nhận biết ảnh hưởng của dữ liệu đến độ chính xác khi nhận diện.",
    ],
    questions: [
      "Vì sao cần chụp dữ liệu ở nhiều góc hoặc điều kiện khác nhau?",
      "Con làm gì khi mô hình AI nhận diện chưa đúng?",
    ],
  },
  9: {
    summary: [
      "Ôn tập và kiểm tra cuối khóa về micro:bit, cảm biến, Servo và AI.",
      "Đề xuất ý tưởng sản phẩm, xác định chức năng, thiết bị và các mốc thực hiện.",
    ],
    goals: [
      "Vận dụng kiến thức đã học để giải quyết yêu cầu kiểm tra.",
      "Lập ý tưởng dự án gắn với một vấn đề thực tế và kế hoạch rõ ràng.",
    ],
    questions: [
      "Sản phẩm của nhóm con sẽ giải quyết vấn đề gì?",
      "Nhóm cần những thiết bị và chức năng chính nào?",
    ],
  },
  10: {
    summary: [
      "Phân công công việc và xây dựng phiên bản mẫu đầu tiên của dự án.",
      "Kết nối phần cứng, lập trình chức năng chính và kiểm thử từng phần.",
    ],
    goals: [
      "Xây dựng bản mẫu thể hiện chức năng cốt lõi của sản phẩm.",
      "Ghi nhận lỗi và phối hợp thực hiện phần việc được phân công.",
    ],
    questions: [
      "Chức năng quan trọng nhất của sản phẩm là gì?",
      "Con đã dùng cách nào để tìm nguyên nhân khi một chức năng chưa chạy?",
    ],
  },
  11: {
    summary: [
      "Hoàn thiện chức năng, tối ưu kết nối và gia cố mô hình sản phẩm.",
      "Kiểm thử chéo giữa các nhóm, nhận phản hồi và cải tiến trải nghiệm sử dụng.",
    ],
    goals: [
      "Đối chiếu sản phẩm với danh sách chức năng cần hoàn thành.",
      "Ưu tiên sửa lỗi và cải tiến dựa trên kết quả kiểm thử.",
    ],
    questions: [
      "Nhóm con còn chức năng nào cần hoàn thiện?",
      "Góp ý nào của nhóm bạn giúp sản phẩm dễ sử dụng hơn?",
    ],
  },
  12: {
    summary: [
      "Kiểm tra độ ổn định, thử các tình huống sử dụng và xử lý lỗi còn lại.",
      "Chuẩn bị kịch bản demo, sao lưu mã nguồn và kiểm tra thiết bị.",
    ],
    goals: [
      "Hoàn thiện sản phẩm sẵn sàng trình diễn.",
      "Chuẩn bị phần giới thiệu rõ vấn đề, giải pháp và cách hoạt động.",
    ],
    questions: [
      "Con sẽ kiểm tra những gì trước buổi demo?",
      "Nếu sản phẩm gặp lỗi khi trình diễn, nhóm sẽ xử lý thế nào?",
    ],
  },
  13: {
    summary: [
      "Luyện thuyết trình sản phẩm với bố cục mở đầu, nội dung chính và kết thúc.",
      "Thực hành demo, trả lời câu hỏi và điều chỉnh theo góp ý trước triển lãm.",
    ],
    goals: [
      "Trình bày rõ ý, đúng thời gian và giải thích cách sản phẩm hoạt động.",
      "Tự tin giao tiếp và phối hợp các vai trò trong phần demo.",
    ],
    questions: [
      "Con sẽ giới thiệu sản phẩm bằng ba ý chính nào?",
      "Sau buổi tập, nhóm muốn cải thiện điều gì trong phần trình bày?",
    ],
  },
  14: {
    summary: [
      "Thiết lập gian hàng, giới thiệu sản phẩm và hướng dẫn khách mời trải nghiệm.",
      "Trả lời câu hỏi, tiếp nhận phản hồi và tổng kết hành trình học tập.",
    ],
    goals: [
      "Vận hành sản phẩm an toàn và trình bày được vấn đề, giải pháp của nhóm.",
      "Lắng nghe phản hồi và nhìn lại quá trình hợp tác, cải tiến sản phẩm.",
    ],
    questions: [
      "Điều gì ở sản phẩm khiến con muốn giới thiệu nhất?",
      "Nếu tiếp tục phát triển, con muốn cải tiến điều gì?",
    ],
  },
};
