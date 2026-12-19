# Anh 3

Dùng nhánh main mới nhất của BiTi1903/chibi-blast-dao-may, Node.js 24 và npm ci --ignore-scripts. Đọc production.json để biết tên Worker, D1 và URL. npm run dev chạy SQLite riêng. Không lấy dữ liệu thật để thử. Không đưa token vào máy AI hay kho Git.

Sau mỗi đợt sửa theo yêu cầu của chủ dự án, chạy `npm run verify` (gồm `npm test`, `npm run build` và `npm run build:github`). Khi thành công, commit phần sửa và push lên `main` của `BiTi1903/chibi-blast-dao-may`. Kiểm tra lại mã commit trên GitHub. Dùng GitHub connector khi không có checkout được xác thực. Không force push. Nếu nhánh đã thay đổi, hợp nhất thay đổi của chủ dự án trước khi đẩy.

Không đưa khóa ký, file chứa mật khẩu, tài khoản mẫu của phiên kiểm thử hoặc cơ sở dữ liệu cục bộ vào kho. Khi đổi game, kiểm tra giao diện ở cả chiều ngang và dọc. Chỉ thay APK nếu đã build và xác minh chữ ký thành công.

Sau khi push, kiểm tra cả ba bước check, backend và pages của Chibi release. GitHub Actions tự phát hành Worker và GitHub Pages. Nếu thiếu quyền hoặc có lỗi, báo rõ phần chưa phát hành. Giữ nguyên D1, tên miền và chibi-storage.json qua các lần cập nhật. Không xóa, đổi hoặc nhập lại kho dữ liệu khi đổi tài khoản AI. Hướng dẫn kết nối một lần nằm ở README.
