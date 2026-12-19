# Anh 3

Dù đổi công cụ AI hay người lập trình, tiếp tục trên cùng repo và hệ thống trong `production.json`. Dùng Node.js 24 và `npm run dev` cho web và API thử trên SQLite riêng. Giữ nguyên Cloud Run, Firestore và URL bản chính khi đổi môi trường. Không tạo máy chủ mới hoặc chuyển dữ liệu trừ khi chủ dự án yêu cầu. Không cần khóa Google để sửa mã và kiểm thử.

Sau mỗi đợt sửa theo yêu cầu của chủ dự án, chạy `npm run verify` (gồm `npm test`, `npm run build` và `npm run build:github`). Khi thành công, commit phần sửa và push lên `main` của `BiTi1903/chibi-blast-dao-may`. Kiểm tra lại mã commit trên GitHub. Dùng GitHub connector khi không có checkout được xác thực. Không force push. Nếu nhánh đã thay đổi, hợp nhất thay đổi của chủ dự án trước khi đẩy.

Không đưa khóa ký, file chứa mật khẩu, tài khoản mẫu của phiên kiểm thử hoặc cơ sở dữ liệu cục bộ vào kho. Khi đổi game, kiểm tra giao diện ở cả chiều ngang và dọc. Chỉ thay APK nếu đã build và xác minh chữ ký thành công.

Sau khi push, kiểm tra workflow Chibi release. GitHub quản lý phát hành. Nếu bước backend bị bỏ qua, báo rõ máy chủ chưa cập nhật. Không dùng Cloudflare để thay thế khi thiếu quyền. Hướng dẫn kết nối một lần nằm ở README.
