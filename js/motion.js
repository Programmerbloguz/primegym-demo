/* PRIME GYM — motion system.
   Split-word headline reveals, image curtain reveals, pointer spotlight, 3D tilt,
   price roll-ups, scroll-velocity ticker and a sticky mobile CTA.
   Everything is transform/opacity/clip-path only (GPU friendly) and respects prefers-reduced-motion. */
(function () {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* one observer for every "play once when visible" effect */
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target; seen.unobserve(el);
    el.classList.add('m-in');
    if (el.dataset.price) rollPrice(el);
  }), { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  const curtainIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    curtainIO.unobserve(e.target);
    [...e.target.children].forEach((c) => c.classList.contains('curtain') && c.classList.add('m-in'));
  }), { threshold: 0.12 });

  /* 1. split headlines into masked words */
  function split(el) {
    if (el.dataset.split) return; el.dataset.split = '1';
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const parts = c.nodeValue.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) return frag.appendChild(document.createTextNode(' '));
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && !c.classList.contains('ico') && c.tagName !== 'svg') walk(c);
      });
    };
    walk(el);
    el.classList.add('split');
    seen.observe(el);
  }

  /* 2. price roll-up (from 70% to the real value) */
  function rollPrice(el) {
    const to = +el.dataset.price; if (!to || reduced) return;
    const from = to * 0.7, t0 = performance.now(), dur = 1100;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* 3. pointer spotlight + 4. 3D tilt (desktop only) */
  if (fine && !reduced) {
    let spot = null;
    addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('[data-spot],.feat,.prod,.box,.glass,.nw,.mode-cards div,.contact li');
      if (spot && spot !== el) spot.classList.remove('spot-on');
      spot = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
      el.classList.add('spot-on');
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const card = e.target.closest && e.target.closest('[data-tilt]');
      if (!card || card._tilt) return; card._tilt = true;
      let raf = 0;
      const move = (ev) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-6px)`;
        });
      };
      const leave = () => { cancelAnimationFrame(raf); card.style.transform = ''; card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); card._tilt = false; };
      card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
    });
  }

  /* 5. ticker reacts to scroll velocity */
  const ticker = document.getElementById('ticker');
  let lastY = scrollY, vel = 0, skewRaf = 0;
  function velLoop() {
    vel *= 0.9;
    if (ticker) ticker.style.setProperty('--skew', Math.max(-8, Math.min(8, vel * 0.35)).toFixed(2) + 'deg');
    skewRaf = Math.abs(vel) > 0.05 ? requestAnimationFrame(velLoop) : 0;
  }

  /* 6. sticky mobile CTA: after the hero, hidden while the price list itself is on screen */
  const mcta = document.getElementById('mcta');
  const plans = document.getElementById('narxlar');
  let plansVisible = false;
  if (plans) new IntersectionObserver(([e]) => { plansVisible = e.isIntersecting; sync(); }, { threshold: 0.05 }).observe(plans);
  function sync() {
    if (!mcta) return;
    const site = document.getElementById('site');
    const show = scrollY > innerHeight * 0.8 && !plansVisible && site && !site.classList.contains('hidden') && !document.body.classList.contains('lock');
    mcta.classList.toggle('show', show);
  }
  addEventListener('scroll', () => {
    const y = scrollY; vel += (y - lastY) * 0.25; lastY = y;
    if (!reduced && !skewRaf) skewRaf = requestAnimationFrame(velLoop);
    sync();
  }, { passive: true });

  /* 7. hero pointer parallax on the grid + float cards */
  if (fine && !reduced) {
    const hero = document.querySelector('.hero');
    hero && hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      hero.style.setProperty('--px', x.toFixed(3)); hero.style.setProperty('--py', y.toFixed(3));
    }, { passive: true });
  }

  function refresh(root = document) {
    if (reduced) return;
    $$('.sec-head h2, #savollar h2, #jadval h2, #aloqa h2, .cta-band h2, blockquote, .pp-in h3', root).forEach(split);
    // clip-path hides the target from IntersectionObserver in Chromium, so we watch the (unclipped) parent
    $$('.tile, .trainer, .nw .ph, .photo-stack img, .progress-promo, .ba, .map', root).forEach((el, i) => {
      if (el.classList.contains('curtain')) return;
      el.classList.add('curtain'); el.style.transitionDelay = (i % 4) * 90 + 'ms';
      const p = el.parentElement; if (p && !p._cw) { p._cw = 1; curtainIO.observe(p); }
    });
    $$('[data-price], .plan, .promo, .feat', root).forEach((el) => { if (!el.dataset.mseen) { el.dataset.mseen = 1; seen.observe(el); } });
  }
  window.PGMotion = { refresh };
  if (reduced) document.documentElement.classList.add('reduced');
  refresh();
})();
