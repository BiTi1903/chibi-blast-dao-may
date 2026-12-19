# Anh 3 · Đảo 3anhem

[Chơi trên GitHub Pages](https://biti1903.github.io/chibi-blast-dao-may/) · [Tải APK Anh 3 3D](https://github.com/BiTi1903/chibi-blast-dao-may/raw/refs/heads/main/public/anh-3-3d.apk) · [Bản Pixel cũ ngoại tuyến](https://github.com/BiTi1903/chibi-blast-dao-may/raw/refs/heads/main/public/anh-3.apk)

Bản Android 3.0 dùng Internet và Android System WebView từ Android 8. Cài song song với Anh 3 Pixel 2.0. Dữ liệu chơi trên máy của hai ứng dụng tách riêng. Bản 3D dùng khóa ký riêng, cần giữ đúng khóa để cập nhật ứng dụng.

## Tiếp tục dự án bằng AI khác

Mở cùng repo `BiTi1903/chibi-blast-dao-may` từ nhánh `main` mới nhất. Đọc [AGENTS.md](AGENTS.md). Node.js 24 đã có đủ thư viện. Chạy `npm run dev` để thử cả web và API trên cổng 3000, hoặc `npm run dev -- --port 4000` để chọn cổng khác. Dùng tài khoản thử trên máy. Máy mới có SQLite riêng và không cần tài khoản Google. Chạy `npm run verify` để kiểm thử và dựng cả hai bản.

Đưa thay đổi đã kiểm tra lên `main` hoặc mở pull request để người có quyền hợp nhất. GitHub Actions lo phát hành. Không cần đăng nhập Google trong từng AI, đổi URL hay tạo máy chủ mới khi đổi công cụ. [production.json](production.json) lưu địa chỉ hệ thống đang dùng và tên Firestore. Kho Git không chứa hồ sơ người chơi hay khóa triển khai. Chơi online trên [trang chính](https://biti1903.github.io/chibi-blast-dao-may/) để dùng dữ liệu thật.

## Chơi

* Đăng ký bằng tên tài khoản và mật khẩu 6 chữ số. Chọn **Dùng mã cũ** để xác thực mã và mật khẩu trên máy chủ Pixel, rồi sao chép hồ sơ một lần. Không chia sẻ mật khẩu hoặc mã cá nhân.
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

## Phát hành khi nhiều người cùng làm

Sau khi cấu hình một lần, bất kỳ thành viên nào có quyền đưa thay đổi vào `main` cũng có thể phát hành. [Chibi release](https://github.com/BiTi1903/chibi-blast-dao-may/actions/workflows/release.yml) kiểm thử và dựng web. Sau khi được Google cấp quyền, quy trình đẩy ảnh máy chủ vào Artifact Registry, kiểm tra phiên bản Cloud Run chưa nhận lưu lượng rồi mới chuyển người chơi và cập nhật GitHub Pages. GitHub cấp danh tính ngắn hạn cho từng lần chạy. Không lưu khóa JSON, mật khẩu, mã đăng nhập hay dữ liệu người chơi trong Git.

**Quản trị viên thiết lập một lần**

1. Trong [Settings → Pages](https://github.com/BiTi1903/chibi-blast-dao-may/settings/pages), giữ **Deploy from a branch → gh-pages → / (root)**. Môi trường `github-pages` chỉ cho phép phát hành từ nhánh đó. Quy trình tự kết nối Google bằng OpenID Connect trên mỗi lần chạy. Có thể chạy lại từ **Actions → Chibi release → Run workflow → main** hoặc `npm run deploy` nếu GitHub CLI có quyền chạy workflow. Cả hai chỉ dùng mã đã đẩy lên `main`.
2. Giới hạn người được ghi `main` và yêu cầu duyệt thay đổi nhạy cảm trong [Rulesets](https://github.com/BiTi1903/chibi-blast-dao-may/settings/rules). Người sửa được mã trên nhánh này có thể chạy mã với quyền của dịch vụ. Kiểm tra tài khoản chạy Cloud Run chỉ có quyền cần thiết cho game. Kiểm tra và sao lưu quán cũ có thể còn trong bộ nhớ tạm trước khi chuyển bản lần đầu.
3. Mở [Google Cloud Shell với repo](https://console.cloud.google.com/cloudshell/open?project=crested-ability-k3x0l&git_repo=https%3A%2F%2Fgithub.com%2FBiTi1903%2Fchibi-blast-dao-may.git&git_branch=main) bằng tài khoản quản trị của dự án. Xem [script kết nối](scripts/connect-github.sh), chạy `bash scripts/connect-github.sh` tại thư mục repo và kiểm tra thông tin trước khi nhập `game-3anhem`. Script kiểm tra các API đang hoạt động, chỉ bật API còn thiếu, tạo kho ảnh, danh tính phát hành và cấu hình Workload Identity Federation cho đúng repo, workflow, nhánh và môi trường. Chỉ cấp quyền trên kho ảnh, dịch vụ và các tài khoản dịch vụ liên quan. Google có thể tính phí lưu ảnh và vận hành.
4. Khi quyền có hiệu lực, push `main` hoặc chạy **Chibi release** trên `main`. Kiểm tra cả ba bước `check`, `backend` và `pages`. Không cần thiết lập biến GitHub. Nếu Google chưa cấp quyền và API gốc còn báo lỗi mã phòng cho yêu cầu `capabilities`, GitHub vẫn cập nhật web tương thích và báo lỗi backend. Khi API mới đã hoạt động, lỗi xác thực sẽ chặn cả bản web.

**Khi Cloud Shell không tìm thấy script hoặc bản đã tải quá cũ**, chạy nguyên lệnh sau trong Google Cloud Shell để lấy bản mới vào thư mục tạm. Lệnh giữ nguyên mọi thư mục đã có.

```bash
d=$(mktemp -d) && git clone --depth 1 https://github.com/BiTi1903/chibi-blast-dao-may.git "$d" && bash "$d/scripts/connect-github.sh"
```

Nếu gặp lỗi `serviceusage.services.enable`, nhờ quản trị viên có quyền bật dịch vụ trên dự án chạy lệnh chỉ gồm các API còn thiếu mà script in ra. Sau đó chạy lại script. Việc thiết lập danh tính phát hành còn cần quyền quản lý Workload Identity Federation, tài khoản dịch vụ và chính sách IAM của các tài nguyên đích. Có thể nhờ quản trị viên thực hiện toàn bộ bước này một lần. Không cần cấp quyền quản trị cho từng cộng tác viên.

Các nhánh khác, bản fork và pull request chưa gộp không phát hành. Quy trình từ chối chuyển lưu lượng cho commit đã cũ hoặc API chưa sẵn sàng. Nếu lỗi sau khi chuyển, chọn bản trước trong Cloud Run → Manage traffic rồi sửa mã trên `main`. Để dừng phát hành tự động, tắt workflow trong Actions. Đặt biến `CHIBI_CLOUD_RUN=false` chỉ tắt bước backend, không thu hồi quyền IAM. Giá trị `true` buộc backend phải thành công ngay từ lần chạy đầu. Phiên trực tuyến có thể gián đoạn khi đổi phiên bản. Firestore vẫn là nơi lưu dữ liệu lâu dài.

## Link miễn phí trên GitHub Pages

GitHub Actions đưa bản đã kiểm tra từ `npm run build:github` lên nhánh `gh-pages` và yêu cầu Pages dựng lại trang. Script chỉnh lại đường dẫn cho trang dự án. Người chơi mở liên kết GitHub để chơi và mời bạn. Các chức năng trực tuyến dùng [máy chủ Anh 3 3D](https://game-3anhem-646790841215.asia-south1.run.app/). Bản chơi trên máy cũng mở được bằng [liên kết chơi cục bộ](https://biti1903.github.io/chibi-blast-dao-may/?may=1).

Trong trường hợp cần phát hành thủ công, xuất bản nội dung `dist/github/` lên nhánh `gh-pages`. Cả ba API lấy cùng địa chỉ từ `production.json`. Chỉ thay khi chủ dự án yêu cầu chuyển hệ thống.

## Đồ họa và chuyển động

Trong Cài đặt, chọn **Tự động**, **Mượt** hoặc **Nét** trước khi vào cảnh 3D. Các mức dùng ngân sách điểm ảnh khác nhau và tự giảm độ phân giải khi máy quá tải. Chân, gối, thân và hướng ngắm của nhân vật có thể chuyển động độc lập. Vật dụng ở xa dùng hình học đơn giản hơn. Trong Caro, rê tay để chọn ô rồi nhả để đặt quân.

## Cập nhật máy chủ GitHub Pages trên Cloud Run

Dùng một bản checkout sạch của `main` trong Cloud Shell có quyền triển khai dịch vụ `game-3anhem`, dự án `crested-ability-k3x0l`, vùng `asia-south1`. Chạy `bash scripts/deploy-cloud-run.sh`. Script dựng phiên bản thử chưa nhận lưu lượng, kiểm tra phiên bản giao thức và tính năng qua `/api/room` rồi mới chuyển lưu lượng. Giữ thông tin phiên bản trước để quay lại khi cần. Bản WebView hiện có vẫn nạp web từ GitHub Pages.

**Dữ liệu quán cũ** có thể chỉ tồn tại trong SQLite tạm của máy chủ cũ. Kiểm tra và sao lưu nếu có quyền truy xuất trước khi thay phiên bản. Máy chủ mới lưu quán trong Firestore khi tạo quán, vào lại hoặc thay đổi món. Món đang cầm sẽ nằm tại vị trí người chơi sau khi khởi động lại. Chỗ ngồi, trận đang chạy và tin nhắn tạm thời vẫn phụ thuộc vào phiên máy chủ. Giữ cấu hình một phiên bản phục vụ phòng trực tiếp để người chơi cùng phòng gặp nhau.

## Cloudflare Workers cho bản độc lập

Đây là cấu hình tùy chọn cho hệ thống riêng. Để chạy cả web và API trên `workers.dev`, kết nối nhánh `main` với Workers Builds và dùng lệnh triển khai `npm run deploy:cloudflare`. Hoặc chạy lệnh này trong bản clone đã đăng nhập Wrangler. Cấu hình mặc định phục vụ tài nguyên từ `public` và dùng D1 với tên `anh3-pixel-biti`. Cloudflare có thể tạo D1 khi bắt đầu triển khai. Khi liên kết một D1 đã có, kiểm tra và sao lưu dữ liệu trước. Cơ sở dữ liệu mới trống sẽ tự tạo các bảng và ghi nhận sáu migration vào lần gọi API đầu tiên. Dữ liệu giữa hai máy chủ độc lập.

## Cloudflare Pages

Nếu dùng Pages, cấu hình `wrangler.pages.json` riêng với đúng tên và ID D1 của tài khoản. Các API trong `functions/api` dùng binding `DB`. Từ thư mục gốc, chạy các lệnh sau khi đã kiểm tra và sao lưu D1 đích.

```sh
npm run pages:check
npx wrangler d1 migrations apply DB --remote --config wrangler.pages.json
npx wrangler pages deploy public --project-name game3anhem --config wrangler.pages.json
```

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
