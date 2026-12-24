import { Blocks } from "lucide-react";
import { upcoming } from "@/components/coding-courses";

// Coding & AI 2026, Tổng quan and the five annual Coding sheets.
export const tracks = [
  {
    slug: "scratch",
    icon: Blocks,
    name: "Scratch",
    title: "Scratch Creator",
    age: "9–10",
    tools: "Scratch · RAISE Playground · Teachable Machine",
    outcome:
      "Biến câu chuyện hoặc ý tưởng trò chơi thành một sản phẩm tương tác có thể trình diễn.",
    steps: [
      [
        "Điều khiển nhân vật",
        "Ghép lệnh chuyển động, hình ảnh và âm thanh. Dùng sự kiện, vòng lặp và điều kiện để nhân vật phản hồi người chơi.",
      ],
      [
        "Tạo trò chơi nhiều màn",
        "Quản lý điểm bằng biến và danh sách, chuyển cảnh và tăng độ khó. Thử dùng AI để điều khiển trò chơi.",
      ],
      [
        "Hoàn thiện dự án cá nhân",
        "Lập kế hoạch và phối hợp nhân vật bằng thông điệp. Thử nhận diện hình ảnh hoặc đọc văn bản thành tiếng rồi giới thiệu sản phẩm.",
      ],
    ],
  },
  {
    ...upcoming[0],
    title: "Game Creator",
    age: "10–12",
    tools: "GameMaker Studio 2.0 · GameMaker Language (GML)",
    outcome:
      "Thiết kế trò chơi có nhiều màn, từ cơ chế di chuyển đầu tiên đến bảng xếp hạng.",
    steps: [
      [
        "Dựng màn chơi đầu tiên",
        "Tạo nhân vật, phông nền và phòng chơi. Dùng thao tác kéo thả để điều khiển bốn hướng và xử lý va chạm.",
      ],
      [
        "Viết luật chơi bằng GML",
        "Kết hợp kéo thả với mã lệnh, dùng mảng và biến để quản lý dữ liệu. Thêm hoạt ảnh, chuyển màn và điều chỉnh độ khó.",
      ],
      [
        "Tinh chỉnh trải nghiệm chơi",
        "Tách mã thành hàm, quản lý trạng thái nhân vật và tạo menu chọn màn. Mời bạn chơi thử rồi cải tiến theo phản hồi.",
      ],
    ],
  },
  {
    ...upcoming[1],
    title: "App Producer",
    age: "12–14",
    tools: "Python · Qt Designer · PyQt6 · Visual Studio Code",
    outcome:
      "Xây dựng ứng dụng máy tính có giao diện, lưu dữ liệu và kết nối dịch vụ bên ngoài.",
    steps: [
      [
        "Giải bài toán bằng Python",
        "Vẽ sơ đồ các bước xử lý, nhận dữ liệu và dùng điều kiện, vòng lặp, danh sách để viết chương trình.",
      ],
      [
        "Thiết kế ứng dụng máy tính",
        "Dựng giao diện trong Qt Designer, nối sự kiện với hàm Python để người dùng thêm, xem, sửa và xóa dữ liệu.",
      ],
      [
        "Kết nối dữ liệu và AI",
        "Đọc ghi tệp, kết nối API và tích hợp tính năng AI như chatbot hỗ trợ học tập. Thử nghiệm và trình bày ứng dụng.",
      ],
    ],
  },
  {
    ...upcoming[2],
    title: "Web Developer",
    age: "14–15",
    tools: "HTML5 · CSS · JavaScript · Visual Studio Code",
    outcome:
      "Tạo và đưa lên Internet một website tương tác có khả năng xử lý dữ liệu người dùng.",
    steps: [
      [
        "Xây dựng giao diện",
        "Dùng HTML để tổ chức nội dung và biểu mẫu. Dàn trang với CSS và Flexbox, kiểm tra cách người xem tìm thông tin.",
      ],
      [
        "Thêm tương tác",
        "Dùng JavaScript để xử lý thao tác và cập nhật giao diện. Lấy dữ liệu từ API và quản lý phiên bản mã nguồn.",
      ],
      [
        "Triển khai website",
        "Kết nối máy chủ với cơ sở dữ liệu trực tuyến, cải thiện tốc độ phản hồi và đưa sản phẩm lên Internet để người dùng thử.",
      ],
    ],
  },
  {
    ...upcoming[3],
    title: "Computer Scientist",
    age: "15–17",
    tools: "Python · Jupyter Notebook · NLTK · OpenCV · Gemini API · Streamlit",
    outcome:
      "Xây dựng chatbot học tập và hệ thống điểm danh bằng khuôn mặt, đánh giá kết quả và giải thích giới hạn của AI.",
    steps: [
      [
        "Tổ chức chương trình Python",
        "Dùng hàm và danh sách để chia nhỏ bài toán. Xử lý dữ liệu và xây dựng giao diện cho một ứng dụng đời sống.",
      ],
      [
        "Ứng dụng AI trong lớp học",
        "Tạo ứng dụng hỏi đáp và điểm danh. Thiết kế cách nhập dữ liệu, hiển thị kết quả, xử lý lỗi và lưu lịch sử.",
      ],
      [
        "Đánh giá mô hình",
        "Nâng cấp chatbot từ luật viết sẵn đến mô hình ngôn ngữ. Kiểm tra độ chính xác của nhận diện khuôn mặt và trình diễn bằng Streamlit.",
      ],
    ],
  },
] as const;
