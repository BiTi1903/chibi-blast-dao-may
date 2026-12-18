# Chibi Blast · Đảo Mây

Bản chơi chính ở https://chibi-blast-dao-may.netlify.app/

Bản web tiếng Việt cho tối đa 4 người. Sảnh, đấu trường, phòng mời, chat, Bếp Chibi và Quán Mây đều dùng chung hồ sơ trên trình duyệt.

## Chạy trên máy

Cài Node.js 24 hoặc mới hơn. Giải nén thư mục, mở terminal ở thư mục có package.json rồi chạy

```sh
npm run dev
```

Mở http://localhost:3000. Máy chủ thử nghiệm dùng SQLite trong bộ nhớ, khởi động lại sẽ đóng các phòng. Mở hai cửa sổ riêng, chọn Tạo phòng, sao chép liên kết và thử tham gia. Khi thử qua LAN, mở bằng địa chỉ IP của máy chủ để đường dẫn mời đúng máy.

```sh
npm test
npm run build
node scripts/netlify.mjs
```

Trò chơi không cần tải thư viện bên ngoài khi chạy. Mã nguồn chính, hình vẽ, phông chữ và giấy phép phông nằm trong public. Tệp .openai/hosting.json là cấu hình của dự án Sites gốc. Bản sao không có quyền triển khai vào dự án gốc nếu chưa đăng nhập đúng tài khoản.

## Sửa game

- public/main.js quản lý tài khoản cục bộ, giao diện, mời bạn, đồng bộ phòng và kết quả.
- public/world.js dựng nhân vật 3D, ánh sáng, khách, bàn, ghế và quán bằng Three.js r160. public/view.js theo dõi màn hình hiện tại và chuyển sang 2D khi thiếu WebGL. Thư viện đã đóng gói trong public/three.js cùng giấy phép MIT tại public/art/Three-LICENSE.txt. Vuốt để xoay ở sảnh, chạm để chỉnh nhân vật hoặc tắt 3D trong Cài đặt. Đấu trường, giao diện chế biến và bộ Siêu sao dùng đồ họa 2D.
- public/doll.js và public/art.js vẽ nhân vật. public/closet.js quy định mốc mở khóa. Khi thêm trường ngoại hình, cập nhật cả hàm outfit trong worker/index.js.
- public/studio.js quản lý tạo hình, đổi phím và luật đấu. public/play.js điều khiển vật lý, bot, hiệu ứng và kỹ năng.
- public/kitchen.js và public/cafe.js triển khai quầy pizza, trà sữa, hành lang chung. public/talk.js vận hành chat theo phòng.
- public/diner.js quản lý ca, bàn ghế, thoại và sổ món. public/orders.js chứa menu, tọa độ ảnh mẫu, giá tiền và chấm sao. public/plate.js và public/food-art.js vẽ món từ nguyên liệu. public/art/menu.webp chứa 12 ảnh đại diện theo lưới 4 × 3.
- public/diner.css, public/cloud.css và các tệp CSS cùng thư mục điều chỉnh bố cục điện thoại, máy tính.

## Máy chủ và xuất bản

Bản Netlify dùng thư mục dist/netlify-site sau khi chạy node scripts/netlify.mjs. Cấu hình netlify.toml chọn thư mục game để xuất bản. Tệp _redirects chuyển POST /api/room đến Worker của Đảo Mây. Nếu đổi máy chủ thì đổi hằng game trong scripts/netlify.mjs và đóng gói lại. Không tải toàn bộ mã nguồn hoặc ZIP vào thư mục web công khai.

Để tách khỏi máy chủ hiện có, dùng npm run build, triển khai dist/server/index.js dưới dạng Cloudflare Worker ES module. Tạo D1 riêng, chạy drizzle/0000_rooms.sql và gắn cơ sở dữ liệu vào Worker bằng tên DB. Có thể dùng luôn địa chỉ Worker cho cả web và API. Bản cục bộ không đòi tài khoản Cloudflare.

Mã phòng gồm 6 ký tự. Chủ phòng điều khiển trận, đóng phòng khi rời. Phòng hết hạn khi chủ mất kết nối khoảng 50 giây. Tên, ngoại hình, điểm nhân viên, tin nhắn gần nhất và trạng thái trận được gửi tới máy chủ phòng. Tin nhắn trong phòng có thể được mọi người trong phòng đọc, kể cả khi ghi tên một người. Tránh gửi thông tin nhạy cảm. Mỗi người quản lý bàn, đơn và doanh thu quán riêng. Số dư, điểm và vật phẩm lưu trong localStorage theo thiết bị và tên miền, chưa có chống gian lận hoặc đồng bộ tài khoản. Máy chủ thử nghiệm và dịch vụ miễn phí có giới hạn tài nguyên.

## Quán Mây

Vào Bếp Chibi rồi chọn Mở quán. Bấm Xếp bàn ghế để kéo đồ đạc theo ý thích. Mở ca và chạm khách hoặc bàn để xem ảnh. Tìm món trong thực đơn, chọn vị, bấm nguyên liệu rồi chạm lên đĩa. Kéo để đổi chỗ, xoay hoặc chỉnh cỡ. Ghim nguyên liệu lên kệ sao và dùng mũi tên để xếp lại. Khách chấm sao sau khi ăn. Xếp đúng vị trí, đúng loại, đúng vị và phục vụ nhanh để có thêm tiền boa. Sau 6 khách, chốt ca để xem doanh thu. Bếp tự do cho phép lưu riêng tối đa 32 món.
