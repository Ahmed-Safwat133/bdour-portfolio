document.addEventListener('DOMContentLoaded', () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== Theme toggle (light / dark elegant) ===== */
  const rootEl = document.documentElement;
  const themeBtns = document.querySelectorAll('.theme-toggle');
  const syncThemeUI = () => {
    const dark = rootEl.getAttribute('data-theme') === 'dark';
    themeBtns.forEach(b => {
      b.setAttribute('aria-pressed', dark);
      b.innerHTML = `<i class="fas ${dark ? 'fa-sun' : 'fa-moon'}"></i>`;
    });
  };
  syncThemeUI();
  themeBtns.forEach(b => b.addEventListener('click', () => {
    const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    rootEl.setAttribute('data-theme', next);
    try { localStorage.setItem('bdour-theme', next); } catch (e) {}
    syncThemeUI();
  }));

  /* ===== Reading progress ===== */
  const bar = document.querySelector('.read-progress');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
    if (bar) bar.style.width = p + '%';
    document.querySelector('.header')?.classList.toggle('scrolled', scrollY > 40);
    const y = scrollY + innerHeight * .4; let cur = 'hero';
    ['hero','about','skills','projects','brands','services','contact'].forEach(id => {
      const s = document.getElementById(id); if (s && s.offsetTop <= y) cur = id;
    });
    document.querySelectorAll('#pillNav a').forEach(a =>
      a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }, { passive: true });

  /* ===== Mobile menu ===== */
  const menuBtn = document.querySelector('.mobile-menu-btn'), nav = document.querySelector('.nav');
  menuBtn?.addEventListener('click', () => {
    nav.classList.toggle('active');
    menuBtn.querySelector('i').className = nav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
  });
  document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => {
    nav?.classList.remove('active');
    if (menuBtn) menuBtn.querySelector('i').className = 'fas fa-bars';
  }));

  /* ===== Reveal on scroll ===== */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ===== Animated counters (credentials) ===== */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, target = parseFloat(el.dataset.count), suf = el.dataset.suffix || '';
    const t0 = performance.now(), D = 1500;
    (function tick(t) {
      const p = Math.min((t - t0) / D, 1), ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * ease) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: .5 });
  document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  /* ===== Rotating hero titles ===== */
  const items = document.querySelectorAll('#rotator span');
  if (items.length > 1 && !reduced) {
    let i = 0;
    setInterval(() => {
      items[i].classList.replace('on', 'out');
      const prev = i; i = (i + 1) % items.length;
      setTimeout(() => items[prev].classList.remove('out'), 570);
      items[i].classList.add('on');
    }, 2600);
  }

  /* ===== Ticker pause / play ===== */
  const ticker = document.querySelector('.skills-ticker'), tBtn = document.querySelector('.ticker-control');
  tBtn?.addEventListener('click', () => {
    const paused = ticker.classList.toggle('paused');
    tBtn.setAttribute('aria-pressed', paused);
    tBtn.textContent = paused ? 'تشغيل' : 'إيقاف';
  });

  /* ===== Star cursor trail (Canvas) ===== */
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    const cv = document.getElementById('stars'), ctx = cv.getContext('2d');
    let W, H, parts = [];
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener('resize', size);
    addEventListener('mousemove', e => {
      for (let i = 0; i < 1; i++) parts.push({
        x: e.clientX + (Math.random() - .5) * 8, y: e.clientY + (Math.random() - .5) * 8,
        s: Math.random() * 5 + 2, a: 1, vx: (Math.random() - .5) * 1.3,
        vy: (Math.random() - .5) * 1.3 - .3, rot: Math.random() * Math.PI, life: 0
      });
      if (parts.length > 160) parts.splice(0, parts.length - 160);
    });
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter(p => p.a > .02);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += .012; p.x += 0; p.a -= .015; p.life += .015;
        const r = p.s * (1 - p.life * .55);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(255,222,89,${p.a.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill(); ctx.restore();
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ===== Mouse parallax (Gohary hero + Mawardy chips) ===== */
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    const layers = document.querySelectorAll('[data-depth]');
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    (function raf() {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06;
      layers.forEach(el => {
        const d = +el.dataset.depth;
        el.style.transform = `translate3d(${(-cx * d).toFixed(1)}px,${(-cy * d).toFixed(1)}px,0)`;
      });
      requestAnimationFrame(raf);
    })();
    /* stretched hero word follows mouse Y (like Gohary) */
    const word = document.querySelector('.hero-word');
    addEventListener('mousemove', e => {
      if (word) word.style.transform = `translateY(${(e.clientY / innerHeight - .5) * -26}px)`;
    });
  }

  /* ===== 3D tilt on project cards ===== */
  if (matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }

  /* ===== Case-study gallery ===== */
  document.querySelectorAll('.gallery-container').forEach(box => {
    const slides = box.querySelectorAll('.gallery-image-wrapper img');
    const thumbs = box.querySelectorAll('.thumb');
    const cur = box.querySelector('.gallery-counter .current');
    let idx = 0;
    const show = n => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      thumbs.forEach((t, i) => t.classList.toggle('active', i === idx));
      if (cur) cur.textContent = idx + 1;
    };
    box.querySelector('.gallery-nav.prev')?.addEventListener('click', () => show(idx - 1));
    box.querySelector('.gallery-nav.next')?.addEventListener('click', () => show(idx + 1));
    thumbs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    box.querySelector('.gallery-fullscreen')?.addEventListener('click', () => openLightbox(slides[idx].src));
    let sx = null;
    box.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    box.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  });

  /* ===== Lightbox ===== */
  let lb = document.querySelector('.lightbox');
  if (!lb) {
    lb = document.createElement('div'); lb.className = 'lightbox';
    lb.innerHTML = '<button aria-label="إغلاق"><i class="fas fa-times"></i></button><img alt="صورة مكبّرة">';
    document.body.appendChild(lb);
  }
  const lbImg = lb.querySelector('img');
  function openLightbox(src) { lbImg.src = src; lb.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeLightbox() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  lb.addEventListener('click', closeLightbox);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
  document.querySelectorAll('.sample-image,.sample-wrap img').forEach(im =>
    im.addEventListener('click', () => openLightbox(im.src)));

  /* ===== Contact form -> WhatsApp (لو مفيش backend) ===== */
  const form = document.getElementById('contactForm');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const text = encodeURIComponent(
      `مرحبًا بدور،\nالبريد الإلكتروني: ${f.get('email') || ''}\nالموضوع: ${f.get('subject') || ''}\nالرسالة:\n${f.get('message') || ''}`);
    open(`https://wa.me/201282644434?text=${text}`, '_blank');
  });
});
