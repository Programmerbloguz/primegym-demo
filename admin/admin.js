/* PRIME GYM — boshqaruv paneli */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' mln' : n >= 1e3 ? Math.round(n / 1e3) + ' ming' : String(Math.round(n)));
const fmtDate = (s) => (s ? s.split('-').reverse().join('.') : '');
const fmtTs = (t) => (t ? new Date(t).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
// Aniq vaqt (Toshkent): sana alohida, vaqt soniyasigacha
const fmtDay = (t) => new Date(t).toLocaleDateString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtClock = (t) => new Date(t).toLocaleTimeString('ru-RU', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const agoTxt = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'hozirgina' : m < 60 ? `${m} daqiqa oldin` : m < 1440 ? `${Math.round(m / 60)} soat oldin` : `${Math.round(m / 1440)} kun oldin`; };
const fmtPhone = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : p || ''; };
const tz = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
const addD = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };

let token = store.get('pg_admin'), ME = null, META = {};
async function api(url, opt = {}) {
  const headers = opt.body instanceof FormData ? {} : { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await fetch('/api/admin' + url, { method: opt.method || (opt.body ? 'POST' : 'GET'), headers, body: opt.body instanceof FormData ? opt.body : opt.body ? JSON.stringify(opt.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { showLogin(); throw new Error(j.error || 'Qaytadan kiring'); }
  if (!r.ok) throw new Error(j.error || 'Xatolik');
  return j;
}
function toast(t, bad) { const el = $('#toast'); el.textContent = t; el.className = 'toast show' + (bad ? ' bad' : ''); clearTimeout(el._t); el._t = setTimeout(() => (el.className = 'toast'), 3000); }
function modal(html, wide) { $('#modalBody').innerHTML = html; $('.modal-box').classList.toggle('wide', !!wide); $('#modal').classList.add('open'); }
function closeModal() { $('#modal').classList.remove('open'); }
function drawer(html) { $('#drawerBody').innerHTML = html; $('#drawer').classList.add('open'); }
function closeDrawer() { $('#drawer').classList.remove('open'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('#modal [data-close]')) closeModal(); });
$('#drawer').addEventListener('click', (e) => { if (e.target.id === 'drawer' || e.target.closest('#drawer [data-close]')) closeDrawer(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('#modal').classList.contains('open')) closeModal(); else closeDrawer(); } });
const confirmBox = (text, yes = 'Ha') => new Promise((res) => {
  modal(`<h3>Tasdiqlang</h3><p>${text}</p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px"><button class="btn" id="cNo">Bekor</button><button class="btn dark" id="cYes">${yes}</button></div>`);
  $('#cNo').onclick = () => { closeModal(); res(false); }; $('#cYes').onclick = () => { closeModal(); res(true); };
});
function phoneMask(input) {
  input.addEventListener('input', () => {
    let d = input.value.replace(/\D/g, ''); if (d.startsWith('998')) d = d.slice(3); d = d.slice(0, 9);
    let o = '+998'; if (d.length) o += ' ' + d.slice(0, 2); if (d.length > 2) o += ' ' + d.slice(2, 5); if (d.length > 5) o += ' ' + d.slice(5, 7); if (d.length > 7) o += ' ' + d.slice(7, 9);
    input.value = o;
  });
  if (!input.value) input.value = '+998 ';
}

/* ---------- Kirish ---------- */
function showLogin() { $('#login').classList.remove('hidden'); $('#app').classList.add('hidden'); token = null; store.set('pg_admin', null); }
$('#loginForm').onsubmit = async (e) => {
  e.preventDefault();
  try {
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    token = j.token; store.set('pg_admin', token); boot();
  } catch (er) { $('#loginErr').textContent = er.message; }
};
$('#logout').onclick = () => showLogin();
$('#burger').onclick = () => $('#side').classList.toggle('open');

/* ---------- Menyu ---------- */
const PAGES = [
  ['g', 'Asosiy'],
  ['dash', '🏠', 'Bosh sahifa'], ['checkin', '✅', 'Kirish (tashrif)'], ['members', '👥', "A'zolar"], ['payments', '💰', "To'lovlar"],
  ['g', 'Xabarlar'],
  ['notify', '📩', 'SMS va Telegram'], ['feedback', '💬', 'Taklif / shikoyat'], ['progress', '📸', 'Transformatsiyalar'],
  ['g', 'Sayt'],
  ['plans', '🏋️', 'Abonementlar'], ['products', '🥤', 'Proteinlar'], ['orders', '🛒', 'Buyurtmalar'], ['news', '📰', 'Yangiliklar'], ['trainers', '🧑‍🏫', 'Murabbiylar'], ['promos', '🎟', 'Promokodlar'],
  ['g', 'Hisob-kitob'],
  ['reports', '📊', 'Hisobotlar'], ['expenses', '🧾', 'Xarajatlar'],
  ['g', 'Boshqaruv', 'owner'],
  ['settings', '⚙️', 'Sozlamalar', 'owner'], ['admins', '🔐', 'Xodimlar', 'owner'], ['audit', '👁', 'Nazorat jurnali', 'owner'],
];
let counts = {};
function renderMenu(cur) {
  $('#menu').innerHTML = PAGES.filter((p) => !(p[p[0] === 'g' ? 2 : 3] === 'owner' && ME.role !== 'owner')).map((p) => p[0] === 'g' ? `<div class="grp">${p[1]}</div>` : `<a data-p="${p[0]}" class="${p[0] === cur ? 'on' : ''}"><i>${p[1]}</i>${p[2]}${counts[p[0]] ? `<span class="cnt">${counts[p[0]]}</span>` : ''}</a>`).join('');
  $$('#menu a').forEach((a) => (a.onclick = () => go(a.dataset.p)));
}
let CUR = 'dash';
function go(p) {
  CUR = p; location.hash = p; renderMenu(p); $('#side').classList.remove('open');
  const item = PAGES.find((x) => x[0] === p);
  $('#pageTitle').textContent = item ? item[2] : '';
  $('#page').innerHTML = '<div class="empty">Yuklanmoqda...</div>';
  (VIEWS[p] || VIEWS.dash)().catch((e) => ($('#page').innerHTML = `<div class="empty">${esc(e.message)}</div>`));
}
document.addEventListener('click', (e) => {
  const q = e.target.closest('[data-quick]');
  if (!q) return;
  if (q.dataset.quick === 'checkin') go('checkin');
  if (q.dataset.quick === 'newMember') memberForm();
  if (q.dataset.quick === 'payment') pickMember((m) => paymentForm(m));
  if (q.dataset.quick === 'sell') pickMember((m) => sellForm(m));
  if (q.dataset.quick === 'broadcast') go('notify');
});

/* ---------- Yordamchilar ---------- */
const ST = { active: ['Faol', 'p-g'], frozen: ['Muzlatilgan', 'p-b'], expired: ['Tugagan', 'p-r'], none: ["Abonementsiz", 'p-n'], pending: ["To'lov kutilmoqda", 'p-y'], upcoming: ['Boshlanmagan', 'p-v'], canceled: ['Bekor', 'p-n'] };
const pill = (s) => { const x = ST[s] || [s, 'p-n']; return `<span class="pill ${x[1]}">${x[0]}</span>`; };
const PST = { paid: ["To'langan", 'p-g'], pending: ['Kutilmoqda', 'p-y'], rejected: ['Rad etilgan', 'p-r'] };
const ppill = (s) => `<span class="pill ${PST[s][1]}">${PST[s][0]}</span>`;
const MICON = { cash: '💵', card: '💳', click: '🔵', payme: '🟢', transfer: '🏦' };
const methodOpts = (sel = 'cash') => Object.entries(META.methods || {}).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${MICON[k]} ${v}</option>`).join('');
let PLANS = [];
async function plans() { if (!PLANS.length) PLANS = (await api('/plans')).items; return PLANS; }
function memberRow(v) {
  return `<tr class="click" data-m="${v.id}"><td class="nm"><b>${esc(v.firstName)} ${esc(v.lastName)}</b><small>${v.code} · ${v.gender === 'female' ? '👩' : '👨'} ${v.age ?? ''}${v.age ? ' yosh' : ''}</small></td><td>${fmtPhone(v.phone)}</td><td>${v.sub ? esc(v.sub.planName) + `<br><small class="muted">${fmtDate(v.sub.endDate)} gacha · ${v.sub.daysLeft} kun</small>` : '<span class="muted">—</span>'}</td><td>${pill(v.status)}</td><td>${v.debt ? `<b style="color:var(--red)">${money(v.debt)}</b>` : '—'}</td><td>${v.telegramLinked ? '✅' : '<span title="Botga ulanmagan">❌</span>'}</td><td class="muted">${v.lastVisit ? fmtTs(v.lastVisit) : '—'}</td></tr>`;
}
function bindMemberRows(root = document) { $$('[data-m]', root).forEach((r) => (r.onclick = () => openMember(r.dataset.m))); }
const memberTable = (items) => `<div class="tbl-wrap"><table><thead><tr><th>A'zo</th><th>Telefon</th><th>Abonement</th><th>Holat</th><th>Qarz</th><th>Bot</th><th>Oxirgi tashrif</th></tr></thead><tbody>${items.map(memberRow).join('') || '<tr><td colspan="7" class="empty">Topilmadi</td></tr>'}</tbody></table></div>`;

/* SVG grafik: ustunli */
function barChart(days, key, color = '#B8955A', fmt = short) {
  const W = 700, H = 220, P = 30, PL = 62, max = Math.max(1, ...days.map((d) => d[key]));
  const bw = (W - PL - 10) / days.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="bg${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".35"/></linearGradient></defs>`;
  for (let i = 0; i <= 4; i++) { const y = P + ((H - P * 2) * i) / 4; s += `<line x1="${PL}" x2="${W - 10}" y1="${y}" y2="${y}" stroke="#eee"/><text x="${PL - 6}" y="${y + 4}" font-size="10" fill="#999" text-anchor="end">${fmt(max * (1 - i / 4))}</text>`; }
  days.forEach((d, i) => {
    const h = ((H - P * 2) * d[key]) / max, x = PL + i * bw + bw * 0.15;
    s += `<rect x="${x}" y="${H - P - h}" width="${bw * 0.7}" height="${Math.max(h, d[key] ? 2 : 0)}" rx="3" fill="url(#bg${key})"><title>${fmtDate(d.day)}: ${key === 'revenue' || key === 'expenses' ? money(d[key]) : d[key]}</title></rect>`;
    if (days.length <= 31 && (i % Math.ceil(days.length / 10) === 0)) s += `<text x="${x + bw * 0.35}" y="${H - 10}" font-size="10" fill="#999" text-anchor="middle">${d.day.slice(8)}.${d.day.slice(5, 7)}</text>`;
  });
  return s + '</svg>';
}
function donut(parts) {
  const total = parts.reduce((a, p) => a + p.v, 0) || 1;
  let a0 = -Math.PI / 2, s = '<svg viewBox="0 0 120 120" style="width:150px;height:150px">';
  for (const p of parts) {
    if (!p.v) continue;
    const a1 = a0 + (p.v / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const pt = (a, r) => `${60 + r * Math.cos(a)} ${60 + r * Math.sin(a)}`;
    s += p.v === total ? `<circle cx="60" cy="60" r="45" fill="none" stroke="${p.c}" stroke-width="22"/>` : `<path d="M${pt(a0, 56)} A56 56 0 ${large} 1 ${pt(a1, 56)} L${pt(a1, 34)} A34 34 0 ${large} 0 ${pt(a0, 34)}Z" fill="${p.c}"><title>${p.l}: ${money(p.v)}</title></path>`;
    a0 = a1;
  }
  return s + `<text x="60" y="58" text-anchor="middle" font-size="9" fill="#999">Jami</text><text x="60" y="72" text-anchor="middle" font-size="12" font-weight="800">${short(total)}</text></svg>`;
}
const MCOL = { cash: '#16a34a', card: '#2563eb', click: '#06b6d4', payme: '#10b981', transfer: '#7c3aed' };

/* =============== SAHIFALAR =============== */
const VIEWS = {};

/* ---- Bosh sahifa ---- */
VIEWS.dash = async () => {
  const d = await api('/dashboard');
  counts.payments = d.pendingPayments.length; counts.feedback = d.newFeedback; counts.orders = d.newOrders; renderMenu('dash');
  const s = d.summary;
  $('#page').innerHTML = `
  <div class="quick">
    <button data-quick="checkin"><span>✅</span>Kirishni belgilash</button>
    <button data-quick="sell"><span>🏋️</span>Abonement sotish</button>
    <button data-quick="payment"><span>💰</span>To'lov qabul qilish</button>
    <button data-quick="broadcast"><span>📩</span>Xabar yuborish</button>
  </div>
  <div class="grid g4 mt">
    <div class="kpi" style="--c:#B8955A"><span class="ic">💰</span><small>Bugungi tushum</small><b>${money(d.today.revenue)}</b><span>${d.today.payments} ta to'lov</span></div>
    <div class="kpi" style="--c:#16a34a"><span class="ic">📈</span><small>Shu oy tushum</small><b>${money(d.month.revenue)}</b><span>Sof foyda: ${money(d.month.profit)}</span></div>
    <div class="kpi" style="--c:#2563eb"><span class="ic">🏃</span><small>Bugun keldi</small><b>${d.today.visits} kishi</b><span>Yangi a'zo: ${d.today.newMembers}</span></div>
    <div class="kpi" style="--c:#7c3aed"><span class="ic">👥</span><small>Faol a'zolar</small><b>${s.statusCount.active} / ${s.totalMembers}</b><span>👨 ${s.men} · 👩 ${s.women}</span></div>
  </div>
  ${d.pendingPayments.length ? `<div class="card mt" style="border-color:#fbbf24"><h2>⏳ Tasdiqlash kutayotgan onlayn to'lovlar <span class="pill p-y">${d.pendingPayments.length}</span></h2>${d.pendingPayments.map(pendingRow).join('')}</div>` : ''}
  <div class="grid g21 mt">
    <div class="card"><h2>Tushum — oxirgi 30 kun <span class="muted" style="font-weight:600">${money(s.revenue)}</span></h2>${barChart(s.days, 'revenue')}</div>
    <div class="card"><h2>To'lov usullari</h2><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">${donut(Object.entries(s.byMethod).map(([k, v]) => ({ l: META.methods[k], v, c: MCOL[k] })))}<div class="legend" style="display:grid">${Object.entries(s.byMethod).map(([k, v]) => `<span><i style="background:${MCOL[k]}"></i>${META.methods[k]}: <b>${short(v)}</b></span>`).join('')}<span>🌐 Onlayn: <b>${short(s.byChannel.online)}</b></span><span>🏢 Ofline: <b>${short(s.byChannel.offline)}</b></span></div></div></div>
  </div>
  <div class="grid g3 mt">
    <div class="card"><h2>⏰ Muddati tugayapti (3 kun) <button class="btn sm" id="remindAll">📩 Eslatish</button></h2>${d.expiring.map((v) => `<div class="li click" data-m="${v.id}" style="cursor:pointer"><div><b>${esc(v.firstName)} ${esc(v.lastName)}</b><br><small class="muted">${esc(v.sub.planName)}</small></div><span class="pill ${v.sub.daysLeft === 0 ? 'p-r' : 'p-y'}">${v.sub.daysLeft === 0 ? 'Bugun' : v.sub.daysLeft + ' kun'}</span></div>`).join('') || '<div class="empty">Yo‘q 👍</div>'}</div>
    <div class="card"><h2>🏃 Bugungi tashriflar</h2>${d.todayVisits.map((v) => `<div class="li"><span>${esc(v.memberName)}</span><small class="muted">${new Date(v.ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('') || '<div class="empty">Hali hech kim kelmadi</div>'}</div>
    <div class="card"><h2>🎂 Bugun tug'ilgan kun</h2>${d.birthdays.map((v) => `<div class="li click" data-m="${v.id}" style="cursor:pointer"><span>${esc(v.firstName)} ${esc(v.lastName)}</span><b>${v.age} yosh</b></div>`).join('') || '<div class="empty">Bugun yo‘q</div>'}
      <h2 class="mt">📌 Eslatma</h2>
      <div class="li"><span>Botga ulanmagan a'zolar</span><b style="color:${d.notLinked ? 'var(--red)' : 'var(--green)'}">${d.notLinked}</b></div>
      <div class="li"><span>Qarzdorlar</span><b>${s.debtors} · ${money(s.debtTotal)}</b></div>
      <div class="li"><span>Yangi shikoyat/taklif</span><b>${d.newFeedback}</b></div>
      <div class="li"><span>Yangi buyurtmalar</span><b>${d.newOrders}</b></div>
    </div>
  </div>
  <div class="grid g2 mt">
    <div class="card"><h2>Tashriflar — 30 kun</h2>${barChart(s.days, 'visits', '#2563eb', (n) => String(Math.round(n)))}</div>
    <div class="card"><h2>Eng gavjum soatlar</h2>${barChart(s.hours.map((v, i) => ({ day: `0000-00-${String(i).padStart(2, '0')}`, visits: v })).slice(6, 24), 'visits', '#6E6A62', (n) => String(Math.round(n)))}<p class="muted" style="font-size:12px">Soat 06:00 dan 23:00 gacha</p></div>
  </div>`;
  bindMemberRows(); bindPending();
  $('#remindAll').onclick = () => go('notify');
};
function pendingRow(p) {
  return `<div class="li"><div><b>${esc(p.memberName)}</b> <small class="muted">${p.memberCode}</small><br><small>${MICON[p.method]} ${META.methods[p.method]} · ${fmtTs(p.createdAt)}${p.note ? ' · ' + esc(p.note) : ''}</small></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b>${money(p.amount)}</b>${p.receipt ? `<button class="btn sm" data-rc="${p.id}">🧾 Chek</button>` : ''}<button class="btn sm green" data-ok="${p.id}">✅ Tasdiqlash</button><button class="btn sm red" data-no="${p.id}">Rad</button></div></div>`;
}
function bindPending(after) {
  $$('[data-ok]').forEach((b) => (b.onclick = async () => { try { await api(`/payments/${b.dataset.ok}/confirm`, { body: {} }); toast('✅ To‘lov tasdiqlandi, mijozga xabar ketdi'); (after || (() => go(CUR)))(); } catch (e) { toast(e.message, true); } }));
  $$('[data-no]').forEach((b) => (b.onclick = async () => { if (!(await confirmBox("To'lovni rad etasizmi? Abonement bekor qilinadi.", 'Rad etish'))) return; try { await api(`/payments/${b.dataset.no}/reject`, { body: {} }); toast('To‘lov rad etildi'); (after || (() => go(CUR)))(); } catch (e) { toast(e.message, true); } }));
  $$('[data-rc]').forEach((b) => (b.onclick = async () => {
    const r = await fetch(`/api/admin/payments/${b.dataset.rc}/receipt`, { headers: { Authorization: 'Bearer ' + token } });
    if (!r.ok) return toast('Chek topilmadi', true);
    const url = URL.createObjectURL(await r.blob());
    modal(`<h3>To'lov cheki</h3><img src="${url}" style="width:100%;border-radius:12px">`);
  }));
}

/* ---- Kirish (check-in) ---- */
VIEWS.checkin = async () => {
  const v = await api('/visits');
  $('#page').innerHTML = `<div class="card"><h2>A'zoni toping va kirishini belgilang</h2>
    <input class="big-search" id="ciQ" placeholder="🔍 Ism, familiya, telefon yoki kod (PG0001)..." autocomplete="off">
    <div class="ci-res" id="ciRes"></div></div>
    <div class="card mt"><h2>Bugun kelganlar <span class="pill p-b">${v.items.length}</span></h2><div class="tbl-wrap"><table><thead><tr><th>Vaqt</th><th>A'zo</th><th>Qayd etdi</th><th></th></tr></thead><tbody>${v.items.map((x) => `<tr><td>${new Date(x.ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</td><td>${esc(x.memberName)}${x.repeat ? ' <span class="pill p-n">qayta</span>' : ''}</td><td class="muted">${esc(x.by)}</td><td><button class="btn sm red" data-dv="${x.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Hali yo‘q</td></tr>'}</tbody></table></div></div>`;
  const inp = $('#ciQ'); inp.focus();
  let t;
  inp.oninput = () => { clearTimeout(t); t = setTimeout(search, 200); };
  async function search() {
    const q = inp.value.trim();
    if (q.length < 2) return ($('#ciRes').innerHTML = '');
    const r = await api('/members?limit=12&q=' + encodeURIComponent(q));
    $('#ciRes').innerHTML = r.items.map((m) => `<div class="ci"><div class="top2"><div><b>${esc(m.firstName)} ${esc(m.lastName)}</b><br><small class="muted">${m.code} · ${fmtPhone(m.phone)}</small></div>${pill(m.status)}</div>
      <div>${m.sub ? `🏋️ ${esc(m.sub.planName)}<br><small class="muted">${fmtDate(m.sub.endDate)} gacha · ${m.sub.daysLeft} kun${m.sub.visitsLeft !== null ? ' · ' + m.sub.visitsLeft + ' mashg‘ulot qoldi' : ''} · ${esc(m.sub.daysText)}</small>` : '<span class="muted">Abonement yo‘q</span>'}${m.debt ? `<br><b style="color:var(--red)">Qarz: ${money(m.debt)}</b>` : ''}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${m.status === 'active' ? `<button class="btn green" data-ci="${m.id}" style="flex:1">✅ Kirdi</button>` : `<button class="btn gold" data-sell="${m.id}" style="flex:1">🏋️ Abonement sotish</button><button class="btn sm" data-ci="${m.id}" data-force="1">Baribir kiritish</button>`}<button class="btn sm" data-m="${m.id}">👤</button></div></div>`).join('') || '<div class="empty">Topilmadi. <button class="btn sm" data-quick="newMember">➕ Yangi a\'zo qo\'shish</button></div>';
    bindMemberRows($('#ciRes'));
    $$('[data-sell]').forEach((b) => (b.onclick = async () => sellForm((await api('/members/' + b.dataset.sell)).member)));
    $$('[data-ci]').forEach((b) => (b.onclick = async () => {
      try {
        const r = await api('/checkin', { body: { memberId: b.dataset.ci, force: !!b.dataset.force } });
        modal(`<div style="text-align:center"><div style="font-size:60px">✅</div><h3 style="padding:0">${esc(r.member.firstName)} ${esc(r.member.lastName)} — kirdi!</h3>${r.member.sub ? `<p class="muted">${esc(r.member.sub.planName)} · ${r.member.sub.daysLeft} kun qoldi${r.member.sub.visitsLeft !== null ? ' · ' + r.member.sub.visitsLeft + ' mashg‘ulot qoldi' : ''}</p>` : ''}${r.warnings.length ? `<div class="warns">${r.warnings.map((w) => `<div>⚠️ ${esc(w)}</div>`).join('')}</div>` : ''}<button class="btn gold big mt" data-close>Yaxshi</button></div>`);
        inp.value = ''; $('#ciRes').innerHTML = '';
        setTimeout(() => { if (CUR === 'checkin') VIEWS.checkin(); }, 400);
      } catch (e) { toast(e.message, true); }
    }));
  }
  $$('[data-dv]').forEach((b) => (b.onclick = async () => { if (await confirmBox('Tashrifni o‘chirasizmi?')) { await api('/visits/' + b.dataset.dv, { method: 'DELETE' }); VIEWS.checkin(); } }));
};

/* ---- A'zolar ---- */
let mFilter = 'all', mQ = '', mSort = 'new';
const MF = [['all', 'Hammasi'], ['active', 'Faol'], ['expiring', 'Tugayapti'], ['expired', 'Tugagan'], ['pending', "To'lov kutilmoqda"], ['debtors', 'Qarzdorlar'], ['frozen', 'Muzlatilgan'], ['none', 'Abonementsiz'], ['nolink', 'Botga ulanmagan'], ['women', '👩 Ayollar'], ['men', '👨 Erkaklar'], ['today', 'Bugun kelgan'], ['birthday', '🎂 Tug‘ilgan kun']];
VIEWS.members = async () => {
  $('#page').innerHTML = `<div class="bar"><input class="search" id="mq" placeholder="🔍 Qidirish: ism, telefon, kod" value="${esc(mQ)}"><select id="msort"><option value="new">Yangi qo'shilgan</option><option value="name">Ism bo'yicha</option><option value="end">Tugash sanasi</option></select><button class="btn gold" data-quick="newMember">➕ Yangi a'zo</button><a class="btn" id="mxls">📥 Excel</a></div>
    <div class="chips" id="mchips">${MF.map(([k, l]) => `<button data-f="${k}" class="${k === mFilter ? 'on' : ''}">${l}</button>`).join('')}</div><div id="mlist"></div>`;
  $('#msort').value = mSort;
  const load = async () => {
    const r = await api(`/members?filter=${mFilter}&sort=${mSort}&q=${encodeURIComponent(mQ)}`);
    $('#mlist').innerHTML = `<p class="muted" style="margin-bottom:8px">${r.total} ta a'zo</p>` + memberTable(r.items);
    bindMemberRows($('#mlist'));
  };
  let t; $('#mq').oninput = (e) => { mQ = e.target.value; clearTimeout(t); t = setTimeout(load, 250); };
  $('#msort').onchange = (e) => { mSort = e.target.value; load(); };
  $$('#mchips button').forEach((b) => (b.onclick = () => { mFilter = b.dataset.f; $$('#mchips button').forEach((x) => x.classList.toggle('on', x === b)); load(); }));
  $('#mxls').href = `/api/admin/export?type=members&format=xlsx&token=${token}`;
  load();
};
async function openMember(id) {
  closeModal();
  const d = await api('/members/' + id);
  const m = d.member, s = m.sub;
  drawer(`<div class="mhead"><div class="av">${esc(m.firstName[0])}${esc(m.lastName[0] || '')}</div><div><h2>${esc(m.firstName)} ${esc(m.lastName)}</h2><div class="muted">${m.code} · ${fmtPhone(m.phone)} · ${m.gender === 'female' ? '👩 Ayol' : '👨 Erkak'}${m.age ? ' · ' + m.age + ' yosh' : ''}${m.birthDate ? ' (' + fmtDate(m.birthDate) + ')' : ''}</div><div style="margin-top:4px">${pill(m.status)} ${m.telegramLinked ? '<span class="pill p-b">✈️ Botga ulangan</span>' : '<span class="pill p-r">Botga ulanmagan</span>'} ${m.blocked ? '<span class="pill p-r">Bloklangan</span>' : ''}</div></div></div>
    <div class="acts">
      <button class="btn green" id="dCi">✅ Kirdi</button><button class="btn gold" id="dSell">🏋️ Abonement sotish</button><button class="btn" id="dPay">💰 To'lov</button>
      <button class="btn" id="dMsg">📩 Xabar</button><button class="btn" id="dEdit">✏️ Tahrirlash</button>${!m.telegramLinked ? '<button class="btn blue" id="dLink">✈️ Bot havolasi</button>' : ''}<a class="btn" href="tel:${m.phone}">📞 Qo'ng'iroq</a>
    </div>
    ${s ? `<div class="subbox"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><div class="big">${esc(s.planName)}</div><small style="color:#aaa">${fmtDate(s.startDate)} — ${fmtDate(s.endDate)} · ${esc(s.daysText)}</small></div>${pill(s.status)}</div>
      <div class="kv"><div><small>Qolgan kun</small><b>${s.daysLeft}</b></div><div><small>Mashg'ulot</small><b>${s.visitsLeft !== null ? s.visitsLeft + '/' + s.visits : 'Cheksiz'}</b></div><div><small>To'langan</small><b>${short(s.paid)}</b></div><div><small>Qarz</small><b style="color:${s.due ? '#fb7185' : '#4ade80'}">${s.due ? short(s.due) : '0'}</b></div></div>
      <div class="acts" style="margin:12px 0 0">${s.status === 'active' ? `<button class="btn sm" id="dFreeze">❄️ Muzlatish</button>` : ''}${s.status === 'frozen' ? `<button class="btn sm" id="dUnfreeze">▶️ Muzlatishni bekor qilish</button>` : ''}${ME.role === 'owner' ? `<button class="btn sm" id="dSubEdit">✏️ Sanani o'zgartirish</button>` : ''}</div></div>` : '<div class="hint">Abonement yo‘q. «Abonement sotish» tugmasini bosing.</div>'}
    ${m.notes ? `<div class="hint mt">📝 ${esc(m.notes)}</div>` : ''}
    <div class="card mt"><div class="tabs" id="dtabs"><button class="on" data-t="subs">Abonementlar (${d.subs.length})</button><button data-t="pays">To'lovlar (${d.payments.length})</button><button data-t="vis">Tashriflar (${d.visits.length})</button><button data-t="msg">Xabarlar (${d.messages.length})</button><button data-t="prog">📸 O'zgarish</button></div><div id="dtab"></div></div>
    ${ME.role === 'owner' ? `<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn red sm" id="dBlock">${m.blocked ? 'Blokdan chiqarish' : '🚫 Bloklash'}</button><button class="btn red sm" id="dDel">🗑 O'chirish</button></div>` : ''}`);
  const TAB = {
    subs: () => d.subs.map((x) => `<div class="li"><div><b>${esc(x.planName)}</b><br><small class="muted">${fmtDate(x.startDate)} — ${fmtDate(x.endDate)} · ${money(x.price - (x.discount || 0))}${x.discount ? ` (chegirma ${money(x.discount)}${x.promoCode ? ', ' + esc(x.promoCode) : ''})` : ''} · ${esc(x.createdBy)}</small></div><div>${pill(x.status)}${x.due ? ` <span class="pill p-r">qarz ${short(x.due)}</span>` : ''}</div></div>`).join('') || '<div class="empty">Yo‘q</div>',
    pays: () => d.payments.map((p) => `<div class="li"><div><b>${money(p.amount)}</b> ${MICON[p.method]} ${META.methods[p.method]} · ${p.channel === 'online' ? '🌐 onlayn' : '🏢 zalda'}<br><small class="muted">${fmtDay(p.createdAt)} · ${fmtClock(p.createdAt)} · ${esc(p.confirmedBy || p.createdBy)}${p.note ? ' · ' + esc(p.note) : ''}</small></div>${ppill(p.status)}</div>`).join('') || '<div class="empty">Yo‘q</div>',
    vis: () => d.visits.map((v) => `<div class="li"><span>${fmtTs(v.ts)}</span><small class="muted">${esc(v.by)}</small></div>`).join('') || '<div class="empty">Yo‘q</div>',
    msg: () => d.messages.map((x) => `<div class="li"><div>${x.channel === 'sms' ? '📱 SMS' : '✈️ Telegram'} · <small class="muted">${fmtTs(x.ts)} · ${esc(x.type)}</small><br><small>${esc(x.text).slice(0, 160)}</small></div><span class="pill ${x.status === 'sent' ? 'p-g' : x.status === 'test' ? 'p-b' : x.status === 'skipped' ? 'p-n' : 'p-r'}" title="${esc(x.error || '')}">${x.status}</span></div>`).join('') || '<div class="empty">Yo‘q</div>',
  };
  TAB.prog = () => { api('/progress?memberId=' + id).then((r) => { $('#dtab').innerHTML = r.items.length ? `<div class="grid g3">${r.items.map((p) => `<div>${p.hasPhoto ? `<img src="${pimgA(p.id)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px">` : ''}<small><b>${p.weight ? p.weight + ' kg' : ''}</b> ${fmtDate(p.date)}</small></div>`).join('')}</div>` : '<div class="empty">Hali rasm yuklamagan</div>'; }); return '<div class="empty">Yuklanmoqda...</div>'; };
  const showTab = (t) => { $('#dtab').innerHTML = TAB[t](); $$('#dtabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); };
  $$('#dtabs button').forEach((b) => (b.onclick = () => showTab(b.dataset.t))); showTab('subs');
  const reopen = () => openMember(id);
  $('#dCi').onclick = async () => { try { const r = await api('/checkin', { body: { memberId: id } }); toast('✅ Kirish belgilandi' + (r.warnings.length ? ' — ' + r.warnings.join('; ') : '')); reopen(); } catch (e) { if (await confirmBox(esc(e.message) + '<br><br>Baribir kiritasizmi?', 'Kiritish')) { await api('/checkin', { body: { memberId: id, force: true } }); toast('Kiritildi'); reopen(); } } };
  $('#dSell').onclick = () => sellForm(m, reopen);
  $('#dPay').onclick = () => paymentForm(m, reopen, d.subs);
  $('#dMsg').onclick = () => messageForm(m);
  $('#dEdit').onclick = () => memberForm(m, reopen);
  if ($('#dLink')) $('#dLink').onclick = async () => { const r = await api(`/members/${id}/link`); if (!r.linkUrl) return toast('Bot sozlanmagan', true); modal(`<h3>Botga ulash havolasi</h3><p class="muted">Bu havolani mijozga yuboring (masalan SMS yoki Telegram orqali) yoki telefonidan ochtiring. «START» bossa — avtomatik ulanadi.</p><input value="${esc(r.linkUrl)}" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;margin:12px 0" readonly onclick="this.select()"><div style="display:flex;gap:8px"><button class="btn gold" id="cpL">📋 Nusxalash</button><button class="btn" id="smsL">📱 SMS bilan yuborish</button></div>`); $('#cpL').onclick = () => { navigator.clipboard.writeText(r.linkUrl); toast('Nusxalandi'); }; $('#smsL').onclick = async () => { const x = await api(`/members/${id}/message`, { body: { text: `{ism}, PRIME GYM botiga ulaning va eslatmalarni oling: ${r.linkUrl}`, sms: true } }); toast('SMS: ' + x.sms); }; };
  if ($('#dFreeze')) $('#dFreeze').onclick = () => { modal(`<h3>Abonementni muzlatish</h3><form class="form" id="fz"><label>Necha kunga?<input type="number" name="days" min="1" max="60" value="7" required></label><div class="hint">Muzlatilgan kunlar abonement oxiriga qo'shiladi. Mijozga xabar ketadi.</div><button class="btn gold">❄️ Muzlatish</button></form>`); $('#fz').onsubmit = async (e) => { e.preventDefault(); try { await api(`/subscriptions/${s.id}/freeze`, { body: { days: e.target.days.value } }); closeModal(); toast('Muzlatildi'); reopen(); } catch (er) { toast(er.message, true); } }; };
  if ($('#dUnfreeze')) $('#dUnfreeze').onclick = async () => { await api(`/subscriptions/${s.id}/unfreeze`, { body: {} }); toast('Muzlatish bekor qilindi'); reopen(); };
  if ($('#dSubEdit')) $('#dSubEdit').onclick = () => { modal(`<h3>Abonementni tahrirlash</h3><form class="form" id="se"><div class="row"><label>Boshlanish<input type="date" name="startDate" value="${s.startDate}"></label><label>Tugash<input type="date" name="endDate" value="${s.endDate}"></label></div><label>Mashg'ulotlar soni (0 = cheksiz)<input type="number" name="visits" value="${s.visits}"></label><div style="display:flex;gap:8px"><button class="btn gold">Saqlash</button><button type="button" class="btn red" id="seC">Abonementni bekor qilish</button></div></form>`); $('#se').onsubmit = async (e) => { e.preventDefault(); await api(`/subscriptions/${s.id}`, { method: 'PUT', body: Object.fromEntries(new FormData(e.target)) }); closeModal(); toast('Saqlandi'); reopen(); }; $('#seC').onclick = async () => { if (await confirmBox('Abonement bekor qilinsinmi?')) { await api(`/subscriptions/${s.id}/cancel`, { body: {} }); toast('Bekor qilindi'); reopen(); } }; };
  if ($('#dBlock')) $('#dBlock').onclick = async () => { await api('/members/' + id, { method: 'PUT', body: { blocked: !m.blocked } }); reopen(); };
  if ($('#dDel')) $('#dDel').onclick = async () => { if (await confirmBox(`${esc(m.firstName)} ${esc(m.lastName)} o'chirilsinmi? To'lov tarixi hisobotlarda qoladi.`, "O'chirish")) { await api('/members/' + id, { method: 'DELETE' }); closeDrawer(); toast("O'chirildi"); go(CUR); } };
}
async function memberForm(m, after) {
  const ps = await plans();
  const isNew = !m;
  modal(`<h3>${isNew ? "➕ Yangi a'zo" : "✏️ A'zoni tahrirlash"}</h3><form class="form" id="mf">
    <div class="row"><label>Ism *<input name="firstName" required value="${esc(m?.firstName)}"></label><label>Familiya *<input name="lastName" required value="${esc(m?.lastName)}"></label></div>
    <div class="row"><label>Telefon *<input name="phone" required value="${esc(m ? fmtPhone(m.phone) : '')}"></label><label>Tug'ilgan sana<input type="date" name="birthDate" value="${esc(m?.birthDate)}"></label></div>
    <div class="row"><label>Jins<select name="gender"><option value="male">👨 Erkak</option><option value="female" ${m?.gender === 'female' ? 'selected' : ''}>👩 Ayol</option></select></label><label>Maqsad<input name="goal" value="${esc(m?.goal)}" placeholder="Vazn yo'qotish..."></label></div>
    <label>Kabinet paroli <small>${isNew ? '(ixtiyoriy — mijoz saytga kirishi uchun)' : "(bo'sh qoldirsangiz o'zgarmaydi)"}</small><input name="password" type="text" autocomplete="off"></label>
    <label>Izoh<textarea name="notes" rows="2">${esc(m?.notes)}</textarea></label>
    ${isNew ? `<div class="hint blue"><b>Darhol abonement sotish</b> (ixtiyoriy)</div>
    <div class="row"><label>Abonement<select name="planId" id="mfPlan"><option value="">— Keyinroq —</option>${ps.filter((p) => p.active).map((p) => `<option value="${p.id}" data-price="${p.price}" data-s="${p.schedule}">${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></label><label>Kunlar<select name="days"><option value="odd">Du-Chor-Ju</option><option value="even">Se-Pa-Sha</option></select></label></div>
    <div class="row"><label>To'lov summasi<input type="number" name="payAmount" id="mfPay" min="0"></label><label>To'lov usuli<select name="method">${methodOpts()}</select></label></div>` : `<label class="chk"><input type="checkbox" name="smsOff" ${m.smsOff ? 'checked' : ''}> SMS yubormaslik</label>`}
    <div class="err" id="mfErr"></div><button class="btn gold big">Saqlash</button></form>`);
  phoneMask($('#mf [name=phone]'));
  if (isNew) $('#mfPlan').onchange = (e) => { const o = e.target.selectedOptions[0]; $('#mfPay').value = o.dataset.price || ''; };
  $('#mf').onsubmit = async (e) => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    if (!isNew) b.smsOff = !!e.target.smsOff.checked;
    try {
      if (isNew) {
        const r = await api('/members', { body: b });
        closeModal(); toast("✅ A'zo qo'shildi: " + r.member.code);
        openMember(r.member.id);
        if (r.linkUrl) setTimeout(() => toast('Mijozdan Telegram botga START bosishini so‘rang'), 2500);
      } else { await api('/members/' + m.id, { method: 'PUT', body: b }); closeModal(); toast('Saqlandi'); after && after(); }
    } catch (er) { $('#mfErr').textContent = er.message; }
  };
}
async function pickMember(cb) {
  modal(`<h3>A'zoni tanlang</h3><input class="big-search" id="pq" placeholder="🔍 Ism, telefon yoki kod" autocomplete="off"><div id="pres" class="mt"></div>`);
  $('#pq').focus();
  let t; $('#pq').oninput = (e) => { clearTimeout(t); t = setTimeout(async () => {
    const r = await api('/members?limit=10&q=' + encodeURIComponent(e.target.value));
    $('#pres').innerHTML = r.items.map((m) => `<div class="li" data-pk="${m.id}" style="cursor:pointer"><div><b>${esc(m.firstName)} ${esc(m.lastName)}</b><br><small class="muted">${m.code} · ${fmtPhone(m.phone)}</small></div>${pill(m.status)}</div>`).join('') || '<div class="empty">Topilmadi</div>';
    $$('[data-pk]').forEach((el) => (el.onclick = () => cb(r.items.find((x) => x.id === el.dataset.pk))));
  }, 200); };
}
async function sellForm(m, after) {
  const ps = (await plans()).filter((p) => p.active && (p.gender !== 'female' || m.gender === 'female'));
  modal(`<h3>🏋️ Abonement sotish — ${esc(m.firstName)} ${esc(m.lastName)}</h3><form class="form" id="sf">
    <label>Abonement turi<select name="planId" required>${ps.map((p) => `<option value="${p.id}" data-price="${p.price}" data-s="${p.schedule}" data-d="${p.durationDays}">${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></label>
    <div class="row"><label>Boshlanish sanasi<input type="date" name="startDate"><small>Bo'sh qoldirsangiz: bugundan yoki joriy abonement tugagach</small></label><label id="sfDays">Mashg'ulot kunlari<select name="days"><option value="odd">Du · Chor · Ju</option><option value="even">Se · Pa · Sha</option></select></label></div>
    <div class="row"><label>Chegirma (so'm)<input type="number" name="discount" min="0" value="0"></label><label>Promokod<input name="promoCode" placeholder="ixtiyoriy"></label></div>
    <div class="row"><label>Hozir to'langan summa<input type="number" name="payAmount" min="0"><small>Qisman to'lasa — qolgani qarz bo'lib turadi</small></label><label>To'lov usuli<select name="method">${methodOpts()}</select></label></div>
    <label>Izoh<input name="note"></label>
    <div class="hint" id="sfSum"></div>
    <div class="err" id="sfErr"></div><button class="btn gold big">✅ Sotish</button></form>`);
  const f = $('#sf');
  const upd = () => {
    const o = f.planId.selectedOptions[0];
    $('#sfDays').classList.toggle('hidden', o.dataset.s !== 'every_other');
    const total = Math.max(0, +o.dataset.price - (+f.discount.value || 0));
    if (!f.payAmount.dataset.touched) f.payAmount.value = total;
    $('#sfSum').innerHTML = `Jami: <b>${money(total)}</b> · ${o.dataset.d} kun${+f.payAmount.value < total ? ` · Qarz qoladi: <b>${money(total - (+f.payAmount.value || 0))}</b>` : ''}`;
  };
  f.planId.onchange = upd; f.discount.oninput = upd; f.payAmount.oninput = () => { f.payAmount.dataset.touched = 1; upd(); }; upd();
  f.onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/subscriptions', { body: { memberId: m.id, ...Object.fromEntries(new FormData(f)) } });
      closeModal(); toast('✅ Abonement sotildi! Mijozga SMS/Telegram ketdi');
      PLANS = []; after ? after() : openMember(m.id);
    } catch (er) { $('#sfErr').textContent = er.message; }
  };
}
async function paymentForm(m, after, subs) {
  if (!subs) subs = (await api('/members/' + m.id)).subs;
  const open = subs.filter((s) => s.due > 0);
  modal(`<h3>💰 To'lov qabul qilish — ${esc(m.firstName)} ${esc(m.lastName)}</h3><form class="form" id="pf">
    <label>Nima uchun<select name="subscriptionId"><option value="">Boshqa (abonementsiz)</option>${subs.filter((s) => s.status !== 'canceled').map((s) => `<option value="${s.id}" data-due="${s.due}" ${open[0] && open[0].id === s.id ? 'selected' : ''}>${esc(s.planName)} (${fmtDate(s.endDate)} gacha)${s.due ? ' — qarz ' + money(s.due) : ''}</option>`).join('')}</select></label>
    <div class="row"><label>Summa *<input type="number" name="amount" required min="1" value="${open[0] ? open[0].due : ''}"></label><label>Usul<select name="method">${methodOpts()}</select></label></div>
    <label>Kanal<select name="channel"><option value="offline">🏢 Ofline (zalda)</option><option value="online">🌐 Onlayn</option></select></label>
    <label>Izoh<input name="note"></label>
    <div class="err" id="pfErr"></div><button class="btn gold big">✅ Qabul qilish</button></form>`);
  $('#pf').subscriptionId.onchange = (e) => { const d = e.target.selectedOptions[0].dataset.due; if (d && +d) $('#pf').amount.value = d; };
  $('#pf').onsubmit = async (e) => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    b.memberId = m.id; b.kind = b.subscriptionId ? 'subscription' : 'other';
    try { await api('/payments', { body: b }); closeModal(); toast("✅ To'lov qabul qilindi"); after ? after() : openMember(m.id); } catch (er) { $('#pfErr').textContent = er.message; }
  };
}
function messageForm(m) {
  modal(`<h3>📩 Xabar — ${esc(m.firstName)} ${esc(m.lastName)}</h3><form class="form" id="msf">
    <div class="vars">${['{ism}', '{familiya}', '{kod}', '{telefon}'].map((v) => `<button type="button">${v}</button>`).join('')}</div>
    <textarea name="text" rows="5" required placeholder="Masalan: {ism}, bugun zalda sizni kutamiz! 💪"></textarea>
    <div style="display:flex;gap:16px"><label class="chk"><input type="checkbox" name="telegram" checked ${m.telegramLinked ? '' : 'disabled'}> ✈️ Telegram ${m.telegramLinked ? '' : '(ulanmagan)'}</label><label class="chk"><input type="checkbox" name="sms" ${m.telegramLinked ? '' : 'checked'}> 📱 SMS</label></div>
    <button class="btn gold big">Yuborish</button></form>`);
  $$('#msf .vars button').forEach((b) => (b.onclick = () => { const t = $('#msf textarea'); t.setRangeText(b.textContent, t.selectionStart, t.selectionEnd, 'end'); t.focus(); }));
  $('#msf').onsubmit = async (e) => {
    e.preventDefault();
    try { const r = await api(`/members/${m.id}/message`, { body: { text: e.target.text.value, telegram: e.target.telegram.checked, sms: e.target.sms.checked } }); closeModal(); toast(`Yuborildi — Telegram: ${r.telegram || '—'}, SMS: ${r.sms || '—'}`); } catch (er) { toast(er.message, true); }
  };
}

/* ---- To'lovlar ---- */
let pF = { from: addD(tz(), -30), to: tz(), method: '', channel: '', status: '' };
VIEWS.payments = async () => {
  const pend = await api('/payments?status=pending&from=2000-01-01&to=2100-01-01');
  $('#page').innerHTML = `${pend.items.length ? `<div class="card" style="border-color:#fbbf24;margin-bottom:14px"><h2>⏳ Tasdiqlash kutilmoqda <span class="pill p-y">${pend.items.length}</span></h2>${pend.items.map(pendingRow).join('')}</div>` : ''}
    <div class="bar"><input type="date" id="pfrom" value="${pF.from}"><input type="date" id="pto" value="${pF.to}">
    <select id="pmet"><option value="">Barcha usullar</option>${methodOpts('').replace('selected', '')}</select>
    <select id="pch"><option value="">Onlayn + ofline</option><option value="online">🌐 Onlayn</option><option value="offline">🏢 Ofline</option></select>
    <select id="pst"><option value="">Barcha holat</option><option value="paid">To'langan</option><option value="pending">Kutilmoqda</option><option value="rejected">Rad etilgan</option></select>
    <button class="btn gold" data-quick="payment">➕ To'lov</button><a class="btn" id="pxls">📥 Excel</a><a class="btn" id="ppdf">📄 PDF</a></div><div id="plist"></div>`;
  $('#pmet').value = pF.method; $('#pch').value = pF.channel; $('#pst').value = pF.status;
  bindPending(() => VIEWS.payments());
  const load = async () => {
    const q = new URLSearchParams(Object.entries(pF).filter(([, v]) => v)).toString();
    const r = await api('/payments?' + q);
    $('#pxls').href = `/api/admin/export?type=payments&format=xlsx&from=${pF.from}&to=${pF.to}&token=${token}`;
    $('#ppdf').href = `/api/admin/export?type=payments&format=pdf&from=${pF.from}&to=${pF.to}&token=${token}`;
    $('#plist').innerHTML = `<div class="kpi" style="margin-bottom:12px"><small>Tanlangan davrda to'langan</small><b>${money(r.total)}</b><span>${r.items.length} ta yozuv</span></div>
      <div class="tbl-wrap"><table><thead><tr><th>Sana va aniq vaqt</th><th>A'zo</th><th>Summa</th><th>Usul</th><th>Kanal</th><th>Turi</th><th>Holat</th><th>Kim</th><th></th></tr></thead><tbody>${r.items.map((p) => `<tr><td class="ts" title="${agoTxt(p.createdAt)}"><b>${fmtDay(p.createdAt)}</b><small>🕒 ${fmtClock(p.createdAt)}</small>${p.paidAt && p.paidAt - p.createdAt > 60000 ? `<small class="muted">✅ tasdiq: ${fmtTs(p.paidAt)}</small>` : ''}</td><td class="nm click" data-m="${p.memberId}" style="cursor:pointer"><b>${esc(p.memberName)}</b><small>${p.memberCode}</small></td><td><b>${money(p.amount)}</b></td><td>${MICON[p.method]} ${META.methods[p.method]}</td><td>${p.channel === 'online' ? '🌐 Onlayn' : '🏢 Ofline'}</td><td>${{ subscription: 'Abonement', product: 'Mahsulot' }[p.kind] || 'Boshqa'}</td><td>${ppill(p.status)}</td><td class="muted">${esc(p.confirmedBy || p.createdBy)}</td><td>${ME.role === 'owner' ? `<button class="btn sm red" data-dp="${p.id}">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9" class="empty">Yo‘q</td></tr>'}</tbody></table></div>`;
    bindMemberRows($('#plist'));
    $$('[data-dp]').forEach((b) => (b.onclick = async () => { if (await confirmBox("To'lov o'chirilsinmi? Bu amal nazorat jurnaliga yoziladi.", "O'chirish")) { await api('/payments/' + b.dataset.dp, { method: 'DELETE' }); load(); } }));
  };
  const bind = (id, k) => ($('#' + id).onchange = (e) => { pF[k] = e.target.value; load(); });
  bind('pfrom', 'from'); bind('pto', 'to'); bind('pmet', 'method'); bind('pch', 'channel'); bind('pst', 'status');
  load();
};

/* ---- Umumiy CRUD ---- */
function fieldHtml(f, v) {
  const val = v ?? f.def ?? '';
  const lab = (inner) => `<label${f.half ? '' : ''}>${f.label}${f.hint ? ` <small>${f.hint}</small>` : ''}${inner}</label>`;
  switch (f.t) {
    case 'textarea': return lab(`<textarea name="${f.k}" rows="${f.rows || 4}">${esc(val)}</textarea>`);
    case 'lines': return lab(`<textarea name="${f.k}" rows="4">${esc(Array.isArray(val) ? val.join('\n') : val)}</textarea>`);
    case 'number': return lab(`<input type="number" name="${f.k}" value="${esc(val)}">`);
    case 'date': return lab(`<input type="date" name="${f.k}" value="${esc(val)}">`);
    case 'color': return lab(`<input type="color" name="${f.k}" value="${esc(val || '#C5A467')}" style="height:42px;padding:4px">`);
    case 'select': return lab(`<select name="${f.k}">${f.opts.map(([k, l]) => `<option value="${k}" ${String(k) === String(val) ? 'selected' : ''}>${l}</option>`).join('')}</select>`);
    case 'check': return `<label class="chk"><input type="checkbox" name="${f.k}" ${val === true || (v === undefined && f.def) ? 'checked' : ''}> ${f.label}</label>`;
    case 'image': return `<label>${f.label}<div class="img-pick"><img src="${esc(val) || '/primegym-demo/img/logo.svg'}" id="img_${f.k}"><input type="hidden" name="${f.k}" value="${esc(val)}"><div style="display:grid;gap:6px"><input type="file" accept="image/*" data-up="${f.k}"><button type="button" class="btn sm" data-clr="${f.k}">Rasmni olib tashlash</button></div></div></label>`;
    default: return lab(`<input name="${f.k}" value="${esc(val)}" ${f.req ? 'required' : ''} placeholder="${esc(f.ph || '')}">`);
  }
}
function bindUploads(root) {
  $$('[data-up]', root).forEach((inp) => (inp.onchange = async () => {
    const file = inp.files[0]; if (!file) return;
    const fd = new FormData(); fd.append('image', file);
    try { const r = await api('/upload', { body: fd }); root.querySelector(`[name="${inp.dataset.up}"]`).value = r.url; $('#img_' + inp.dataset.up).src = r.url; toast('Rasm yuklandi'); } catch (e) { toast(e.message, true); }
  }));
  $$('[data-clr]', root).forEach((b) => (b.onclick = () => { root.querySelector(`[name="${b.dataset.clr}"]`).value = ''; $('#img_' + b.dataset.clr).src = '/primegym-demo/img/logo.svg'; }));
}
function formData(form, fields) {
  const o = {};
  for (const f of fields) {
    const el = form.querySelector(`[name="${f.k}"]`); if (!el) continue;
    o[f.k] = f.t === 'check' ? el.checked : f.t === 'lines' ? el.value.split('\n').map((x) => x.trim()).filter(Boolean) : el.value;
  }
  return o;
}
function crudPage({ path, title, fields, card, layout = 'table', cols, intro = '', extraForm = '', onSaved }) {
  return async () => {
    const r = await api('/' + path);
    const items = r.items;
    $('#page').innerHTML = `${intro}<div class="bar"><button class="btn gold" id="cAdd">➕ Qo'shish</button><span class="muted">${items.length} ta</span></div><div id="clist"></div>`;
    $('#clist').innerHTML = layout === 'cards'
      ? `<div class="grid g3">${items.map((x) => `<div class="card" data-ed="${x.id}" style="cursor:pointer">${card(x)}</div>`).join('') || '<div class="empty">Hali yo‘q</div>'}</div>`
      : `<div class="tbl-wrap"><table><thead><tr>${cols.map((c) => `<th>${c[0]}</th>`).join('')}<th></th></tr></thead><tbody>${items.map((x) => `<tr class="click" data-ed="${x.id}">${cols.map((c) => `<td>${c[1](x)}</td>`).join('')}<td>✏️</td></tr>`).join('') || `<tr><td colspan="${cols.length + 1}" class="empty">Hali yo‘q</td></tr>`}</tbody></table></div>`;
    const edit = (x) => {
      modal(`<h3>${x ? '✏️ Tahrirlash' : "➕ Qo'shish"}: ${title}</h3><form class="form" id="cf">${fields.map((f) => fieldHtml(f, x ? x[f.k] : undefined)).join('')}${x ? '' : extraForm}<div class="err" id="cfErr"></div><div style="display:flex;gap:8px;justify-content:space-between"><button class="btn gold">💾 Saqlash</button>${x ? '<button type="button" class="btn red" id="cDel">🗑 O‘chirish</button>' : ''}</div></form>`, true);
      bindUploads($('#cf'));
      $('#cf').onsubmit = async (e) => {
        e.preventDefault();
        const body = formData(e.target, fields);
        if (!x && e.target.broadcast) body.broadcast = e.target.broadcast.checked;
        try { await api('/' + path + (x ? '/' + x.id : ''), { method: x ? 'PUT' : 'POST', body }); closeModal(); toast('✅ Saqlandi'); onSaved && onSaved(); go(CUR); } catch (er) { $('#cfErr').textContent = er.message; }
      };
      if (x) $('#cDel').onclick = async () => { if (await confirmBox("O'chirilsinmi?", "O'chirish")) { try { await api(`/${path}/${x.id}`, { method: 'DELETE' }); toast("O'chirildi"); onSaved && onSaved(); go(CUR); } catch (er) { toast(er.message, true); } } };
    };
    $('#cAdd').onclick = () => edit(null);
    $$('[data-ed]').forEach((el) => (el.onclick = () => edit(items.find((i) => i.id === el.dataset.ed))));
  };
}
const CATS = [['gym', 'Zal'], ['women', 'Ayollar'], ['pool', 'Basseyn'], ['combo', 'Set (kombo)'], ['personal', 'Shaxsiy murabbiy'], ['other', 'Boshqa']];
const SCHED = [['daily', 'Har kuni'], ['every_other', 'Kun ora (haftasiga 3)'], ['single', 'Bir martalik / kunlik']];
VIEWS.plans = crudPage({
  path: 'plans', title: 'Abonement', onSaved: () => (PLANS = []),
  intro: '<div class="hint" style="margin-bottom:14px">💡 Bu yerdagi abonementlar saytda «Narxlar» bo‘limida ko‘rinadi. <b>Eski narx</b> kiritsangiz — chegirma (SKIDKA) belgisi chiqadi. Set (masalan Basseyn + Zal) uchun «Set (kombo)» turini tanlang.</div>',
  fields: [
    { k: 'name', label: 'Nomi', req: true, ph: 'Masalan: Zal — kun ora' },
    { k: 'category', label: 'Turi', t: 'select', opts: CATS },
    { k: 'gender', label: 'Kim uchun', t: 'select', opts: [['all', 'Hamma'], ['female', 'Faqat ayollar'], ['male', 'Faqat erkaklar']] },
    { k: 'schedule', label: 'Mashg‘ulot rejimi', t: 'select', opts: SCHED },
    { k: 'durationDays', label: 'Davomiyligi (kun)', t: 'number', def: 30 },
    { k: 'visits', label: "Mashg'ulotlar soni", hint: '(0 = cheksiz)', t: 'number', def: 0 },
    { k: 'price', label: "Narxi (so'm)", t: 'number' },
    { k: 'oldPrice', label: "Eski narxi (chegirma uchun, ixtiyoriy)", t: 'number', def: 0 },
    { k: 'features', label: 'Afzalliklar', hint: '(har birini yangi qatorga)', t: 'lines' },
    { k: 'color', label: 'Rang', t: 'color' },
    { k: 'sort', label: 'Tartib raqami', t: 'number', def: 0 },
    { k: 'popular', label: '🔥 TOP (mashhur) belgisi', t: 'check' },
    { k: 'active', label: 'Saytda ko‘rinsin', t: 'check', def: true },
  ],
  cols: [['Nomi', (x) => `<b>${esc(x.name)}</b> ${x.popular ? '🔥' : ''}<br><small class="muted">${(CATS.find((c) => c[0] === x.category) || [, ''])[1]} · ${(SCHED.find((c) => c[0] === x.schedule) || [, ''])[1]}${x.gender === 'female' ? ' · 👩' : ''}</small>`], ['Narx', (x) => `<b>${money(x.price)}</b>${x.oldPrice ? `<br><s class="muted">${money(x.oldPrice)}</s>` : ''}`], ['Muddat', (x) => x.durationDays + ' kun' + (x.visits ? ` · ${x.visits} marta` : '')], ['Holat', (x) => (x.active ? '<span class="pill p-g">Saytda</span>' : '<span class="pill p-n">Yashirin</span>')]],
});
const PCATS = ['Protein', 'Gainer', 'Kreatin', 'Aminokislota', 'Energiya', 'Vitamin', 'Snek', 'Ichimlik', 'Aksessuar'];
VIEWS.products = crudPage({
  path: 'products', title: 'Mahsulot', layout: 'cards',
  intro: '<div class="hint" style="margin-bottom:14px">💡 Proteinlar saytda «Proteinlar» bo‘limida chiqadi. Mijoz saytdan buyurtma beradi — sizga Telegramga xabar keladi. «Mavjud» belgisini olib tashlasangiz — «Tugagan» deb ko‘rinadi.</div>',
  fields: [
    { k: 'image', label: 'Rasm', t: 'image' },
    { k: 'name', label: 'Nomi', req: true },
    { k: 'category', label: 'Kategoriya', t: 'select', opts: PCATS.map((c) => [c, c]) },
    { k: 'price', label: "Narxi (so'm)", t: 'number' },
    { k: 'oldPrice', label: 'Eski narxi (chegirma uchun)', t: 'number', def: 0 },
    { k: 'flavors', label: "Ta'mlar", hint: '(vergul bilan: Shokolad, Vanil)' },
    { k: 'description', label: 'Tavsif', t: 'textarea', rows: 3 },
    { k: 'sort', label: 'Tartib', t: 'number', def: 0 },
    { k: 'inStock', label: '✅ Mavjud (sotuvda)', t: 'check', def: true },
    { k: 'active', label: 'Saytda ko‘rinsin', t: 'check', def: true },
  ],
  card: (x) => `<div style="display:flex;gap:12px">${x.image ? `<img class="prod-img" src="${esc(x.image)}">` : '<div class="prod-img">🥤</div>'}<div><b>${esc(x.name)}</b><br><small class="muted">${esc(x.category)}</small><br><b>${money(x.price)}</b> ${x.inStock ? '' : '<span class="pill p-r">Tugagan</span>'} ${x.active ? '' : '<span class="pill p-n">Yashirin</span>'}</div></div>`,
});
VIEWS.news = crudPage({
  path: 'news', title: 'Yangilik', layout: 'cards',
  intro: '<div class="hint" style="margin-bottom:14px">💡 Yangilik saytning bosh sahifasida chiqadi. Qo‘shayotganda «Botga ham yuborish» belgilansa — barcha Telegram a’zolarga rasm bilan yuboriladi.</div>',
  extraForm: '<label class="chk"><input type="checkbox" name="broadcast"> ✈️ Barcha a’zolarga Telegram orqali ham yuborish</label>',
  fields: [
    { k: 'image', label: 'Rasm', t: 'image' },
    { k: 'title', label: 'Sarlavha', req: true },
    { k: 'text', label: 'Matn', t: 'textarea', rows: 6 },
    { k: 'pinned', label: '📌 Muhim (birinchi turadi)', t: 'check' },
    { k: 'published', label: 'Saytda ko‘rinsin', t: 'check', def: true },
  ],
  card: (x) => `${x.image ? `<img src="${esc(x.image)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:8px">` : ''}<b>${x.pinned ? '📌 ' : ''}${esc(x.title)}</b><p class="muted" style="font-size:13px">${esc(x.text).slice(0, 120)}...</p><small class="muted">${new Date(x.createdAt).toLocaleDateString('ru-RU')}</small> ${x.published ? '' : '<span class="pill p-n">Yashirin</span>'}`,
});
VIEWS.trainers = crudPage({
  path: 'trainers', title: 'Murabbiy', layout: 'cards',
  fields: [{ k: 'photo', label: 'Rasm', t: 'image' }, { k: 'name', label: 'Ism familiya', req: true }, { k: 'specialty', label: 'Yo‘nalishi' }, { k: 'experience', label: 'Tajriba', ph: '5 yil' }, { k: 'gender', label: 'Jins', t: 'select', opts: [['male', 'Erkak'], ['female', 'Ayol']] }, { k: 'phone', label: 'Telefon' }, { k: 'instagram', label: 'Instagram' }, { k: 'bio', label: 'Qisqacha', t: 'textarea', rows: 3 }, { k: 'active', label: 'Saytda ko‘rinsin', t: 'check', def: true }],
  card: (x) => `<div style="display:flex;gap:12px">${x.photo ? `<img class="prod-img" src="${esc(x.photo)}">` : '<div class="prod-img">🏋️</div>'}<div><b>${esc(x.name)}</b><br><small class="muted">${esc(x.specialty)} · ${esc(x.experience)}</small></div></div>`,
});
VIEWS.promos = crudPage({
  path: 'promos', title: 'Promokod',
  intro: '<div class="hint" style="margin-bottom:14px">💡 Promokodni Instagram yoki botda e’lon qiling. Mijoz saytda abonement/protein olayotganda kiritadi — chegirma avtomatik hisoblanadi.</div>',
  fields: [{ k: 'code', label: 'Kod', req: true, ph: 'YOZ2026' }, { k: 'type', label: 'Chegirma turi', t: 'select', opts: [['percent', 'Foiz (%)'], ['fixed', "Summa (so'm)"]] }, { k: 'value', label: 'Qiymati', t: 'number' }, { k: 'appliesTo', label: 'Nimaga', t: 'select', opts: [['all', 'Hammasiga'], ['plans', 'Abonementlarga'], ['products', 'Mahsulotlarga']] }, { k: 'maxUses', label: 'Maksimal foydalanish', hint: '(0 = cheksiz)', t: 'number', def: 0 }, { k: 'expires', label: 'Amal qilish muddati', t: 'date' }, { k: 'note', label: 'Izoh' }, { k: 'active', label: 'Faol', t: 'check', def: true }],
  cols: [['Kod', (x) => `<b style="font-size:15px;letter-spacing:1px">${esc(x.code)}</b><br><small class="muted">${esc(x.note)}</small>`], ['Chegirma', (x) => (x.type === 'percent' ? x.value + '%' : money(x.value))], ['Nimaga', (x) => ({ all: 'Hammasi', plans: 'Abonement', products: 'Mahsulot' }[x.appliesTo])], ['Ishlatilgan', (x) => `${x.used || 0}${x.maxUses ? ' / ' + x.maxUses : ''}`], ['Muddat', (x) => (x.expires ? fmtDate(x.expires) : '—')], ['Holat', (x) => (x.active ? '<span class="pill p-g">Faol</span>' : '<span class="pill p-n">O‘chiq</span>')]],
});
const ECATS = ['Ijara', 'Kommunal (svet, gaz, suv)', 'Ish haqi', 'Jihozlar', "Ta'mirlash", 'Reklama', 'Mahsulot xaridi', 'Tozalik', 'Boshqa'];
VIEWS.expenses = crudPage({
  path: 'expenses', title: 'Xarajat',
  intro: '<div class="hint" style="margin-bottom:14px">💡 Xarajatlarni kiritib boring — hisobotlarda <b>sof foyda</b> avtomatik hisoblanadi.</div>',
  fields: [{ k: 'date', label: 'Sana', t: 'date', def: tz() }, { k: 'category', label: 'Kategoriya', t: 'select', opts: ECATS.map((c) => [c, c]) }, { k: 'amount', label: "Summa (so'm)", t: 'number' }, { k: 'note', label: 'Izoh' }],
  cols: [['Sana', (x) => fmtDate(x.date)], ['Kategoriya', (x) => esc(x.category)], ['Summa', (x) => `<b>${money(x.amount)}</b>`], ['Izoh', (x) => esc(x.note)], ['Kiritdi', (x) => `<span class="muted">${esc(x.by)}</span>`]],
});

/* ---- Buyurtmalar ---- */
VIEWS.orders = async () => {
  const r = await api('/orders');
  const OS = { new: ['Yangi', 'p-y'], ready: ['Tayyor', 'p-b'], done: ['Berildi', 'p-g'], canceled: ['Bekor', 'p-r'] };
  $('#page').innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>№</th><th>Sana</th><th>Mijoz</th><th>Mahsulotlar</th><th>Jami</th><th>Holat</th><th>Amal</th></tr></thead><tbody>${r.items.map((o) => `<tr><td><b>#${o.no}</b></td><td>${fmtTs(o.createdAt)}</td><td class="nm"><b>${esc(o.memberName)}</b><small>${fmtPhone(o.phone)}</small></td><td>${o.items.map((i) => `${esc(i.name)}${i.flavor ? ' (' + esc(i.flavor) + ')' : ''} ×${i.qty}`).join('<br>')}${o.comment ? `<br><small class="muted">📝 ${esc(o.comment)}</small>` : ''}</td><td><b>${money(o.total)}</b><br><small class="muted">${MICON[o.method]} ${META.methods[o.method]}</small></td><td><span class="pill ${OS[o.status][1]}">${OS[o.status][0]}</span></td><td style="white-space:nowrap">${o.status === 'new' ? `<button class="btn sm" data-os="${o.id}:ready">📦 Tayyor</button> ` : ''}${['new', 'ready'].includes(o.status) ? `<button class="btn sm green" data-os="${o.id}:done">✅ Berildi</button> <button class="btn sm red" data-os="${o.id}:canceled">✕</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Buyurtmalar yo‘q</td></tr>'}</tbody></table></div><p class="muted mt">«Berildi» bosilganda to‘lov avtomatik kassaga yoziladi. «Tayyor» bosilganda mijozga botda xabar boradi.</p>`;
  $$('[data-os]').forEach((b) => (b.onclick = async () => { const [id, st] = b.dataset.os.split(':'); try { await api(`/orders/${id}/status`, { body: { status: st } }); toast('Saqlandi'); VIEWS.orders(); } catch (e) { toast(e.message, true); } }));
};

/* ---- Fikrlar ---- */
VIEWS.feedback = async () => {
  const r = await api('/feedback');
  const T = { complaint: ['😤 Shikoyat', 'p-r'], suggestion: ['💡 Taklif', 'p-b'], praise: ['🌟 Minnatdorchilik', 'p-g'] };
  let f = 'all';
  const draw = () => {
    const list = r.items.filter((x) => f === 'all' || x.type === f || x.status === f);
    $('#fbl').innerHTML = list.map((x) => `<div class="fb ${x.status === 'new' ? 'new' : ''}"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><span class="pill ${T[x.type][1]}">${T[x.type][0]}</span> ${x.rating ? `<span class="stars">${'★'.repeat(x.rating)}</span>` : ''} <b>${x.anonymous ? 'Anonim' : esc(x.name)}</b> <small class="muted">${x.anonymous ? '' : fmtPhone(x.phone)} · ${fmtTs(x.createdAt)} · ${x.source === 'bot' ? '✈️ bot' : '🌐 sayt'}</small></div><span class="pill ${x.status === 'new' ? 'p-y' : x.status === 'done' ? 'p-g' : 'p-n'}">${{ new: 'Yangi', seen: "Ko'rildi", done: 'Hal qilindi' }[x.status]}</span></div>
      <p style="margin-top:8px;white-space:pre-line">${esc(x.text)}</p>${x.reply ? `<div class="reply">↳ <b>${esc(x.repliedBy)}:</b> ${esc(x.reply)}</div>` : ''}
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">${!x.anonymous && (x.memberId || x.tgChatId) ? `<button class="btn sm gold" data-rp="${x.id}">↩️ Javob berish</button>` : ''}${x.status === 'new' ? `<button class="btn sm" data-fs="${x.id}:seen">👁 Ko'rildi</button>` : ''}${x.status !== 'done' ? `<button class="btn sm green" data-fs="${x.id}:done">✅ Hal qilindi</button>` : ''}</div></div>`).join('') || '<div class="empty">Yo‘q</div>';
    $$('[data-fs]').forEach((b) => (b.onclick = async () => { const [id, st] = b.dataset.fs.split(':'); await api('/feedback/' + id, { body: { status: st } }); VIEWS.feedback(); }));
    $$('[data-rp]').forEach((b) => (b.onclick = () => { modal(`<h3>Javob yozish</h3><form class="form" id="rpf"><textarea name="reply" rows="4" required></textarea><div class="hint blue">Javob mijozga Telegram (ulanmagan bo'lsa SMS) orqali yuboriladi</div><button class="btn gold">Yuborish</button></form>`); $('#rpf').onsubmit = async (e) => { e.preventDefault(); await api('/feedback/' + b.dataset.rp, { body: { reply: e.target.reply.value } }); closeModal(); toast('Javob yuborildi'); VIEWS.feedback(); }; }));
  };
  $('#page').innerHTML = `<div class="grid g4" style="margin-bottom:14px"><div class="kpi" style="--c:#e11d48"><small>Shikoyatlar</small><b>${r.items.filter((x) => x.type === 'complaint').length}</b></div><div class="kpi" style="--c:#2563eb"><small>Takliflar</small><b>${r.items.filter((x) => x.type === 'suggestion').length}</b></div><div class="kpi" style="--c:#16a34a"><small>Minnatdorchilik</small><b>${r.items.filter((x) => x.type === 'praise').length}</b></div><div class="kpi"><small>O'rtacha baho</small><b>${(() => { const a = r.items.filter((x) => x.rating); return a.length ? (a.reduce((s, x) => s + x.rating, 0) / a.length).toFixed(1) + ' ★' : '—'; })()}</b></div></div>
    <div class="chips" id="fbc">${[['all', 'Hammasi'], ['new', 'Yangi'], ['complaint', 'Shikoyat'], ['suggestion', 'Taklif'], ['praise', 'Minnatdorchilik']].map(([k, l]) => `<button data-f="${k}" class="${k === 'all' ? 'on' : ''}">${l}</button>`).join('')}</div><div id="fbl" class="grid"></div>`;
  $$('#fbc button').forEach((b) => (b.onclick = () => { f = b.dataset.f; $$('#fbc button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  draw();
};

/* ---- Transformatsiyalar ---- */
const pimgA = (id) => `/api/progress-img/${id}?token=${encodeURIComponent(token)}`;
VIEWS.progress = async () => {
  const r = await api('/progress');
  $('#page').innerHTML = `<div class="hint" style="margin-bottom:14px">📸 A'zolar kabinetida o'z o'zgarish rasmlarini yuklaydi. Kim rasmini <b>saytda ko'rsatishga ruxsat bergan</b> bo'lsa — shu yerda chiqadi. Siz tasdiqlasangiz, saytning «Natijalar» bo'limida «Oldin / Keyin» ko'rinishida chiqadi (kamida 2 ta tasdiqlangan rasm kerak). Bu yangi mijozlar uchun eng kuchli motivatsiya!</div>
    <div class="grid g4">${r.items.map((p) => `<div class="card" style="padding:10px">${p.hasPhoto ? `<img src="${pimgA(p.id)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px">` : ''}<div style="padding:8px 4px"><b>${esc(p.name)}</b> <small class="muted">${esc(p.code)}</small><br><small class="muted">${fmtDate(p.date)}${p.weight ? ' · ' + p.weight + ' kg' : ''}</small>${p.note ? `<br><small>${esc(p.note)}</small>` : ''}</div><div style="display:flex;gap:6px">${p.approved ? `<span class="pill p-g" style="align-self:center">Saytda</span><button class="btn sm red" data-pa="${p.id}:0">Yashirish</button>` : `<button class="btn sm green" data-pa="${p.id}:1" style="flex:1">✅ Saytga chiqarish</button>`}<button class="btn sm" data-m="${p.memberId}">👤</button></div></div>`).join('') || '<div class="empty" style="grid-column:1/-1">Hali hech kim rasmini ulashmagan</div>'}</div>`;
  bindMemberRows();
  $$('[data-pa]').forEach((b) => (b.onclick = async () => { const [id, v] = b.dataset.pa.split(':'); await api('/progress/' + id, { body: { approved: v === '1' } }); toast(v === '1' ? '✅ Saytga chiqarildi' : 'Yashirildi'); VIEWS.progress(); }));
};

/* ---- Xabarnomalar ---- */
const TPL_HELP = { training_today: "Mashg'ulot kuni ertalab yuboriladi (kun ora / har kuni rejimiga qarab)", payment_soon: 'Abonement tugashidan N kun oldin', payment_today: 'Abonement tugaydigan kuni', expired: 'Abonement tugagan kunning ertasiga', payment_received: "To'lov qabul qilinganda darhol", welcome: "Ro'yxatdan o'tganda / botga ulanganda", birthday: "Tug'ilgan kunida", missed: "Belgilangan kun davomida kelmasa (faqat Telegram)", freeze: 'Abonement muzlatilganda' };
const VARS = ['{ism}', '{familiya}', '{sana}', '{summa}', '{abonement}', '{telefon}', '{kod}'];
let nTab = 'send';
VIEWS.notify = async () => {
  $('#page').innerHTML = `<div class="tabs" id="ntabs"><button data-t="send">📣 Ommaviy xabar</button><button data-t="auto">⏰ Avtomatik eslatmalar</button><button data-t="log">📜 Yuborilganlar tarixi</button></div><div id="ntab"></div>`;
  $$('#ntabs button').forEach((b) => (b.onclick = () => { nTab = b.dataset.t; VIEWS.notify(); }));
  $$('#ntabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === nTab));
  const box = $('#ntab');
  if (nTab === 'send') {
    const AUD = [['all', "Barcha a'zolar"], ['active', 'Faol abonementlilar'], ['training', "Bugun mashg'ulot kuni bo'lganlar"], ['expiring', 'Muddati tugayotganlar (5 kun)'], ['expired', 'Muddati tugaganlar'], ['debtors', 'Qarzdorlar'], ['inactive', '7+ kun kelmaganlar'], ['none', 'Abonement olmaganlar'], ['women', '👩 Ayollar'], ['men', '👨 Erkaklar'], ['telegram', 'Faqat botga ulanganlar']];
    box.innerHTML = `<div class="grid g21"><div class="card"><form class="form" id="bf">
      <label>Kimga?<select name="audience">${AUD.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
      <div class="hint blue" id="bcount">Hisoblanmoqda...</div>
      <label>Xabar matni<div class="vars">${['{ism}', '{familiya}', '{kod}', '{telefon}'].map((v) => `<button type="button">${v}</button>`).join('')}</div><textarea name="text" rows="7" required placeholder="Masalan: {ism}, ertaga zalda yangi trenajyorlar taqdimoti! Kelishni unutmang 💪"></textarea></label>
      <div class="preview" id="bprev"></div>
      ${fieldHtml({ k: 'image', label: 'Rasm (faqat Telegram uchun, ixtiyoriy)', t: 'image' }, '')}
      <div style="display:flex;gap:18px;flex-wrap:wrap"><label class="chk"><input type="checkbox" name="telegram" checked> ✈️ Telegram</label><label class="chk"><input type="checkbox" name="sms"> 📱 SMS</label></div>
      <button class="btn gold big">📣 Yuborish</button></form></div>
      <div class="card"><h2>💡 Tayyor g'oyalar</h2><div class="grid" id="ideas">${[
        "{ism}, bu hafta oxirida PRIME GYM'da do'stingizni bepul olib keling! 🎁 Birga mashq qilish — ikki baravar motivatsiya 💪",
        "🔥 {ism}, faqat 3 kun! Abonementni yangilasangiz — 10% chegirma. Promokod: PRIME10",
        "{ism}, eslatma: ertaga zal texnik ishlar sababli soat 10:00 dan ochiladi. Tushunganingiz uchun rahmat! 🙏",
        "💪 {ism}, natija — bu har kungi kichik g'alabalar yig'indisi. Bugun ham o'zingizni yengishga keling! PRIME GYM",
        "🥤 Yangi protein keldi! {ism}, zalda sinab ko'ring — a'zolarimizga maxsus narx.",
      ].map((t) => `<button class="btn" style="white-space:normal;text-align:left;justify-content:flex-start;font-weight:500">${esc(t)}</button>`).join('')}</div></div></div>`;
    const f = $('#bf'); bindUploads(f);
    const prev = () => ($('#bprev').textContent = f.text.value.replace(/\{ism\}/g, 'Aziz').replace(/\{familiya\}/g, 'Karimov').replace(/\{kod\}/g, 'PG0001').replace(/\{telefon\}/g, fmtPhone(META.gym.phone)) || '...');
    const cnt = async () => { const r = await api('/broadcast/count', { body: { audience: f.audience.value } }); $('#bcount').innerHTML = `👥 <b>${r.count}</b> kishi · ✈️ Telegramda: <b>${r.telegram}</b> · 📱 SMS: <b>${r.count}</b>`; };
    f.audience.onchange = cnt; f.text.oninput = prev; cnt(); prev();
    $$('#bf .vars button').forEach((b) => (b.onclick = () => { f.text.setRangeText(b.textContent, f.text.selectionStart, f.text.selectionEnd, 'end'); f.text.focus(); prev(); }));
    $$('#ideas button').forEach((b) => (b.onclick = () => { f.text.value = b.textContent; prev(); }));
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!(await confirmBox(`Xabar ${$('#bcount').textContent.match(/\d+/)[0]} kishiga yuborilsinmi?`, 'Yuborish'))) return;
      try { const r = await api('/broadcast', { body: { audience: f.audience.value, text: f.text.value, image: f.image.value, telegram: f.telegram.checked, sms: f.sms.checked } }); toast(`📣 ${r.count} kishiga yuborilmoqda...`); f.text.value = ''; prev(); } catch (er) { toast(er.message, true); }
    };
  }
  if (nTab === 'auto') {
    const r = await api('/templates');
    const n = r.notify;
    box.innerHTML = `<div class="card"><h2>⏰ Avtomatik eslatmalar sozlamasi</h2><form class="form" id="nf">
      <div class="row3"><label>Har kuni yuborish vaqti<input type="time" name="time" value="${n.time}"></label><label>To'lovdan necha kun oldin eslatish<input name="paymentDaysBefore" value="${(n.paymentDaysBefore || []).join(', ')}" placeholder="3, 1"></label><label>Necha kun kelmasa "sog'indik" xabari<input type="number" name="missedDays" value="${n.missedDays}"><small>0 = o'chiq</small></label></div>
      <div style="display:flex;gap:18px;flex-wrap:wrap">
        <label class="chk"><input type="checkbox" name="trainingDay" ${n.trainingDay ? 'checked' : ''}> Mashg'ulot kuni eslatmasi</label>
        <label class="chk"><input type="checkbox" name="trainingSms" ${n.trainingSms ? 'checked' : ''}> ↳ mashg'ulot eslatmasini SMSda ham</label>
        <label class="chk"><input type="checkbox" name="paymentToday" ${n.paymentToday ? 'checked' : ''}> To'lov kuni eslatmasi</label>
        <label class="chk"><input type="checkbox" name="expiredNotice" ${n.expiredNotice ? 'checked' : ''}> Tugagani haqida</label>
        <label class="chk"><input type="checkbox" name="birthday" ${n.birthday ? 'checked' : ''}> Tug'ilgan kun tabrigi</label></div>
      <div style="display:flex;gap:18px"><b>Kanallar:</b><label class="chk"><input type="checkbox" name="ch_tg" ${n.channels.telegram ? 'checked' : ''}> ✈️ Telegram</label><label class="chk"><input type="checkbox" name="ch_sms" ${n.channels.sms ? 'checked' : ''}> 📱 SMS</label></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold">💾 Saqlash</button><button type="button" class="btn" id="runNow">▶️ Bugungi eslatmalarni hozir yuborish</button></div></form></div>
      <h2 style="margin:20px 0 10px;font-size:16px">✍️ Xabar shablonlari <small class="muted" style="font-weight:500">— matnni o'zgartiring, {ism} kabi so'zlar avtomatik almashadi</small></h2>
      <div class="grid g2">${Object.entries(r.templates).map(([k, t]) => `<div class="card"><h2>${esc(t.title)}</h2><p class="muted" style="font-size:12px;margin:-6px 0 8px">${TPL_HELP[k] || ''}</p><div class="vars" style="margin-bottom:6px">${VARS.map((v) => `<button type="button" data-tv="${k}">${v}</button>`).join('')}</div><textarea data-tpl="${k}" rows="5" style="width:100%;border:1px solid var(--line);border-radius:10px;padding:10px">${esc(t.text)}</textarea><div class="preview" data-pv="${k}" style="margin-top:8px"></div><div style="display:flex;gap:6px;margin-top:8px"><button class="btn sm" data-test="${k}">🧪 Sinab ko'rish</button><span class="muted" style="font-size:12px;align-self:center" data-len="${k}"></span></div></div>`).join('')}</div>
      <button class="btn gold big mt" id="saveTpl">💾 Shablonlarni saqlash</button>`;
    const pv = (k) => {
      const t = $(`[data-tpl="${k}"]`).value;
      const out = t.replace(/\{ism\}/g, 'Aziz').replace(/\{familiya\}/g, 'Karimov').replace(/\{sana\}/g, fmtDate(addD(tz(), 3))).replace(/\{summa\}/g, "200 000 so'm").replace(/\{abonement\}/g, 'Zal — har kuni').replace(/\{telefon\}/g, fmtPhone(META.gym.phone)).replace(/\{kod\}/g, 'PG0001');
      $(`[data-pv="${k}"]`).textContent = out;
      const sms = out.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '');
      $(`[data-len="${k}"]`).textContent = `SMS: ~${sms.length} belgi (${Math.ceil(sms.length / 160)} ta SMS)`;
    };
    $$('[data-tpl]').forEach((t) => { t.oninput = () => pv(t.dataset.tpl); pv(t.dataset.tpl); });
    $$('[data-tv]').forEach((b) => (b.onclick = () => { const t = $(`[data-tpl="${b.dataset.tv}"]`); t.setRangeText(b.textContent, t.selectionStart, t.selectionEnd, 'end'); t.focus(); pv(b.dataset.tv); }));
    $('#saveTpl').onclick = async () => { const templates = {}; $$('[data-tpl]').forEach((t) => (templates[t.dataset.tpl] = { text: t.value })); await api('/templates', { method: 'PUT', body: { templates } }); toast('✅ Shablonlar saqlandi'); };
    $$('[data-test]').forEach((b) => (b.onclick = () => pickMember(async (m) => {
      modal(`<h3>Sinov: ${esc(m.firstName)}</h3><form class="form" id="tf"><label class="chk"><input type="checkbox" name="telegram" checked> ✈️ Telegram</label><label class="chk"><input type="checkbox" name="sms"> 📱 SMS</label><button class="btn gold">Yuborish</button></form>`);
      $('#tf').onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/templates/test', { body: { memberId: m.id, key: b.dataset.test, text: $(`[data-tpl="${b.dataset.test}"]`)?.value, telegram: e.target.telegram.checked, sms: e.target.sms.checked } }); closeModal(); toast(`Telegram: ${r.telegram || '—'} · SMS: ${r.sms || '—'}`); } catch (er) { toast(er.message, true); } };
    })));
    $('#nf').onsubmit = async (e) => {
      e.preventDefault(); const f = e.target;
      await api('/templates', { method: 'PUT', body: { notify: { time: f.time.value, paymentDaysBefore: f.paymentDaysBefore.value, missedDays: f.missedDays.value, trainingDay: f.trainingDay.checked, trainingSms: f.trainingSms.checked, paymentToday: f.paymentToday.checked, expiredNotice: f.expiredNotice.checked, birthday: f.birthday.checked, channels: { telegram: f.ch_tg.checked, sms: f.ch_sms.checked } } } });
      toast('✅ Saqlandi');
    };
    $('#runNow').onclick = async () => { if (!(await confirmBox('Bugungi eslatmalar hozir yuborilsinmi? (bugun yuborilganlarga qayta ketmaydi)', 'Yuborish'))) return; const r = await api('/notify/run', { body: {} }); toast(`Yuborildi: mashg'ulot ${r.training}, to'lov ${r.paySoon + r.payToday}, tugagan ${r.expired}, t/k ${r.birthday}`); };
  }
  if (nTab === 'log') {
    const r = await api('/messages');
    box.innerHTML = `<div class="grid g3" style="margin-bottom:14px"><div class="kpi" style="--c:#16a34a"><small>Yetkazildi</small><b>${r.stats.sent}</b></div><div class="kpi" style="--c:#e11d48"><small>Xato</small><b>${r.stats.failed}</b></div><div class="kpi" style="--c:#2563eb"><small>Test rejimida (SMS ketmagan)</small><b>${r.stats.test}</b></div></div>
      <div class="tbl-wrap"><table><thead><tr><th>Vaqt</th><th>Kimga</th><th>Kanal</th><th>Turi</th><th>Matn</th><th>Holat</th></tr></thead><tbody>${r.items.map((x) => `<tr><td>${fmtTs(x.ts)}</td><td class="nm"><b>${esc(x.name)}</b><small>${fmtPhone(x.phone)}</small></td><td>${x.channel === 'sms' ? '📱 SMS' : '✈️ TG'}</td><td class="muted">${esc(x.type)}</td><td style="max-width:360px"><small>${esc(x.text).slice(0, 140)}</small></td><td><span class="pill ${x.status === 'sent' ? 'p-g' : x.status === 'test' ? 'p-b' : x.status === 'skipped' ? 'p-n' : 'p-r'}" title="${esc(x.error)}">${{ sent: 'Yetkazildi', test: 'Test', skipped: "O'tkazildi", failed: 'Xato' }[x.status] || x.status}</span>${x.error ? `<br><small class="muted">${esc(x.error).slice(0, 60)}</small>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Hali yo‘q</td></tr>'}</tbody></table></div>`;
  }
};

/* ---- Hisobotlar ---- */
let rF = { from: tz().slice(0, 8) + '01', to: tz() };
VIEWS.reports = async () => {
  const s = await api(`/report?from=${rF.from}&to=${rF.to}`);
  const PR = [['Bugun', tz(), tz()], ['Kecha', addD(tz(), -1), addD(tz(), -1)], ['7 kun', addD(tz(), -6), tz()], ['Shu oy', tz().slice(0, 8) + '01', tz()], ['O‘tgan oy', (() => { const d = new Date(tz().slice(0, 8) + '01'); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10); })(), addD(tz().slice(0, 8) + '01', -1)], ['Yil', tz().slice(0, 4) + '-01-01', tz()]];
  const ex = (type, fmt) => `/api/admin/export?type=${type}&format=${fmt}&from=${rF.from}&to=${rF.to}&token=${token}`;
  const maxPlan = Math.max(1, ...Object.values(s.planCount));
  const m1 = tz().slice(0, 8) + '01';
  const q = (type, fmt, a, b) => `/api/admin/export?type=${type}&format=${fmt}&from=${a}&to=${b}&token=${token}`;
  const QUICK = [
    ['🧾', 'Bugungi kassa', "Bugun qilingan barcha to'lovlar, aniq vaqti bilan", q('payments', 'xlsx', tz(), tz()), 'Excel'],
    ['📊', 'Shu oy — to‘liq hisobot', "Tushum, xarajat, a'zolar, tashriflar — bitta faylda", q('all', 'xlsx', m1, tz()), 'Excel'],
    ['📄', 'Shu oy — boshliq uchun', 'Moliyaviy xulosa, chop etishga tayyor', q('summary', 'pdf', m1, tz()), 'PDF'],
    ['⚠️', 'Qarzdorlar ro‘yxati', "Kim qancha qarz — telefon raqami bilan", q('debtors', 'xlsx', '2000-01-01', tz()), 'Excel'],
  ];
  $('#page').innerHTML = `<div class="dl-quick">${QUICK.map(([i, t, d, h, f]) => `<a class="dlq" href="${h}"><span class="dlq-i">${i}</span><span class="dlq-t"><b>${t}</b><small>${d}</small></span><span class="dlq-f">${f} ↓</span></a>`).join('')}</div>
  <div class="bar"><input type="date" id="rfrom" value="${rF.from}"><span>—</span><input type="date" id="rto" value="${rF.to}">${PR.map(([l, a, b]) => `<button class="btn sm ${a === rF.from && b === rF.to ? 'dark' : ''}" data-pr="${a}|${b}">${l}</button>`).join('')}</div>
  <div class="grid g4"><div class="kpi" style="--c:#B8955A"><small>Jami tushum</small><b>${money(s.revenue)}</b><span>${s.paymentsCount} ta to'lov · o'rtacha ${short(s.avgCheck)}</span></div><div class="kpi" style="--c:#e11d48"><small>Xarajatlar</small><b>${money(s.expenses)}</b></div><div class="kpi" style="--c:#16a34a"><small>Sof foyda</small><b style="color:${s.profit < 0 ? 'var(--red)' : 'inherit'}">${money(s.profit)}</b></div><div class="kpi" style="--c:#f97316"><small>Umumiy qarzdorlik</small><b>${money(s.debtTotal)}</b><span>${s.debtors} kishi</span></div></div>
  <div class="grid g4 mt"><div class="kpi" style="--c:#2563eb"><small>Yangi a'zolar</small><b>${s.newMembers}</b></div><div class="kpi" style="--c:#7c3aed"><small>Sotilgan abonement</small><b>${s.subsSold}</b></div><div class="kpi" style="--c:#06b6d4"><small>Tashriflar</small><b>${s.visits}</b></div><div class="kpi" style="--c:#229ed9"><small>Botga ulangan</small><b>${s.telegramLinked} / ${s.totalMembers}</b></div></div>
  <div class="card mt"><h2>📥 Yuklab olish (Excel / PDF)</h2><div class="tbl-wrap"><table><tbody>${[['summary', '📊 Umumiy moliyaviy hisobot'], ['all', '📚 To‘liq hisobot (barcha jadvallar, bitta Excel)'], ['payments', "💰 To'lovlar"], ['subscriptions', '🏋️ Sotilgan abonementlar'], ['members', "👥 A'zolar ro'yxati"], ['debtors', '⚠️ Qarzdorlar'], ['visits', '🏃 Tashriflar'], ['expenses', '🧾 Xarajatlar'], ['orders', '🥤 Protein buyurtmalari'], ['feedback', '💬 Taklif va shikoyatlar']].map(([k, l]) => `<tr><td><b>${l}</b></td><td style="text-align:right;white-space:nowrap"><a class="btn sm green" href="${ex(k, 'xlsx')}">📗 Excel</a> ${k !== 'all' ? `<a class="btn sm red" href="${ex(k, 'pdf')}">📕 PDF</a>` : ''}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="grid g2 mt"><div class="card"><h2>Kunlik tushum</h2>${barChart(s.days, 'revenue')}</div><div class="card"><h2>Kunlik xarajat</h2>${barChart(s.days, 'expenses', '#e11d48')}</div></div>
  <div class="grid g3 mt">
    <div class="card"><h2>To'lov usullari</h2><div class="bars">${Object.entries(s.byMethod).map(([k, v]) => `<div class="r"><span>${MICON[k]} ${META.methods[k]}</span><div class="t"><i style="width:${(v / (s.revenue || 1)) * 100}%"></i></div><b>${short(v)}</b></div>`).join('')}<div class="r"><span>🌐 Onlayn</span><div class="t"><i style="width:${(s.byChannel.online / (s.revenue || 1)) * 100}%"></i></div><b>${short(s.byChannel.online)}</b></div><div class="r"><span>🏢 Ofline</span><div class="t"><i style="width:${(s.byChannel.offline / (s.revenue || 1)) * 100}%"></i></div><b>${short(s.byChannel.offline)}</b></div></div></div>
    <div class="card"><h2>Abonementlar reytingi</h2><div class="bars">${Object.entries(s.planCount).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="r"><span>${esc(k)}</span><div class="t"><i style="width:${(v / maxPlan) * 100}%"></i></div><b>${v} ta</b></div>`).join('') || '<div class="empty">Yo‘q</div>'}</div></div>
    <div class="card"><h2>A'zolar holati</h2><div class="bars">${Object.entries(s.statusCount).map(([k, v]) => `<div class="r"><span>${(ST[k] || [k])[0]}</span><div class="t"><i style="width:${(v / (s.totalMembers || 1)) * 100}%"></i></div><b>${v}</b></div>`).join('')}<div class="r"><span>👨 Erkak</span><div class="t"><i style="width:${(s.men / (s.totalMembers || 1)) * 100}%"></i></div><b>${s.men}</b></div><div class="r"><span>👩 Ayol</span><div class="t"><i style="width:${(s.women / (s.totalMembers || 1)) * 100}%"></i></div><b>${s.women}</b></div></div></div>
  </div>`;
  $('#rfrom').onchange = (e) => { rF.from = e.target.value; VIEWS.reports(); };
  $('#rto').onchange = (e) => { rF.to = e.target.value; VIEWS.reports(); };
  $$('[data-pr]').forEach((b) => (b.onclick = () => { [rF.from, rF.to] = b.dataset.pr.split('|'); VIEWS.reports(); }));
};

/* ---- Sozlamalar ---- */
VIEWS.settings = async () => {
  const { settings: s, adminLink } = await api('/settings');
  const g = s.gym;
  $('#page').innerHTML = `<div class="grid g2">
  <div class="card"><h2>🏋️ Zal ma'lumotlari</h2><form class="form" id="sg">
    <div class="row"><label>Nomi<input name="name" value="${esc(g.name)}"></label><label>Shahar<input name="city" value="${esc(g.city)}"></label></div>
    <label>Shior<input name="slogan" value="${esc(g.slogan)}"></label>
    <div class="row"><label>Telefon<input name="phone" value="${esc(fmtPhone(g.phone))}"></label><label>Instagram<input name="instagram" value="${esc(g.instagram)}"></label></div>
    <label>Manzil<input name="address" value="${esc(g.address)}"></label>
    <div class="row3"><label>Ish vaqti<input name="hoursText" value="${esc(g.hoursText)}"></label><label>Ayollar vaqti<input name="womenHours" value="${esc(g.womenHours)}"></label><label>Erkaklar vaqti<input name="menHours" value="${esc(g.menHours)}"></label></div>
    <div class="row3"><label>Xarita qidiruvi<input name="mapQuery" value="${esc(g.mapQuery)}"></label><label>Kenglik (lat)<input name="lat" value="${g.lat || ''}"></label><label>Uzunlik (lng)<input name="lng" value="${g.lng || ''}"></label></div>
    <div class="row3"><label>A'zolar (bosh sahifa)<input name="st_members" value="${esc(g.stats.members)}"></label><label>Murabbiylar<input name="st_trainers" value="${esc(g.stats.trainers)}"></label><label>Trenajyorlar<input name="st_equipment" value="${esc(g.stats.equipment)}"></label></div>
    ${fieldHtml({ k: 'heroImage', label: 'Bosh sahifa fon rasmi (zal surati)', t: 'image' }, g.heroImage)}
    <label>Sayt manzili (https://...)<input name="siteUrl" value="${esc(g.siteUrl)}" placeholder="https://primegym.uz"><small>Botdagi «Saytda sotib olish» tugmalari uchun</small></label>
    <label>Do'st taklif qilgani uchun bonus (kun)<input type="number" name="referralBonusDays" value="${s.referralBonusDays}"></label>
    <button class="btn gold">💾 Saqlash</button></form></div>
  <div>
  <div class="card"><h2>💳 To'lov usullari</h2><form class="form" id="sp">
    <div style="display:flex;gap:14px;flex-wrap:wrap">${Object.entries(META.methods).map(([k, v]) => `<label class="chk"><input type="checkbox" name="m_${k}" ${s.payments.methods[k] ? 'checked' : ''}> ${MICON[k]} ${v}</label>`).join('')}</div>
    <div class="row"><label>Karta raqami (o'tkazma uchun)<input name="cardNumber" value="${esc(s.payments.cardNumber)}"></label><label>Karta egasi<input name="cardHolder" value="${esc(s.payments.cardHolder)}"></label></div>
    <div class="row"><label>Click to'lov havolasi<input name="clickLink" value="${esc(s.payments.clickLink)}"></label><label>Payme to'lov havolasi<input name="paymeLink" value="${esc(s.payments.paymeLink)}"></label></div>
    <button class="btn gold">💾 Saqlash</button></form></div>
  <div class="card mt"><h2>✈️ Telegram bot ${s.telegram.botUsername ? `<a href="https://t.me/${esc(s.telegram.botUsername)}" target="_blank" class="pill p-b">@${esc(s.telegram.botUsername)}</a>` : ''}</h2><form class="form" id="st">
    <label>Bot token<input name="botToken" value="${esc(s.telegram.botToken)}"></label>
    <div class="hint blue"><b>Admin xabarlari:</b> yangi a'zo, onlayn to'lov, buyurtma va shikoyatlar Telegramga kelishi uchun quyidagi havolani <b>o'z telefoningizda</b> oching va START bosing. Ulangan adminlar: <b>${s.telegram.adminChatIds.length}</b> ${s.telegram.adminChatIds.length ? `<button type="button" class="btn sm" id="clrAd">Tozalash</button>` : ''}<br>${adminLink ? `<a href="${esc(adminLink)}" target="_blank" style="word-break:break-all">${esc(adminLink)}</a>` : ''}</div>
    <label>Webhook manzil (faqat hostingda)<input name="webhook" value="${esc(s.telegram.webhook)}" placeholder="bo'sh = polling rejimi"></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold">💾 Saqlash</button><button type="button" class="btn" id="botSetup">🤖 Bot profilini sozlash</button><label class="btn" style="cursor:pointer">🖼 Bot rasmi<input type="file" accept="image/*" id="botPhoto" hidden></label></div></form></div>
  <div class="card mt"><h2>🔥 Aksiya banneri (saytda taymer bilan)</h2><form class="form" id="spr">
    <div class="hint">Saytdagi narxlar ustida «aksiya tugashiga: 2 kun 14:05:33» taymeri chiqadi — mijozni hozir sotib olishga undaydi. Eski narxni abonement tahririda «Eski narx» maydoniga yozing: saytda u chizilgan holda ko'rinadi.</div>
    <label class="chk"><input type="checkbox" name="enabled" ${s.promo?.enabled ? 'checked' : ''}> Aksiya banneri yoqilgan</label>
    <div class="row"><label>Sarlavha<input name="title" value="${esc(s.promo?.title || '')}" placeholder="Shu oy uchun maxsus narxlar"></label><label>Tugash sanasi<input type="date" name="endsAt" value="${esc(s.promo?.endsAt || '')}"><small>Bo'sh qolsa — oy oxirigacha</small></label></div>
    <label>Qisqa matn<input name="text" value="${esc(s.promo?.text || '')}"></label>
    <button class="btn gold">💾 Saqlash</button></form></div>
  <div class="card mt"><h2>📱 SMS</h2><form class="form" id="ss">
    <label>SMS qanday yuborilsin?<select name="provider">
      <option value="android" ${s.sms.provider === 'android' ? 'selected' : ''}>Bepul — zalning Android telefoni orqali (SIM-karta)</option>
      <option value="eskiz" ${s.sms.provider !== 'android' ? 'selected' : ''}>Pullik — Eskiz.uz xizmati</option></select></label>
    <div data-prov="android">
      <div class="hint"><b>Bepul usul:</b> zaldagi istalgan Android telefonga <a href="https://sms-gate.app" target="_blank">SMS Gateway for Android</a> ilovasini o'rnating (bepul). Ilovada «Cloud server»ni yoqib, «Online» tugmasini bosing — ilova <b>login</b> va <b>parol</b> beradi, ularni shu yerga yozing. SMS shu telefondagi SIM-kartadan ketadi: faqat SIM tarifidagi SMS paketi sarflanadi. Telefon internetga ulangan va quvvatlangan bo'lishi kerak.</div>
      <div class="row"><label>Ilova logini<input name="gwUser" value="${esc(s.sms.gwUser || '')}" autocomplete="off"></label><label>Ilova paroli<input name="gwPass" type="password" value="${esc(s.sms.gwPass || '')}" autocomplete="new-password"></label></div>
      <label>Server manzili (ixtiyoriy)<input name="gwUrl" value="${esc(s.sms.gwUrl || '')}" placeholder="bo'sh = sms-gate.app bulutli server"><small>Faqat «Local server» rejimida: http://TELEFON-IP:8080/message</small></label>
    </div>
    <div data-prov="eskiz">
      <div class="hint">SMS yuborish uchun <a href="https://eskiz.uz" target="_blank">eskiz.uz</a> da ro'yxatdan o'ting, balans to'ldiring va shablon matnlarini tasdiqlating. So'ng email va parolni shu yerga kiriting.</div>
      <div class="row"><label>Eskiz email<input name="email" value="${esc(s.sms.email)}"></label><label>Eskiz parol<input name="password" type="password" value="${esc(s.sms.password)}"></label></div>
      <label>Yuboruvchi nomi (from)<input name="from" value="${esc(s.sms.from)}"><small>Standart: 4546. Shaxsiy nom (masalan PRIMEGYM) Eskizda alohida olinadi</small></label>
    </div>
    <div class="hint"><b>Test rejimida</b> SMS haqiqatda ketmaydi — faqat tarixga yoziladi.</div>
    <div style="display:flex;gap:18px"><label class="chk"><input type="checkbox" name="enabled" ${s.sms.enabled ? 'checked' : ''}> SMS yoqilgan</label><label class="chk"><input type="checkbox" name="testMode" ${s.sms.testMode ? 'checked' : ''}> Test rejimi</label></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold">💾 Saqlash</button><button type="button" class="btn" id="smsTest">🧪 Test SMS</button></div></form></div>
  <div class="card mt"><h2>🔑 Parolim</h2><form class="form" id="pw"><div class="row"><input type="password" name="oldPassword" placeholder="Eski parol" required><input type="password" name="newPassword" placeholder="Yangi parol (6+)" required></div><button class="btn">O'zgartirish</button></form></div>
  </div></div>`;
  bindUploads($('#sg'));
  phoneMask($('#sg [name=phone]'));
  const save = async (body) => { try { await api('/settings', { method: 'PUT', body }); toast('✅ Saqlandi'); META = await api('/me'); } catch (e) { toast(e.message, true); } };
  $('#sg').onsubmit = (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); save({ gym: { ...f, stats: { members: f.st_members, trainers: f.st_trainers, equipment: f.st_equipment } }, referralBonusDays: f.referralBonusDays }); };
  $('#sp').onsubmit = (e) => { e.preventDefault(); const f = e.target; const methods = {}; Object.keys(META.methods).forEach((k) => (methods[k] = f['m_' + k].checked)); save({ payments: { methods, cardNumber: f.cardNumber.value, cardHolder: f.cardHolder.value, clickLink: f.clickLink.value, paymeLink: f.paymeLink.value } }); };
  $('#st').onsubmit = (e) => { e.preventDefault(); save({ telegram: { botToken: e.target.botToken.value, webhook: e.target.webhook.value } }).then(() => VIEWS.settings()); };
  $('#spr').onsubmit = (e) => { e.preventDefault(); const f = e.target; save({ promo: { enabled: f.enabled.checked, title: f.title.value, text: f.text.value, endsAt: f.endsAt.value } }); };
  const provSync = () => $$('#ss [data-prov]').forEach((d) => (d.style.display = d.dataset.prov === $('#ss [name=provider]').value ? '' : 'none'));
  $('#ss [name=provider]').onchange = provSync; provSync();
  $('#ss').onsubmit = (e) => { e.preventDefault(); const f = e.target; save({ sms: { provider: f.provider.value, gwUser: f.gwUser.value, gwPass: f.gwPass.value, gwUrl: f.gwUrl.value, email: f.email.value, password: f.password.value, from: f.from.value, enabled: f.enabled.checked, testMode: f.testMode.checked } }); };
  if ($('#clrAd')) $('#clrAd').onclick = () => save({ telegram: { adminChatIds: [] } }).then(() => VIEWS.settings());
  $('#botSetup').onclick = async () => { try { const r = await api('/bot/setup', { body: {} }); const bad = Object.entries(r).filter(([, v]) => !v.ok); toast(bad.length ? 'Xato: ' + bad.map(([k, v]) => k + ': ' + v.description).join('; ') : '✅ Bot nomi, tavsifi va buyruqlari sozlandi', !!bad.length); } catch (e) { toast(e.message, true); } };
  $('#botPhoto').onchange = async (e) => { const fd = new FormData(); fd.append('image', e.target.files[0]); try { const r = await api('/bot/photo', { body: fd }); toast(r.ok ? '✅ Bot rasmi o‘rnatildi' : 'Telegram: ' + r.description + " — @BotFather orqali o'rnating", !r.ok); } catch (er) { toast(er.message, true); } };
  $('#smsTest').onclick = () => { modal(`<h3>Test SMS</h3><form class="form" id="tsm"><label>Telefon<input name="phone" required></label><label>Matn<textarea name="text" rows="3">PRIME GYM: test SMS. Tizim ishlayapti!</textarea></label><button class="btn gold">Yuborish</button></form>`); phoneMask($('#tsm [name=phone]')); $('#tsm').onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/sms/test', { body: Object.fromEntries(new FormData(e.target)) }); closeModal(); toast(r.ok ? `✅ ${r.status === 'test' ? 'Test rejimi — haqiqiy SMS ketmadi' : 'SMS yuborildi'}` : '❌ ' + r.error, !r.ok); } catch (er) { toast(er.message, true); } }; };
  $('#pw').onsubmit = async (e) => { e.preventDefault(); try { await api('/password', { body: Object.fromEntries(new FormData(e.target)) }); toast('✅ Parol o‘zgartirildi'); e.target.reset(); } catch (er) { toast(er.message, true); } };
};
VIEWS.admins = async () => {
  const r = await api('/admins');
  $('#page').innerHTML = `<div class="hint" style="margin-bottom:14px">👑 <b>Boshliq</b> — hamma narsani ko'radi: sozlamalar, nazorat jurnali, to'lovni o'chirish. 🧑‍💼 <b>Administrator</b> — kundalik ish: a'zolar, to'lov, kirish, xabarlar. Barcha amallar nazorat jurnaliga yoziladi.</div>
    <div class="bar"><button class="btn gold" id="adAdd">➕ Xodim qo'shish</button></div>
    <div class="tbl-wrap"><table><thead><tr><th>Ism</th><th>Login</th><th>Rol</th><th>Oxirgi kirish</th><th>Holat</th><th></th></tr></thead><tbody>${r.items.map((a) => `<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.login)}</td><td>${a.role === 'owner' ? '👑 Boshliq' : '🧑‍💼 Administrator'}</td><td class="muted">${fmtTs(a.lastLogin) || '—'}</td><td>${a.active ? '<span class="pill p-g">Faol</span>' : '<span class="pill p-n">O‘chirilgan</span>'}</td><td><button class="btn sm" data-ad="${a.id}">✏️</button></td></tr>`).join('')}</tbody></table></div>`;
  const form = (a) => {
    modal(`<h3>${a ? 'Xodimni tahrirlash' : "Xodim qo'shish"}</h3><form class="form" id="af"><label>Ism<input name="name" value="${esc(a?.name)}" required></label>${a ? '' : '<label>Login<input name="login" required></label>'}<label>Rol<select name="role"><option value="admin">🧑‍💼 Administrator</option><option value="owner" ${a?.role === 'owner' ? 'selected' : ''}>👑 Boshliq</option></select></label><label>Parol ${a ? "<small>(bo'sh = o'zgarmaydi)</small>" : ''}<input name="password" ${a ? '' : 'required'}></label>${a ? `<label class="chk"><input type="checkbox" name="active" ${a.active ? 'checked' : ''}> Faol (kira oladi)</label>` : ''}<div class="err" id="afErr"></div><button class="btn gold">Saqlash</button></form>`);
    $('#af').onsubmit = async (e) => { e.preventDefault(); const b = Object.fromEntries(new FormData(e.target)); if (a) b.active = e.target.active.checked; try { await api('/admins' + (a ? '/' + a.id : ''), { method: a ? 'PUT' : 'POST', body: b }); closeModal(); toast('Saqlandi'); VIEWS.admins(); } catch (er) { $('#afErr').textContent = er.message; } };
  };
  $('#adAdd').onclick = () => form(null);
  $$('[data-ad]').forEach((b) => (b.onclick = () => form(r.items.find((x) => x.id === b.dataset.ad))));
};
VIEWS.audit = async () => {
  const r = await api('/audit');
  let q = '';
  const draw = () => { $('#al').innerHTML = r.items.filter((x) => !q || `${x.adminName} ${x.action} ${x.details}`.toLowerCase().includes(q)).slice(0, 500).map((x) => `<tr><td>${fmtTs(x.ts)}</td><td><b>${esc(x.adminName)}</b></td><td>${esc(x.action)}</td><td class="muted">${esc(x.details)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Yo‘q</td></tr>'; };
  $('#page').innerHTML = `<div class="hint" style="margin-bottom:14px">👁 Bu yerda har bir xodimning har bir amali yoziladi: kim, qachon, nima qildi. Pul bilan bog'liq amallarni nazorat qilib boring.</div><div class="bar"><input class="search" id="aq" placeholder="🔍 Qidirish: xodim, amal..."></div><div class="tbl-wrap"><table><thead><tr><th>Vaqt</th><th>Xodim</th><th>Amal</th><th>Tafsilot</th></tr></thead><tbody id="al"></tbody></table></div>`;
  $('#aq').oninput = (e) => { q = e.target.value.toLowerCase(); draw(); };
  draw();
};

/* ---------- Boot ---------- */
async function boot() {
  try {
    META = await api('/me'); ME = META.admin;
    $('#login').classList.add('hidden'); $('#app').classList.remove('hidden');
    $('#whoami').textContent = (ME.role === 'owner' ? '👑 ' : '🧑‍💼 ') + ME.name;
    const h = location.hash.slice(1);
    go(VIEWS[h] ? h : 'dash');
    setInterval(async () => { try { const d = await api('/dashboard'); counts.payments = d.pendingPayments.length; counts.feedback = d.newFeedback; counts.orders = d.newOrders; renderMenu(CUR); } catch {} }, 60000);
  } catch { showLogin(); }
}
if (token) boot(); else showLogin();
})();
