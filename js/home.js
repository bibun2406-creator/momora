// ===== Trang Giới thiệu: sổ lật, nhân vật bước ra khỏi khung, móc khóa đung đưa =====
(function () {
  const { money, reducedMotion } = window.MOMORA;
  const gsap = window.gsap;
  const still = !gsap; // không tải được GSAP: vẫn lật sổ, bật khung được, chỉ là không có chuyển động
  // Máy bật "giảm chuyển động": bỏ hiệu ứng tự chạy, còn hiệu ứng do người dùng bấm/rê chuột thì chạy nhẹ hơn
  const calm = reducedMotion();
  const FLIP_TIME = calm ? 0.5 : 0.9;

  // Giá thấp nhất lấy từ data.js để khỏi sửa tay khi đổi giá
  const minPrice = Math.min(...window.MOMORA_PRODUCTS.map((p) => p.price));
  document.querySelectorAll('[data-min-price]').forEach((el) => { el.textContent = 'Từ ' + money(minPrice); });

  // ---------- Sổ lật 3D ----------
  const book = document.querySelector('[data-book]');
  if (book) {
    const stage = book.querySelector('.book__stage');
    const leaves = [...stage.querySelectorAll('.leaf')];
    const n = leaves.length;
    const prevBtn = book.querySelector('[data-prev]');
    const nextBtn = book.querySelector('[data-next]');
    const counter = book.querySelector('.book__count');
    const LABELS = ['Bìa trước', 'Trang 1 – 2', 'Trang 3 – 4', 'Trang 5', 'Bìa sau'];
    let current = 0; // số tờ đã lật sang trái

    // sổ gấp thì dời sang để bìa nằm giữa; mở thì hiện đủ 2 trang
    const shift = () => (current === 0 ? -25 : current === n ? 25 : 0);
    const isTweening = (el) => gsap && gsap.isTweening(el);
    function zOrder() {
      leaves.forEach((leaf, i) => {
        if (!isTweening(leaf)) leaf.style.zIndex = i < current ? i + 1 : n - i;
      });
    }
    function setLeaf(leaf, deg) {
      if (still) leaf.style.transform = `rotateY(${deg}deg)`;
    }
    function update() {
      counter.textContent = LABELS[current];
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === n;
      if (still) stage.style.transform = `translateX(${shift()}%)`;
    }
    function go(dir) {
      if ((dir > 0 && current >= n) || (dir < 0 && current <= 0)) return;
      const leaf = dir > 0 ? leaves[current] : leaves[current - 1];
      current += dir;
      update();
      if (still) { setLeaf(leaf, dir > 0 ? -180 : 0); zOrder(); return; }
      leaf.style.zIndex = n + 2;
      leaf.dataset.flipping = '1';
      gsap.to(leaf, {
        rotationY: dir > 0 ? -180 : 0, duration: FLIP_TIME, ease: 'power2.inOut', overwrite: true,
        onComplete: () => { delete leaf.dataset.flipping; zOrder(); },
      });
      gsap.fromTo(leaf.querySelectorAll('.page__shade'), { opacity: 0 }, { opacity: 1, duration: FLIP_TIME / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' });
      gsap.to(stage, { xPercent: shift(), duration: FLIP_TIME, ease: 'power2.inOut' });
    }

    leaves.forEach((leaf, i) => {
      leaf.addEventListener('click', () => go(i < current ? -1 : 1));
      if (still) return;
      // rê chuột vào mép trang thì trang hơi nhấc lên, như sắp lật
      const peek = (deg) => (e) => {
        if (e.pointerType !== 'mouse' || leaf.dataset.flipping) return;
        if (i === current) gsap.to(leaf, { rotationY: deg, duration: 0.4, ease: 'power2.out', overwrite: true });
        if (i === current - 1) gsap.to(leaf, { rotationY: -180 - deg, duration: 0.4, ease: 'power2.out', overwrite: true });
      };
      leaf.addEventListener('pointerenter', peek(-14));
      leaf.addEventListener('pointerleave', peek(0));
    });
    prevBtn.addEventListener('click', () => go(-1));
    nextBtn.addEventListener('click', () => go(1));
    book.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    zOrder();
    update();
    if (!still) gsap.set(stage, { xPercent: shift() });

    // Đầu trang xuất hiện một lần khi tải trang, bìa hé mở để gợi ý lật được
    if (!still && !calm) {
      gsap.from('.hero__text > *', { y: 18, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
      gsap.from(book, { y: 30, opacity: 0, duration: 0.9, delay: 0.15, ease: 'power3.out' });
      gsap.to(leaves[0], { rotationY: -26, duration: 0.55, delay: 1.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    }
  }

  // ---------- Khung ảnh: nhân vật bước ra, ngôi sao bung ----------
  const STAR_COLORS = ['#2fa2ff', '#ffc23d', '#ff7bb0', '#6cc4ff'];
  function burst(box) {
    const count = calm ? 5 : 10;
    for (let i = 0; i < count; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '-50 -50 100 100');
      s.innerHTML = '<use href="#i-star"/>';
      s.style.color = STAR_COLORS[i % STAR_COLORS.length];
      box.append(s);
      const angle = (i / count) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
      const dist = gsap.utils.random(80, 140);
      gsap.fromTo(s, { x: 0, y: 0, scale: 0.2, rotation: 0 }, {
        x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.85 - 30,
        scale: gsap.utils.random(0.6, 1.15), rotation: gsap.utils.random(-200, 200),
        duration: gsap.utils.random(0.7, 1), ease: 'power3.out',
      });
      gsap.to(s, { opacity: 0, delay: 0.55, duration: 0.4, onComplete: () => s.remove() });
    }
  }

  document.querySelectorAll('.frame').forEach((frame) => {
    const pop = frame.querySelector('.frame__pop');
    const img = pop.querySelector('img');
    const stars = frame.querySelector('.frame__stars');
    const radius = getComputedStyle(pop).getPropertyValue('--wr').trim() || '6px';
    // chạy 1 con số t từ 0 đến 1 rồi tự dựng clip-path: mép trên và 2 bên mở ra, mép dưới giữ nguyên
    const clip = { t: 0 };
    const drawClip = () => { pop.style.clipPath = `inset(${-60 * clip.t}% ${-25 * clip.t}% 0% ${-25 * clip.t}% round ${radius})`; };
    let out = false;
    function show(on) {
      if (on === out) return;
      out = on;
      if (still) {
        clip.t = on ? 1 : 0;
        drawClip();
        img.style.transform = on ? 'translateY(-14%) scale(1.22)' : '';
        return;
      }
      gsap.to(clip, { t: on ? 1 : 0, duration: on ? 0.45 : 0.4, ease: on ? 'power3.out' : 'power2.inOut', onUpdate: drawClip, overwrite: true });
      gsap.to(img, { yPercent: on ? -14 : 0, scale: on ? 1.22 : 1, rotation: on ? gsap.utils.random(-5, 5) : 0, duration: on ? 0.6 : 0.4, ease: on ? 'back.out(2.2)' : 'power2.inOut' });
      if (on) burst(stars);
    }
    frame.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(true); });
    frame.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(false); });
    frame.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') show(!out); });
    frame.addEventListener('focus', () => show(true));
    frame.addEventListener('blur', () => show(false));
  });

  // ---------- Móc khóa: lò xo có giảm chấn, bị đẩy theo hướng chuột ----------
  {
    const K = 55; // độ cứng: càng lớn đung đưa càng nhanh
    const DAMP = calm ? 4 : 1.9; // giảm chấn: càng lớn càng mau dừng
    const MAX = calm ? 14 : 38; // góc lệch tối đa (độ)
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    document.querySelectorAll('[data-swing]').forEach((el) => {
      let angle = 0, vel = 0, raf = 0, last = 0;
      function step(t) {
        const dt = clamp((t - last) / 1000, 0, 0.032); // khung đầu có thể ra số âm, chặn lại
        last = t;
        vel += (-K * angle - DAMP * vel) * dt;
        angle = clamp(angle + vel * dt, -MAX, MAX);
        if (Math.abs(angle) < 0.05 && Math.abs(vel) < 0.05) {
          angle = vel = 0; raf = 0; el.style.transform = ''; return;
        }
        el.style.transform = `rotate(${angle.toFixed(2)}deg)`;
        raf = requestAnimationFrame(step);
      }
      // đẩy thân móc khóa sang phải thì nó xoay ngược chiều kim đồng hồ quanh khoen
      const VMAX = MAX * Math.sqrt(K); // vận tốc này cho biên độ ≈ MAX, nên không bị chạm "tường"
      function kick(v) {
        vel = clamp(vel + v, -VMAX, VMAX);
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
      }
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') kick(clamp(-e.movementX * 14, -160, 160) || 60); });
      el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') kick(clamp(-e.movementX * 7, -70, 70)); });
      el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') kick(e.offsetX < el.clientWidth / 2 ? -170 : 170); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kick(170); } });
    });
  }
})();
