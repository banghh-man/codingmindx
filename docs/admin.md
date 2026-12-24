# Quản trị Coding Space

Đăng nhập bằng tài khoản LMS MindX tại `/formentor`. Quản trị viên được chuyển đến `/admin`. Giáo viên tiếp tục vào không gian giảng dạy.

## Khởi tạo quản trị viên

Dùng UID Firebase của tài khoản LMS đã xác thực. Người dùng đã đăng nhập có thể xem UID của chính mình ở trường `user.id` tại `/api/auth/session`. Thêm vào `.env.local` rồi khởi động lại ứng dụng.

```dotenv
MICROLAB_ADMIN_UIDS=uid-cua-quan-tri-vien
```

Có thể cấu hình nhiều UID cách nhau bằng dấu phẩy. Các UID này giữ quyền quản trị trong khi còn cấu hình. Quản trị viên có thể cấp quyền hoặc khóa các tài khoản khác ngay trong mục **Tài khoản**. Thêm UID tại đây là cấp quyền trong Coding Space cho danh tính LMS có sẵn. Việc tạo mật khẩu và đổi mật khẩu thuộc về LMS.

## Lưu trữ và nội dung

Bản hiện tại dùng `.microlab-data/system-v1.json` trên máy chủ. Thư mục này được bỏ qua trong Git. Có thể đặt `MICROLAB_DATA_DIR` thành đường dẫn ổ đĩa bền vững có quyền ghi. Mô hình này dành cho một máy chủ dùng chung một thư mục dữ liệu. Với triển khai nhiều instance hoặc ổ đĩa tạm, cần chuyển sang database dùng chung.

Trang chủ đọc danh sách carousel theo thứ tự hiển thị. Thư viện giáo viên và bài tập về nhà đọc cùng danh sách bài tập. Trang lộ trình và danh sách khóa học dùng cùng dữ liệu lộ trình. Bộ 35 bài tải xuống là tài liệu gốc.

Dữ liệu ban đầu lấy từ giáo trình hiện có. Lớp lưu trữ trong `src/lib/admin/repository.ts` xử lý danh tính, phân quyền và thao tác ghi. Các thay đổi dùng khóa ghi, thay tệp nguyên tử và kiểm tra phiên bản bản ghi. Khi chuyển sang database, giữ các hàm truy cập dữ liệu và chuyển phần ghi sang giao dịch tương ứng. Bảng tổng quan tính số lượng và hiển thị lần đăng nhập gần nhất ghi nhận cho từng tài khoản.

