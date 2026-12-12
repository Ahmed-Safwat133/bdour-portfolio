/* =====================================================================
   بدور محمد — motion layer (GSAP + ScrollTrigger + Lenis).
   لو الملف ده ماتحمّلش أو الـ reduced-motion شغال، الموقع كله يفضل ظاهر وشغال.
   ===================================================================== */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) { root.classList.add('motion-ready', 'no-motion'); return; }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const mm = gsap.matchMedia();
  const desktop = '(min-width: 901px) and (hover: hover) and (pointer: fine)';
  const EASE = 'expo.out';

  /* ---------- Lenis smooth scroll (desktop only) ---------- */
  if (window.Lenis && matchMedia(desktop).matches) {
    const lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      const target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70, duration: 1.2 });
      history.replaceState(null, '', id);
    });
    if (location.hash) {
      const t = document.querySelector(location.hash);
      t && setTimeout(() => lenis.scrollTo(t, { offset: -70, immediate: true }), 60);
    }
  }

  /* ---------- Split headings into words (Arabic stays joined) ---------- */
  const split = el => {
    if (el.dataset.splitDone) return $$('.wi', el);
    el.dataset.splitDone = '1';
    const mixed = /[\u0600-\u06FF]/.test(el.textContent);
    if (!mixed) el.classList.add('ltr-title');
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          // Consecutive Latin words stay together (one LTR unit) so they keep their order inside RTL text
          const raw = n.textContent.split(/(\s+)/).filter(Boolean);
          const latin = t => /^[A-Za-z0-9'’&.,:?!()+%-]+$/.test(t);
          const units = [];
          raw.forEach(t => {
            const last = units[units.length - 1];
            if (/^\s+$/.test(t)) { units.push(t); return; }
            if (latin(t) && last !== undefined && units.length > 1 && /^\s+$/.test(last) && latin(units[units.length - 2]) && mixed) {
              units.pop(); units[units.length - 1] += last + t; return;
            }
            units.push(t);
          });
          const frag = document.createDocumentFragment();
          units.forEach(p => {
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            if (mixed && latin(p.split(/\s+/)[0])) w.dir = 'ltr';
            const wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) {
          if (getComputedStyle(n).display === 'block') walk(n);
          else { const w = document.createElement('span'); w.className = 'w'; const wi = document.createElement('span'); wi.className = 'wi'; n.replaceWith(w); wi.appendChild(n); w.appendChild(wi); }
        }
      });
    };
    walk(el);
    return $$('.wi', el);
  };

  /* ---------- Hero intro (home) ---------- */
  const hero = $('.hero');
  const loaderDelay = root.classList.contains('show-loader') ? 1.35 : (root.classList.contains('pt-in') ? .35 : .1);
  if (hero) {
    const tl = gsap.timeline({ delay: loaderDelay, defaults: { ease: EASE } });
    const heroEls = $$('[data-hero]', hero);
    gsap.set(heroEls, { opacity: 1 });
    root.classList.add('motion-ready');
    const title = $('.hero-title', hero);
    tl.from('.header', { yPercent: -100, duration: 1, clearProps: 'transform' }, 0)
      .from(split(title), { yPercent: 115, duration: 1.1, stagger: .08 }, .05)
      .from('.hero-meta', { y: 20, opacity: 0, duration: .8 }, .1)
      .from(['.rotator', '.hero-text', '.hero-exp'], { y: 26, opacity: 0, duration: .9, stagger: .08 }, .35)
      .from('.hero-cta .btn', { y: 24, opacity: 0, scale: .92, duration: .8, stagger: .08 }, .55)
      .from('.stage .story-l .story', { scale: .4, opacity: 0, rotate: -90, duration: 1.2, ease: 'back.out(1.6)' }, .3)
      .from('.stage .story-svg circle', { strokeDashoffset: 300, duration: 1.6, ease: 'power2.out' }, .4)
      .from('.fc-post .feed-card', { y: 120, x: -60, rotate: -14, opacity: 0, duration: 1.2 }, .45)
      .from('.fc-reel .feed-card', { y: 160, rotate: 12, opacity: 0, duration: 1.3 }, .55)
      .from('.fc-note .feed-card', { y: 140, rotate: -8, opacity: 0, duration: 1.2 }, .7)
      .from('.notif', { y: -40, scale: .8, opacity: 0, duration: .8, stagger: .22, ease: 'back.out(2)' }, 1.05)
      .from('.hero-bottom', { opacity: 0, duration: .8 }, 1.1)
      .from('.pill-nav', { y: 90, opacity: 0, duration: .9, clearProps: 'transform,opacity' }, 1.0);

    // Scroll drift + fade of the hero copy, and the big word moves at its own speed
    gsap.to('.hero-copy', { y: 90, opacity: .15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-word', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.stage', { y: -60, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

    // Mouse depth (desktop) — layers lean toward the pointer at different speeds
    mm.add(desktop, () => {
      const layers = $$('[data-depth]', hero).map(el => ({
        d: +el.dataset.depth,
        x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' })
      }));
      const move = e => {
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        layers.forEach(l => { l.x(-nx * l.d); l.y(-ny * l.d); });
      };
      hero.addEventListener('pointermove', move);
      return () => hero.removeEventListener('pointermove', move);
    });
    // Floating idle bob for the feed cards
    $$('.feed-card, .notif', hero).forEach((el, i) => {
      gsap.to(el, { yPercent: i % 2 ? 3 : -3, duration: 2.6 + i * .3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 + i * .2 });
    });
  } else {
    root.classList.add('motion-ready');
    gsap.from('.header', { yPercent: -100, duration: .9, ease: EASE, delay: loaderDelay, clearProps: 'transform' });
    gsap.from('.pill-nav', { y: 90, opacity: 0, duration: .9, ease: EASE, delay: loaderDelay + .3, clearProps: 'transform,opacity' });
  }

  /* ---------- Case + sample page heroes ---------- */
  const caseTitle = $('.case-title, .anatomy-title');
  if (caseTitle) {
    const tl = gsap.timeline({ delay: loaderDelay + .1, defaults: { ease: EASE } });
    tl.from(split(caseTitle), { yPercent: 115, duration: 1.1, stagger: .07 })
      .from('.crumbs', { y: 16, opacity: 0, duration: .7 }, 0)
      .from(['.case-sub', '.case-chips', '.anatomy-copy .label'], { y: 24, opacity: 0, duration: .9, stagger: .08 }, .25);
    const cover = $('.case-cover');
    if (cover) {
      tl.from(cover, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.inOut' }, .1)
        .from($('img', cover), { scale: 1.3, duration: 1.6 }, .1);
    }
    const media = $('.anatomy-media');
    if (media) tl.from(media.children, { y: 60, opacity: 0, rotate: -2, duration: 1.2, stagger: .12 }, .15);
  }

  /* ---------- Section titles: word mask reveal ---------- */
  $$('[data-split]').forEach(el => {
    if (el.closest('.hero')) return;
    gsap.from(split(el), { yPercent: 115, duration: 1.1, ease: EASE, stagger: .06,
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* ---------- Generic reveals (batched) ---------- */
  gsap.set('[data-reveal]', { y: 50, opacity: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: 1, ease: EASE, stagger: .09, overwrite: true })
  });
  // Clip reveals for media
  $$('[data-clip]').forEach(el => {
    gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = $('img', el);
    img && gsap.from(img, { scale: 1.25, duration: 1.6, ease: EASE, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* ---------- Counters ---------- */
  $$('[data-count]').forEach(el => {
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => window.__runCounter?.(el) });
  });

  /* ---------- Insights sparkline draws as you scroll ---------- */
  $$('.spark .line').forEach(p => {
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p.closest('section'), start: 'top 80%', end: 'bottom 40%', scrub: 1 } });
  });
  $$('.spark .area').forEach(a => gsap.from(a, { opacity: 0, scrollTrigger: { trigger: a.closest('section'), start: 'top 50%', end: 'bottom 50%', scrub: true } }));

  /* ---------- About quote: words light up while you read ---------- */
  $$('.about-quote').forEach(q => {
    const txt = q.textContent.trim();
    q.setAttribute('aria-label', txt);
    q.innerHTML = txt.split(/\s+/).map(w => `<span class="wd" aria-hidden="true">${w}</span>`).join(' ');
    const words = $$('.wd', q);
    ScrollTrigger.create({
      trigger: q, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: s => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => w.classList.toggle('lit', i < n)); }
    });
  });

  /* ---------- Skills: list items stagger in ---------- */
  $$('.skill-col').forEach(col => {
    gsap.from($$('li', col), { x: 30, opacity: 0, duration: .7, stagger: .045, ease: EASE, scrollTrigger: { trigger: col, start: 'top 80%' } });
  });

  /* ---------- Collections: stacks drift in, cover scales ---------- */
  $$('.collection').forEach(c => {
    gsap.from($('.c-stack', c), { y: 110, opacity: 0, duration: 1.3, ease: EASE, scrollTrigger: { trigger: c, start: 'top 82%' } });
    gsap.from($$('.c-body > *', c), { y: 40, opacity: 0, duration: 1, stagger: .07, ease: EASE, scrollTrigger: { trigger: c, start: 'top 75%' } });
    gsap.from($('.c-count', c), { scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: c, start: 'top 60%' } });
  });

  /* ---------- Brands: tiles in a wave ---------- */
  const tiles = $$('.brand-tile');
  if (tiles.length) gsap.from(tiles, { y: 40, opacity: 0, duration: .9, ease: EASE, stagger: { each: .06, grid: 'auto', from: 'start' }, scrollTrigger: { trigger: '.brand-wall', start: 'top 82%' } });

  /* ---------- Approach: timeline line draws, steps get "posted ✓" ---------- */
  const tl = $('.timeline');
  if (tl) {
    const line = $('.timeline-line i', tl), steps = $$('.step', tl);
    const vertical = () => matchMedia('(max-width: 1000px)').matches;
    ScrollTrigger.create({
      trigger: tl, start: 'top 75%', end: 'bottom 55%', scrub: true,
      onUpdate: s => {
        const p = s.progress;
        line.style.transform = vertical() ? `scaleY(${p})` : `scaleX(${p})`;
        steps.forEach((st, i) => st.classList.toggle('is-posted', p >= (i + .5) / steps.length));
      }
    });
    gsap.from($$('.step-card', tl), { y: 60, opacity: 0, duration: 1, stagger: .1, ease: EASE, scrollTrigger: { trigger: tl, start: 'top 80%' } });
  }

  /* ---------- Checklists tick one by one ---------- */
  $$('.checklist').forEach(list => {
    const lis = $$('li', list);
    gsap.from(lis, { x: 24, opacity: 0, duration: .7, stagger: .08, ease: EASE, scrollTrigger: { trigger: list, start: 'top 85%' },
      onComplete: () => {} });
    lis.forEach((li, i) => ScrollTrigger.create({ trigger: list, start: 'top 85%', once: true, onEnter: () => setTimeout(() => li.classList.add('done'), 250 + i * 140) }));
  });

  /* ---------- Chapter numbers parallax + metrics ---------- */
  $$('.chapter').forEach(ch => {
    gsap.from($('.chapter-label .n', ch), { yPercent: 60, opacity: 0, duration: 1.1, ease: EASE, scrollTrigger: { trigger: ch, start: 'top 80%' } });
  });
  $$('.metric').forEach((m, i) => gsap.from(m, { y: 40, opacity: 0, duration: 1, delay: (i % 4) * .08, ease: EASE, scrollTrigger: { trigger: m, start: 'top 90%' } }));

  /* ---------- Posts grid ---------- */
  $$('.posts').forEach(g => gsap.from($$('.post', g), { y: 80, opacity: 0, rotate: (i) => (i % 2 ? 2 : -2), duration: 1.1, stagger: .1, ease: EASE, scrollTrigger: { trigger: g, start: 'top 85%' } }));

  /* ---------- Next project: letters breathe ---------- */
  $$('.next-proj .name').forEach(n => gsap.from(split(n), { yPercent: 115, duration: 1.1, stagger: .06, ease: EASE, scrollTrigger: { trigger: n, start: 'top 90%' } }));

  /* ---------- Magnetic buttons + tilt (desktop) ---------- */
  mm.add(desktop, () => {
    $$('.btn, .social-links a, .icon-btn, .post-open, .wa-float').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3.out' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
    $$('.c-stack, .case-cover').forEach(el => {
      const rx = gsap.quickTo(el, 'rotationX', { duration: .8, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: .8, ease: 'power3.out' });
      gsap.set(el, { transformPerspective: 1000 });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - .5) * 10); rx(-((e.clientY - r.top) / r.height - .5) * 10);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  });

  /* ---------- Ticker reverses with scroll direction ---------- */
  const ticker = $('.ticker');
  if (ticker) ScrollTrigger.create({ onUpdate: s => ticker.classList.toggle('rev', s.direction < 0) });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
