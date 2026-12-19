# Dọn dữ liệu của máy chủ Google cũ

Thao tác dành cho chủ dự án có quyền quản trị Google. Chỉ làm một lần, tách khỏi mọi lần push. Tài khoản Cloudflare và GitHub không tự có quyền trên Google. Không gửi mật khẩu, token hoặc khóa Google vào chat.

## Trước khi dọn

1. Kiểm tra [Chibi release](https://github.com/BiTi1903/chibi-blast-dao-may/actions/workflows/release.yml) mới nhất có đủ ba bước xanh. Mở [thông tin kho đang dùng](https://biti1903.github.io/chibi-blast-dao-may/chibi-storage.json). API phải trùng khớp với [production.json](production.json) và kết thúc bằng `.workers.dev`.
2. Dùng [game chính](https://biti1903.github.io/chibi-blast-dao-may/) để tạo một tài khoản mới và một mã bếp. Thoát, mở lại rồi kiểm tra tiến độ. Dừng nếu web chưa chuyển sang Worker, có lỗi lưu hoặc chưa chắc chắn về dự án đích.

## Dọn một lần bằng Cloud Shell

Mở [Google Cloud Shell kèm mã nguồn](https://console.cloud.google.com/cloudshell/open?project=crested-ability-k3x0l&git_repo=https%3A%2F%2Fgithub.com%2FBiTi1903%2Fchibi-blast-dao-may.git&git_branch=main) bằng tài khoản quản trị Google. Nếu được hỏi, chọn **Confirm** để mở kho GitHub. Trong thư mục dự án, kiểm tra [mã dọn dữ liệu](scripts/retire-google.mjs) rồi chạy

```sh
node scripts/retire-google.mjs
```

Khi Google hỏi quyền cho Cloud Shell, chọn **Authorize** trong cửa sổ của Google. Công cụ kiểm tra đường dẫn web, dấu nhận diện D1, Cloud Run và danh sách tài liệu Firestore. Nếu chưa thấy số bản ghi và câu hỏi xác nhận, chưa có thay đổi nào được thực hiện.

- Nhấn Enter để hủy. Chỉ nhập `XOA GOOGLE CU` nếu đúng dự án và bạn đã thử lưu lại trong game mới. Dừng mọi nguồn ghi nội bộ trước khi xác nhận.
- Sau xác nhận, Cloud Run cũ sẽ chuyển sang Ingress Internal. Công cụ kiểm tra lại phiên bản từng tài liệu, xóa theo lô tối đa 100 bản ghi, xóa khóa `pin-v1` sau cùng và kiểm tra lại kho. Nếu dừng giữa chừng, các lô đã xóa vẫn bị xóa và dịch vụ có thể đã chuyển sang Internal. Xem lại số bản ghi trước khi chạy tiếp.
- Công cụ không chạy trong GitHub Actions. Không thêm thông tin Google vào GitHub. Các bản sao lưu tuân theo chính sách lưu giữ riêng của Google.

## Cách dọn thủ công nếu không dùng Cloud Shell

Dữ liệu sẽ mất cho mọi người chơi trên hệ thống cũ. Không có bước sao chép sang D1.

1. Mở [Cloud Run của game](https://console.cloud.google.com/run/detail/asia-south1/game-3anhem/metrics?project=crested-ability-k3x0l). Kiểm tra đúng dự án `crested-ability-k3x0l`, dịch vụ `game-3anhem`, vùng `asia-south1`. Trong phần Networking giới hạn Ingress ở Internal để khách Internet ngừng ghi dữ liệu vào hệ thống cũ. Chờ những yêu cầu đang xử lý kết thúc. Nếu máy chủ vẫn được sử dụng nội bộ, cần dừng nguồn ghi đó trước.
2. Vào [Firestore](https://console.cloud.google.com/firestore/databases?project=crested-ability-k3x0l), mở đúng cơ sở dữ liệu `game-3anhem-db` → Data. Kiểm tra tên và mục đích trước khi xóa. Chỉ xóa các bộ sưu tập của game nếu có, gồm `player_saves` (hồ sơ), `match_points` (điểm), `kitchens` (phòng bếp). Với `game_settings` chỉ xóa tài liệu `pin-v1` sau cùng. Không xóa toàn dự án, database khác hay D1. Nếu tên khác với danh sách, dừng để đối chiếu.
3. Tải lại trang và xác minh không còn tài liệu game. Các phòng tạm trong bộ nhớ Cloud Run biến mất khi instance cũ dừng. Kiểm tra mục Backups và các chính sách lưu giữ của Google nếu cần xác minh thời gian lưu bản sao. Các bản chơi trên máy cá nhân do từng thiết bị quản lý.

Quy trình này chỉ áp dụng cho hệ thống Google được cấu hình ngay trước lần chuyển đổi. Các máy chủ thử nghiệm cũ ở dịch vụ khác thuộc tài khoản quản trị riêng.
