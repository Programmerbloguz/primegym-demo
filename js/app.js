/* PRIME GYM — sayt va shaxsiy kabinet */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
const num = (n) => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fmtDate = (s) => (s ? s.split('-').reverse().join('.') : '');
const fmtTs = (t) => new Date(t).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fmtPhone = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : p; };
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const tashkent = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
const todayStr = () => { const d = tashkent(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let PUB = null, ME = null, token = store.get('pg_token');
let cart = {}; try { cart = JSON.parse(store.get('pg_cart') || '{}'); } catch {}

async function api(url, opt = {}) {
  const headers = opt.body instanceof FormData ? {} : { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await fetch(url, { method: opt.method || (opt.body ? 'POST' : 'GET'), headers, body: opt.body instanceof FormData ? opt.body : opt.body ? JSON.stringify(opt.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && token) logout(true);
  if (!r.ok) throw new Error(j.error || 'Xatolik yuz berdi');
  return j;
}
function toast(t, bad) { const el = $('#toast'); el.textContent = t; el.className = 'toast show' + (bad ? ' bad' : ''); clearTimeout(el._t); el._t = setTimeout(() => (el.className = 'toast'), 3400); }
function modal(html, wide) { $('#modalBody').innerHTML = html; $('.modal-box').classList.toggle('wide', !!wide); $('#modal').classList.add('open'); document.body.classList.add('lock'); }
function closeModal() { $('#modal').classList.remove('open'); document.body.classList.remove('lock'); clearInterval(linkPoll); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
function confetti(n = 90) {
  if (reduced) return;
  const box = $('#confetti'); const colors = ['#C5A467', '#D6B679', '#F3F1ED', '#8E8D92', '#B39256'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
    c.style.animationDuration = 1.8 + Math.random() * 1.8 + 's'; c.style.animationDelay = Math.random() * .4 + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(c); setTimeout(() => c.remove(), 4200);
  }
}

/* ---------- Loader, nav, kursor, reveal ---------- */
addEventListener('load', () => setTimeout(() => { $('#loader').classList.add('done'); document.body.classList.add('ready'); }, 350));
setTimeout(() => { $('#loader').classList.add('done'); document.body.classList.add('ready'); }, 2500);
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
const observe = (root = document) => $$('.reveal:not(.in)', root).forEach((el) => io.observe(el));
observe();
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const y = scrollY, h = document.documentElement;
    $('#nav').classList.toggle('solid', y > 30);
    $('#topline').style.width = (y / (h.scrollHeight - innerHeight)) * 100 + '%';
    if (!reduced) {
      const hi = $('#heroImg'); if (hi && y < innerHeight) hi.style.translate = `0 ${y * .25}px`;
      $$('.parallax').forEach((im) => { const r = im.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) im.style.translate = `0 ${(r.top - innerHeight / 2) * -.15}px`; });
    }
    // faol bo'lim
    let cur = ''; $$('#site section[id]').forEach((s) => { if (s.getBoundingClientRect().top < 140) cur = s.id; });
    $$('.links a').forEach((a) => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
    ticking = false;
  });
}, { passive: true });
const cursor = $('#cursor');
addEventListener('pointermove', (e) => { cursor.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
function magnets() {
  if (reduced || !matchMedia('(hover:hover)').matches) return;
  $$('.magnet').forEach((b) => {
    b.onpointermove = (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; };
    b.onpointerleave = () => (b.style.transform = '');
  });
}
magnets();
$('#burger').onclick = () => { $('#links').classList.toggle('open'); $('#burger').classList.toggle('x'); };
$$('.links a').forEach((a) => a.addEventListener('click', () => { $('#links').classList.remove('open'); $('#burger').classList.remove('x'); showSite(); }));
$('#brandLink').onclick = (e) => { e.preventDefault(); showSite(); scrollTo({ top: 0 }); };
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]');
  if (o) { e.preventDefault(); if (o.dataset.open === 'register') openRegister(); if (o.dataset.open === 'login') openLogin(); }
});
$('#accBtn').onclick = () => (ME ? showCabinet() : openLogin());
$('#year').textContent = new Date().getFullYear();
function countUp(el, to, dur = 1600) {
  const m = String(to).match(/^([\d\s]+)(.*)$/); if (!m || reduced) { el.textContent = to; return; }
  const target = +m[1].replace(/\s/g, ''), suf = m[2]; const t0 = performance.now();
  const step = (t) => { const p = Math.min(1, (t - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - p, 3))); el.textContent = num(v) + suf; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- Ochiq sahifa ---------- */
const CAT = { all: 'Hammasi', gym: 'Zal', women: 'Ayollar', pool: 'Basseyn', combo: 'Setlar 🔥', personal: 'Shaxsiy murabbiy' };
const PROD_EMOJI = { Protein: '🥛', Gainer: '💪', Kreatin: '⚡', Aminokislota: '🧬', Energiya: '🔋', Vitamin: '💊', Snek: '🍫', Aksessuar: '🥤', Ichimlik: '💧' };
const NEWS_IMG = ['/primegym-demo/img/photo/hero.webp', '/primegym-demo/img/photo/women.webp', '/primegym-demo/img/photo/pool.webp', '/primegym-demo/img/photo/cardio.webp', '/primegym-demo/img/photo/barbell.webp'];
let planCat = 'all', prodCat = 'Hammasi';
const hm = (s) => { const m = String(s).match(/(\d{1,2}):(\d{2})/g) || []; return m.map((x) => { const [h, mm] = x.split(':'); return +h * 60 + +mm; }); };

function renderPublic() {
  const g = PUB.gym;
  const st = g.stats || {};
  $('#heroStats').innerHTML = [[st.members, "A'zolar"], [st.trainers, 'Murabbiylar'], [st.equipment, 'Trenajyorlar']].filter((x) => x[0]).map(([v, l]) => `<div><b data-count="${esc(v)}">0</b><span>${l}</span></div>`).join('');
  setTimeout(() => $$('[data-count]').forEach((el) => countUp(el, el.dataset.count)), 900);
  if (g.heroImage) $('#heroImg').src = g.heroImage;
  const words = ["No pain no gain", 'Kuchli tana', "Sog'lom hayot", 'Natija sari', 'No excuses', 'PRIME GYM', 'Be stronger', 'Marhamat'];
  const row = words.map((w) => `<span>${w}</span>`).join('');
  $('#ticker').innerHTML = row + row;
  $('#liveVisits').textContent = PUB.live.todayVisits ? PUB.live.todayVisits + ' kishi' : 'Siz birinchi bo‘ling';
  updateClock();
  $('#womenHours').textContent = g.womenHours; $('#menHours').textContent = g.menHours;
  $('#cAddress').textContent = g.address;
  $('#cPhone').textContent = fmtPhone(g.phone); $('#cPhone').href = 'tel:' + g.phone;
  $('#cHours').textContent = `${g.hoursText} · Ayollar: ${g.womenHours}`;
  $('#cInsta').textContent = '@' + g.instagram; $('#cInsta').href = 'https://instagram.com/' + g.instagram;
  if (PUB.bot) { $('#cBot').textContent = '@' + PUB.bot; $('#cBot').href = 'https://t.me/' + PUB.bot; $('#fabTg').href = 'https://t.me/' + PUB.bot; $('#fabTg').classList.remove('hidden'); }
  const q = g.lat && g.lng ? `${g.lat},${g.lng}` : encodeURIComponent(g.mapQuery || g.address);
  $('#map').innerHTML = `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Xarita" src="https://maps.google.com/maps?q=${q}&z=16&output=embed"></iframe>`;
  // jadval chizig'i (06:00 – 24:00)
  const [w0, w1] = hm(g.womenHours), [m0, m1] = hm(g.menHours);
  const pos = (mins) => Math.max(0, Math.min(100, ((mins - 360) / (1440 - 360)) * 100));
  if (w1) Object.assign($('.seg-w').style, { left: pos(w0) + '%', width: pos(w1) - pos(w0) + '%' });
  if (m1) Object.assign($('.seg-m').style, { left: pos(m0) + '%', width: pos(m1) - pos(m0) + '%' });
  const cats = ['all', ...new Set(PUB.plans.map((p) => p.category))];
  $('#planTabs').innerHTML = cats.map((c) => `<button data-c="${c}" class="${c === planCat ? 'on' : ''}">${CAT[c] || c}</button>`).join('');
  $$('#planTabs button').forEach((b) => (b.onclick = () => { planCat = b.dataset.c; renderPublic(); }));
  $$('.tile[data-cat]').forEach((t) => (t.onclick = () => { planCat = PUB.plans.some((p) => p.category === t.dataset.cat) ? t.dataset.cat : 'all'; renderPublic(); }));
  renderPlans(); renderProducts(); renderTrainers(); renderNews(); renderTransform();
  renderPromo(); renderProof(); renderMcta();
  observe(); magnets();
  window.PGMotion && PGMotion.refresh();
}
function updateClock() {
  if (!PUB) return;
  const g = PUB.gym, d = tashkent(), cur = d.getHours() * 60 + d.getMinutes();
  const [o, c] = hm(g.hoursText);
  const open = o === undefined ? true : o < c ? cur >= o && cur < c : cur >= o || cur < c;
  const chip = $('.live-chip'); chip.classList.toggle('off', !open);
  $('#openText').textContent = open ? 'Hozir ochiq' : 'Hozir yopiq';
  $('#heroHours').textContent = g.hoursText.replace(/^Har kuni\s*/, '');
  const [w0, w1] = hm(g.womenHours);
  const women = w1 && cur >= w0 && cur < w1;
  $('#nowWho').textContent = !open ? 'Ertaga kutamiz' : women ? '👩 Ayollar vaqti' : '👨 Erkaklar vaqti';
  $('#nowWhoSub').textContent = !open ? 'zal yopiq' : women ? `${g.womenHours} gacha` : 'hozir zalda';
  $('#nowMark').style.left = Math.max(0, Math.min(100, ((cur - 360) / 1080) * 100)) + '%';
}
setInterval(updateClock, 60000);

/* Narx psixologiyasi — faqat haqiqiy raqamlar:
   1) admin kiritgan eski narx chiziladi; 2) eski narx yo'q bo'lsa — bir martalik kirishlar yig'indisi bilan solishtiriladi;
   3) bitta mashg'ulot / kunlik narx; 4) tejaladigan summa. */
function visitsOf(p) { return p.visits || (p.schedule === 'daily' ? p.durationDays : p.schedule === 'every_other' ? Math.round(p.durationDays / 7 * 3) : 0); }
function planMath(p) {
  const single = PUB.plans.find((x) => x.schedule === 'single' && x.category === 'gym' && x.price);
  const v = visitsOf(p);
  let anchor = 0, anchorTxt = '';
  if (p.oldPrice > p.price) { anchor = p.oldPrice; anchorTxt = 'odatiy narx'; }
  else if (single && single.id !== p.id && v > 1 && ['gym', 'women'].includes(p.category) && single.price * v > p.price) { anchor = single.price * v; anchorTxt = `${v} ta bir martalik kirish`; }
  const save = anchor ? anchor - p.price : 0;
  return { anchor, anchorTxt, save, pct: anchor ? Math.round((save / anchor) * 100) : 0, perVisit: v > 1 ? Math.round(p.price / v) : 0, perDay: p.durationDays > 1 ? Math.round(p.price / p.durationDays) : 0 };
}
function planCard(p, i) {
  const per = p.durationDays > 1 ? `/ ${p.durationDays} kun` : '/ kirish';
  const k = planMath(p);
  const pop = p.popular;
  return `<div class="plan ${pop ? 'pop' : ''} reveal" style="--d:${(i % 4) * 0.08}s" data-tilt>${pop ? '<div class="ribbon">★ Eng ko‘p tanlanadi</div>' : ''}<div class="plan-in" data-spot>
    <div class="badges">${p.oldPrice > p.price && k.pct >= 5 ? `<span class="b-sale">−${k.pct}%</span>` : ''}</div>
    <div class="cat">${p.gender === 'female' ? '👩 Faqat ayollar' : CAT[p.category] || ''}</div>
    <h3>${esc(p.name)}</h3>
    <div class="old">${k.anchor ? `<s class="strike">${num(k.anchor)} so'm</s><span>${esc(k.anchorTxt)}</span>` : ''}</div>
    <div class="price"><span data-price="${p.price}">${num(p.price)}</span><small>so'm ${per}</small></div>
    ${k.perVisit || k.perDay ? `<div class="unit">${k.perVisit ? `1 mashg'ulot ≈ <b>${num(k.perVisit)} so'm</b>` : `kuniga atigi <b>${num(k.perDay)} so'm</b>`}</div>` : '<div class="unit">Sinab ko‘rish uchun ideal</div>'}
    ${k.save >= 1000 ? `<div class="save">${p.oldPrice > p.price ? 'Tejaysiz' : 'Foyda'}: <b>${num(k.save)} so'm</b></div>` : ''}
    <ul>${(p.features || []).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
    <button class="btn ${pop ? 'btn-gold shine' : 'btn-line'} block" data-buy="${p.id}">${pop ? 'Hozir boshlash' : 'Tanlash'} <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    <div class="trust">Naqd · Karta · Click · Payme — onlayn yoki zalda</div>
  </div></div>`;
}
/* Aksiya taymeri */
let promoTimer = 0;
function renderPromo() {
  const p = PUB.promo, box = $('#promo');
  clearInterval(promoTimer);
  if (!p) return box.classList.add('hidden');
  const end = new Date(p.endsAt + 'T23:59:59+05:00').getTime();
  if (end < Date.now()) return box.classList.add('hidden');
  box.classList.remove('hidden');
  $('#promoTitle').textContent = p.title; $('#promoText').textContent = p.text || '';
  const tick = () => {
    let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const u = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const [key, val] of Object.entries(u)) { const el = $(`#promoCd [data-u="${key}"]`); const t = String(val).padStart(2, '0'); if (el.textContent !== t) { el.textContent = t; el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); } }
    if (!s) clearInterval(promoTimer);
  };
  tick(); promoTimer = setInterval(tick, 1000);
}
function renderProof() {
  const L = PUB.live || {}, box = $('#proof'), items = [];
  if (L.weekSold >= 3) items.push(`🔥 Shu hafta <b>${L.weekSold} kishi</b> abonement oldi`);
  if (L.weekNew >= 3) items.push(`👥 Shu hafta <b>${L.weekNew} ta</b> yangi a'zo`);
  if (L.todayVisits >= 3) items.push(`🏋️ Bugun <b>${L.todayVisits} kishi</b> mashq qildi`);
  if (L.rating) items.push(`★ A'zolar bahosi <b>${L.rating} / 5</b>`);
  box.innerHTML = items.map((t) => `<span>${t}</span>`).join('');
  box.classList.toggle('hidden', !items.length);
}
function renderMcta() {
  const prices = PUB.plans.filter((p) => p.price).map((p) => p.price);
  if (!prices.length) return;
  $('#mctaSmall').textContent = PUB.promo ? '🔥 ' + PUB.promo.title : 'Abonementlar';
  $('#mctaPrice').textContent = `${num(Math.min(...prices))} so'mdan`;
}
function renderPlans() {
  const list = PUB.plans.filter((p) => planCat === 'all' || p.category === planCat);
  $('#plans').innerHTML = list.map(planCard).join('') || '<div class="empty">Hozircha yo‘q</div>';
  $$('[data-buy]').forEach((b) => (b.onclick = () => openBuy(b.dataset.buy)));
  observe($('#plans'));
  window.PGMotion && PGMotion.refresh($('#plans'));
}
function renderTrainers() {
  $('#trainers').innerHTML = PUB.trainers.map((t, i) => `<div class="trainer reveal" style="--d:${i * .08}s"><img src="${esc(t.photo || (t.gender === 'female' ? '/primegym-demo/img/photo/coach-female.webp' : '/primegym-demo/img/photo/trainer.webp'))}" alt="" loading="lazy"><div class="t-in"><h3>${esc(t.name)}</h3><div class="sp">${esc(t.specialty)}${t.experience ? ' · ' + esc(t.experience) : ''}</div><p>${esc(t.bio)}</p></div></div>`).join('');
  $('#murabbiylar').classList.toggle('hidden', !PUB.trainers.length);
}
function prodImg(p) {
  if (p.image) return `<img src="${esc(p.image)}" alt="" loading="lazy">`;
  if (['Protein', 'Gainer'].includes(p.category)) return '<img src="/primegym-demo/img/photo/protein.webp" alt="" loading="lazy">';
  return `<span class="emo">${PROD_EMOJI[p.category] || '🥤'}</span>`;
}
function renderProducts() {
  const cats = ['Hammasi', ...new Set(PUB.products.map((p) => p.category))];
  $('#prodCats').innerHTML = cats.map((c) => `<button class="${c === prodCat ? 'on' : ''}">${esc(c)}</button>`).join('');
  $$('#prodCats button').forEach((b) => (b.onclick = () => { prodCat = b.textContent; renderProducts(); }));
  const list = PUB.products.filter((p) => prodCat === 'Hammasi' || p.category === prodCat);
  $('#products').innerHTML = list.map((p) => {
    const q = cart[p.id] || 0;
    return `<div class="prod"><div class="ph">${prodImg(p)}${p.oldPrice > p.price ? `<span class="sale">−${Math.round((1 - p.price / p.oldPrice) * 100)}%</span>` : ''}${p.inStock ? '' : '<div class="out">Tugagan</div>'}</div>
      <div class="b"><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3><p>${esc(p.description)}${p.flavors ? `<br><i>Ta'mlar: ${esc(p.flavors)}</i>` : ''}</p>
      <div class="pr"><div>${p.oldPrice > p.price ? `<s>${money(p.oldPrice)}</s>` : ''}<b>${money(p.price)}</b></div>
      ${!p.inStock ? '' : q ? `<div class="qty"><button data-dec="${p.id}" aria-label="Kamaytirish">−</button><span>${q}</span><button data-inc="${p.id}" aria-label="Ko‘paytirish">+</button></div>` : `<button class="add" data-inc="${p.id}" aria-label="Savatga">+</button>`}</div></div></div>`;
  }).join('');
  $$('[data-inc]').forEach((b) => (b.onclick = () => { cart[b.dataset.inc] = (cart[b.dataset.inc] || 0) + 1; saveCart(); }));
  $$('[data-dec]').forEach((b) => (b.onclick = () => { cart[b.dataset.dec]--; if (cart[b.dataset.dec] <= 0) delete cart[b.dataset.dec]; saveCart(); }));
}
function saveCart() {
  store.set('pg_cart', JSON.stringify(cart));
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  $('#cartCount').textContent = n; $('#cartBtn').classList.toggle('hidden', !n);
  if (PUB) renderProducts();
}
$('#cartBtn').onclick = () => openCart();
function renderNews() {
  $('#news').innerHTML = PUB.news.map((n, i) => `<article class="nw reveal" style="--d:${(i % 3) * .08}s" data-n="${i}"><div class="ph"><img src="${esc(n.image || NEWS_IMG[i % NEWS_IMG.length])}" alt="" loading="lazy">${n.pinned ? '<span class="pin">📌 Muhim</span>' : ''}</div><div class="b"><time>${new Date(n.createdAt).toLocaleDateString('ru-RU')}</time><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div></article>`).join('') || '<div class="empty">Hozircha yangilik yo‘q</div>';
  $$('.nw').forEach((el) => (el.onclick = () => { const i = +el.dataset.n, n = PUB.news[i]; modal(`<img src="${esc(n.image || NEWS_IMG[i % NEWS_IMG.length])}" style="border-radius:18px;margin-bottom:18px;width:100%;aspect-ratio:16/9;object-fit:cover"><h3>${esc(n.title)}</h3><p class="sub">${new Date(n.createdAt).toLocaleDateString('ru-RU')}</p><p style="white-space:pre-line;color:#cfcfd8">${esc(n.text)}</p>`, true); }));
}
function baSlider(el) {
  const set = (x) => { const r = el.getBoundingClientRect(); el.style.setProperty('--p', Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)) + '%'); };
  let drag = false;
  el.onpointerdown = (e) => { drag = true; el.setPointerCapture(e.pointerId); set(e.clientX); };
  el.onpointermove = (e) => { if (drag || e.pointerType === 'mouse') set(e.clientX); };
  el.onpointerup = () => (drag = false);
}
function renderTransform() {
  const list = PUB.transformations || [];
  $('#transform').innerHTML = list.map((t) => `<div class="ba reveal"><img src="/api/progress-img/${t.before}" alt="Oldin"><img class="after" src="/api/progress-img/${t.after}" alt="Keyin"><div class="handle"></div><span class="lab l1">OLDIN</span><span class="lab l2">KEYIN</span><div class="cap"><b>${esc(t.name)}</b><span>${t.diff ? (t.diff > 0 ? '+' : '') + t.diff + ' kg · ' : ''}${t.days} kunda</span></div></div>`).join('');
  $$('.ba').forEach(baSlider);
}

/* ---------- Kalkulyator ---------- */
let cg = 'm';
function calc() {
  const h = +$('#cH').value, w = +$('#cW').value, a = +$('#cA').value;
  $('#cHv').textContent = h; $('#cWv').textContent = w; $('#cAv').textContent = a;
  const bmi = w / ((h / 100) ** 2);
  const bmr = 10 * w + 6.25 * h - 5 * a + (cg === 'm' ? 5 : -161);
  const kcal = Math.round((bmr * 1.55) / 10) * 10;
  let t, adv;
  if (bmi < 18.5) { t = 'Vazn kam'; adv = "Mushak yig'ish"; } else if (bmi < 25) { t = 'Normal ✓'; adv = 'Shaklni saqlash'; } else if (bmi < 30) { t = 'Ortiqcha vazn'; adv = "Vazn yo'qotish"; } else { t = 'Semizlik'; adv = 'Murabbiy bilan'; }
  $('#bmi').textContent = bmi.toFixed(1); $('#bmiTxt').textContent = t; $('#advice').textContent = adv;
  $('#kcal').textContent = num(kcal) + ' kkal';
  const ang = (Math.max(15, Math.min(40, bmi)) - 15) / 25 * 180 - 90;
  $('#needle').style.transform = `rotate(${ang}deg)`;
}
['#cH', '#cW', '#cA'].forEach((s) => ($(s).oninput = calc));
$$('#cGender button').forEach((b) => (b.onclick = () => { cg = b.dataset.v; $$('#cGender button').forEach((x) => x.classList.toggle('on', x === b)); calc(); }));
$('#calcCta').onclick = () => { const bmi = +$('#bmi').textContent; planCat = cg === 'f' && PUB.plans.some((p) => p.category === 'women') ? 'women' : bmi >= 27 && PUB.plans.some((p) => p.category === 'personal') ? 'personal' : 'all'; renderPublic(); $('#narxlar').scrollIntoView({ behavior: 'smooth' }); };
calc();
$('#startProgress').onclick = () => { if (!ME) return openRegister(() => showCabinet('progress')); showCabinet('progress'); };

/* ---------- Fikr formasi ---------- */
let fbType = 'suggestion', fbRating = 0;
$$('#fbType button').forEach((b) => (b.onclick = () => { fbType = b.dataset.v; $$('#fbType button').forEach((x) => x.classList.toggle('on', x === b)); }));
$$('#fbStars b').forEach((b) => (b.onclick = () => { fbRating = +b.dataset.v; $$('#fbStars b').forEach((x) => x.classList.toggle('on', +x.dataset.v <= fbRating)); }));
$('#fbForm').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button.btn');
  btn.disabled = true;
  try {
    await api('/api/feedback', { body: { type: fbType, rating: fbRating, text: f.text.value, name: f.name.value, phone: f.phone.value, anonymous: f.anonymous.checked } });
    f.reset(); fbRating = 0; $$('#fbStars b').forEach((x) => x.classList.remove('on'));
    toast('🙏 Rahmat! Fikringiz rahbariyatga yetkazildi');
  } catch (er) { toast(er.message, true); }
  btn.disabled = false;
};

/* ---------- Ro'yxatdan o'tish / kirish ---------- */
let linkPoll = null;
function phoneMask(input) {
  input.addEventListener('input', () => {
    let d = input.value.replace(/\D/g, ''); if (d.startsWith('998')) d = d.slice(3); d = d.slice(0, 9);
    let o = '+998'; if (d.length) o += ' ' + d.slice(0, 2); if (d.length > 2) o += ' ' + d.slice(2, 5); if (d.length > 5) o += ' ' + d.slice(5, 7); if (d.length > 7) o += ' ' + d.slice(7, 9);
    input.value = o;
  });
  if (!input.value) input.value = '+998 ';
}
function openRegister(after) {
  const ref = new URLSearchParams(location.search).get('ref') || '';
  modal(`<div class="steps"><i class="on"></i><i></i><i></i></div>
    <h3>Ro'yxatdan o'tish</h3><p class="sub">1 daqiqa — va siz PRIME GYM oilasidasiz 💪</p>
    <form class="form" id="regForm">
      <div class="row2"><label class="f">Ism<input name="firstName" required autocomplete="given-name"></label><label class="f">Familiya<input name="lastName" required autocomplete="family-name"></label></div>
      <label class="f">Telefon raqam<input name="phone" inputmode="tel" required autocomplete="tel"></label>
      <div class="row2"><label class="f">Tug'ilgan sana<input type="date" name="birthDate" required max="${todayStr()}"></label>
      <label class="f">Jins<select name="gender"><option value="male">👨 Erkak</option><option value="female">👩 Ayol</option></select></label></div>
      <label class="f">Maqsadingiz<select name="goal"><option value="">Tanlang</option><option>Vazn yo'qotish</option><option>Mushak yig'ish</option><option>Kuch oshirish</option><option>Sog'lom turmush</option><option>Chidamlilik</option></select></label>
      <label class="f">Parol (kabinetga kirish uchun)<input type="password" name="password" required minlength="4" autocomplete="new-password"></label>
      <label class="f">Do'stingiz kodi (ixtiyoriy)<input name="ref" value="${esc(ref)}" placeholder="PG0001"></label>
      <div class="err" id="regErr"></div>
      <button class="btn btn-gold block lg">Davom etish →</button>
      <p class="muted center" style="font-size:14px">Hisobingiz bormi? <a href="#" id="toLog" style="color:var(--gold)">Kirish</a></p>
    </form>`);
  phoneMask($('#regForm [name=phone]'));
  $('#toLog').onclick = (e) => { e.preventDefault(); openLogin(after); };
  $('#regForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const btn = e.target.querySelector('button'); btn.disabled = true; $('#regErr').textContent = '';
    try {
      const r = await api('/api/member/register', { body: f });
      token = r.token; store.set('pg_token', token);
      await loadMe();
      telegramStep(r.linkUrl, after);
    } catch (er) { $('#regErr').textContent = er.message; btn.disabled = false; }
  };
}
function telegramStep(url, after) {
  modal(`<div class="steps"><i class="on"></i><i class="on"></i><i></i></div>
    <div class="center"><div class="big-ic tg">✈️</div>
    <h3 style="padding:0">Oxirgi qadam: Telegram bot</h3>
    <p class="sub">Mashg'ulot kunlari, to'lov sanasi va chegirmalar haqida eslatmalar <b>botga</b> keladi. Botni ochib <b>«START»</b> tugmasini bosing — bu majburiy qadam.</p>
    ${url ? `<a class="btn btn-tg block lg" href="${esc(url)}" target="_blank" rel="noopener">✈️ Botni ochish va START bosish</a>` : '<div class="info-box">Bot hali sozlanmagan. Administrator bilan bog‘laning.</div>'}
    <div class="wait"><span class="spin"></span> Botga ulanishingiz kutilmoqda...</div>
    <button class="btn btn-glass block mt" id="skipTg" style="font-size:13px">Keyinroq ulanaman</button></div>`);
  $('#skipTg').onclick = () => { closeModal(); after ? after() : showCabinet(); };
  clearInterval(linkPoll);
  linkPoll = setInterval(async () => {
    try {
      await loadMe(true);
      if (ME && ME.member.telegramLinked) {
        clearInterval(linkPoll); confetti();
        modal(`<div class="steps"><i class="on"></i><i class="on"></i><i class="on"></i></div><div class="center"><div class="big-ic">🏆</div><h3 style="padding:0">Tayyor, ${esc(ME.member.firstName)}!</h3><p class="sub">Siz PRIME GYM a'zosisiz. A'zolik kodingiz: <b style="color:var(--gold)">${ME.member.code}</b></p><button class="btn btn-gold block lg" id="goCab">Shaxsiy kabinetga o'tish →</button></div>`);
        $('#goCab').onclick = () => { closeModal(); after ? after() : showCabinet(); };
      }
    } catch {}
  }, 3000);
}
function openLogin(after) {
  modal(`<h3>Xush kelibsiz</h3><p class="sub">Shaxsiy kabinetingizga kiring</p>
    <form class="form" id="loginForm">
      <label class="f">Telefon raqam<input name="phone" inputmode="tel" required autocomplete="tel"></label>
      <label class="f">Parol<input type="password" name="password" required autocomplete="current-password"></label>
      <div class="err" id="logErr"></div>
      <button class="btn btn-gold block lg">Kirish</button>
      <p class="muted center" style="font-size:14px">Hali a'zo emasmisiz? <a href="#" id="toReg" style="color:var(--gold)">Ro'yxatdan o'tish</a></p>
      <p class="muted center" style="font-size:12px">Parolni unutdingizmi? Administrator: ${esc(fmtPhone(PUB ? PUB.gym.phone : ''))}</p>
    </form>`);
  phoneMask($('#loginForm [name=phone]'));
  $('#toReg').onclick = (e) => { e.preventDefault(); openRegister(after); };
  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const r = await api('/api/member/login', { body: Object.fromEntries(new FormData(e.target)) });
      token = r.token; store.set('pg_token', token);
      await loadMe(); closeModal(); toast(`Xush kelibsiz, ${ME.member.firstName}! 💪`);
      after ? after() : showCabinet();
    } catch (er) { $('#logErr').textContent = er.message; }
  };
}
function logout(silent) { token = null; ME = null; store.set('pg_token', null); updateAcc(); showSite(); if (!silent) toast('Hisobdan chiqdingiz'); }
function updateAcc() { $('#accBtn').textContent = ME ? ME.member.firstName : 'Kirish'; $$('.guest-only').forEach((el) => el.classList.toggle('hidden', !!ME)); }
async function loadMe(quiet) { if (!token) return; try { ME = await api('/api/member/me'); updateAcc(); } catch (e) { if (!quiet) console.warn(e); } }

/* ---------- Abonement sotib olish ---------- */
const MICON = { cash: '💵', card: '💳', click: '🔵', payme: '🟢', transfer: '🏦' };
function payOptions(name, methods) {
  return `<div class="pay-opts">${Object.entries(PUB.methods).filter(([k]) => methods[k]).map(([k, v], i) => `<label><input type="radio" name="${name}" value="${k}" ${i === 0 ? 'checked' : ''}> ${MICON[k]} ${esc(k === 'cash' ? 'Naqd (zalda)' : k === 'card' ? 'Plastik (zalda)' : v)}</label>`).join('')}</div>`;
}
function payInfo(method) {
  const p = PUB.payments;
  const card = p.cardNumber ? `<br>yoki kartaga: <b>${esc(p.cardNumber)}</b> (${esc(p.cardHolder)})` : '';
  if (method === 'click') return `<div class="info-box">🔵 Click orqali to'lang${p.clickLink ? `: <a href="${esc(p.clickLink)}" target="_blank" rel="noopener">to'lov havolasi</a>` : ''}${card}. Chek rasmini yuklang — administrator tasdiqlaydi.</div>`;
  if (method === 'payme') return `<div class="info-box">🟢 Payme orqali to'lang${p.paymeLink ? `: <a href="${esc(p.paymeLink)}" target="_blank" rel="noopener">to'lov havolasi</a>` : ''}${card}. Chek rasmini yuklang.</div>`;
  if (method === 'transfer') return `<div class="info-box">🏦 Kartaga o'tkazing: <b>${esc(p.cardNumber || 'administratordan so‘rang')}</b>${p.cardHolder ? ` (${esc(p.cardHolder)})` : ''}. So'ng chek rasmini yuklang.</div>`;
  return `<div class="info-box">Abonement band qilinadi. Zalga kelib administratorga to'laysiz — to'lovdan so'ng faollashadi.</div>`;
}
function openBuy(planId) {
  if (!ME) return openLogin(() => openBuy(planId));
  const p = PUB.plans.find((x) => x.id === planId);
  if (!p) return;
  if (p.gender === 'female' && ME.member.gender !== 'female') return toast('Bu abonement faqat ayollar uchun', true);
  let discount = 0, promo = '';
  const render = () => {
    $('#buySum').innerHTML = `<div class="sumline"><span>${esc(p.name)}</span><b>${money(p.price)}</b></div>${discount ? `<div class="sumline" style="color:var(--green)"><span>Promokod ${esc(promo)}</span><b>−${money(discount)}</b></div>` : ''}<div class="sumline total"><span>Jami</span><span class="gold-text">${money(p.price - discount)}</span></div>`;
  };
  modal(`<h3>${esc(p.name)}</h3><p class="sub">${p.durationDays > 1 ? p.durationDays + ' kunlik abonement' : 'Bir martalik kirish'}${ME.member.sub && ['active', 'frozen'].includes(ME.member.sub.status) ? ` · joriy abonement tugagach (${fmtDate(ME.member.sub.endDate)}) boshlanadi` : ''}</p>
    <form class="form" id="buyForm">
      ${p.schedule === 'every_other' ? `<label class="f">Mashg'ulot kunlari<div class="seg" id="daysSeg"><button type="button" class="on" data-v="odd">Du · Chor · Ju</button><button type="button" data-v="even">Se · Pa · Sha</button></div></label>` : ''}
      <label class="f">To'lov usuli</label>${payOptions('method', PUB.payments.methods)}
      <div id="payInfo"></div>
      <label class="f hidden" id="rcWrap">Chek rasmi<input type="file" name="receipt" accept="image/*"></label>
      <div class="row2" style="grid-template-columns:1fr auto"><input name="promo" placeholder="Promokod"><button type="button" class="btn btn-glass" id="promoBtn">Qo'llash</button></div>
      <div id="buySum"></div><div class="err" id="buyErr"></div>
      <button class="btn btn-gold block lg">Tasdiqlash</button>
    </form>`);
  let days = 'odd';
  $$('#daysSeg button').forEach((b) => (b.onclick = () => { days = b.dataset.v; $$('#daysSeg button').forEach((x) => x.classList.toggle('on', x === b)); }));
  const onMethod = () => { const m = $('#buyForm [name=method]:checked').value; $('#payInfo').innerHTML = payInfo(m); $('#rcWrap').classList.toggle('hidden', !['click', 'payme', 'transfer'].includes(m)); };
  $$('#buyForm [name=method]').forEach((r) => (r.onchange = onMethod)); onMethod(); render();
  $('#promoBtn').onclick = async () => { try { const r = await api('/api/member/promo', { body: { code: $('#buyForm [name=promo]').value, scope: 'plans', amount: p.price } }); discount = r.discount; promo = r.code; render(); toast('✅ Promokod qo‘llandi'); } catch (e) { toast(e.message, true); } };
  $('#buyForm').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(), m = $('#buyForm [name=method]:checked').value;
    fd.append('planId', p.id); fd.append('method', m); fd.append('days', days); if (promo) fd.append('promoCode', promo);
    const file = $('#buyForm [name=receipt]').files[0];
    if (['click', 'payme', 'transfer'].includes(m) && !file) return ($('#buyErr').textContent = 'Chek rasmini yuklang');
    if (file) fd.append('receipt', file);
    const btn = e.target.querySelector('button.btn-gold'); btn.disabled = true;
    try {
      await api('/api/member/buy', { body: fd }); await loadMe(); confetti();
      modal(`<div class="center"><div class="big-ic">✅</div><h3 style="padding:0">So'rov qabul qilindi!</h3><p class="sub">${m === 'cash' || m === 'card' ? 'Zalga kelib administratorga to‘lang — abonementingiz darhol faollashadi.' : 'Administrator to‘lovni tekshirib tasdiqlaydi. Tasdiqlangach Telegram va SMS orqali xabar olasiz.'}</p><button class="btn btn-gold block" id="goCab">Kabinetga o'tish</button></div>`);
      $('#goCab').onclick = () => { closeModal(); showCabinet(); };
    } catch (er) { $('#buyErr').textContent = er.message; btn.disabled = false; }
  };
}

/* ---------- Savat ---------- */
function openCart() {
  const items = Object.entries(cart).map(([id, q]) => ({ p: PUB.products.find((x) => x.id === id), q })).filter((x) => x.p);
  if (!items.length) return toast('Savat bo‘sh');
  let discount = 0, promo = '';
  const sub = items.reduce((a, x) => a + x.p.price * x.q, 0);
  modal(`<h3>Savat</h3><p class="sub">Buyurtma zalda tayyorlab qo'yiladi</p>
    <div class="list">${items.map((x) => `<div class="li"><div>${esc(x.p.name)}<small>${x.q} × ${money(x.p.price)}</small></div>${x.p.flavors ? `<select data-fl="${x.p.id}" style="width:auto;padding:7px 10px">${x.p.flavors.split(',').map((f) => `<option>${esc(f.trim())}</option>`).join('')}</select>` : ''}<b>${money(x.p.price * x.q)}</b></div>`).join('')}</div>
    <form class="form mt" id="cartForm">
      <label class="f">To'lov (zalda)</label>
      <div class="pay-opts"><label><input type="radio" name="method" value="cash" checked> 💵 Naqd</label><label><input type="radio" name="method" value="card"> 💳 Plastik</label><label><input type="radio" name="method" value="click"> 🔵 Click</label></div>
      <div class="row2" style="grid-template-columns:1fr auto"><input name="promo" placeholder="Promokod"><button type="button" class="btn btn-glass" id="cPromo">Qo'llash</button></div>
      <textarea name="comment" rows="2" placeholder="Izoh (ixtiyoriy)"></textarea>
      <div id="cSum"></div><div class="err" id="cErr"></div>
      <button class="btn btn-gold block lg">Buyurtma berish</button>
      <button type="button" class="btn btn-glass block" id="cClear">Savatni tozalash</button>
    </form>`);
  const rs = () => ($('#cSum').innerHTML = `${discount ? `<div class="sumline" style="color:var(--green)"><span>Promokod</span><b>−${money(discount)}</b></div>` : ''}<div class="sumline total"><span>Jami</span><span class="gold-text">${money(sub - discount)}</span></div>`);
  rs();
  $('#cClear').onclick = () => { cart = {}; saveCart(); closeModal(); };
  $('#cPromo').onclick = async () => { if (!ME) return openLogin(openCart); try { const r = await api('/api/member/promo', { body: { code: $('#cartForm [name=promo]').value, scope: 'products', amount: sub } }); discount = r.discount; promo = r.code; rs(); } catch (e) { toast(e.message, true); } };
  $('#cartForm').onsubmit = async (e) => {
    e.preventDefault();
    if (!ME) return openLogin(openCart);
    try {
      const r = await api('/api/member/order', { body: { items: items.map((x) => ({ id: x.p.id, qty: x.q, flavor: ($(`[data-fl="${x.p.id}"]`) || {}).value || '' })), method: $('#cartForm [name=method]:checked').value, promoCode: promo, comment: $('#cartForm [name=comment]').value } });
      cart = {}; saveCart(); await loadMe(); confetti(60);
      modal(`<div class="center"><div class="big-ic">🥤</div><h3 style="padding:0">Buyurtma #${r.order.no} qabul qilindi!</h3><p class="sub">Tayyor bo'lganda botga xabar keladi. Zalga kelganingizda administratordan oling.</p><button class="btn btn-gold block" data-close>Yaxshi</button></div>`);
    } catch (er) { $('#cErr').textContent = er.message; }
  };
}

/* ---------- Kabinet ---------- */
const STN = { active: 'FAOL', frozen: 'MUZLATILGAN', expired: 'TUGAGAN', none: "ABONEMENT YO'Q", pending: "TO'LOV KUTILMOQDA", upcoming: 'BOSHLANMAGAN' };
let cabTab = 'main', PROG = [];
function showSite() { $('#cabinet').classList.add('hidden'); $('#site').classList.remove('hidden'); if (location.hash === '#kabinet') history.replaceState(null, '', location.pathname + location.search); }
async function showCabinet(tab) {
  if (!ME) return openLogin(() => showCabinet(tab));
  if (tab) cabTab = tab;
  await loadMe(true);
  $('#site').classList.add('hidden'); $('#cabinet').classList.remove('hidden');
  if (location.hash !== '#kabinet') history.pushState(null, '', '#kabinet');
  scrollTo(0, 0);
  renderCabinet();
}
function ringSvg(pct) {
  const r = 54, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 130 130"><defs><linearGradient id="rg"><stop offset="0" stop-color="#D6B679"/><stop offset="1" stop-color="#B39256"/></linearGradient></defs><circle cx="65" cy="65" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="12"/><circle class="p" cx="65" cy="65" r="${r}" fill="none" stroke="url(#rg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - Math.max(0, Math.min(1, pct)))}"/></svg>`;
}
function calendar(visits) {
  const now = tashkent(); const y = now.getFullYear(), mo = now.getMonth();
  const first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate();
  const set = new Set(visits.map((v) => v.day)); const pad = (first.getDay() + 6) % 7;
  let h = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d) => `<span class="h">${d}</span>`).join('');
  for (let i = 0; i < pad; i++) h += '<span class="e"></span>';
  for (let d = 1; d <= days; d++) { const k = `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; h += `<span class="${set.has(k) ? 'v' : ''} ${d === now.getDate() ? 't' : ''}">${d}</span>`; }
  return `<div class="cal">${h}</div>`;
}
function renderCabinet() {
  const m = ME.member;
  const hr = tashkent().getHours();
  const greet = hr < 5 ? 'Xayrli tun' : hr < 11 ? 'Xayrli tong' : hr < 17 ? 'Xayrli kun' : 'Xayrli kech';
  $('#cabinet').innerHTML = `<div class="wrap">
    <div class="cab-head"><div class="avatar">${esc(m.firstName[0] || 'P')}${esc(m.lastName[0] || '')}</div><div><div class="hi">${greet} 👋</div><h1>${esc(m.firstName)} ${esc(m.lastName)}</h1><div class="code">${m.code} · ${fmtPhone(m.phone)}${m.age ? ' · ' + m.age + ' yosh' : ''}</div></div>
    <div class="act"><button class="btn btn-glass sm" id="toSite">← Saytga</button><button class="btn btn-glass sm" id="setBtn">Sozlamalar</button><button class="btn btn-glass sm" id="outBtn">Chiqish</button></div></div>
    ${!m.telegramLinked ? `<div class="alert tg"><span class="ai">✈️</span><div class="t"><b>Telegram botga ulaning — muhim!</b><span class="muted">Mashg'ulot va to'lov eslatmalari, abonement holati botga keladi.</span></div>${ME.linkUrl ? `<a class="btn btn-tg" href="${esc(ME.linkUrl)}" target="_blank" rel="noopener" id="tgLink">START bosish</a>` : ''}</div>` : ''}
    <div class="cab-tabs" id="cabTabs">${[['main', '🏠 Umumiy'], ['progress', "📸 O'zgarishim"], ['pays', "💳 To'lovlar"], ['orders', '🥤 Buyurtmalar']].map(([k, l]) => `<button data-t="${k}" class="${k === cabTab ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="cabBody"></div></div>`;
  $('#toSite').onclick = showSite;
  $('#outBtn').onclick = () => logout();
  $$('#cabTabs button').forEach((b) => (b.onclick = () => { cabTab = b.dataset.t; $$('#cabTabs button').forEach((x) => x.classList.toggle('on', x === b)); renderCabTab(); }));
  const tl = $('#tgLink'); if (tl) tl.addEventListener('click', () => { clearInterval(linkPoll); linkPoll = setInterval(async () => { await loadMe(true); if (ME.member.telegramLinked) { clearInterval(linkPoll); confetti(); renderCabinet(); toast('✅ Telegram botga ulandingiz!'); } }, 3000); });
  $('#setBtn').onclick = () => {
    modal(`<h3>Sozlamalar</h3><form class="form" id="pwForm"><label class="f">Eski parol<input type="password" name="oldPassword" required></label><label class="f">Yangi parol<input type="password" name="newPassword" minlength="4" required></label><div class="err" id="pwErr"></div><button class="btn btn-gold block">Parolni o'zgartirish</button></form>`);
    $('#pwForm').onsubmit = async (e) => { e.preventDefault(); try { await api('/api/member/profile', { body: Object.fromEntries(new FormData(e.target)) }); closeModal(); toast('✅ Parol o‘zgartirildi'); } catch (er) { $('#pwErr').textContent = er.message; } };
  };
  renderCabTab();
}
function renderCabTab() {
  const box = $('#cabBody');
  if (cabTab === 'progress') return renderProgress();
  const { member: m, subs, payments, visits, orders, feedback } = ME;
  if (cabTab === 'pays') {
    box.innerHTML = `<div class="box"><h3>💳 To'lovlar tarixi</h3><div class="list">${payments.map((p) => `<div class="li"><div>${money(p.amount)}<small>${fmtTs(p.createdAt)} · ${esc(PUB.methods[p.method])} · ${p.channel === 'online' ? 'onlayn' : 'zalda'}</small></div><span class="pill ${p.status === 'paid' ? 'g' : p.status === 'pending' ? 'y' : 'r'}">${p.status === 'paid' ? "To'langan" : p.status === 'pending' ? 'Kutilmoqda' : 'Rad etilgan'}</span></div>`).join('') || '<div class="empty">Hali to‘lov yo‘q</div>'}</div></div>
      ${subs.length ? `<div class="box mt"><h3>🏋️ Abonementlar tarixi</h3><div class="list">${subs.map((x) => `<div class="li"><div>${esc(x.planName)}<small>${fmtDate(x.startDate)} — ${fmtDate(x.endDate)}</small></div><span class="pill ${x.status === 'active' ? 'g' : x.status === 'expired' ? 'r' : 'y'}">${STN[x.status] || x.status}</span></div>`).join('')}</div></div>` : ''}`;
    return;
  }
  if (cabTab === 'orders') {
    box.innerHTML = `<div class="box"><h3>🥤 Buyurtmalarim <a href="#protein" style="color:var(--gold);font-size:13px" id="toShop">+ Yangi</a></h3><div class="list">${orders.map((o) => `<div class="li"><div>#${o.no} · ${money(o.total)}<small>${o.items.map((i) => esc(i.name) + ' ×' + i.qty).join(', ')}</small></div><span class="pill ${o.status === 'done' ? 'g' : o.status === 'ready' ? 'b' : o.status === 'canceled' ? 'r' : 'y'}">${{ new: 'Yangi', ready: 'Tayyor', done: 'Berildi', canceled: 'Bekor' }[o.status]}</span></div>`).join('') || '<div class="empty">Hali buyurtma yo‘q</div>'}</div></div>
      <div class="box mt"><h3>💬 Fikrlarim</h3><div class="list">${feedback.map((f) => `<div class="li" style="display:block"><div>${esc(f.text)}</div>${f.reply ? `<small style="color:var(--gold);margin-top:6px">↳ Javob: ${esc(f.reply)}</small>` : '<small>Ko‘rib chiqilmoqda</small>'}</div>`).join('') || '<div class="empty">Fikr qoldirish uchun saytdagi formadan foydalaning</div>'}</div><a href="#aloqa" class="btn btn-glass block mt" id="toFb">Taklif / shikoyat yozish</a></div>`;
    ['#toShop', '#toFb'].forEach((s) => { const el = $(s); if (el) el.addEventListener('click', showSite); });
    return;
  }
  const s = m.sub;
  const monthVisits = visits.filter((v) => v.day.slice(0, 7) === todayStr().slice(0, 7) && !v.repeat).length;
  const motiv = monthVisits >= 12 ? '🏆 Ajoyib! Siz bu oy chempionlar qatoridasiz!' : monthVisits >= 6 ? '🔥 Zo‘r ketyapsiz — to‘xtamang!' : monthVisits ? '💪 Yaxshi boshlanish! Har bir mashg‘ulot — natija.' : '🚀 Bu oy birinchi mashg‘ulotingizni boshlang!';
  let subHtml;
  if (s) {
    const pct = s.visitsLeft !== null ? s.visitsLeft / (s.visits || 1) : s.daysLeft / (s.durationDays || 30);
    subHtml = `<div class="subcard"><span class="st st-${s.status}">${STN[s.status]}</span>
      <h2>${esc(s.planName)}</h2><div class="muted">${fmtDate(s.startDate)} — ${fmtDate(s.endDate)}</div>
      <div class="ring">${ringSvg(pct)}<div><div class="num">${s.visitsLeft !== null ? s.visitsLeft : s.daysLeft}</div><div class="muted">${s.visitsLeft !== null ? "mashg'ulot qoldi" : 'kun qoldi'}</div></div></div>
      <div class="kv"><div><small>Kunlar</small><b>${esc(s.daysText)}</b></div><div><small>Tugash sanasi</small><b>${fmtDate(s.endDate)}</b></div>
      <div><small>To'langan</small><b>${money(s.paid)}</b></div><div><small>Qoldiq</small><b style="color:${s.due ? '#fb7185' : '#4ade80'}">${s.due ? money(s.due) : "Yo'q ✓"}</b></div></div>
      ${s.trainingToday ? '<div class="today-badge">🔥 BUGUN MASHG‘ULOT KUNINGIZ — KUTAMIZ!</div>' : ''}
      ${s.status === 'expired' || s.daysLeft <= 3 ? `<a href="#narxlar" class="btn btn-gold block mt" id="renew">Abonementni yangilash →</a>` : ''}</div>`;
  } else subHtml = `<div class="subcard"><span class="st st-none">${STN.none}</span><h2>Birinchi qadamni qo'ying!</h2><p class="muted">Abonement tanlang va natija sari yo'lni boshlang.</p><a href="#narxlar" class="btn btn-gold mt" id="renew">Abonement tanlash →</a></div>`;
  box.innerHTML = `
    ${s && s.status === 'pending' ? `<div class="alert warn"><span class="ai">⏳</span><div class="t"><b>To'lov tasdiqlanishi kutilmoqda</b><span class="muted">Administrator tekshirgach abonement faollashadi.</span></div></div>` : ''}
    ${m.debt > 0 ? `<div class="alert warn"><span class="ai">💳</span><div class="t"><b>To'lanmagan qoldiq: ${money(m.debt)}</b><span class="muted">Zalda administratorga to'lashingiz mumkin.</span></div></div>` : ''}
    <div class="cab-grid">
      <div>${subHtml}
        <div class="box mt"><h3>📅 Bu oydagi tashriflar <span class="pill y">${monthVisits} ta</span></h3>${calendar(visits)}<p class="muted mt" style="font-size:14px">${motiv}</p></div>
      </div>
      <div>
        <div class="mcard" id="mcard"><span class="chip"></span><div class="lg"><img src="/primegym-demo/img/logo.svg" alt="">PRIME GYM</div><div class="cd">${m.code}</div><div class="nm">${esc(m.firstName)} ${esc(m.lastName)}</div><small>Zalga kirishda kodni ayting</small></div>
        <div class="box mt"><h3>📸 O'zgarishim</h3><p class="muted" style="font-size:14px;margin-bottom:12px">Har oy rasm va vazningizni yuklang — natijangizni ko'rib turasiz.</p><button class="btn btn-gold block" id="goProg">Ochish →</button></div>
        <div class="box mt"><h3>🎁 Do'stingizni taklif qiling</h3><p class="muted" style="font-size:14px;margin-bottom:12px">Do'stingiz ro'yxatdan o'tishda kodingizni kiritsa va to'lov qilsa — sizga <b style="color:var(--gold)">${PUB.referralBonusDays} kun bonus!</b></p><div class="ref"><code>${m.code}</code><button class="btn btn-gold sm" id="shareRef">Ulashish</button></div></div>
      </div>
    </div>`;
  requestAnimationFrame(() => $$('.ring circle.p').forEach((c) => (c.style.strokeDashoffset = c.dataset.off)));
  const r = $('#renew'); if (r) r.addEventListener('click', showSite);
  $('#goProg').onclick = () => { cabTab = 'progress'; $$('#cabTabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === 'progress')); renderCabTab(); };
  const mc = $('#mcard');
  if (!reduced) { mc.onpointermove = (e) => { const b = mc.getBoundingClientRect(); mc.style.transform = `perspective(700px) rotateY(${((e.clientX - b.left) / b.width - .5) * 14}deg) rotateX(${-((e.clientY - b.top) / b.height - .5) * 14}deg)`; }; mc.onpointerleave = () => (mc.style.transform = ''); }
  $('#shareRef').onclick = async () => {
    const url = `${location.origin}/?ref=${m.code}`, text = `PRIME GYM Marhamat'ga men bilan qo'shil! 💪 Ro'yxatdan o'tishda mening kodim: ${m.code}`;
    try { if (navigator.share) await navigator.share({ title: 'PRIME GYM', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); toast('Havola nusxalandi'); } } catch {}
  };
}

/* ---------- O'zgarishim (progress) ---------- */
const pimg = (id) => `/api/progress-img/${id}?token=${encodeURIComponent(token)}`;
function lineChart(items) {
  const pts = items.filter((p) => p.weight);
  if (pts.length < 2) return '<div class="empty">Grafik uchun kamida 2 marta vazn kiriting</div>';
  const W = 640, H = 220, P = 34, ws = pts.map((p) => p.weight), mn = Math.min(...ws) - 1, mx = Math.max(...ws) + 1;
  const X = (i) => P + (i * (W - P * 2)) / (pts.length - 1), Y = (w) => H - P - ((w - mn) / (mx - mn)) * (H - P * 2);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i)},${Y(p.weight)}`).join('');
  return `<svg class="pg-chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C5A467" stop-opacity=".35"/><stop offset="1" stop-color="#C5A467" stop-opacity="0"/></linearGradient></defs>
    <path d="${d}L${X(pts.length - 1)},${H - P}L${X(0)},${H - P}Z" fill="url(#lg1)"/><path d="${d}" fill="none" stroke="#C5A467" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.weight)}" r="5" fill="#121214" stroke="#D6B679" stroke-width="3"/><text x="${X(i)}" y="${Y(p.weight) - 12}" fill="#fff" font-size="12" font-weight="700" text-anchor="middle">${p.weight}</text><text x="${X(i)}" y="${H - 10}" fill="#8E8D92" font-size="11" text-anchor="middle">${p.date.slice(8)}.${p.date.slice(5, 7)}</text>`).join('')}</svg>`;
}
async function renderProgress() {
  const box = $('#cabBody');
  box.innerHTML = '<div class="empty"><span class="spin" style="display:inline-block"></span></div>';
  try { PROG = (await api('/api/member/progress')).items; } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  const ws = PROG.filter((p) => p.weight);
  const first = ws[0], last = ws[ws.length - 1];
  const diff = first && last && ws.length > 1 ? Math.round((last.weight - first.weight) * 10) / 10 : null;
  const photos = PROG.filter((p) => p.hasPhoto);
  const pf = photos[0], pl = photos[photos.length - 1];
  const days = PROG.length > 1 ? Math.round((new Date(PROG[PROG.length - 1].date) - new Date(PROG[0].date)) / 86400000) : 0;
  box.innerHTML = `
    <div class="pg-top">
      <div class="pg-stat"><small>Boshlang'ich vazn</small><b>${first ? first.weight + ' kg' : '—'}</b></div>
      <div class="pg-stat"><small>Hozirgi vazn</small><b>${last ? last.weight + ' kg' : '—'}</b></div>
      <div class="pg-stat"><small>O'zgarish</small><b class="${diff < 0 ? 'down' : diff > 0 ? 'up' : ''}">${diff === null ? '—' : (diff > 0 ? '+' : '') + diff + ' kg'}</b></div>
      <div class="pg-stat"><small>Yo'l davomiyligi</small><b>${days} kun</b></div>
    </div>
    ${photos.length >= 2 ? `<div class="box" style="margin-bottom:18px"><h3>Oldin va hozir <span class="muted" style="font:500 13px Inter">Surib solishtiring</span></h3><div style="max-width:420px;margin:0 auto"><div class="ba" id="myBa"><img src="${pimg(pf.id)}" alt=""><img class="after" src="${pimg(pl.id)}" alt=""><div class="handle"></div><span class="lab l1">${fmtDate(pf.date)}</span><span class="lab l2">${fmtDate(pl.date)}</span></div></div></div>` : ''}
    <div class="box" style="margin-bottom:18px"><h3>📈 Vazn grafigi</h3>${lineChart(PROG)}</div>
    <div class="box"><h3>📸 Rasmlarim <span class="muted" style="font:500 13px Inter">Faqat sizga ko'rinadi</span></h3>
      <div class="pg-grid"><button class="pg-item pg-add" id="pgAdd"><span>＋</span>Yangi rasm</button>${PROG.slice().reverse().map((p) => `<div class="pg-item" data-pg="${p.id}">${p.hasPhoto ? `<img src="${pimg(p.id)}" alt="" loading="lazy">` : `<div class="noimg">${p.weight ? p.weight + ' kg' : '—'}</div>`}<div class="cap"><b>${p.weight ? p.weight + ' kg' : ''}</b> ${fmtDate(p.date)}${p.share ? (p.approved ? ' · 🌐' : ' · ⏳') : ''}</div></div>`).join('')}</div>
      ${!PROG.length ? `<p class="muted mt" style="font-size:14px">💡 Maslahat: har oy bir xil joyda, bir xil yorug'likda va bir xil pozada rasmga tushing — farq aniq ko'rinadi.</p>` : ''}
    </div>`;
  const ba = $('#myBa'); if (ba) baSlider(ba);
  $('#pgAdd').onclick = addProgress;
  $$('[data-pg]').forEach((el) => (el.onclick = () => {
    const p = PROG.find((x) => x.id === el.dataset.pg);
    modal(`${p.hasPhoto ? `<img src="${pimg(p.id)}" style="border-radius:18px;width:100%;max-height:60vh;object-fit:contain;background:#000">` : ''}<h3 class="mt">${p.weight ? p.weight + ' kg' : 'Rasm'} · ${fmtDate(p.date)}</h3>${p.note ? `<p class="muted">${esc(p.note)}</p>` : ''}
      <label class="check mt"><input type="checkbox" id="pShare" ${p.share ? 'checked' : ''}> Saytdagi «Natijalar» bo'limida ko'rsatishga ruxsat beraman ${p.share ? (p.approved ? '<span class="pill g">Saytda</span>' : '<span class="pill y">Tasdiq kutilmoqda</span>') : ''}</label>
      <button class="btn btn-glass block mt" id="pDel">🗑 O'chirish</button>`);
    $('#pShare').onchange = async (e) => { await api('/api/member/progress/' + p.id, { body: { share: e.target.checked } }); toast(e.target.checked ? 'Administrator tasdiqlagach saytda chiqadi' : 'Saytdan olib tashlandi'); renderProgress(); };
    $('#pDel').onclick = async () => { if (!confirm("Rasm o'chirilsinmi?")) return; await api('/api/member/progress/' + p.id, { method: 'DELETE' }); closeModal(); renderProgress(); };
  }));
}
function addProgress() {
  modal(`<h3>Yangi natija</h3><p class="sub">Bugungi rasmingiz — kelajakdagi motivatsiyangiz 📸</p>
    <form class="form" id="pgForm">
      <label class="drop" id="drop"><input type="file" name="photo" accept="image/*" capture="environment"><div id="dropIn"><div style="font-size:40px">📷</div><b>Rasm tanlang yoki shu yerga tashlang</b><div class="muted" style="font-size:13px">Telefonda — kamera ochiladi</div></div></label>
      <div class="row2"><label class="f">Vazn (kg)<input name="weight" type="number" step="0.1" min="25" max="300" inputmode="decimal" value="${PROG.length ? PROG[PROG.length - 1].weight || '' : ''}"></label><label class="f">Bel (sm, ixtiyoriy)<input name="waist" type="number" min="40" max="200" inputmode="numeric"></label></div>
      <label class="f">Sana<input type="date" name="date" value="${todayStr()}" max="${todayStr()}"></label>
      <label class="f">Izoh<input name="note" placeholder="Masalan: 1-oy yakuni, kayfiyat zo'r!"></label>
      <label class="check"><input type="checkbox" name="share"> Saytda «Natijalar» bo'limida ko'rsatishga ruxsat beraman (administrator tasdiqlaydi)</label>
      <div class="err" id="pgErr"></div>
      <button class="btn btn-gold block lg">Saqlash</button>
    </form>`);
  const inp = $('#pgForm [name=photo]'), drop = $('#drop');
  inp.onchange = () => { const f = inp.files[0]; if (f) $('#dropIn').innerHTML = `<img src="${URL.createObjectURL(f)}" alt="">`; };
  ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
  $('#pgForm').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.set('share', e.target.share.checked ? '1' : '');
    if (!inp.files[0]) fd.delete('photo');
    const btn = e.target.querySelector('.btn-gold'); btn.disabled = true;
    try {
      const r = await api('/api/member/progress', { body: fd });
      closeModal(); confetti(); toast(r.message.slice(0, 120)); renderProgress();
    } catch (er) { $('#pgErr').textContent = er.message; btn.disabled = false; }
  };
}
addEventListener('popstate', () => { if (location.hash === '#kabinet' && ME) showCabinet(); else showSite(); });

/* ---------- Ishga tushirish ---------- */
(async () => {
  try { PUB = await api('/api/public'); renderPublic(); saveCart(); } catch (e) { toast('Ma’lumot yuklanmadi', true); }
  await loadMe();
  updateAcc();
  if (location.hash === '#kabinet' && ME) showCabinet();
  if (new URLSearchParams(location.search).get('ref') && !ME) openRegister();
})();
})();
