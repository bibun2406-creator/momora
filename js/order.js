// ===== Đặt hàng: tính tiền, kiểm tra số điện thoại, tạo QR, gửi đơn tới Google Apps Script =====
(function () {
  const cfg = window.MOMORA_CONFIG;

  // Chấp nhận 0912 345 678, 0912.345.678, +84912345678; trả về dạng 0912345678 hoặc null
  function normalizePhone(input) {
    let d = String(input || '').replace(/[\s.\-()]/g, '');
    if (/^\+?84\d{9}$/.test(d)) d = '0' + d.replace(/^\+?84/, '');
    return /^0\d{9}$/.test(d) ? d : null;
  }

  // Khu vực giao hàng: làng đại học miễn phí ship (0); nơi khác MOMORA báo phí ship qua fanpage
  // nên phí ship là null (chưa tính) và không cộng vào tổng. Phải khớp với ZONES trong apps-script/Code.gs.
  const ZONES = { 'lang-dai-hoc': 0, khac: null };
  function totals(lines, zone) {
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const ship = zone in ZONES ? ZONES[zone] : null;
    return { subtotal, ship, total: subtotal + (ship || 0) };
  }

  // Mã QR chuyển khoản (chuẩn VietQR/EMVCo): chuỗi các trường "ID 2 số + độ dài 2 số + giá trị", cuối là mã kiểm tra CRC.
  // Lấy nguyên mã QR nhận tiền gốc (giữ các trường riêng của MoMo để app MoMo mở đúng Quỹ),
  // chỉ thêm số tiền (54) và nội dung chuyển khoản = mã đơn (62.08), rồi tính lại CRC.
  const field = (id, v) => id + String(v.length).padStart(2, '0') + v;
  function parseFields(s) {
    const out = [];
    for (let i = 0; i + 4 <= s.length; i += 4 + Number(s.slice(i + 2, i + 4))) out.push([s.slice(i, i + 2), s.slice(i + 4, i + 4 + Number(s.slice(i + 2, i + 4)))]);
    return out;
  }
  function crc16(s) { // CRC-16/CCITT-FALSE theo chuẩn EMVCo
    let c = 0xffff;
    for (let i = 0; i < s.length; i++) {
      c ^= s.charCodeAt(i) << 8;
      for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
    }
    return c.toString(16).toUpperCase().padStart(4, '0');
  }
  function qrText(base, amount, code) {
    if (!base) return '';
    const put = (list, id, v) => { const f = list.find(([k]) => k === id); if (f) f[1] = v; else list.push([id, v]); list.sort((a, b) => a[0].localeCompare(b[0])); };
    const top = parseFields(base).filter(([id]) => id !== '63');
    put(top, '01', '12'); // 12 = mã dùng một lần, có số tiền
    put(top, '54', String(amount));
    const extra = parseFields((top.find(([id]) => id === '62') || ['', ''])[1]);
    put(extra, '08', code);
    put(top, '62', extra.map(([id, v]) => field(id, v)).join(''));
    const body = top.map(([id, v]) => field(id, v)).join('') + '6304';
    return body + crc16(body);
  }

  const messengerUrl = (page, code) => `https://m.me/${encodeURIComponent(page)}?text=${encodeURIComponent(code)}`;

  // Thu nhỏ ảnh về cạnh dài 2400px, JPG 90%: đủ in sổ nhỏ mà gửi nhanh hơn ảnh gốc của điện thoại
  async function compressImage(file, maxSide = 2400) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; // ảnh PNG nền trong suốt sẽ có nền trắng thay vì đen
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    if (bmp.close) bmp.close();
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
    const data = await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result).split(',')[1]);
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
    return { mime: 'image/jpeg', data };
  }

  // Chế độ thử: chưa có link Apps Script thì giả lập để vẫn bấm thử được hết các bước
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function demo(payload) {
    await sleep(payload.action === 'upload' ? 120 : 400);
    if (payload.action === 'reserve') {
      const lines = payload.items.map((i) => ({ price: window.MOMORA_PRODUCTS.find((p) => p.id === i.id).price, qty: i.qty }));
      return { ok: true, code: payload.code || 'DEMO' + String(Math.floor(Math.random() * 900) + 100), ...totals(lines, payload.zone) };
    }
    return { ok: true };
  }

  // Gửi dạng text/plain để trình duyệt không hỏi trước (preflight), Apps Script mới nhận được
  async function call(payload) {
    if (!cfg.APPS_SCRIPT_URL) return demo(payload);
    const res = await fetch(cfg.APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
    if (!res.ok) throw new Error('Máy chủ trả lỗi ' + res.status);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Không rõ lỗi');
    return data;
  }

  window.MOMORA_ORDER = { normalizePhone, totals, qrText, crc16, messengerUrl, compressImage, call, isDemo: () => !cfg.APPS_SCRIPT_URL };
})();
