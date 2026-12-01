# Hướng dẫn dùng website MOMORA

## 0. Các file trong thư mục

| File / thư mục | Dùng để làm gì |
|---|---|
| `index.html` | Trang Giới thiệu: sổ lật, khung ảnh mẫu, móc khóa |
| `san-pham.html` | Trang Sản phẩm, có bộ lọc |
| `chi-tiet.html` | Trang chi tiết một sản phẩm (ví dụ `chi-tiet.html?id=combo-couple`) |
| `gio-hang.html` | Giỏ hàng, điền thông tin, tải ảnh, thanh toán |
| `js/config.js` | **Cấu hình shop**: link Apps Script, tài khoản ngân hàng, page Facebook |
| `js/data.js` | **Danh sách sản phẩm và giá** |
| `apps-script/Code.gs` | Code dán vào Google Apps Script để nhận đơn |
| `assets/` | Logo, nền chấm bi, hình nhân vật, ảnh sản phẩm |
| `tools/ve-hinh.mjs` | Script đã vẽ hình minh họa SVG (không cần đụng tới) |
| `tests/kiem-tra.test.mjs` | Kiểm tra tự động: tính tiền, giỏ hàng, giá web khớp với Apps Script |
| `prompt.md` | Prompt mô tả toàn bộ website |

## 1. Xem web trên máy

Mở thư mục `momora-shop` bằng VS Code. Cài tiện ích **Live Server**, bấm chuột phải vào `index.html` rồi chọn **Open with Live Server**.

Khi chưa cài Apps Script (bước 2), web chạy ở **chế độ thử**: bạn vẫn bấm được hết các bước đặt hàng, nhưng đơn không được gửi đi, và trang có dòng chữ vàng báo "Chế độ thử".

## 2. Cài Google Apps Script để nhận đơn

Ví dụ: khách An đặt 2 món thì Drive có thư mục `MMR001`, bên trong chia thư mục con cho từng món (`01 - Combo couple`, `02 - Photobook My Aura`) chứa ảnh của món đó, còn Sheets có thêm một dòng ghi tên, sản phẩm, tổng đơn, cách thanh toán và link thư mục ảnh.

1. Vào Google Drive, tạo thư mục **MOMORA - Ảnh khách**. Mở thư mục đó và nhìn thanh địa chỉ, ví dụ `https://drive.google.com/drive/folders/1AbCdEf...`. Phần sau `folders/` là **ID thư mục**; copy lại.
2. Tạo một Google Sheets mới, đặt tên **MOMORA - Đơn hàng**.
3. Trong Sheets, chọn menu **Tiện ích mở rộng → Apps Script**.
4. Xóa hết code mẫu, dán toàn bộ nội dung file `apps-script/Code.gs` vào.
5. Ở dòng `const DRIVE_FOLDER_ID = '...'`, thay chữ trong dấu nháy bằng ID thư mục ở bước 1. Bấm biểu tượng 💾 để lưu.
6. Bấm **Triển khai → Tùy chọn triển khai mới**:
   - Bấm biểu tượng ⚙ và chọn loại **Ứng dụng web**.
   - **Thực thi với tư cách:** Tôi.
   - **Người có quyền truy cập:** Bất kỳ ai.
   - Bấm **Triển khai**.
7. Google sẽ hỏi cấp quyền, bạn chọn tài khoản của nhóm. Nếu thấy cảnh báo "Google chưa xác minh ứng dụng này", bấm **Nâng cao → Đi tới … (không an toàn)** rồi **Cho phép**. Đây là script của chính nhóm, nên an toàn.
8. Copy **URL ứng dụng web** (link kết thúc bằng `/exec`).
9. Mở `js/config.js`, dán link vào giữa dấu nháy ở dòng `APPS_SCRIPT_URL: ''`.
10. Kiểm tra: dán link `/exec` vào trình duyệt. Nếu thấy `{"ok":true,"message":"MOMORA Apps Script đang chạy"}` là đã xong.

**Lưu ý khi sửa `Code.gs` sau này:** vào **Triển khai → Quản lý các lần triển khai → ✏ Chỉnh sửa → Phiên bản: Phiên bản mới → Triển khai**. Làm như vậy thì link `/exec` giữ nguyên, không phải sửa lại `config.js`.

### Trạng thái đơn trong Sheets

- **Đang đặt:** khách đã bấm "Tiếp theo" và nhận mã đơn, nhưng chưa bấm "Đặt hàng". Đơn bị bỏ dở thì bạn có thể xóa dòng.
- **Mới:** khách đã đặt xong. Nhóm chờ khách nhắn page rồi làm tiếp bước 3 đến 5 (duyệt mẫu, xác nhận, in và giao).

## 3. Điền tài khoản nhận tiền để hiện QR

Web lấy **mã QR nhận tiền gốc** của nhóm (QR Quỹ MoMo, QR ngân hàng...), giữ nguyên rồi thêm **số tiền = tổng đơn** và **nội dung = mã đơn** (ví dụ MMR001) cho từng đơn. Nhờ giữ nguyên mã gốc, quét bằng app MoMo vẫn mở đúng Quỹ.

1. Đọc chữ trong mã QR gốc: mở Google Lens (hoặc app quét QR bất kỳ) quét ảnh QR, chọn sao chép chữ. Chữ có dạng `000201010211...6304XXXX`.
2. Mở `js/config.js`, dán chữ đó vào `qrText` trong phần `BANK`, và sửa `accountName` (tên hiện cạnh mã QR):

```js
BANK: {
  qrText: '00020101021138...6304XXXX', // chữ đọc ra từ mã QR gốc, dán nguyên văn
  accountName: 'NGUYEN VAN A',         // tên chủ tài khoản
},
```

3. Quét thử mã QR ở bước Thanh toán bằng **app MoMo** và **app ngân hàng**, xem tên người nhận, số tiền, nội dung đã đúng chưa.

Để trống `qrText` thì web không hiện QR mà nhắc khách nhắn page hỏi thông tin chuyển khoản.

## 4. Đổi giá, tên sản phẩm, ảnh

- **Giá:** sửa `price` trong `js/data.js` **và** sửa số tương ứng trong bảng `PRICES` của `Code.gs`. Sau đó triển khai lại Apps Script (phiên bản mới).
  - Apps Script tự tính tiền theo bảng của nó, để không ai sửa được số tiền từ trình duyệt.
  - Chạy lệnh `node --test tests/kiem-tra.test.mjs` để kiểm tra 2 bảng giá đã khớp nhau chưa.
- **Ảnh sản phẩm thật:** chép ảnh (nên là ảnh vuông, ví dụ 1200×1200) vào `assets/san-pham/`, rồi sửa dòng `image` trong `js/data.js`.
- **Sổ mẫu đầu trang (sổ couple):** 12 trang nằm ở `assets/so-mau/01.webp` đến `12.webp` (01 là bìa trước, 12 là bìa sau). Thay file cùng tên là sổ đổi theo. Thêm hoặc bớt trang thì sửa phần sổ trong `index.html` (mỗi tờ gồm 2 trang) và số trang ở dòng `pages('so-mau', 12)` trong `js/data.js`.
- **Sổ sinh nhật / My Aura:** trang nằm ở `assets/so-sinh-nhat/` (12 trang) và `assets/so-my-aura/` (16 trang). Thêm hoặc bớt trang thì sửa số trang ở dòng `pages(...)` trong `js/data.js`.
- **Thiệp sinh nhật:** `assets/thiep-sinh-nhat/` gồm `mat-ngoai.webp` (mặt ngoài), `mat-trong.webp` (mặt trong) và `mat-truoc.webp` (nửa trái mặt ngoài, là bìa thiệp).
- **Ảnh combo và móc khóa ghép sẵn** (`assets/san-pham/combo-*.webp`, `moc-khoa-*.webp`): đổi ảnh sổ, thiệp hoặc móc khóa xong thì chạy `python tools/ghep-anh.py` để ghép lại.
- **Thiệp mẫu:** `assets/thiep/mat-ngoai.webp` là mặt ngoài (nửa dưới là mặt trước thiệp), `mat-trong.webp` là mặt trong. Vạch gập phải nằm đúng giữa ảnh.
- **Móc khóa mẫu:** đang dùng hình minh họa trong `assets/nhan-vat/`. Chép ảnh thật vào `assets/`, rồi sửa `src` của 4 thẻ `img` trong phần móc khóa ở `index.html`. Ảnh vuông là đẹp nhất, vì sẽ được cắt tròn.
- **Phí ship:** làng đại học miễn phí, nơi khác chưa tính (nhóm báo qua fanpage). Quy tắc nằm ở `ZONES` trong `js/order.js` **và** `ZONES`, `SHIP_TYPES` trong `Code.gs`; sửa thì sửa cả hai.

## 5. Đưa web lên mạng bằng GitHub Pages (miễn phí)

1. Đăng nhập github.com, bấm **New repository**:
   - Đặt tên, ví dụ `momora`.
   - Chọn **Public**.
   - Bấm **Create repository**.
2. Trong repo mới, bấm **uploading an existing file**. Kéo thả các file và thư mục chạy web: `index.html`, `san-pham.html`, `chi-tiet.html`, `gio-hang.html`, `css`, `js`, `assets`. Bấm **Commit changes**.
   - Không cần upload `apps-script`, `tools`, `tests`, `prompt.md`, `HUONG-DAN.md`. Các file này chỉ dùng trên máy, web không cần.
3. Vào **Settings → Pages**:
   - Ở mục **Branch**, chọn `main` và thư mục `/ (root)`.
   - Bấm **Save**.
4. Đợi 1 đến 2 phút, link web hiện ở đầu trang Pages, có dạng `https://<tên-github>.github.io/momora/`.
5. Mỗi lần sửa web, bạn upload lại file đã sửa. Trình duyệt có thể giữ bản cũ khoảng 10 phút.
   - Sửa file trong `css/` hoặc `js/` thì đổi số sau `?v=` (ví dụ `?v=20261202` thành ngày sửa) ở cả 4 file `.html`, dùng **Tìm và thay thế** trong VS Code (Ctrl + Shift + H). Như vậy trình duyệt của khách tải bộ file mới cùng lúc, không bị lẫn file cũ với mới.

## 6. Những điều cần biết

- **Nút "Nhắn tin cho MOMORA"** mở Messenger kèm sẵn mã đơn. Tin soạn sẵn chỉ chắc chắn hoạt động trên điện thoại. Trên máy tính, Messenger có thể không tự điền, nên trang có thêm nút "Sao chép mã đơn".
- **Ảnh khách tải lên** được web tự thu nhỏ về cạnh dài 2400px (JPG), đủ in sổ nhỏ. Mỗi sản phẩm nhận tối đa 25 ảnh; đổi số này ở `MAX_PHOTOS_PER_ITEM` trong `js/config.js`.
- **Link Apps Script để công khai**, nên ai có link cũng gửi được đơn rác. Nếu gặp, nhóm xóa dòng trong Sheets và thư mục trong Drive.
- **Hiệu ứng chuyển động:** nếu máy tắt "Animation effects" (Windows) hoặc bật "Giảm chuyển động" (điện thoại), web tắt các hiệu ứng tự chạy. Sổ lật, khung ảnh và móc khóa vẫn chạy khi bạn bấm hoặc rê chuột, nhưng nhẹ hơn.
