# Anh 3 · Đảo 3anhem

[Chơi trên GitHub Pages](https://biti1903.github.io/chibi-blast-dao-may/) · [Tải APK Anh 3 3D](https://github.com/BiTi1903/chibi-blast-dao-may/raw/refs/heads/main/public/anh-3-3d.apk) · [Bản Pixel cũ ngoại tuyến](https://github.com/BiTi1903/chibi-blast-dao-may/raw/refs/heads/main/public/anh-3.apk)

Bản Android 3.0 dùng Internet và Android System WebView từ Android 8. Cài song song với Anh 3 Pixel 2.0. Dữ liệu chơi trên máy của hai ứng dụng tách riêng. Bản 3D dùng khóa ký riêng, cần giữ đúng khóa để cập nhật ứng dụng.

## Kết nối Cloudflare với GitHub một lần

Trang chính và APK 3D dùng GitHub Pages. Ba API đăng nhập, phòng và đấu trực tuyến dùng Cloudflare Workers. D1 lưu tài khoản, tiến độ, quán, phòng chơi và điểm. Đợt chuyển đầu tiên bắt đầu trống. Các lần đẩy mã sau vẫn dùng đúng D1 đó.

1. Mở [Workers & Pages](https://dash.cloudflare.com/) bằng tài khoản sở hữu tên miền workers.dev ghi trong [production.json](production.json). Giữ gói Free. Sao chép **Account ID** bên phải. GitHub sẽ tự tạo Worker và D1.
2. Mở [API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Token**. Đặt tên `Chibi GitHub`. Chọn **Start from scratch → Start with an Account policy**. Tại **Include** chỉ chọn **Default account** của game. Bỏ dòng Exclude trống. Tìm và chọn hai quyền ghi **Workers Scripts** và **D1** (Edit hoặc Write). IP của GitHub Actions thay đổi. Tránh giới hạn token theo IP máy cá nhân. Xem lại rồi tạo token.
3. Mở [GitHub → Settings → Secrets and variables → Actions](https://github.com/BiTi1903/chibi-blast-dao-may/settings/secrets/actions) → **New repository secret** hai lần. Đặt `CLOUDFLARE_ACCOUNT_ID` bằng Account ID và `CLOUDFLARE_API_TOKEN` bằng token vừa tạo. Giữ token ngoài mã nguồn, ảnh chụp và chat. Khi token bị thu hồi hoặc hết hạn, cập nhật secret tương ứng.
4. Vào [Chibi release](https://github.com/BiTi1903/chibi-blast-dao-may/actions/workflows/release.yml) → **Run workflow → main → Run workflow** nếu đã thêm secrets sau lần push đầu. Đợi cả **check**, **backend**, **pages** xanh. [Settings → Pages](https://github.com/BiTi1903/chibi-blast-dao-may/settings/pages) vẫn dùng **Deploy from a branch → gh-pages → / (root)**.
5. Mở game từ link ở đầu trang, tạo tài khoản mới, tạo phòng bếp, thoát rồi đăng nhập lại. Kiểm tra mã phòng và thử mở lại bếp. Người chơi cập nhật APK trực tuyến bằng cách đóng và mở lại ứng dụng.

### Đổi công cụ AI

Cấp quyền GitHub cho đúng kho và bắt đầu từ `main` mới nhất. Dùng Node.js 24, chạy `npm ci --ignore-scripts`, `npm run dev` rồi `npm run verify`. Máy thử dùng SQLite riêng trong `chibi-dev-d1.sqlite`. Chỉ cần push lên `main` hoặc hợp nhất pull request vào `main`. GitHub giữ quyền triển khai. Không cần đăng nhập Cloudflare trong từng AI.

Chỉ cho người tin cậy sửa workflow và ghi vào `main`. Có thể [yêu cầu duyệt pull request](https://github.com/BiTi1903/chibi-blast-dao-may/settings/rules) trước khi gộp. Người thay đổi được quy trình phát hành có thể sử dụng các quyền của token.

## Chơi

* Đăng ký bằng tên tài khoản và mật khẩu 6 chữ số. Tài khoản máy chủ cũ không được nhập lại. Không chia sẻ mật khẩu hoặc mã cá nhân.
* Chọn nam hoặc nữ, đổi ngoại hình rồi mở thêm đồ qua nhiệm vụ. **Chibi từ ảnh AI** phân tích một chân dung trên thiết bị, gợi ý vài đặc điểm gần giống từ các tùy chọn có sẵn. Game chỉ lưu mã lựa chọn. Vào **Cửa hàng** để thử và mua đồ hiệu ứng bằng vàng.
* Khi vào phòng, chat mặc định gửi trong phòng. Chọn Sảnh để nhắn cho mọi người. Tin nhắn hiện lại trên màn hình của cả người gửi.
* Đấu súng 3D có tám bản đồ. Dùng WASD hoặc kéo ở ⅓ màn hình bên trái để đi. Vuốt ngang, dọc bên phải để ngắm ở góc nhìn thứ nhất. Giữ nút đỏ để bắn và kéo ngay trên nút để chỉnh hướng. Đua mê cung có đấm (F), tàng hình 5 giây (Q) và sơn chữ (G).
* **Bếp** có **Làm tự do** và **Mở quán**. Tạo phòng hoặc vào lại mã bắt đầu bằng B. Một quán online có tối đa bốn người, tự lưu độc lập với sảnh đấu. Mã bếp ngoại tuyến chỉ dùng được trên máy. Ai biết mã bếp đều có thể vào và thay đổi bố trí.
* Kéo để nhìn hoặc dùng các phím mũi tên. Chạm vào chỗ muốn đặt, nhấn E để dùng tâm ngắm. Chọn nguyên liệu, chạm để rót hết hoặc giữ Rót để đong. Chạm vết đổ để lau. Đổi vị trí nguyên liệu trên kệ hoặc xếp quán trên lưới 9×8. Đổi góc nhìn bằng **Góc 1 / Góc 3**.
* **Sổ món** cho phép ghim từng bước gợi ý. Bếp có sẵn trà đã ủ, bột đã ủ và cốt bánh đã nướng. Chọn **Dụng cụ** để khuấy, đóng nắp, nướng, cắt hoặc lưu món. Trong quán, xem đơn trên đầu khách, mang món tới gần bàn và chạm vào khách. Khách ăn xong mới để lại đánh giá và vàng nếu đạt yêu cầu.
* Có thể chơi Caro trên cùng máy hoặc qua mạng. Chế độ thi nấu ăn đã được bỏ khỏi giao diện.

## Chạy web và máy chủ

Mở http://localhost:3000 để tạo tài khoản thử hoặc chọn chơi trên máy. Bản web sử dụng bộ nhớ cục bộ riêng khi mở `/?may=1`.

Dùng hai tài khoản khác nhau để thử chơi chung. Cơ sở dữ liệu SQLite của máy thử nằm ngoài Git. Điểm PvP từ đấu súng, đua mê cung và Caro tính 3 điểm khi thắng, 1 điểm hòa. Tài khoản, vàng và XP dùng cho nhóm bạn. Số dư và kết quả một số trò vẫn phụ thuộc dữ liệu từ thiết bị.

## Vận hành trên gói Free

[Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) giới hạn 100.000 yêu cầu mỗi ngày. [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) có hạn mức 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày. Giao dịch, chỉ mục và đồng bộ nhiều người đều tiêu tốn hạn mức. Khi đạt giới hạn, chơi online có thể tạm ngừng. Theo dõi Usage trong Cloudflare, đặc biệt khi chơi đấu súng liên tục.

- `npm run verify` chạy kiểm thử, dựng web và đóng gói thử Worker. Thử D1 trên máy bằng `npx wrangler dev --local`. Không có bước tự nâng cấp trả phí.
- `wrangler.json` và `production.json` phải khớp. Lần đầu workflow kiểm tra đúng tên miền và chỉ tiếp nhận D1 trống. Những lần sau kiểm tra dấu nhận diện D1 ở `gh-pages/chibi-storage.json` và chạy các migration chưa áp dụng trong `drizzle/`. Không sửa migration đã chạy.
- Thiếu secret, sai D1, không truy cập được Worker hoặc sai phiên bản API sẽ chặn phát hành web. Sửa nguyên nhân rồi chạy lại workflow. Không tự tạo kho khác.
- Kết nối Cloudflare không có quyền xóa dữ liệu Google. Chỉ dọn dữ liệu cũ sau khi kiểm tra web và API mới. Xem [hướng dẫn dọn dữ liệu cũ](CLEANUP.md).

## Android

Dùng JDK 17 trở lên, Android SDK Platform 35, Build Tools 35.0.0. Đặt `ANDROID_HOME`, `ANH3_KEYSTORE` (đường dẫn tuyệt đối đến PKCS12, alias anh3) và `ANH3_STORE_PASS` ở môi trường build riêng. Không lưu chúng trong kho. Lệnh sau tạo APK ngoại tuyến, đóng gói trực tiếp thư mục game và không yêu cầu quyền Internet.

```sh
ANH3_HOST=appassets.androidplatform.net APK_OUT="$PWD/android/build/local.apk" bash android/build.sh
```

Để tạo bản kết nối máy chủ, đặt `ANH3_HOST` thành tên miền HTTPS của bản web đã triển khai, không kèm giao thức hoặc đường dẫn. Chạy lại `bash android/build.sh`. Bản online có tên gói khác và cần dùng khóa phát hành tương ứng. Đầu ra mặc định là `public/anh-3-3d.apk`. Có thể đặt `APK_OUT` thành đường dẫn tuyệt đối để lưu bản build riêng.

## GitHub

Nhánh chính là `main`. Để tự push sau mỗi commit đã qua kiểm tra trên bản clone của mình, chạy `npm run autopush` một lần trong clone đó. Hook chỉ áp dụng cho nhánh chính của kho này và dừng khi có lỗi. Để tắt, chạy `git config --local --unset core.hooksPath`. Nếu đã cài hook riêng, kết hợp thủ công để giữ cấu hình cũ.

## Đồ họa và tài liệu

Nhân vật, phụ kiện mới, bối cảnh pixel và âm thanh được tạo trong mã nguồn. Giữ giấy phép Three.js và phông chữ tại `public/three-LICENSE.txt` và `public/art/*LICENSE.txt`. Ý tưởng lưu trọn bộ và phối thử được tham khảo từ [Fashion Templates](https://www.guildwars2.com/en/news/coming-soon-fashion-templates/). [Tiny Battle](https://kenney-assets.itch.io/tiny-battle) là tài liệu tham khảo về pixel art. Không dùng sprite hoặc mã nguồn của hai trò chơi này.


AI nhận diện bằng [face-api.js 0.22.2](https://github.com/justadudewhohacks/face-api.js), Tiny Face Detector và Face Landmark 68 Tiny. Thư viện và trọng số chỉ tải khi chọn ảnh. Giấy phép trong `public/vision/LICENSE.txt`.

Các công thức mô phỏng trong game được điều chỉnh từ [thực đơn Gong cha](https://www.gong-cha.com/usa/us-en), [Pizza 4P’s](https://pizza4ps.com/vn/menu/), [Good Food](https://www.bbcgoodfood.com/recipes/bubble-tea), [Ooni](https://ooni.com/blogs/recipes/margherita-pizza) và [Hungry Huy](https://www.hungryhuy.com/taro-milk-tea/). Lượng nước, thể tích topping và độ nướng được đơn giản hóa cho trò chơi.
