// Chạy: node --test tests/kiem-tra.test.mjs   (trong thư mục momora-shop)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// Giả lập trình duyệt tối thiểu để chạy các file js của web
function browser() {
  const store = {};
  const ctx = {
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    document: { addEventListener() {}, querySelectorAll: () => [] },
    addEventListener() {},
    matchMedia: () => ({ matches: false }),
    Intl, URLSearchParams, console,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ['js/config.js', 'js/data.js', 'js/common.js', 'js/order.js']) vm.runInContext(read(f), ctx, { filename: f });
  return ctx;
}

test('định dạng tiền và tổng đơn theo khu vực giao', () => {
  const w = browser();
  assert.equal(w.MOMORA.money(36000), '36.000đ');
  const lines = [{ price: 79000, qty: 1 }, { price: 15000, qty: 2 }];
  assert.deepEqual({ ...w.MOMORA_ORDER.totals(lines, 'lang-dai-hoc') }, { subtotal: 109000, ship: 0, total: 109000 });
  assert.deepEqual({ ...w.MOMORA_ORDER.totals(lines, 'khac') }, { subtotal: 109000, ship: null, total: 109000 });
  assert.deepEqual({ ...w.MOMORA_ORDER.totals(lines) }, { subtotal: 109000, ship: null, total: 109000 }); // chưa chọn khu vực
});

test('giỏ hàng: gộp cùng phân loại, sửa số lượng, xóa', () => {
  const { cart } = browser().MOMORA;
  cart.add('photobook-couple', '5 trang', 1);
  cart.add('photobook-couple', '5 trang', 2);
  cart.add('photobook-couple', '10 trang', 1);
  assert.equal(cart.lines().length, 2);
  assert.equal(cart.count(), 4);
  cart.setQty('photobook-couple|5 trang', 0); // về 0 thì xóa dòng
  assert.equal(cart.lines().length, 1);
  cart.setQty('photobook-couple|10 trang', 500); // tối đa 99
  assert.equal(cart.count(), 99);
  cart.remove('photobook-couple|10 trang');
  assert.equal(cart.count(), 0);
});

test('số điện thoại Việt Nam', () => {
  const { normalizePhone } = browser().MOMORA_ORDER;
  assert.equal(normalizePhone('0912 345 678'), '0912345678');
  assert.equal(normalizePhone('+84912345678'), '0912345678');
  assert.equal(normalizePhone('0912.345.678'), '0912345678');
  assert.equal(normalizePhone('091234567'), null);
  assert.equal(normalizePhone('abc'), null);
});

test('mã QR chuyển khoản và link Messenger', () => {
  const { qrText, crc16, messengerUrl } = browser().MOMORA_ORDER;
  // mã QR Quỹ MoMo gốc (CRC 8C73) và một mã do VietQR tạo (CRC 9560): CRC tự tính phải khớp
  const momo = '00020101021138630010A000000727013300069710250119PSG26335119000000560208QRIBFTTA53037045802VN62570335mp_183821544_45nreiian317aqvptizdqr0514MM_fund_detail63048C73';
  assert.equal(crc16(momo.slice(0, -4)), '8C73');
  assert.equal(crc16('00020101021238630010A000000727013300069710250119PSG26335119000000560208QRIBFTTA530370454061090005802VN62100806MMR0016304'), '9560');
  assert.equal(qrText('', 46000, 'MMR001'), '');
  // giữ nguyên tài khoản và 2 trường riêng của MoMo, thêm số tiền + mã đơn, đổi sang mã dùng một lần
  assert.equal(
    qrText(momo, 178000, 'MMR003'),
    '00020101021238630010A000000727013300069710250119PSG26335119000000560208QRIBFTTA530370454061780005802VN62670335mp_183821544_45nreiian317aqvptizdqr0514MM_fund_detail0806MMR0036304B0C8',
  );
  assert.equal(messengerUrl('momora.template', 'MMR001'), 'https://m.me/momora.template?text=MMR001');
});

test('bảng giá trong Apps Script khớp với web, server tự tính tiền', () => {
  const w = browser();
  const gs = { console };
  vm.createContext(gs);
  vm.runInContext(read('apps-script/Code.gs') + '\nthis.PRICES = PRICES; this.priceItems = priceItems; this.ZONES = ZONES; this.VARIANTS = VARIANTS; this.countImages = countImages; this.itemFolder = itemFolder;', gs);
  for (const p of w.MOMORA_PRODUCTS) {
    assert.equal(gs.PRICES[p.id], p.price, `giá ${p.id} lệch giữa data.js và Code.gs`);
    for (const v of p.variants) assert.ok(gs.VARIANTS.includes(v), `phân loại "${v}" của ${p.id} chưa có trong VARIANTS của Code.gs`);
  }

  const items = [{ id: 'combo-couple', variant: '', qty: 2 }];
  for (const zone of Object.keys(gs.ZONES)) {
    const t = gs.priceItems(items, zone);
    const web = w.MOMORA_ORDER.totals([{ price: 99000, qty: 2 }], zone);
    assert.equal(t.total, web.total, `tổng tiền khu vực ${zone} lệch giữa web và Code.gs`);
    assert.equal(t.ship, web.ship, `phí ship khu vực ${zone} lệch giữa web và Code.gs`);
  }
  assert.throws(() => gs.priceItems(items, ''), /khu vực/);
  assert.throws(() => gs.priceItems([{ id: 'khong-co', qty: 1 }], 'khac'));
  assert.throws(() => gs.priceItems([{ id: 'combo-couple', variant: '', qty: 0 }], 'khac'));

  // Drive giả: ảnh chia vào thư mục con từng món, đếm ảnh phải gồm cả ảnh trong thư mục con
  const iter = (a) => { let i = 0; return { hasNext: () => i < a.length, next: () => a[i++] }; };
  const dir = (name, files = [], subs = []) => ({
    name, files, subs,
    getFiles: () => iter(files), getFolders: () => iter(subs),
    getFoldersByName: (n) => iter(subs.filter((s) => s.name === n)),
    createFolder: (n) => { const d = dir(n); subs.push(d); return d; },
  });
  const order = dir('MMR001', ['anh-cu.jpg']);
  const a = gs.itemFolder(order, '01 - Combo couple');
  assert.equal(gs.itemFolder(order, '01 - Combo couple'), a, 'món đã có thư mục thì dùng lại, không tạo trùng');
  a.files.push('1.jpg', '2.jpg');
  gs.itemFolder(order, '02 - Photobook a/b').files.push('3.jpg');
  assert.deepEqual(order.subs.map((s) => s.name), ['01 - Combo couple', '02 - Photobook a-b']);
  assert.equal(gs.itemFolder(order, ''), order, 'không có tên món thì để thẳng trong thư mục đơn');
  assert.equal(gs.countImages(order), 4);
});

test('4 trang HTML tải CSS/JS cùng một số phiên bản ?v=', () => {
  // Trình duyệt giữ mỗi file 10 phút: trang mới phải trỏ tới bản CSS/JS mới, không thì lẫn file cũ với mới (ví dụ mất mã QR)
  const versions = new Set();
  for (const page of ['index.html', 'san-pham.html', 'chi-tiet.html', 'gio-hang.html']) {
    for (const [, url] of read(page).matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g)) {
      const v = url.split('?v=')[1];
      assert.ok(v, `${page}: ${url} thiếu ?v=`);
      versions.add(v);
    }
  }
  assert.equal(versions.size, 1, `các trang đang dùng nhiều số phiên bản khác nhau: ${[...versions].join(', ')}`);
});
