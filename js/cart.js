// ===== Trang Giỏ hàng: 4 bước Giỏ hàng → Thông tin → Thanh toán → Hoàn tất (theo doc yêu cầu) =====
(function () {
  const { cart, money, toast } = window.MOMORA;
  const O = window.MOMORA_ORDER;
  const cfg = window.MOMORA_CONFIG;
  const MAX = cfg.MAX_PHOTOS_PER_ITEM;
  // số ảnh tối đa của từng món: `maxPhotos` trong data.js (thiệp, móc khóa), không ghi thì theo MAX_PHOTOS_PER_ITEM
  const maxPhotos = (key) => (cart.lines().find((l) => l.key === key) || { product: {} }).product.maxPhotos || MAX;
  const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const LAST_ORDER_KEY = 'momora-last-order';
  const app = document.querySelector('[data-app]');
  const stepItems = [...document.querySelectorAll('.stepper li')];
  const title = document.querySelector('[data-title]');
  const TITLES = ['Giỏ hàng', 'Thông tin nhận hàng', 'Thanh toán', 'Đặt hàng thành công'];

  const state = {
    step: 0,
    info: { name: '', phone: '', address: '', zone: '' }, // zone: 'lang-dai-hoc' (freeship) hoặc 'khac' (phí ship báo sau)
    photos: new Map(), // key dòng giỏ hàng -> [{ id, file, url }]
    uploaded: new Set(), // ảnh đã gửi xong, để bấm "Thử đặt lại" không gửi trùng
    order: null, // { code, subtotal, ship, total } do Apps Script trả về
    payment: 'transfer',
    done: null,
    busy: false,
  };
  let photoSeq = 0;

  const lineLabel = (l) => l.product.name + (l.variant ? ` (${l.variant})` : '');
  const lineItems = () => cart.lines().map((l) => ({ id: l.id, variant: l.variant, qty: l.qty }));
  const clientTotals = (zone = state.info.zone) => O.totals(cart.lines().map((l) => ({ price: l.product.price, qty: l.qty })), zone);
  const shipText = (ship) => (ship === 0 ? 'Miễn phí' : ship == null ? 'Chưa tính' : money(ship));
  const ADDRESS_HINT = {
    'lang-dai-hoc': 'VD: ĐH Công nghệ Thông tin, ĐH Nhân văn, ĐH Bách khoa, ĐH Khoa học Tự nhiên, ĐH Quốc tế, ĐH Kinh tế - Luật, ĐH Khoa học Sức khỏe, KTX khu A, KTX khu B...',
    khac: 'Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành',
  };
  const addressHint = () => ADDRESS_HINT[state.info.zone] || ADDRESS_HINT.khac;
  const demoNotice = () => (O.isDemo() ? '<p class="notice">Chế độ thử: web chưa nối với Google Sheets nên đơn chưa được gửi đi (xem HUONG-DAN.md).</p>' : '');
  const readLastOrder = () => { try { return JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null'); } catch { return null; } };

  function go(step) {
    state.step = step;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    stepItems.forEach((li, i) => {
      li.classList.toggle('is-done', i < state.step);
      if (i === state.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    title.textContent = TITLES[state.step];
    [renderCart, renderInfo, renderPay, renderDone][state.step]();
  }

  function summaryHtml(t, button = '') {
    return `<aside class="summary panel" aria-label="Tóm tắt đơn hàng">
      <h2>Tóm tắt đơn</h2>
      ${cart.lines().map((l) => `<div class="summary__row line__meta"><span>${lineLabel(l)} × ${l.qty}</span><span>${money(l.lineTotal)}</span></div>`).join('')}
      <div class="summary__row"><span>Tiền hàng</span><span>${money(t.subtotal)}</span></div>
      <div class="summary__row"><span>Phí ship</span><span>${shipText(t.ship)}</span></div>
      <div class="summary__row summary__row--total"><span>Tổng đơn</span><span>${money(t.total)}</span></div>
      ${button}
    </aside>`;
  }

  // ---------- Bước 1: giỏ hàng ----------
  function renderCart() {
    const lines = cart.lines();
    if (!lines.length) {
      const last = readLastOrder();
      app.innerHTML = `<div class="panel cart-empty">
        <img src="assets/nhan-vat/mai.svg" alt="" width="210" height="266">
        <h2>Giỏ hàng đang trống</h2>
        <p>Chọn một photobook, móc khóa, thiệp hoặc combo để bắt đầu nhé.</p>
        <a class="btn" href="san-pham.html">Xem sản phẩm</a>
        ${last ? `<p class="notice">Đơn gần nhất của bạn: <strong>${last.code}</strong>. Nếu chưa nhắn page, bạn <a class="link" href="${O.messengerUrl(cfg.FACEBOOK_PAGE, last.code)}" target="_blank" rel="noopener">nhắn MOMORA kèm mã này</a> nhé.</p>` : ''}
      </div>`;
      return;
    }
    app.innerHTML = `<div class="checkout">
      <div class="checkout__main">
        ${lines.map((l) => `<article class="line panel" data-key="${l.key}">
          <a href="chi-tiet.html?id=${l.id}" tabindex="-1"><img src="${l.product.image}" alt="${l.product.alt}" width="96" height="96"></a>
          <div>
            <a class="line__name" href="chi-tiet.html?id=${l.id}">${l.product.name}</a>
            <p class="line__meta">${l.variant ? 'Phân loại: ' + l.variant + ' · ' : ''}${money(l.product.price)}</p>
          </div>
          <div class="line__side">
            <div class="qty">
              <button type="button" data-q="-1" aria-label="Giảm số lượng ${l.product.name}">−</button>
              <input type="number" inputmode="numeric" min="1" max="99" value="${l.qty}" aria-label="Số lượng ${l.product.name}" data-qty>
              <button type="button" data-q="1" aria-label="Tăng số lượng ${l.product.name}">+</button>
            </div>
            <span class="line__price">${money(l.lineTotal)}</span>
            <button class="text-btn" type="button" data-remove>Xóa</button>
          </div>
        </article>`).join('')}
      </div>
      ${summaryHtml(clientTotals(''), '<button class="btn btn--block" type="button" data-next>Đặt hàng</button>')}
    </div>`;
  }

  // ---------- Bước 2: thông tin + tải ảnh ----------
  function field(id, label, type, attrs) {
    const control = type === 'textarea'
      ? `<textarea id="f-${id}" name="${id}" ${attrs} aria-describedby="e-${id}"></textarea>`
      : `<input id="f-${id}" name="${id}" type="${type}" ${attrs} aria-describedby="e-${id}">`;
    return `<div class="field" data-field="${id}"><label class="field-label" for="f-${id}">${label}</label>${control}<p class="field__error" id="e-${id}"></p></div>`;
  }
  // Chọn khu vực giao trước ô địa chỉ: làng đại học được freeship, nơi khác MOMORA báo phí ship qua fanpage
  function zoneField() {
    const c = (v) => (state.info.zone === v ? 'checked' : '');
    return `<div class="field" data-field="zone">
      <span class="field-label" id="zone-label">Khu vực giao hàng</span>
      <div class="methods" role="radiogroup" aria-labelledby="zone-label">
        <label class="method"><input type="radio" name="zone" value="lang-dai-hoc" ${c('lang-dai-hoc')}><strong>Các trường trong làng đại học</strong><span>Miễn phí ship</span></label>
        <label class="method"><input type="radio" name="zone" value="khac" ${c('khac')}><strong>Khác</strong><span>Phí ship chưa tính, MOMORA báo sau qua fanpage</span></label>
      </div>
      <p class="field__error" id="e-zone"></p>
    </div>`;
  }
  function uploadBox(l) {
    return `<div class="upload" data-upload="${l.key}">
      <div class="upload__head"><strong>${lineLabel(l)} × ${l.qty}</strong><span class="line__meta" data-count></span></div>
      <label class="upload__drop">
        <input class="visually-hidden" type="file" accept="${TYPES.join(',')}" multiple data-file aria-label="Chọn ảnh cho ${lineLabel(l)}">
        <strong>Chọn ảnh</strong><span>hoặc kéo thả ảnh vào đây</span>
      </label>
      <div class="thumbs" data-thumbs></div>
      <p class="field__error" data-upload-error></p>
    </div>`;
  }
  function renderInfo() {
    const lines = cart.lines();
    if (!lines.length) return go(0);
    app.innerHTML = `${demoNotice()}<div class="checkout">
      <form class="checkout__main" novalidate data-form>
        <div class="form panel">
          <h2>Thông tin nhận hàng</h2>
          ${field('name', 'Họ và tên', 'text', 'autocomplete="name"')}
          ${field('phone', 'Số điện thoại', 'tel', 'autocomplete="tel" inputmode="tel"')}
          ${zoneField()}
          ${field('address', 'Địa chỉ giao đến', 'textarea', `autocomplete="street-address" placeholder="${addressHint()}"`)}
        </div>
        <div class="form panel">
          <h2>Tải ảnh lên</h2>
          <p class="line__meta">Mỗi sản phẩm cần ít nhất 1 ảnh (JPG, PNG hoặc WEBP), số ảnh tối đa ghi cạnh tên sản phẩm.</p>
          ${lines.map(uploadBox).join('')}
        </div>
        <p class="notice notice--error" data-error hidden></p>
        <div class="detail__actions">
          <button class="btn btn--ghost" type="button" data-back>Quay lại giỏ hàng</button>
          <button class="btn" type="submit" data-submit>Tiếp theo</button>
        </div>
      </form>
      ${summaryHtml(clientTotals())}
    </div>`;
    ['name', 'phone', 'address'].forEach((k) => { app.querySelector('#f-' + k).value = state.info[k]; });
    lines.forEach((l) => renderThumbs(l.key));
  }

  function renderThumbs(key) {
    const box = app.querySelector(`[data-upload="${CSS.escape(key)}"]`);
    if (!box) return;
    const list = state.photos.get(key) || [];
    box.querySelector('[data-count]').textContent = `${list.length}/${maxPhotos(key)} ảnh`;
    const thumbs = box.querySelector('[data-thumbs]');
    thumbs.replaceChildren(...list.map((p, i) => {
      const t = document.createElement('div');
      t.className = 'thumb';
      const img = new Image();
      img.src = p.url;
      img.alt = `Ảnh ${i + 1}`;
      img.onerror = () => { removePhoto(key, p.id); setUploadError(key, `Ảnh "${p.file.name}" không mở được, bạn chọn ảnh JPG hoặc PNG khác nhé.`); };
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '×';
      del.setAttribute('aria-label', `Bỏ ảnh ${i + 1}`);
      del.dataset.removePhoto = p.id;
      t.append(img, del);
      return t;
    }));
  }
  function setUploadError(key, msg) {
    const el = app.querySelector(`[data-upload="${CSS.escape(key)}"] [data-upload-error]`);
    if (el) el.textContent = msg;
  }
  function addFiles(key, files) {
    const list = state.photos.get(key) || [];
    const max = maxPhotos(key);
    let skipped = 0;
    for (const file of files) {
      if (!TYPES.includes(file.type) || list.length >= max) { skipped++; continue; }
      list.push({ id: 'p' + ++photoSeq, file, url: URL.createObjectURL(file) });
    }
    state.photos.set(key, list);
    setUploadError(key, skipped ? `Bỏ qua ${skipped} ảnh (không phải JPG/PNG/WEBP hoặc đã đủ ${max} ảnh).` : '');
    renderThumbs(key);
  }
  function removePhoto(key, id) {
    const list = state.photos.get(key) || [];
    const p = list.find((x) => x.id === id);
    if (p) URL.revokeObjectURL(p.url);
    state.photos.set(key, list.filter((x) => x.id !== id));
    renderThumbs(key);
  }

  function showError(msg) {
    const el = app.querySelector('[data-error]');
    if (!el) return toast(msg);
    el.textContent = msg;
    el.hidden = !msg;
  }

  async function toPayment(form) {
    state.info = { name: form.name.value.trim(), phone: form.phone.value.trim(), address: form.address.value.trim(), zone: form.zone.value };
    const errors = {};
    if (state.info.name.length < 2) errors.name = 'Bạn nhập họ và tên giúp MOMORA nhé.';
    if (!O.normalizePhone(state.info.phone)) errors.phone = 'Số điện thoại cần đủ 10 số, ví dụ 0912345678.';
    if (!state.info.zone) errors.zone = 'Bạn chọn khu vực giao hàng giúp MOMORA nhé.';
    if (state.info.address.length < 8) errors.address = 'Bạn ghi rõ số nhà, đường, phường/xã, tỉnh/thành giúp nhé.';
    ['name', 'phone', 'zone', 'address'].forEach((k) => {
      const f = app.querySelector(`[data-field="${k}"]`);
      f.classList.toggle('is-error', !!errors[k]);
      f.querySelector('.field__error').textContent = errors[k] || '';
      f.querySelector('input, textarea').setAttribute('aria-invalid', String(!!errors[k]));
    });
    let missingPhoto = null;
    cart.lines().forEach((l) => {
      const none = !(state.photos.get(l.key) || []).length;
      if (none) { setUploadError(l.key, 'Bạn chọn ít nhất 1 ảnh cho sản phẩm này.'); missingPhoto = missingPhoto || l.key; }
    });
    const firstBad = Object.keys(errors)[0];
    if (firstBad) return app.querySelector(firstBad === 'zone' ? 'input[name="zone"]' : '#f-' + firstBad).focus();
    if (missingPhoto) return app.querySelector(`[data-upload="${CSS.escape(missingPhoto)}"] input`).focus();

    const btn = app.querySelector('[data-submit]');
    btn.disabled = true;
    btn.textContent = 'Đang tạo mã đơn…';
    showError('');
    try {
      // đã có mã (khách quay lại sửa) thì Apps Script cập nhật đơn cũ, không cấp mã mới
      const r = await O.call({ action: 'reserve', code: state.order && state.order.code, items: lineItems(), zone: state.info.zone });
      // Apps Script chưa triển khai bảng giá mới thì dừng, không để mã QR đòi số tiền khác giỏ hàng
      if (r.total !== clientTotals().total) {
        showError('Giá trên web đang được cập nhật nên chưa đặt được hàng. Bạn nhắn page MOMORA giúp chúng mình nhé.');
        btn.disabled = false;
        btn.textContent = 'Tiếp theo';
        return;
      }
      state.order = { code: r.code, subtotal: r.subtotal, ship: r.ship, total: r.total };
      go(2);
    } catch (err) {
      showError(`Chưa tạo được mã đơn (${err.message}). Bạn kiểm tra mạng rồi bấm "Tiếp theo" lại nhé.`);
      btn.disabled = false;
      btn.textContent = 'Tiếp theo';
    }
  }

  // ---------- Bước 3: thanh toán ----------
  function renderPay() {
    const o = state.order;
    if (!o) return go(1);
    const qrData = O.qrText(cfg.BANK.qrText, o.total, o.code);
    let qr = '';
    if (qrData && window.qrcode) { // thư viện vẽ QR tải từ CDN; không tải được thì hiện lời nhắn nhắn page
      const q = window.qrcode(0, 'M');
      q.addData(qrData);
      q.make();
      qr = q.createDataURL(8, 32);
    }
    const later = state.info.zone === 'khac'; // phí ship chưa tính, chốt qua fanpage
    const checked = (v) => (state.payment === v ? 'checked' : '');
    app.innerHTML = `${demoNotice()}<div class="checkout">
      <div class="checkout__main">
        <div class="pay panel">
          <h2>Chọn cách thanh toán</h2>
          <p>Mã đơn của bạn: <strong>${o.code}</strong></p>
          <div class="methods" role="radiogroup" aria-label="Cách thanh toán">
            <label class="method"><input type="radio" name="pay" value="transfer" ${checked('transfer')}><strong>Chuyển khoản trước</strong><span>Quét mã QR, số tiền và nội dung đã điền sẵn.${later ? ' Số tiền chưa gồm phí ship.' : ''}</span></label>
            <label class="method"><input type="radio" name="pay" value="cod" ${checked('cod')}><strong>Ship COD</strong><span>${later ? 'Phí ship chưa tính, bạn nhắn fanpage MOMORA để chốt đơn.' : `Trả ${money(o.total)} khi nhận hàng.`}</span></label>
          </div>
          <div class="qr" data-qr ${state.payment === 'transfer' ? '' : 'hidden'}>
            ${qr ? `<img src="${qr}" alt="Mã QR chuyển khoản ${money(o.total)}, nội dung ${o.code}" width="220" height="220">`
              : '<p class="notice">Mã QR đang được cập nhật. Sau khi đặt hàng, bạn nhắn page MOMORA để nhận thông tin chuyển khoản nhé.</p>'}
            <div>
              <p class="qr__note">Khách yêu để ý không cần chỉnh sửa số tiền và nội dung chuyển khoản mặc định đâu nha</p>
              <dl>
                <dt>Số tiền</dt><dd>${money(o.total)}${later ? ' (chưa gồm phí ship)' : ''}</dd>
                <dt>Nội dung</dt><dd>${o.code}</dd>
                ${cfg.BANK.accountName ? `<dt>Chủ tài khoản</dt><dd>${cfg.BANK.accountName}</dd>` : ''}
              </dl>
            </div>
          </div>
          <div data-progress hidden>
            <p class="line__meta" data-progress-text>Đang gửi ảnh…</p>
            <div class="progress"><span></span></div>
          </div>
          <p class="notice notice--error" data-error hidden></p>
          <div class="detail__actions">
            <button class="btn btn--ghost" type="button" data-back>Quay lại</button>
            <button class="btn" type="button" data-place>Đặt hàng</button>
          </div>
        </div>
      </div>
      ${summaryHtml(o)}
    </div>`;
  }

  async function placeOrder(btn) {
    if (state.busy) return;
    state.busy = true;
    btn.disabled = true;
    btn.textContent = 'Đang gửi đơn…';
    app.querySelector('[data-back]').disabled = true;
    showError('');
    const prog = app.querySelector('[data-progress]');
    const bar = prog.querySelector('.progress span');
    const txt = prog.querySelector('[data-progress-text]');
    prog.hidden = false;
    const code = state.order.code;
    const jobs = [];
    cart.lines().forEach((l, k) => (state.photos.get(l.key) || []).forEach((p, i) => jobs.push({ l, k, p, i })));
    try {
      for (let j = 0; j < jobs.length; j++) {
        const { l, k, p, i } = jobs[j];
        if (!state.uploaded.has(p.id)) {
          txt.textContent = `Đang gửi ảnh ${j + 1}/${jobs.length}…`;
          let img;
          try { img = await O.compressImage(p.file); } catch { throw new Error(`ảnh "${p.file.name}" không mở được, bạn quay lại chọn ảnh khác`); }
          // item: Apps Script cất ảnh vào thư mục con của từng món trong thư mục đơn
          await O.call({ action: 'upload', code, item: `${String(k + 1).padStart(2, '0')} - ${lineLabel(l)}`, name: `${String(j + 1).padStart(2, '0')} - ${lineLabel(l)} - ${i + 1}.jpg`, mime: img.mime, data: img.data });
          state.uploaded.add(p.id);
        }
        bar.style.width = ((j + 1) / (jobs.length + 1)) * 100 + '%';
      }
      txt.textContent = 'Đang chốt đơn…';
      await O.call({
        action: 'submit', code,
        name: state.info.name, phone: O.normalizePhone(state.info.phone), address: state.info.address,
        items: lineItems(), payment: state.payment, zone: state.info.zone,
      });
      bar.style.width = '100%';
      state.done = { code, total: state.order.total, payment: state.payment, zone: state.info.zone };
      try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ code, at: Date.now() })); } catch { /* không lưu được cũng không sao */ }
      state.photos.forEach((list) => list.forEach((p) => URL.revokeObjectURL(p.url)));
      state.photos.clear();
      cart.clear();
      go(3);
    } catch (err) {
      showError(`Chưa đặt được hàng: ${err.message}. Bạn bấm "Thử đặt lại", các ảnh đã gửi sẽ không phải gửi lại.`);
      btn.disabled = false;
      btn.textContent = 'Thử đặt lại';
      app.querySelector('[data-back]').disabled = false;
    } finally {
      state.busy = false;
    }
  }

  // ---------- Bước 4: hoàn tất (lời nhắn đúng như doc) ----------
  function doneNote(d) {
    const later = d.zone === 'khac';
    if (d.payment === 'cod') return later ? 'Phí ship chưa tính: bạn nhắn fanpage để MOMORA báo phí ship và chốt đơn nhé.' : `Bạn thanh toán ${money(d.total)} khi nhận hàng.`;
    return later ? 'Nhóm kiểm tra tiền đã vào rồi mới in sổ. Phí ship MOMORA sẽ báo qua fanpage.' : 'Nhóm kiểm tra tiền đã vào rồi mới in sổ cho bạn.';
  }
  function renderDone() {
    const d = state.done;
    if (!d) return go(0);
    app.innerHTML = `${demoNotice()}<div class="done panel">
      <p class="lead">Đã đặt hàng thành công</p>
      <p>MOMORA chân thành cám ơn khách yêu đã ủng hộ</p>
      <p>Bây giờ bạn hãy nhắn tin cho chúng mình để được xem trước mẫu nhé</p>
      <p class="line__meta">Mã đơn của bạn</p>
      <p class="done__code">${d.code}</p>
      <div class="done__actions">
        <a class="btn" href="${O.messengerUrl(cfg.FACEBOOK_PAGE, d.code)}" target="_blank" rel="noopener">Nhắn tin cho MOMORA</a>
        <button class="btn btn--ghost" type="button" data-copy>Sao chép mã đơn</button>
      </div>
      <p class="line__meta">${doneNote(d)}</p>
      <a class="link" href="san-pham.html">Xem thêm sản phẩm</a>
    </div>`;
  }

  // ---------- Sự kiện (gắn một lần cho cả trang) ----------
  app.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const line = t.closest('[data-key]');
    if (t.dataset.q && line) {
      const l = cart.lines().find((x) => x.key === line.dataset.key);
      cart.setQty(line.dataset.key, l.qty + Number(t.dataset.q));
      render();
    } else if (t.hasAttribute('data-remove') && line) {
      cart.remove(line.dataset.key);
      state.photos.delete(line.dataset.key);
      render();
    } else if (t.hasAttribute('data-next')) go(1);
    else if (t.hasAttribute('data-back')) go(state.step - 1);
    else if (t.hasAttribute('data-place')) placeOrder(t);
    else if (t.dataset.removePhoto) removePhoto(t.closest('[data-upload]').dataset.upload, t.dataset.removePhoto);
    else if (t.hasAttribute('data-copy')) {
      const code = state.done.code;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject())
        .then(() => toast(`Đã sao chép mã đơn ${code}`), () => toast(`Mã đơn của bạn: ${code}`));
    }
  });
  app.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-qty]')) {
      cart.setQty(t.closest('[data-key]').dataset.key, Math.max(1, parseInt(t.value, 10) || 1));
      render();
    } else if (t.matches('[data-file]')) {
      addFiles(t.closest('[data-upload]').dataset.upload, t.files);
      t.value = '';
    } else if (t.name === 'zone') {
      state.info.zone = t.value;
      app.querySelector('#f-address').placeholder = addressHint();
      app.querySelector('.summary').outerHTML = summaryHtml(clientTotals());
    } else if (t.name === 'pay') {
      state.payment = t.value;
      app.querySelector('[data-qr]').hidden = t.value !== 'transfer';
    }
  });
  app.addEventListener('input', (e) => {
    if (e.target.closest('[data-form]') && state.info[e.target.name] !== undefined) state.info[e.target.name] = e.target.value;
  });
  app.addEventListener('submit', (e) => { e.preventDefault(); toPayment(e.target); });
  app.addEventListener('dragover', (e) => {
    const drop = e.target.closest('.upload__drop');
    if (drop) { e.preventDefault(); drop.classList.add('is-over'); }
  });
  app.addEventListener('dragleave', (e) => { const drop = e.target.closest('.upload__drop'); if (drop) drop.classList.remove('is-over'); });
  app.addEventListener('drop', (e) => {
    const drop = e.target.closest('.upload__drop');
    if (!drop) return;
    e.preventDefault();
    drop.classList.remove('is-over');
    addFiles(drop.closest('[data-upload]').dataset.upload, e.dataTransfer.files);
  });
  // còn ảnh chưa gửi mà rời trang thì hỏi lại, tránh mất ảnh đã chọn
  window.addEventListener('beforeunload', (e) => {
    if (state.step > 0 && state.step < 3 && state.photos.size) e.preventDefault();
  });

  // Nút "Quay lại" đầu trang: đang ở bước Thông tin / Thanh toán thì lùi 1 bước giống nút Quay lại cuối trang
  document.querySelector('[data-page-back]').addEventListener('click', (e) => {
    if (state.step !== 1 && state.step !== 2) return;
    e.preventDefault();
    if (!state.busy) go(state.step - 1);
  });

  render();
})();
