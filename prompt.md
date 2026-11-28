# Prompt: Website bán hàng MOMORA

> Dán nguyên văn prompt này cho một AI lập trình (Claude Code) đang mở thư mục `D:\Bủn\web\momora-shop`.

## Vai trò và skill cần dùng

Bạn là một lập trình viên giao diện (frontend) cẩn thận. Hãy xây website bán hàng hoàn chỉnh cho shop **MOMORA**, để nhóm dùng thật và nộp đồ án môn Thương mại điện tử. Dùng các skill sau, mỗi skill cho đúng phần của nó:

| Skill | Dùng cho phần nào |
|---|---|
| `design-taste-frontend` (taste-skill) | Nguyên tắc chung: một hệ thống thiết kế (một kiểu nút, một kiểu thẻ, một thang bo góc); mép trái/phải đều nhau; chữ rõ, nói thẳng bán gì; mọi nút, thẻ, ảnh có hiệu ứng khi rê chuột; không chú thích dưới ảnh; kiểm tra ở 1440, 1024, 768 và 390px. **Không** dùng phần chia bảng màu ngẫu nhiên và ảnh stock, vì khách đã có màu logo và yêu cầu hình minh họa riêng. |
| `gsap-core`, `gsap-timeline`, `gsap-plugins` (Flip) | Lật sổ 3D, nhân vật nhảy ra khỏi khung, bung ngôi sao, sắp xếp lại lưới sản phẩm khi lọc. |
| `animate`, `emil-design-eng` (Emil Kowalski) | Chọn độ dài và đường cong chuyển động (easing); móc khóa đung đưa theo vật lý lò xo; tôn trọng chế độ giảm chuyển động (`prefers-reduced-motion`). |
| `transitions-dev` | Dùng chung bộ thông số chuyển động (motion tokens); số trên giỏ hàng nảy lên (badge pop); thông báo nhỏ (toast) hiện lên rồi ẩn. |

## Thương hiệu

- **Logo:** `assets/logo.webp` (đã tách nền).
- **Màu chính:** lấy từ logo, xanh dương bóng kiểu thạch (jelly): `#0A8CFF`, đậm `#0068D6`, nhạt `#6CC4FF`. Chữ màu xanh than `#1D2B4F`.
- **Màu phụ:** dải chuyển vàng bơ `#FFF3A6` sang hồng `#F8B5DA`, lấy từ nền logo gốc và ảnh tham khảo.
- **Nền trang:** `assets/bg-dots-pastel.png` (kem, chấm bi pastel).
- **Nền khung sổ ảnh và khung ảnh:** `assets/bg-dots-red.png` (kem, chấm bi đỏ gạch).
- **Phông chữ:** `Baloo 2` cho tiêu đề (tròn, vui, hỗ trợ tiếng Việt) và `Be Vietnam Pro` cho chữ thường.
- **Nút bấm:** kiểu thạch bóng giống logo (đổ màu chuyển, viền sáng bên trong). Rê chuột thì nút nhích lên 1px, bấm thì lún xuống.
- **Phong cách:** trẻ trung, dễ nhìn, không rối mắt, chữ rõ (theo tab Concept trong doc).

## Công nghệ

- HTML, CSS, JavaScript thuần, không cần bước build, để nhóm tự sửa chữ và giá được.
- Thư viện GSAP 3.13 và plugin Flip, tải qua CDN.
- Giỏ hàng lưu trong `localStorage` (bộ nhớ của trình duyệt).
- Nhận đơn bằng Google Apps Script: lưu ảnh vào Google Drive, ghi đơn vào Google Sheets.
- Đưa lên mạng bằng GitHub Pages.
- Mọi thông số nhóm cần tự điền nằm trong `js/config.js`: link Apps Script, ngân hàng, phí ship, page Facebook.
- Danh sách sản phẩm và giá nằm trong `js/data.js`.

## Sản phẩm

Giá tạm cho tất cả là **36.000đ**. Photobook và combo có lựa chọn **3 trang / 5 trang / 10 trang**, kiểu chọn phân loại như Shopee.

| Mã | Tên | Loại | Nội dung |
|---|---|---|---|
| photobook-couple | Photobook couple | Photobook | Sổ ảnh theo template couple |
| photobook-sinh-nhat | Photobook sinh nhật | Photobook | Sổ ảnh theo template sinh nhật |
| photobook-my-aura | Photobook My Aura | Photobook | Sổ ảnh theo template My Aura |
| moc-khoa-acrylic | Móc khóa acrylic | Móc khóa | Móc khóa acrylic trong, in ảnh của bạn |
| combo-couple | Combo couple | Combo | 1 photobook + 1 thiệp + 2 móc khóa (2 móc khóa in cùng 1 ảnh) |
| combo-sinh-nhat | Combo sinh nhật | Combo | 1 photobook + 1 thiệp + 1 móc khóa |

## Các trang

Thanh menu có 3 mục: **Giới thiệu**, **Sản phẩm**, **Giỏ hàng**. Mục Giỏ hàng có số lượng hàng nảy lên mỗi khi thêm vào giỏ.

### 1. Giới thiệu (`index.html`)

1. **Đầu trang:** quyển photobook là sản phẩm chính.
   - Sổ có bìa trước, 5 trang ảnh khách hàng, trang cảm ơn và bìa sau.
   - Lật trang 3D mượt bằng GSAP: bấm nửa phải để sang trang, nửa trái để quay lại; có nút mũi tên và phím ← →.
   - Khi gấp, sổ nằm giữa; khi mở, sổ hiện đủ 2 trang.
   - Trang sổ dùng nền chấm bi đỏ, trên đó là ảnh polaroid, dải ảnh photobooth, sticker ngôi sao và trái tim.
2. **Khung ảnh mẫu:** 4 frame (polaroid, ô cửa vòm, đám mây, dải photobooth).
   - Rê chuột vào thì nhân vật trồi lên khỏi mép trên của khung: phần dưới vẫn nằm trong khung, phần trên vượt ra ngoài.
   - Cùng lúc, 8 đến 10 ngôi sao bóng bung ra từ sau nhân vật.
   - Bỏ chuột ra thì nhân vật trở về.
3. **Móc khóa mẫu:** 4 móc khóa acrylic trong (giống phôi tham khảo: hình chữ nhật bo góc, có viền vát, khoen kim loại), bên trong là avatar nhân vật.
   - Móc khóa treo trên một thanh ngang.
   - Rê chuột qua thì móc khóa bị đẩy theo hướng và tốc độ của chuột, rồi đung đưa tắt dần như thật (mô phỏng lò xo có giảm chấn).
4. **Cách đặt hàng:** 5 bước, lấy đúng từ doc.
5. **Dải mời mua combo** và chân trang có link page Facebook.

### 2. Sản phẩm (`san-pham.html`)

- Lưới thẻ sản phẩm: ảnh, tên, giá.
- Bộ lọc dạng nút: Tất cả / Photobook / Móc khóa / Combo. Lọc xong thì lưới sắp xếp lại mượt bằng GSAP Flip.
- Kết quả lọc ghi lên địa chỉ trang (`?loai=combo`) để gửi link cho người khác được.
- Bấm vào thẻ sẽ mở trang chi tiết.

### 3. Chi tiết sản phẩm (`chi-tiet.html?id=...`)

Bố cục giống Shopee:
- Bên trái là ảnh lớn.
- Bên phải là tên, giá, phân loại số trang, nút tăng/giảm số lượng, và 2 nút "Thêm vào giỏ hàng" / "Mua ngay".
- Bấm "Thêm vào giỏ hàng" thì ảnh sản phẩm bay vào biểu tượng giỏ hàng.
- Bên dưới là mô tả sản phẩm và quy trình duyệt mẫu: bản xem trước có watermark, sửa miễn phí tối đa 2 lần.

### 4. Giỏ hàng (`gio-hang.html`)

Đi theo 4 bước của doc:

1. **Giỏ hàng:**
   - Danh sách hàng, tăng/giảm số lượng, xóa.
   - Tiền hàng + phí ship 10.000đ = tổng đơn.
2. **Thông tin:**
   - Họ và tên, số điện thoại (kiểm tra đủ 10 số), địa chỉ giao hàng.
   - Tải ảnh lên cho từng sản phẩm, có ảnh xem trước.
   - Nút **"Tiếp theo"**: xin mã đơn từ Apps Script (ví dụ MMR001). Apps Script tự tính tổng đơn theo bảng giá của nó, không tin số tiền trình duyệt gửi lên.
3. **Thanh toán:** chọn 1 trong 2 cách.
   - **Chuyển khoản trước:** hiện mã QR VietQR, tự điền số tiền = tổng đơn và nội dung = mã đơn. Kèm đúng câu: "Khách yêu để ý không cần chỉnh sửa số tiền và nội dung chuyển khoản mặc định đâu nha".
   - **Ship COD:** không hiện QR.
   - Nút **"Đặt hàng"**: gửi từng ảnh lên (có thanh tiến độ), rồi chốt đơn.
4. **Hoàn tất:** hiện đúng thông điệp trong doc:
   - "Đã đặt hàng thành công. MOMORA chân thành cám ơn khách yêu đã ủng hộ. Bây giờ bạn hãy nhắn tin cho chúng mình để được xem trước mẫu nhé"
   - Mã đơn hiện thật to.
   - Nút **"Nhắn tin cho MOMORA"**: mở `m.me/momora.template` với tin nhắn soạn sẵn là mã đơn.
   - Nút **"Sao chép mã đơn"**, vì trên máy tính Messenger có thể không tự điền tin nhắn.

**Chế độ thử:** khi chưa điền link Apps Script, web vẫn chạy hết các bước nhưng hiện rõ dòng "Chế độ thử: đơn chưa được gửi đi".

## Google Apps Script (`apps-script/Code.gs`)

Mỗi lần gọi gửi lên một yêu cầu `action`:

- **`reserve`:** cấp mã đơn tăng dần MMR001, MMR002… Dùng khóa (`LockService`) để 2 khách đặt cùng lúc không bị trùng mã. Thêm một dòng "Đang đặt" vào Sheets và trả về tổng đơn do server tính.
- **`upload`:** lưu một ảnh vào thư mục Drive tên đúng mã đơn. Chỉ nhận ảnh JPG, PNG hoặc WEBP và chỉ nhận cho mã đơn đang ở trạng thái "Đang đặt".
- **`submit`:** ghi đủ thông tin vào dòng của đơn, gồm: tên, số điện thoại, địa chỉ, sản phẩm, tiền hàng, phí ship, tổng đơn, cách thanh toán, link thư mục ảnh. Chuyển trạng thái sang "Mới".

## Chất lượng

- Hiển thị tốt ở 1440, 1024, 768 và 390px; không bị cuộn ngang.
- Ở chế độ giảm chuyển động, mọi hiệu ứng dừng nhưng nội dung vẫn hiện đủ.
- Có thể dùng bàn phím: nút có tên, ảnh có mô tả thay thế (alt), viền khi chọn (focus) nhìn rõ.
- Ảnh khách tải lên được thu nhỏ về cạnh dài 2400px (định dạng JPG, chất lượng 90%) trước khi gửi, đủ để in sổ nhỏ.
- Viết `HUONG-DAN.md`: cách cài Apps Script, điền tài khoản ngân hàng và đưa web lên GitHub Pages, từng bước một.

## Tài nguyên ảnh cần tạo

Nhóm chưa có ảnh thật, nên tạo hình minh họa SVG (vector) cùng phong cách bóng mềm như logo:
- 4 nhân vật chibi dạng nửa người, nền trong suốt, đóng vai "ảnh khách gửi".
- 6 ảnh sản phẩm.

Tất cả nằm trong `assets/`, sau này nhóm chỉ cần thay bằng ảnh thật cùng tên.
