# Anh 3 · Đảo 3anhem

[Tải Anh 3 Pixel cho Android](https://github.com/BiTi1903/chibi-blast-dao-may/raw/refs/heads/main/public/anh-3.apk)

APK 2.0 cài riêng dưới tên Anh 3 Pixel. Game chạy trên thiết bị, không cần đăng nhập hoặc kết nối mạng. Dữ liệu sẽ mất khi xóa ứng dụng. Dùng Android 8 trở lên có Android System WebView được cập nhật. Bản APK này dùng khóa thử nghiệm riêng. Để cập nhật đè, cần cùng tên gói và khóa ký.

## Chơi

* Chọn một trong bốn bộ ở màn hình tạo nhân vật. Tủ đồ cho phép thay từng lớp, chỉnh màu, hoàn tác và lưu bốn bộ gần nhất. Chạm nhân vật ở sảnh để mở tủ.
* Bắn súng 2D có tám bản đồ. Giữ cần phải để tự nhắm, kéo cần để chỉnh hướng. Có thể đổi âm lượng trong Cài đặt.
* Kéo hoặc chạm để làm bánh và pha trà. Ở chế độ theo đơn, kệ đầu ưu tiên nguyên liệu cần dùng nếu bạn chưa tự xếp kệ.
* Hai người có thể chơi Caro hoặc thay phiên làm cùng một đơn trên một máy. Caro cần năm quân liền nhau. Đấu bếp so số sao rồi so thời gian nếu bằng sao.

## Chạy web và máy chủ

Dùng Node.js 24 và chạy `npm run dev`. Mở http://localhost:3000 để tạo tài khoản hoặc chọn chơi trên máy. Bản web sử dụng bộ nhớ cục bộ riêng khi mở `/?may=1`. Chạy `npm test` và `npm run build` trước khi phát hành.

Web có API phòng, hồ sơ và đấu hạng. Đăng nhập hai tài khoản khác nhau để thử. Bắn súng và đua mê cung dùng mã phòng ở sảnh. Caro và đấu bếp có tìm đối thủ và mã riêng. Xếp hạng PvP cộng 3 điểm khi thắng, 1 khi hòa và 0 khi thua. Trận với máy và điểm cùng thiết bị được tách riêng. Bảng online dành cho nhóm bạn. Máy chủ kiểm tra lượt Caro và chấm món, nhưng vẫn dùng dữ liệu trận bắn súng từ chủ phòng và vị trí mê cung do thiết bị gửi.

## Cloudflare Pages

Tạo hoặc chọn D1, điền `database_id` thật và tên cơ sở dữ liệu tương ứng trong `wrangler.json`. Không chép cơ sở dữ liệu thật vào Git. Dùng lệnh sau khi triển khai lần đầu hoặc nâng cấp. Tên mặc định là `game3anhem`. Kiểm tra và sao lưu D1 hiện có trước khi chạy migration.

```sh
npm run pages:check
npx wrangler d1 migrations apply game3anhem --remote
npx wrangler pages deploy public --project-name game3anhem
```

Thư mục web là `public`. Thư mục `functions/api` chạy các API trên Pages với binding `DB`. Migration `drizzle/0005_ranked.sql` tạo bảng đấu và điểm. Chỉ chạy khi đã chọn đúng tài khoản và dự án. Với các trang tĩnh không có API, dùng Chơi trên máy. Đăng nhập, PvP qua mạng và xếp hạng liên thiết bị cần máy chủ.

## Android

Dùng JDK 17 trở lên, Android SDK Platform 35, Build Tools 35.0.0. Đặt `ANDROID_HOME`, `ANH3_KEYSTORE` (đường dẫn tuyệt đối đến PKCS12, alias anh3) và `ANH3_STORE_PASS` ở môi trường build riêng. Không lưu chúng trong kho. Lệnh sau tạo APK ngoại tuyến, đóng gói trực tiếp thư mục game và không yêu cầu quyền Internet.

```sh
ANH3_HOST=appassets.androidplatform.net bash android/build.sh
```

Để tạo bản kết nối máy chủ, đặt `ANH3_HOST` thành tên miền HTTPS của bản web đã triển khai, không kèm giao thức hoặc đường dẫn. Chạy lại `bash android/build.sh`. Bản online có tên gói khác và cần dùng khóa phát hành tương ứng. Có thể đặt `APK_OUT` thành đường dẫn tuyệt đối để lưu bản build riêng.

## GitHub

Nhánh chính là `main`. Để tự push sau mỗi commit đã qua kiểm tra trên bản clone của mình, chạy `npm run autopush` một lần trong clone đó. Hook chỉ áp dụng cho nhánh chính của kho này và dừng khi có lỗi. Để tắt, chạy `git config --local --unset core.hooksPath`. Nếu đã cài hook riêng, kết hợp thủ công để giữ cấu hình cũ.

## Đồ họa và tài liệu

Nhân vật, phụ kiện mới, bối cảnh pixel và âm thanh được tạo trong mã nguồn. Giữ giấy phép Three.js và phông chữ tại `public/three-LICENSE.txt` và `public/art/*LICENSE.txt`. Ý tưởng lưu trọn bộ và phối thử được tham khảo từ [Fashion Templates](https://www.guildwars2.com/en/news/coming-soon-fashion-templates/). [Tiny Battle](https://kenney-assets.itch.io/tiny-battle) là tài liệu tham khảo về pixel art. Không dùng sprite hoặc mã nguồn của hai trò chơi này.
