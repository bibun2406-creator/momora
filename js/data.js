// ===== DANH SÁCH SẢN PHẨM =====
// Sửa giá ở đây VÀ trong apps-script/Code.gs (bảng PRICES), rồi triển khai lại Apps Script, để số tiền trên web và trong Sheets khớp nhau.
// `maxPhotos`: số ảnh tối đa khách tải lên cho món này (không ghi thì theo MAX_PHOTOS_PER_ITEM trong config.js).
// `meta`: dòng nhỏ dưới tên trên thẻ sản phẩm (không có thì ghi "In ảnh của bạn"). `image`: ảnh đại diện (thẻ sản phẩm, giỏ hàng). `images`: các ảnh xem ở trang chi tiết (không có thì dùng `image`).
// Ảnh nên có nền trong suốt hoặc nền giấy, web tự đặt nền giấy phía sau.
window.MOMORA_CATEGORIES = {
  photobook: 'Photobook',
  'moc-khoa': 'Móc khóa',
  thiep: 'Thiệp',
  combo: 'Combo',
};

// các trang sổ: thư mục/01.webp (bìa trước) ... thư mục/NN.webp (bìa sau)
const pages = (dir, n) => Array.from({ length: n }, (_, i) => `assets/${dir}/${String(i + 1).padStart(2, '0')}.webp`);
const SO_MAU = pages('so-mau', 12); // sổ couple, cũng là sổ lật ở trang Giới thiệu
const SO_SINH_NHAT = pages('so-sinh-nhat', 12);
const SO_MY_AURA = pages('so-my-aura', 16);

window.MOMORA_PRODUCTS = [
  {
    id: 'photobook-couple',
    name: 'Photobook couple',
    category: 'photobook',
    price: 79000,
    variants: [],
    image: SO_MAU[0],
    images: SO_MAU,
    alt: 'Photobook couple, bìa Our Love Story',
    meta: '12 trang · 25 ảnh',
    summary: 'Sổ 12 trang, in 25 ảnh của bạn.',
    includes: ['1 photobook in theo template couple'],
  },
  {
    id: 'photobook-sinh-nhat',
    name: 'Photobook sinh nhật',
    category: 'photobook',
    price: 79000,
    variants: [],
    image: SO_SINH_NHAT[0],
    images: SO_SINH_NHAT,
    alt: 'Photobook sinh nhật, bìa số 20 và chữ Happy Birthday',
    meta: '12 trang · 25 ảnh',
    summary: 'Sổ 12 trang, in 25 ảnh của bạn.',
    includes: ['1 photobook in theo template sinh nhật'],
  },
  {
    id: 'photobook-my-aura',
    name: 'Photobook My Aura',
    category: 'photobook',
    price: 79000,
    variants: [],
    image: SO_MY_AURA[0],
    images: SO_MY_AURA,
    alt: 'Photobook My Aura, bìa vải jean chữ Diary My Aura',
    meta: '16 trang · 21 ảnh',
    summary: 'Sổ 16 trang, in 21 ảnh của bạn.',
    includes: ['1 photobook in theo template My Aura'],
  },
  {
    id: 'moc-khoa-acrylic',
    name: 'Móc khóa acrylic',
    category: 'moc-khoa',
    price: 10000,
    variants: [],
    maxPhotos: 1,
    image: 'assets/san-pham/moc-khoa-4.webp',
    images: [4, 1, 2, 3].map((n) => `assets/san-pham/moc-khoa-${n}.webp`),
    alt: 'Móc khóa tròn in ảnh, có khoen kim loại',
    summary: 'Móc khóa acrylic trong, in ảnh bạn gửi.',
    includes: ['1 móc khóa acrylic in ảnh của bạn'],
  },
  {
    id: 'thiep-couple',
    name: 'Thiệp couple',
    category: 'thiep',
    price: 15000,
    variants: [],
    maxPhotos: 1,
    image: 'assets/thiep/mat-truoc.webp',
    images: ['assets/thiep/mat-truoc.webp', 'assets/thiep/mat-trong.webp', 'assets/thiep/mat-ngoai.webp'],
    alt: 'Thiệp couple Forever and always, ảnh đôi trong khung tròn có nơ đỏ',
    summary: 'Thiệp gập ngang in ảnh của hai bạn, mặt trong có dòng kẻ để viết lời nhắn.',
    includes: ['1 thiệp couple in ảnh của bạn'],
  },
  {
    id: 'thiep-sinh-nhat',
    name: 'Thiệp sinh nhật',
    category: 'thiep',
    price: 15000,
    variants: [],
    maxPhotos: 7,
    image: 'assets/thiep-sinh-nhat/mat-truoc.webp',
    images: ['assets/thiep-sinh-nhat/mat-truoc.webp', 'assets/thiep-sinh-nhat/mat-trong.webp', 'assets/thiep-sinh-nhat/mat-ngoai.webp'],
    alt: 'Thiệp sinh nhật, bìa số 20 và chữ Happy Birthday',
    summary: 'Thiệp sinh nhật gập dọc, mở ra như một cuốn sách nhỏ, in ảnh và lời chúc của bạn.',
    includes: ['1 thiệp sinh nhật in ảnh của bạn'],
  },
  {
    id: 'combo-couple',
    name: 'Combo couple',
    category: 'combo',
    price: 99000,
    variants: [],
    maxPhotos: 27, // sổ 25 + thiệp 1 + móc khóa 1
    image: 'assets/san-pham/combo-couple-1.webp',
    images: ['assets/san-pham/combo-couple-1.webp', 'assets/san-pham/combo-couple-2.webp', SO_MAU[0], 'assets/thiep/mat-truoc.webp', 'assets/san-pham/moc-khoa-4.webp'],
    alt: 'Combo couple: hộp quà có photobook Our Love Story, thiệp và 2 móc khóa',
    summary: 'Trọn bộ quà cho hai bạn: photobook, thiệp và 2 móc khóa in cùng một ảnh.',
    includes: ['1 photobook couple', '1 thiệp', '2 móc khóa in theo yêu cầu cùng 1 ảnh'],
  },
  {
    id: 'combo-sinh-nhat',
    name: 'Combo sinh nhật',
    category: 'combo',
    price: 99000,
    variants: [],
    maxPhotos: 33, // sổ 25 + thiệp 7 + móc khóa 1
    image: 'assets/san-pham/combo-sinh-nhat-1.webp',
    images: ['assets/san-pham/combo-sinh-nhat-1.webp', 'assets/san-pham/combo-sinh-nhat-2.webp', SO_SINH_NHAT[0], 'assets/thiep-sinh-nhat/mat-truoc.webp', 'assets/thiep-sinh-nhat/mat-trong.webp', 'assets/san-pham/moc-khoa-5.webp'],
    alt: 'Combo sinh nhật: hộp quà có photobook sinh nhật, thiệp sinh nhật và 1 móc khóa',
    summary: 'Quà sinh nhật trọn bộ: photobook, thiệp và 1 móc khóa.',
    includes: ['1 photobook sinh nhật', '1 thiệp', '1 móc khóa'],
  },
];
