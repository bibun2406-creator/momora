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

test('định dạng tiền và tổng đơn có phí ship', () => {
  const w = browser();
  assert.equal(w.MOMORA.money(36000), '36.000đ');
  assert.deepEqual({ ...w.MOMORA_ORDER.totals([{ price: 36000, qty: 2 }, { price: 36000, qty: 1 }]) }, { subtotal: 108000, ship: 10000, total: 118000 });
  assert.deepEqual({ ...w.MOMORA_ORDER.totals([]) }, { subtotal: 0, ship: 0, total: 0 });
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

test('link QR VietQR và Messenger', () => {
  const { qrUrl, messengerUrl } = browser().MOMORA_ORDER;
  assert.equal(qrUrl({ bankId: '', accountNo: '' }, 46000, 'MMR001'), '');
  assert.equal(
    qrUrl({ bankId: 'MB', accountNo: '0123456789', accountName: 'NGUYEN VAN A' }, 46000, 'MMR001'),
    'https://img.vietqr.io/image/MB-0123456789-compact2.png?amount=46000&addInfo=MMR001&accountName=NGUYEN+VAN+A',
  );
  assert.equal(messengerUrl('momora.template', 'MMR001'), 'https://m.me/momora.template?text=MMR001');
});

test('bảng giá trong Apps Script khớp với web, server tự tính tiền', () => {
  const w = browser();
  const gs = { console };
  vm.createContext(gs);
  vm.runInContext(read('apps-script/Code.gs') + '\nthis.PRICES = PRICES; this.priceItems = priceItems;', gs);
  for (const p of w.MOMORA_PRODUCTS) assert.equal(gs.PRICES[p.id], p.price, `giá ${p.id} lệch giữa data.js và Code.gs`);
  const t = gs.priceItems([{ id: 'combo-couple', variant: '5 trang', qty: 2 }]);
  assert.equal(t.total, 36000 * 2 + 10000);
  assert.throws(() => gs.priceItems([{ id: 'khong-co', qty: 1 }]));
  assert.throws(() => gs.priceItems([{ id: 'combo-couple', variant: '5 trang', qty: 0 }]));
});
