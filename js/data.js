// ===== DANH SÁCH SẢN PHẨM =====
// Sửa giá ở đây VÀ trong apps-script/Code.gs (bảng PRICES) để số tiền trên web và trong Sheets khớp nhau.
// Muốn thay ảnh thật: chép ảnh vào assets/san-pham/ rồi sửa đường dẫn `image`.
window.MOMORA_CATEGORIES = {
  photobook: 'Photobook',
  'moc-khoa': 'Móc khóa',
  combo: 'Combo',
};

const PAGE_OPTIONS = ['3 trang', '5 trang', '10 trang'];

window.MOMORA_PRODUCTS = [
  {
    id: 'photobook-couple',
    name: 'Photobook couple',
    category: 'photobook',
    price: 36000,
    variants: PAGE_OPTIONS,
    image: 'assets/san-pham/photobook-couple.svg',
    alt: 'Photobook couple bìa chấm bi đỏ, ảnh polaroid của một cặp đôi',
    summary: 'Sổ ảnh in theo template couple, dành cho kỷ niệm của hai bạn.',
    includes: ['1 photobook in theo template couple'],
  },
  {
    id: 'photobook-sinh-nhat',
    name: 'Photobook sinh nhật',
    category: 'photobook',
    price: 36000,
    variants: PAGE_OPTIONS,
    image: 'assets/san-pham/photobook-sinh-nhat.svg',
    alt: 'Photobook sinh nhật gáy vàng, ảnh cô gái đội mũ sinh nhật',
    summary: 'Sổ ảnh in theo template sinh nhật, làm quà tặng cho người thân và bạn bè.',
    includes: ['1 photobook in theo template sinh nhật'],
  },
  {
    id: 'photobook-my-aura',
    name: 'Photobook My Aura',
    category: 'photobook',
    price: 36000,
    variants: PAGE_OPTIONS,
    image: 'assets/san-pham/photobook-my-aura.svg',
    alt: 'Photobook My Aura gáy xanh, ảnh chân dung trên nền aura hồng xanh',
    summary: 'Sổ ảnh in theo template My Aura, nền aura nhiều màu cho ảnh chân dung của riêng bạn.',
    includes: ['1 photobook in theo template My Aura'],
  },
  {
    id: 'moc-khoa-acrylic',
    name: 'Móc khóa acrylic',
    category: 'moc-khoa',
    price: 36000,
    variants: [],
    image: 'assets/san-pham/moc-khoa-acrylic.svg',
    alt: 'Hai móc khóa acrylic trong suốt in ảnh nhân vật, có khoen kim loại',
    summary: 'Móc khóa acrylic trong, in ảnh bạn gửi.',
    includes: ['1 móc khóa acrylic in ảnh của bạn'],
  },
  {
    id: 'combo-couple',
    name: 'Combo couple',
    category: 'combo',
    price: 36000,
    variants: PAGE_OPTIONS,
    image: 'assets/san-pham/combo-couple.svg',
    alt: 'Combo couple gồm photobook, thiệp hồng và hai móc khóa cùng một ảnh',
    summary: 'Trọn bộ quà cho hai bạn: photobook, thiệp và 2 móc khóa in cùng một ảnh.',
    includes: ['1 photobook couple', '1 thiệp', '2 móc khóa in theo yêu cầu cùng 1 ảnh'],
  },
  {
    id: 'combo-sinh-nhat',
    name: 'Combo sinh nhật',
    category: 'combo',
    price: 36000,
    variants: PAGE_OPTIONS,
    image: 'assets/san-pham/combo-sinh-nhat.svg',
    alt: 'Combo sinh nhật gồm photobook, thiệp vàng và một móc khóa',
    summary: 'Quà sinh nhật trọn bộ: photobook, thiệp và 1 móc khóa.',
    includes: ['1 photobook sinh nhật', '1 thiệp', '1 móc khóa'],
  },
];
