/* =====================================================================
   بدور محمد — core behaviour (يشتغل من غير GSAP).
   Theme، nav، menu، page transitions، rotator، ticker، stars، lightbox،
   compare slider، video، contact form، counters fallback.
   ===================================================================== */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const WA = '201282644434';

  /* ---------- Theme ---------- */
  const syncTheme = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    $$('.theme-toggle').forEach(b => {
      b.setAttribute('aria-pressed', String(dark));
      b.innerHTML = `<svg class="ico" aria-hidden="true"><use href="#i-${dark ? 'sun' : 'moon'}"/></svg>`;
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#160a10' : '#ce8491';
  };
  syncTheme();
  $$('.theme-toggle').forEach(b => b.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('bdour-theme', next); } catch (e) {}
    syncTheme();
  }));

  /* ---------- Year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Header: scrolled / hide on scroll down ---------- */
  const header = $('.header');
  const bar = $('.read-progress');
  const pill = $('.pill-nav');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle('is-scrolled', y > 30);
    if (!document.body.classList.contains('menu-open')) {
      header?.classList.toggle('is-hidden', y > lastY && y > 400);
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (pill) {
      const nearEnd = max - y < 120 && y > 300;
      pill.classList.toggle('is-away', nearEnd);
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('.menu-btn');
  const setMenu = open => {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn?.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) { header?.classList.remove('is-hidden'); setTimeout(() => $('a', menu)?.focus(), 350); }
    else menuBtn?.focus({ preventScroll: true });
    window.__lenis && (open ? window.__lenis.stop() : window.__lenis.start());
  };
  menuBtn?.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $('.menu-close')?.addEventListener('click', () => setMenu(false));
  menu?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  menu?.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('a,button', menu); const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Pill nav: active section + sliding indicator ---------- */
  if (pill) {
    const ind = document.createElement('span');
    ind.className = 'pill-ind'; pill.prepend(ind);
    const links = $$('a', pill);
    const moveInd = a => {
      if (!a) { ind.style.width = '0'; return; }
      ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px';
    };
    const setActive = a => { links.forEach(l => l.classList.toggle('active', l === a)); moveInd(a); };
    const sectionLinks = links.filter(l => l.getAttribute('href').startsWith('#'));
    if (sectionLinks.length) {
      const map = new Map(sectionLinks.map(l => [l.getAttribute('href').slice(1), l]));
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) setActive(map.get(e.target.id)); });
      }, { rootMargin: '-45% 0px -50% 0px' });
      map.forEach((_, id) => { const s = document.getElementById(id); s && io.observe(s); });
    }
    setActive(links.find(l => l.classList.contains('active')) || null);
    addEventListener('resize', () => moveInd($('a.active', pill)));
    document.fonts?.ready.then(() => moveInd($('a.active', pill)));
  }

  /* ---------- Page transitions (no SPA: normal navigation) ---------- */
  const isInternalPage = a => {
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return false;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || /^(mailto:|tel:|https?:|\/\/)/.test(href)) return false;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin && location.protocol !== 'file:') return false;
    const samePage = url.pathname === location.pathname;
    return !samePage;
  };
  if (!reduced) {
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!isInternalPage(a) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      try { sessionStorage.setItem('bdour-pt', '1'); } catch (er) {}
      root.classList.remove('pt-in');
      root.classList.add('pt-out');
      setTimeout(() => { location.href = a.href; }, 420);
    });
  }
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('pt-out', 'pt-in'); });

  /* ---------- Hero rotator ---------- */
  const items = $$('#rotator span');
  if (items.length > 1 && !reduced) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      const prev = items[i];
      prev.classList.replace('on', 'out');
      setTimeout(() => prev.classList.remove('out'), 650);
      i = (i + 1) % items.length;
      items[i].classList.add('on');
    }, 2800);
  }

  /* ---------- Ticker pause / play ---------- */
  const ticker = $('.ticker'), tBtn = $('.ticker-control');
  tBtn?.addEventListener('click', () => {
    const paused = ticker.classList.toggle('paused');
    tBtn.setAttribute('aria-pressed', String(paused));
    tBtn.textContent = paused ? 'تشغيل' : 'إيقاف';
  });

  /* ---------- Counters (fallback when GSAP is missing) ---------- */
  const fmt = (n, dec) => dec ? n.toFixed(dec) : Math.round(n).toLocaleString('en-US');
  window.__runCounter = el => {
    if (el.dataset.done) return; el.dataset.done = '1';
    const target = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduced) { el.textContent = pre + fmt(target, dec) + suf; return; }
    const t0 = performance.now(), D = 1600;
    const tick = t => {
      const p = Math.min((t - t0) / D, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + fmt(target * e, dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!window.gsap) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { cio.unobserve(e.target); window.__runCounter(e.target); }
    }), { threshold: .5 });
    $$('[data-count]').forEach(el => cio.observe(el));
    root.classList.add('no-motion');
  }

  /* ---------- Sparkle stars: ambient in hero + trail behind the pointer ---------- */
  const cv = $('#stars');
  if (cv && !reduced && finePointer) {
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, parts = [], running = false, lastMove = 0;
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const colors = () => root.getAttribute('data-theme') === 'dark' ? ['232,196,118', '247,234,217'] : ['255,222,89', '255,255,255'];
    const spawn = (x, y, burst) => {
      const c = colors();
      parts.push({
        x, y, s: Math.random() * (burst ? 6 : 4.5) + 2, a: 1,
        vx: (Math.random() - .5) * (burst ? 2.6 : 1.1), vy: (Math.random() - .5) * (burst ? 2.6 : 1.1) - .35,
        rot: Math.random() * Math.PI, vr: (Math.random() - .5) * .08, c: c[Math.random() < .75 ? 0 : 1], d: .016 + Math.random() * .01
      });
      if (parts.length > 180) parts.splice(0, parts.length - 180);
      if (!running) { running = true; requestAnimationFrame(loop); }
    };
    const hero = $('.hero');
    const ambient = () => {
      if (!hero || document.hidden) return;
      const r = hero.getBoundingClientRect();
      if (r.bottom < 0) return;
      for (let i = 0; i < 2; i++) spawn(r.left + Math.random() * r.width, Math.max(r.top, 0) + Math.random() * Math.min(r.height, H), false);
    };
    setInterval(ambient, 420);
    let lx = 0, ly = 0;
    addEventListener('pointermove', e => {
      const d = Math.hypot(e.clientX - lx, e.clientY - ly);
      if (d < 7) return;
      lx = e.clientX; ly = e.clientY; lastMove = performance.now();
      spawn(e.clientX + (Math.random() - .5) * 8, e.clientY + (Math.random() - .5) * 8, false);
    }, { passive: true });
    addEventListener('pointerdown', e => { for (let i = 0; i < 12; i++) spawn(e.clientX, e.clientY, true); });
    const star = r => {
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill();
    };
    function loop() {
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter(p => p.a > .02);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += .01; p.a -= p.d; p.rot += p.vr;
        const r = p.s * (.45 + p.a * .55);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${p.c},${p.a.toFixed(3)})`; star(r); ctx.restore();
      }
      if (parts.length) requestAnimationFrame(loop);
      else { running = false; ctx.clearRect(0, 0, W, H); }
    }
  }

  /* ---------- Lightbox (all zoomable images on the page) ---------- */
  const zoomables = $$('[data-zoom]');
  if (zoomables.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'عرض الصورة');
    lb.innerHTML = `<button class="lb-btn lb-close" aria-label="إغلاق"><svg class="ico"><use href="#i-xmark"/></svg></button>
      <button class="lb-btn lb-prev" aria-label="السابق"><svg class="ico"><use href="#i-chevron-right"/></svg></button>
      <img alt=""><button class="lb-btn lb-next" aria-label="التالي"><svg class="ico"><use href="#i-chevron-left"/></svg></button><span class="lb-count"></span>`;
    document.body.appendChild(lb);
    const img = $('img', lb), count = $('.lb-count', lb);
    const srcs = zoomables.map(el => ({ src: el.dataset.zoom, alt: el.getAttribute('alt') || el.dataset.alt || '' }));
    let idx = 0, opener = null;
    const show = n => {
      idx = (n + srcs.length) % srcs.length;
      img.src = srcs[idx].src; img.alt = srcs[idx].alt;
      count.textContent = `${idx + 1} / ${srcs.length}`;
      $$('.lb-prev,.lb-next', lb).forEach(b => b.hidden = srcs.length < 2);
    };
    const open = (n, from) => { opener = from; show(n); lb.classList.add('open'); document.body.style.overflow = 'hidden'; window.__lenis?.stop(); $('.lb-close', lb).focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; window.__lenis?.start(); opener?.focus?.(); };
    window.__openZoom = src => { const i = srcs.findIndex(s => s.src === src); open(i < 0 ? 0 : i); };
    zoomables.forEach((el, i) => {
      el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
      if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'تكبير الصورة: ' + (srcs[i].alt || ''));
      el.addEventListener('click', () => open(i, el));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i, el); } });
    });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', e => { e.stopPropagation(); show(idx - 1); });
    $('.lb-next', lb).addEventListener('click', e => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) { if (e.key === 'Escape' && menu?.classList.contains('is-open')) setMenu(false); return; }
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx + 1);
      if (e.key === 'ArrowRight') show(idx - 1);
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? -1 : 1)); sx = null;
    }, { passive: true });
  } else {
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('is-open')) setMenu(false); });
  }

  /* ---------- Before / after compare ---------- */
  $$('.compare').forEach(c => {
    const input = $('input', c);
    const set = v => c.style.setProperty('--pos', v + '%');
    input?.addEventListener('input', () => set(input.value));
    set(input?.value || 50);
  });
  $$('[data-open-zoom]').forEach(b => b.addEventListener('click', () => window.__openZoom?.(b.dataset.openZoom)));

  /* ---------- Video play button ---------- */
  $$('.frame.phone').forEach(f => {
    const v = $('video', f), btn = $('.play-btn', f);
    if (!v || !btn) return;
    btn.addEventListener('click', () => { v.play(); });
    v.addEventListener('play', () => f.classList.add('playing'));
    v.addEventListener('pause', () => f.classList.remove('playing'));
  });

  /* ---------- Double-tap / double-click like ---------- */
  $$('[data-like]').forEach(el => {
    el.addEventListener('dblclick', e => {
      const r = el.getBoundingClientRect();
      const h = document.createElement('span');
      h.className = 'like-burst';
      h.innerHTML = '<svg class="ico"><use href="#i-heart"/></svg>';
      h.style.left = (e.clientX - r.left) + 'px'; h.style.top = (e.clientY - r.top) + 'px';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.appendChild(h); setTimeout(() => h.remove(), 950);
      $$('.feed-act .like', el.closest('.feed-card') || el).forEach(x => x.classList.add('liked'));
    });
  });

  /* ---------- Toast ---------- */
  const toast = msg => {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = `<svg class="ico"><use href="#i-whatsapp"/></svg><span>${msg}</span>`;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3600);
  };

  /* ---------- Contact form -> WhatsApp ---------- */
  const form = $('#contactForm');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const text = encodeURIComponent(
      `مرحبًا بدور،\nالبريد الإلكتروني: ${f.get('email') || ''}\nالموضوع: ${f.get('subject') || ''}\nالرسالة:\n${f.get('message') || ''}`);
    toast('رسالتك جاهزة، بنفتح واتساب…');
    setTimeout(() => open(`https://wa.me/${WA}?text=${text}`, '_blank', 'noopener'), 500);
  });

  /* ---------- Smooth anchor scroll when Lenis is off ---------- */
  root.classList.add('js');
})();
