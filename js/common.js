// ===== Phần dùng chung cho mọi trang: giỏ hàng, định dạng tiền, menu, thông báo =====
(function () {
  const CART_KEY = 'momora-cart-v1';
  const products = window.MOMORA_PRODUCTS || [];

  const money = (n) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
  const findProduct = (id) => products.find((p) => p.id === id);
  const lineKey = (id, variant) => `${id}|${variant || ''}`;
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // localStorage có thể bị chặn (chế độ ẩn danh, trình duyệt cũ): giỏ hàng khi đó chỉ sống trong trang hiện tại
  let memoryCart = [];
  function readCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((l) => findProduct(l.id) && l.qty > 0) : [];
    } catch {
      return memoryCart;
    }
  }
  function writeCart(cart) {
    memoryCart = cart;
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* giữ trong bộ nhớ */ }
    updateBadge(true);
  }

  const cart = {
    lines() {
      return readCart().map((l) => {
        const p = findProduct(l.id);
        return { ...l, key: lineKey(l.id, l.variant), product: p, lineTotal: p.price * l.qty };
      });
    },
    add(id, variant, qty = 1) {
      const c = readCart();
      const hit = c.find((l) => l.id === id && (l.variant || '') === (variant || ''));
      if (hit) hit.qty = Math.min(99, hit.qty + qty);
      else c.push({ id, variant: variant || '', qty });
      writeCart(c);
    },
    setQty(key, qty) {
      const c = readCart().filter((l) => lineKey(l.id, l.variant) !== key || qty > 0);
      const hit = c.find((l) => lineKey(l.id, l.variant) === key);
      if (hit) hit.qty = Math.min(99, Math.max(1, qty));
      writeCart(c);
    },
    remove(key) { writeCart(readCart().filter((l) => lineKey(l.id, l.variant) !== key)); },
    clear() { writeCart([]); },
    count() { return readCart().reduce((s, l) => s + l.qty, 0); },
    subtotal() { return cart.lines().reduce((s, l) => s + l.lineTotal, 0); },
  };

  function updateBadge(pop) {
    const n = cart.count();
    document.querySelectorAll('[data-cart-count]').forEach((b) => {
      b.textContent = n;
      b.hidden = n === 0;
      if (pop && n > 0) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
    });
  }

  let toastTimer;
  function toast(message) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    el.textContent = message;
    el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-shown'), 2600);
  }

  // Thẻ sản phẩm dùng chung cho trang Sản phẩm và mục "Có thể bạn thích"
  function productCard(p) {
    const from = `<span class="card__meta">${p.meta || (p.variants.length ? p.variants.join(' · ') : 'In ảnh của bạn')}</span>`;
    return `<a class="card" href="chi-tiet.html?id=${p.id}" data-category="${p.category}">
      <span class="card__media"><img src="${p.image}" alt="${p.alt}" width="600" height="600" loading="lazy"></span>
      <span class="card__body">
        <span class="tag">${window.MOMORA_CATEGORIES[p.category]}</span>
        <span class="card__title">${p.name}</span>
        ${from}
        <span class="card__price">${money(p.price)}</span>
      </span>
    </a>`;
  }

  window.MOMORA = { cart, money, findProduct, toast, productCard, reducedMotion, updateBadge };
  document.addEventListener('DOMContentLoaded', () => updateBadge(false));
  // Nút "Quay lại" đầu trang: khách đi từ trang khác của web tới thì về đúng trang đó (giữ bộ lọc, vị trí cuộn);
  // mở thẳng từ link ngoài thì đi theo href (trang cha). Trang nào cần xử lý riêng thì gọi preventDefault trước.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-page-back]');
    if (!a || e.defaultPrevented) return;
    let fromHere = false;
    try { fromHere = new URL(document.referrer).origin === location.origin; } catch { /* không có trang trước */ }
    if (fromHere && history.length > 1) { e.preventDefault(); history.back(); }
  });
  // giỏ thay đổi ở tab khác thì cập nhật số trên menu
  window.addEventListener('storage', (e) => { if (e.key === CART_KEY) updateBadge(false); });
})();
