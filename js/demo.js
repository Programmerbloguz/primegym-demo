/* PRIME GYM — DEMO rejim (GitHub Pages, serversiz).
   Barcha /api/ so'rovlari demo-data.json dagi tayyor javoblardan olinadi.
   Ma'lumotlar o'ylab topilgan; saqlash amallari hech narsani o'zgartirmaydi. */
(function () {
  const BASE = window.PG_BASE || '';
  const realFetch = window.fetch.bind(window);
  let DATA = null;
  const load = () => DATA || (DATA = realFetch(BASE + '/demo-data.json').then((r) => r.json()));
  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const T = (d) => { const s = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10); return d ? s : s; };

  // admin: login ekranisiz ochilsin
  try { if (location.pathname.includes('/admin') && !localStorage.getItem('pg_admin')) localStorage.setItem('pg_admin', 'demo'); } catch {}

  function note(msg) {
    let el = document.getElementById('demoNote');
    if (!el) { el = document.createElement('div'); el.id = 'demoNote'; document.body.appendChild(el); }
    el.textContent = msg; el.className = 'show';
    clearTimeout(el._t); el._t = setTimeout(() => (el.className = ''), 3200);
  }

  async function handle(url, init = {}) {
    const D = await load();
    const method = (init.method || 'GET').toUpperCase();
    const u = new URL(url, location.origin);
    const p = u.pathname.slice(u.pathname.indexOf('/api/'));
    const q = u.searchParams;
    const key = `${method} ${p}${u.search}`;
    let body = {};
    try { body = typeof init.body === 'string' ? JSON.parse(init.body) : {}; } catch {}
    await wait(120 + Math.random() * 160);

    if (method === 'GET') {
      if (D[key]) return json(D[key]);
      if (p === '/api/admin/members') {
        const base = D[`GET /api/admin/members?filter=${q.get('filter') || 'all'}`] || D['GET /api/admin/members'];
        let items = base.items || [];
        const s = (q.get('q') || '').toLowerCase();
        if (s) { const sd = s.replace(/\D/g, ''); items = items.filter((v) => `${v.firstName} ${v.lastName} ${v.code}`.toLowerCase().includes(s) || (sd.length >= 3 && String(v.phone).includes(sd))); }
        if (q.get('limit')) items = items.slice(0, +q.get('limit'));
        return json({ ...base, items, total: items.length });
      }
      if (p === '/api/admin/payments') {
        const all = (D['GET /api/admin/payments?status=pending&from=2000-01-01&to=2100-01-01'].items || []).concat(D['GET /api/admin/payments'].items || []);
        const seen = new Set();
        const dk = (ts) => new Date(ts + 5 * 3600000).toISOString().slice(0, 10);
        let items = all.filter((x) => !seen.has(x.id) && seen.add(x.id));
        const from = q.get('from') || '2000-01-01', to = q.get('to') || '2100-01-01';
        items = items.filter((x) => dk(x.createdAt) >= from && dk(x.createdAt) <= to);
        for (const k of ['method', 'channel', 'status', 'kind']) if (q.get(k)) items = items.filter((x) => x[k] === q.get(k));
        items.sort((a, b) => b.createdAt - a.createdAt);
        return json({ items, total: items.filter((x) => x.status === 'paid').reduce((a, x) => a + x.amount, 0) });
      }
      if (p === '/api/admin/report' || p === '/api/admin/dashboard') return json(D['GET ' + p]);
      if (p === '/api/admin/visits') return json({ items: [] });
      const plain = D[`GET ${p}`];
      if (plain) return json(plain);
      return json({ items: [] });
    }

    // yozish amallari
    if (p === '/api/admin/login') return json(D['POST /api/admin/login']);
    if (p === '/api/member/login') return json(D['POST /api/member/login']);
    if (p === '/api/member/register') { note("Demo: ro'yxatdan o'tish namunasi — demo a'zo kabineti ochildi"); return json({ token: 'demo-m', member: D['GET /api/member/me'].member, linkUrl: '' }); }
    if (p === '/api/admin/broadcast/count') return json(D['POST /api/admin/broadcast/count|' + (body.audience || 'all')] || { count: 0, telegram: 0 });
    if (p === '/api/member/promo') return json({ code: String(body.code || '').toUpperCase(), discount: Math.round((body.amount || 0) * 0.1), text: '−10%' });
    note('Demo rejim: bu amal ko‘rsatish uchun, ma’lumot saqlanmadi');
    if (p === '/api/admin/checkin') {
      const list = D['GET /api/admin/members?filter=active'].items || [];
      const m = list.find((x) => x.id === body.memberId) || list[0];
      return json({ visit: { id: 'demo', memberId: m.id, memberName: m.firstName + ' ' + m.lastName, ts: Date.now(), day: T() }, warnings: [], member: m });
    }
    if (p === '/api/member/buy') return json({ ok: true, subscription: { planName: 'Demo' }, payment: { status: 'pending' } });
    if (p === '/api/member/order') return json({ ok: true, order: { no: 101, total: 0 } });
    return json({ ok: true, item: body, items: [] });
  }

  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('/api/')) return handle(url, init);
    return realFetch(input, init);
  };

  // Excel/PDF havolalari — tayyor namuna fayllar
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href*="/api/admin/export"]');
    if (!a) return;
    e.preventDefault();
    const u = new URL(a.href, location.origin);
    const type = u.searchParams.get('type') || 'summary', fmt = u.searchParams.get('format') === 'pdf' ? 'pdf' : 'xlsx';
    const file = `${BASE}/demo-files/${type}.${fmt}`;
    realFetch(file, { method: 'HEAD' }).then((r) => { location.href = r.ok ? file : `${BASE}/demo-files/summary.${fmt}`; });
    note(`Demo: namuna ${fmt === 'pdf' ? 'PDF' : 'Excel'} fayl yuklanmoqda`);
  }, true);

  // DEMO belgisi
  const css = document.createElement('style');
  css.textContent = `#demoBadge{position:fixed;left:12px;bottom:12px;z-index:9999;font:700 10.5px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;background:#D9A93F;color:#0B0B0C;padding:8px 10px;border-radius:3px;box-shadow:0 6px 18px -6px rgba(0,0,0,.6);cursor:help}
  #demoNote{position:fixed;left:50%;top:14px;transform:translate(-50%,-140%);z-index:9999;background:#0B0B0C;color:#F3F1ED;border:1px solid #D9A93F;font:600 13px/1.3 Inter,system-ui,sans-serif;padding:11px 16px;border-radius:4px;transition:transform .45s cubic-bezier(.2,.8,.2,1);max-width:92vw;text-align:center}
  #demoNote.show{transform:translate(-50%,0)}
  @media (max-width:760px){#demoBadge{bottom:auto;top:76px;left:10px}}`;
  document.head.appendChild(css);
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div'); b.id = 'demoBadge'; b.textContent = 'Demo versiya';
    b.title = "Ma'lumotlar o'ylab topilgan. Saqlash amallari hech narsani o'zgartirmaydi.";
    b.onclick = () => note(b.title);
    document.body.appendChild(b);
  });
})();
