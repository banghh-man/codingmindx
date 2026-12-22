# Coding MindX – Xưởng lắp ráp 3D

## Giao diện và không gian học tập

- `/`: Trang giới thiệu micro:bit Lab, với nội dung cho học viên và giáo viên, bộ lọc bài học, câu hỏi thường gặp và liên kết tải học liệu.
- `/learn`: Hướng dẫn lắp ráp 3D và các bài học hiện có. Có thể mở trực tiếp bằng `?lesson=den`, `?lesson=mua`, `?lesson=hongngoai`, `?lesson=sieum` hoặc `?lesson=ketnoi`.
- `/learn?view=catalog`: Bộ linh kiện; `?view=homework`: Bài tập và học liệu; `?view=projects`: Dự án thực tế.
- `/lab`: Xưởng lập trình và mô phỏng.

Thiết kế tham khảo bố cục từ thư mục `robotics.tpsmindx.com`, dùng nền trắng và xám nhạt, chữ xám đậm `#202733`; đỏ mindX `#B21E35` dành cho nút chính và trạng thái được chọn. Thẻ bài học dùng các nền pastel nhẹ để dễ phân biệt chủ đề. Trang chủ có hai lối vào theo vai trò, ưu tiên bài học và cho phép mở rộng danh sách. Trên điện thoại, người dùng chọn bài và khu thực hành bằng danh sách có nhãn. Logo và font Be Vietnam Pro được lưu trong `public/brand` và `public/fonts`, không cần tải font từ dịch vụ bên ngoài. Các bài học, mô phỏng và bộ tải học liệu vẫn được sử dụng từ dự án gốc.

## Chạy lần đầu

Cài [Git](https://git-scm.com/downloads) và [Node.js](https://nodejs.org/en/download) kèm npm. Dự án yêu cầu Node.js từ 22 trở lên. Nên dùng Node.js 22.x để khớp với môi trường đã kiểm thử.

Mở lại terminal sau khi cài. Trên Windows, có thể dùng Command Prompt (CMD). Kiểm tra cả ba lệnh đều in ra phiên bản.

```sh
git --version
node -v
npm -v
```

Mở terminal tại thư mục muốn chứa dự án. Chạy từng dòng, chờ mỗi lệnh hoàn tất. Nếu GitHub yêu cầu đăng nhập, dùng tài khoản có quyền đọc repo.

```sh
git clone --branch main https://github.com/banghh-man/codingmindx.git
cd codingmindx
npm ci
npm run dev
```

Khi thấy **Ready**, mở [http://localhost:1612](http://localhost:1612). Giữ terminal mở trong lúc sử dụng. Nhấn **Ctrl+C** để dừng server.

Dự án không cần tệp .env. Học liệu nằm trong public/microbit. Cả 5 bài dùng Three.js trên trình duyệt có WebGL 2. Cần Internet để cài thư viện và tải một số ảnh.

## Những lần sau

Mở terminal trong thư mục codingmindx có package.json và chạy `npm run dev`. Chỉ cần clone một lần. Khi cập nhật code có thay đổi package-lock.json, dừng server rồi chạy lại `npm ci` trước khi khởi động.

## Xử lý lỗi

| Hiện tượng | Cách xử lý |
| --- | --- |
| Không tìm thấy git, node hoặc npm | Kiểm tra cài đặt và mở lại terminal hoặc VS Code. |
| PowerShell chặn npm.ps1 | Chuyển terminal sang Command Prompt hoặc dùng `npm.cmd ci` và `npm.cmd run dev`. |
| Repository not found hoặc lỗi 403 khi clone | Kiểm tra URL và quyền đọc của tài khoản GitHub. |
| Không tìm thấy package.json | Chuyển vào thư mục codingmindx vừa clone. |
| EADDRINUSE ở cổng 1612 | Kiểm tra http://localhost:1612. Nếu đúng dự án đã chạy, dùng luôn trang đó hoặc nhấn Ctrl+C ở terminal cũ trước khi chạy lại. Nếu ứng dụng khác đang dùng cổng này, chạy `npx next dev --port 1613` rồi mở http://localhost:1613. |
| Cảnh báo npm warn deprecated | Chờ lệnh kết thúc. Nếu cài đặt thành công, tiếp tục chạy dự án. |

## Kiểm tra trước khi triển khai

Chạy `npm run build` để kiểm tra bản production. Dự án triển khai trên Vercel với Next.js.
