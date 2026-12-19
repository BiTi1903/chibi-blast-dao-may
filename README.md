# 3 Anh Em

[Chơi 3 Anh Em](https://biti1903.github.io/game-3-anh-em/) · [Tải 3 Anh Em Mic 3.3](https://biti1903.github.io/game-3-anh-em/3-anh-em-mic-3.3.apk) · [Xem ảnh chia sẻ](https://biti1903.github.io/game-3-anh-em/art/3-anh-em.jpg) · [Pixel ngoại tuyến](https://biti1903.github.io/game-3-anh-em/anh-3.apk)

**3 Anh Em Mic 3.3** yêu cầu Android 8 trở lên, Internet và Android System WebView mới. Gói `vn.game3anhem.mic` cài song song với [bản 3.2](https://biti1903.github.io/game-3-anh-em/3%20Anh%20Em.apk). Đăng nhập bằng tài khoản cũ để tiếp tục chơi online. Hai ứng dụng lưu dữ liệu ngoại tuyến riêng. Trên iOS, mở link game mới bằng Safari rồi chọn Chia sẻ → Thêm vào màn hình chính.

## Kết nối Cloudflare với GitHub một lần

Trang chính và ứng dụng Android dùng GitHub Pages. Ba API đăng nhập, phòng và đấu trực tuyến dùng Cloudflare Workers. D1 lưu tài khoản, tiến độ, quán, phòng chơi và điểm. Các lần đẩy mã sau vẫn dùng đúng D1 đó. Thu tiền ở bàn và cộng thưởng vào hồ sơ diễn ra trong cùng giao dịch. Nếu mất phản hồi, game có thể gửi lại cùng mã thao tác.

1. Mở [Workers & Pages](https://dash.cloudflare.com/) bằng tài khoản sở hữu tên miền workers.dev ghi trong [production.json](production.json). Giữ gói Free. Sao chép **Account ID** bên phải. Giữ nguyên Worker và D1 hiện tại khi đổi tài khoản AI.
2. Mở [API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Token**. Đặt tên `Chibi GitHub`. Chọn **Start from scratch → Start with an Account policy**. Tại **Include** chỉ chọn **Default account** của game. Bỏ dòng Exclude trống. Tìm và chọn hai quyền ghi **Workers Scripts** và **D1** (Edit hoặc Write). IP của GitHub Actions thay đổi. Tránh giới hạn token theo IP máy cá nhân. Xem lại rồi tạo token.
3. Mở [GitHub → Settings → Secrets and variables → Actions](https://github.com/BiTi1903/game-3-anh-em/settings/secrets/actions) → **New repository secret** hai lần. Đặt `CLOUDFLARE_ACCOUNT_ID` bằng Account ID và `CLOUDFLARE_API_TOKEN` bằng token vừa tạo. Giữ token ngoài mã nguồn, ảnh chụp và chat. Khi token bị thu hồi hoặc hết hạn, cập nhật secret tương ứng.
4. Vào [Chibi release](https://github.com/BiTi1903/game-3-anh-em/actions/workflows/release.yml) → **Run workflow → main → Run workflow** nếu đã thêm secrets sau lần push đầu. Đợi cả **check**, **backend**, **pages** xanh. [Settings → Pages](https://github.com/BiTi1903/game-3-anh-em/settings/pages) vẫn dùng **Deploy from a branch → gh-pages → / (root)**.
5. Mở game từ link ở đầu trang, tạo tài khoản mới, tạo phòng bếp, thoát rồi đăng nhập lại. Kiểm tra mã phòng và thử mở lại bếp. Người chơi cập nhật APK trực tuyến bằng cách đóng và mở lại ứng dụng.

### Đổi công cụ AI

Cấp quyền GitHub cho đúng kho và bắt đầu từ `main` mới nhất. Dùng Node.js 24, chạy `npm ci --ignore-scripts`, `npm run dev` rồi `npm run verify`. Máy thử dùng SQLite riêng trong `chibi-dev-d1.sqlite`. Chỉ cần push lên `main` hoặc hợp nhất pull request vào `main`. GitHub giữ quyền triển khai. Không cần đăng nhập Cloudflare trong từng AI.

Chỉ cho người tin cậy sửa workflow và ghi vào `main`. Có thể [yêu cầu duyệt pull request](https://github.com/BiTi1903/game-3-anh-em/settings/rules) trước khi gộp. Người thay đổi được quy trình phát hành có thể sử dụng các quyền của token.

## Chơi

* Ở sảnh, chọn **Tạo phòng**, mời bạn rồi chọn **Bắt đầu** để chọn trò. **Chế độ chơi** mở thẳng danh sách trò. Khi chủ phòng tạo một phòng Caro hoặc bếp còn chỗ, người trong sảnh chung có thể bấm vào phòng đó.
* **Bom Hoa** có 18 bản đồ, kích thước từ 15 × 13 đến 21 × 17. Mỗi lần mở sẽ tạo bố cục ngẫu nhiên. **Đảo vị trí** đổi bố cục, mọi người cùng chơi trên sân chủ phòng thấy trong ảnh xem trước. **Cách chơi** giải thích 10 vật phẩm và chướng ngại vật. Chọn bản đồ để đấu với 3 máy. Muốn chơi với bạn, tạo phòng ở sảnh, mời bạn rồi chủ phòng chọn bản đồ. Kéo bên trái hoặc nhấn WASD để di chuyển. Chạm nút bom hoặc nhấn Space. Tia nổ phá khóm hoa, kích hoạt bom khác và dừng ở tường. Mỗi người có 2 tim. Hết 150 giây, ai còn nhiều tim nhất thắng. Bằng điểm thì hòa. Trò này không tính hạng súng.
* Trong **Bạn bè**, chọn **Xin vào** rồi chờ chủ phòng chấp nhận. Có thể mời lại cùng người sau 5 giây.
* Trong **Chat** của phòng, bấm mic và cấp quyền để nói chuyện. Người cùng phòng cần bật thoại để nghe nhau. Có thể tắt mic để chỉ nghe hoặc bấm × để rời. Trên Android, dùng bản Mic 3.3 và cho phép dùng mic khi đang sử dụng ứng dụng. Bản 3.2 không có quyền thu âm.
* Vào bếp, chạm **Góc 1** để chuyển sang góc nhìn thứ ba. Mở **Thêm** để tạo dáng. Nút máy ảnh lưu hình bếp không kèm giao diện. Trong **Xếp quán**, mũi tên chỉ mặt trước của thiết bị.
* **Pet** lớn lên tại các mốc 100, 400 và 1.000 XP của tài khoản. Bấm vào từng mốc để xem thử. **Cửa hàng → Set** có 6 bộ cho mỗi nhân vật. Mua một lần sẽ mặc đủ 6 món và chỉ trừ vàng cho các món còn thiếu. Có thể mua lẻ và phối lại từng món. Tóc và trang sức nằm trong **Phụ kiện**.

* Đăng ký bằng tên tài khoản và mật khẩu 6 chữ số. Tài khoản máy chủ cũ không được nhập lại. Không chia sẻ mật khẩu hoặc mã cá nhân.
* Chọn nam hoặc nữ, đổi ngoại hình rồi mở thêm đồ qua nhiệm vụ. **Chibi từ ảnh AI** phân tích một chân dung trên thiết bị, gợi ý vài đặc điểm gần giống từ các tùy chọn có sẵn. Game chỉ lưu mã lựa chọn. Vào **Cửa hàng** để thử và mua đồ hiệu ứng bằng vàng.
* Khi vào phòng, chat mặc định gửi trong phòng. Chọn Sảnh để nhắn cho mọi người. Tin nhắn hiện lại trên màn hình của cả người gửi.
* Đấu súng 3D có tám bản đồ. Đạn dừng ở lần chạm tường đầu tiên. Dùng WASD hoặc kéo ở ⅓ màn hình bên trái để đi. Vuốt ngang, dọc bên phải để ngắm ở góc nhìn thứ nhất. Giữ nút đỏ để bắn và kéo ngay trên nút để chỉnh hướng. Đua mê cung có đấm (F), tàng hình 5 giây (Q) và sơn chữ (G).
* **Bếp** có **Làm tự do** và **Mở quán**. Tạo phòng hoặc vào lại mã bắt đầu bằng B. Một quán online có tối đa bốn người, tự lưu độc lập với sảnh đấu. Mã bếp ngoại tuyến chỉ dùng được trên máy. Ai biết mã bếp đều có thể vào và thay đổi bố trí.
* Kéo để nhìn hoặc dùng các phím mũi tên. Chạm vào chỗ muốn đặt, nhấn E để dùng tâm ngắm. Chọn nguyên liệu, chạm để rót hết hoặc giữ Rót để đong. Chạm vết đổ để lau. Đổi vị trí nguyên liệu trên kệ hoặc xếp quán trên lưới 9×8. Đổi góc nhìn bằng **Góc 1 / Góc 3**.
* Mở đơn hoặc **Sổ món**, chọn **Chuẩn bị** để ghim công thức và chọn đúng loại ly hoặc đế bánh. Cầm món và bấm **Nguyên liệu** để thêm lượng còn thiếu. Có thể đặt món lên bàn để tự rót và trang trí. Bếp có sẵn trà đã ủ, bột đã ủ và cốt bánh đã nướng. Chọn **Dụng cụ** để khuấy, đóng nắp, nướng, cắt hoặc lưu món. Trong quán, xem đơn trên đầu khách, mang món tới gần bàn và chạm vào khách. Khách ăn xong mới để lại đánh giá và vàng nếu đạt yêu cầu.
* Chơi Caro trên cùng máy hoặc qua mạng. Chạm một lần để chọn, chạm lại chính ô đó để đánh. Với luật **Chặn 2 đầu**, một hàng từ 5 quân bị đối thủ chặn cả hai phía không được tính thắng. Mép bàn không tính là quân chặn.

## Phòng thời gian thực

Bom Hoa dùng chung kết nối ArenaLive và đường dự phòng HTTP của đấu súng. Chủ phòng mô phỏng trận, mỗi người gửi thao tác. Khi mất WebSocket, mức dùng Workers và D1 có thể tăng. RoomVoice là Durable Object riêng, kiểm tra tư cách thành viên phòng và chuyển tiếp âm thanh mono 16 kHz qua WebSocket bảo mật. Máy chủ không lưu bản ghi âm. Mỗi người đang nói gửi khoảng 16 KB/giây trước chi phí giao thức. Lưu lượng tăng theo số người nghe. Đây không phải cuộc gọi mã hóa đầu cuối. Theo dõi giới hạn Workers, Durable Objects và D1 trong Cloudflare khi tăng số phòng.

## Chạy web và máy chủ

Mở http://localhost:3000 để tạo tài khoản thử hoặc chọn chơi trên máy. Bản web sử dụng bộ nhớ cục bộ riêng khi mở `/?may=1`.

Dùng hai tài khoản khác nhau để thử chơi chung. Cơ sở dữ liệu SQLite của máy thử nằm ngoài Git. Điểm PvP từ đấu súng, đua mê cung và Caro tính 3 điểm khi thắng, 1 điểm hòa. Tài khoản, vàng và XP dùng cho nhóm bạn. Số dư và kết quả một số trò vẫn phụ thuộc dữ liệu từ thiết bị.

## Vận hành trên gói Free

Khi đấu súng, các máy trao đổi chuyển động qua WebSocket của [Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) trên gói Free. Mỗi phòng dùng một đối tượng tạm thời. Khi có máy mất kết nối, các máy còn lại tự quay về API phòng. Điểm cuối trận và bản lưu vẫn nằm trong D1. Kiểm tra cả hạn mức Durable Objects khi theo dõi số trận.

[Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) giới hạn 100.000 yêu cầu mỗi ngày. [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) có hạn mức 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày. Giao dịch, chỉ mục và đồng bộ nhiều người đều tiêu tốn hạn mức. Khi đạt giới hạn, chơi online có thể tạm ngừng. Theo dõi Usage trong Cloudflare, đặc biệt khi chơi đấu súng liên tục.

- `npm run verify` chạy kiểm thử, dựng web và đóng gói thử Worker. Thử D1 trên máy bằng `npx wrangler dev --local`. Không có bước tự nâng cấp trả phí.
- `wrangler.json` và `production.json` phải khớp. Workflow kiểm tra dấu nhận diện D1 ở `gh-pages/chibi-storage.json` và chạy các migration chưa áp dụng trong `drizzle/`. Không sửa migration đã chạy.
- Thiếu secret, sai D1, không truy cập được Worker hoặc sai phiên bản API sẽ chặn phát hành web. Sửa nguyên nhân rồi chạy lại workflow. Không tự tạo kho khác.
- Bản đang chạy chỉ dùng Cloudflare cho dữ liệu trực tuyến. Tên Worker và D1 vẫn giữ nguyên khi đổi địa chỉ GitHub Pages. Quy trình phát hành dừng nếu mất tệp nhận diện D1.

## Android

Dùng JDK 17 trở lên, Android SDK Platform 35, Build Tools 35.0.0. Đặt `ANDROID_HOME`, `ANH3_KEYSTORE` (đường dẫn tuyệt đối đến PKCS12, alias anh3) và `ANH3_STORE_PASS` ở môi trường build riêng. Không lưu chúng trong kho. Lệnh sau tạo APK ngoại tuyến, đóng gói trực tiếp thư mục game và không yêu cầu quyền Internet.

```sh
ANH3_HOST=appassets.androidplatform.net APK_OUT="$PWD/android/build/local.apk" bash android/build.sh
```

Bản Mic 3.3 dùng khóa riêng. Cấu hình hai biến ký với khóa Mic trước khi chạy lệnh dưới đây. Script đối chiếu chứng thư đã đăng ký cho gói Mic. Tệp xuất ra là `public/3-anh-em-mic-3.3.apk`. Khi đổi bản, cập nhật tên tệp và mã SHA-256 đã xác minh trong `tests/mobile.test.mjs`.

```sh
ANH3_VARIANT=mic ANH3_HOST=biti1903.github.io ANH3_PATH=/game-3-anh-em/ bash android/build.sh
```

Để tạo bản cập nhật cho gói cũ `vn.game3anhem.game`, dùng đúng khóa ký của 3.2. Giữ khóa ở nơi riêng tư. Chỉ thay APK sau khi kiểm tra chứng thư ký, tên gói, tên hiển thị và đường dẫn trang chủ. Cập nhật mã SHA-256 của tệp trong workflow phát hành khi thay APK đã ký.

```sh
ANH3_HOST=biti1903.github.io ANH3_PATH=/game-3-anh-em/ bash android/build.sh
```

Tệp đầu ra là `public/3 Anh Em.apk`. Bản GitHub Pages còn tạo bản sao `anh-3-3d.apk` để hỗ trợ các liên kết tương đối cũ. Thay đổi game trên web không yêu cầu ký lại APK.

## GitHub

Nhánh chính là `main`. Để tự push sau mỗi commit đã qua kiểm tra trên bản clone của mình, chạy `npm run autopush` một lần trong clone đó. Hook chỉ áp dụng cho nhánh chính của kho này và dừng khi có lỗi. Để tắt, chạy `git config --local --unset core.hooksPath`. Nếu đã cài hook riêng, kết hợp thủ công để giữ cấu hình cũ.

## Đồ họa và tài liệu

Nhân vật, phụ kiện mới, bối cảnh pixel và âm thanh được tạo trong mã nguồn. Giữ giấy phép Three.js và phông chữ tại `public/three-LICENSE.txt` và `public/art/*LICENSE.txt`. Ý tưởng lưu trọn bộ và phối thử được tham khảo từ [Fashion Templates](https://www.guildwars2.com/en/news/coming-soon-fashion-templates/). [Tiny Battle](https://kenney-assets.itch.io/tiny-battle) là tài liệu tham khảo về pixel art. Không dùng sprite hoặc mã nguồn của hai trò chơi này.


AI nhận diện bằng [face-api.js 0.22.2](https://github.com/justadudewhohacks/face-api.js), Tiny Face Detector và Face Landmark 68 Tiny. Thư viện và trọng số chỉ tải khi chọn ảnh. Giấy phép trong `public/vision/LICENSE.txt`.

Các công thức mô phỏng trong game được điều chỉnh từ [thực đơn Gong cha](https://www.gong-cha.com/usa/us-en), [Pizza 4P’s](https://pizza4ps.com/vn/menu/), [Good Food](https://www.bbcgoodfood.com/recipes/bubble-tea), [Ooni](https://ooni.com/blogs/recipes/margherita-pizza) và [Hungry Huy](https://www.hungryhuy.com/taro-milk-tea/). Lượng nước, thể tích topping và độ nướng được đơn giản hóa cho trò chơi.
