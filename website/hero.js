/* =====================================================================
   Home hero: headline + six-face data cube, shown at the top of the Utama page.
   Lives outside #pg-home (which is redrawn often) so the cube keeps spinning.
   Every figure is computed from the page's own DOSM data: the snapshot (S.snap),
   the k3 data pack (#k3-data) and the state map (MAPGEO). 14 states; Putrajaya
   and Labuan are left out of state comparisons.
   ===================================================================== */
const HERO = (() => {
  const L = () => (typeof S !== 'undefined' && S.lang === 'en') ? 'en' : 'bm';
  const $i = id => document.getElementById(id);
  const nf = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pc = v => (v >= 0 ? '+' : '−') + nf(Math.abs(v), 1) + '%';
  const at = (ys, a, y) => { const i = ys.indexOf(y); return i < 0 || !a ? null : a[i]; };
  const NAME = { johor: 'Johor', kedah: 'Kedah', kelantan: 'Kelantan', melaka: 'Melaka', nsembilan: 'Negeri Sembilan', pahang: 'Pahang', perak: 'Perak', perlis: 'Perlis', ppinang: 'Pulau Pinang', sabah: 'Sabah', sarawak: 'Sarawak', selangor: 'Selangor', terengganu: 'Terengganu', kl: 'Kuala Lumpur' };
  const short = s => s.replace('W.P. ', ''), FT = k => /Putrajaya|Labuan/.test(k);
  const T = {
    bm: { eyebrow: 'Data rasmi DOSM · Analitik negeri', h1: 'Data Yang Menggerakkan', words: ['Produktiviti', 'Negeri', 'Ekonomi', 'Masa Depan'],
      lead: 'Produktiviti, KDNK, gaji dan pasaran buruh bagi 14 negeri, terus daripada data rasmi Jabatan Perangkaan Malaysia dan dikemas kini sebaik data baharu diterbitkan.',
      b1: 'Teroka Data', b2: 'Lihat Ringkasan', src: 'Sumber rasmi: Jabatan Perangkaan Malaysia (DOSM)', upd: 'Data terkini', hint: 'Seret kiub atau klik tab untuk meneroka metrik utama',
      months: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'], qn: ['ST1', 'ST2', 'ST3', 'ST4'], tb: ['Produktiviti', 'KDNK', 'Peta', 'Gaji', 'Buruh', 'Radar'], yoy: 'tahunan',
      k0: y => `Produktiviti buruh ${y}`, u0: 'Nilai ditambah / pekerja', f0: (s, g) => `${s} tumbuh terpantas <b style="color:#ffd000">(${g})</b>`,
      k1: y => `KDNK nasional ${y}`, l1: 'Keluaran Dalam Negeri Kasar', tri: 'Trilion', of: 'KDNK negeri', oth: 'Lain-lain', f1: 'Enjin utama ekonomi negara',
      k2: y => `Peta produktiviti ${y}`, mb: '14 negeri', a2: 'Atas paras nasional', c2: 'Bawah paras nasional', m2: 'Peta produktiviti buruh 14 negeri',
      k3: y => `Gaji penengah ${y}`, l3: 'Penengah bulanan nasional', nat: 'Nasional', f3: 'Survei Gaji & Upah DOSM',
      k4: d => `Pasaran buruh · ${d}`, b4: u => `Pengangguran ${u}`, l4: 'Penduduk bekerja', mil: 'Juta', s4: (s, u, d) => `Pengangguran terendah: ${s} (${u}, ${d})`, q4: 'Penyertaan', f4: 'Kadar penyertaan tenaga buruh',
      k5: 'Radar Data MPC', f5: d => `Kemas kini: ${d}`, cube: 'Metrik utama Malaysia', latest: d => `Data terkini · ${d}`, fastT: 'Tumbuh terpantas', bestT: y => `Produktiviti tertinggi ${y}`, tickerL: 'Angka utama terkini' },
    en: { eyebrow: 'Official DOSM data · State analytics', h1: 'Data That Moves', words: ['Productivity', 'States', 'the Economy', 'the Future'],
      lead: 'Productivity, GDP, wages and the labour market for 14 states, straight from official Department of Statistics Malaysia data and updated as soon as new data is published.',
      b1: 'Explore the Data', b2: 'See the Overview', src: 'Official source: Department of Statistics Malaysia (DOSM)', upd: 'Latest data', hint: 'Drag the cube or click a tab to explore the headline figures',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], qn: ['Q1', 'Q2', 'Q3', 'Q4'], tb: ['Productivity', 'GDP', 'Map', 'Wages', 'Labour', 'Radar'], yoy: 'YoY',
      k0: y => `Labour productivity ${y}`, u0: 'Value added / worker', f0: (s, g) => `${s} grew fastest <b style="color:#ffd000">(${g})</b>`,
      k1: y => `National GDP ${y}`, l1: 'Gross Domestic Product', tri: 'Trillion', of: 'of state GDP', oth: 'Others', f1: 'The main engines of the economy',
      k2: y => `Productivity map ${y}`, mb: '14 states', a2: 'Above national', c2: 'Below national', m2: 'Labour productivity map of 14 states',
      k3: y => `Median wage ${y}`, l3: 'National monthly median', nat: 'National', f3: 'DOSM Salaries & Wages Survey',
      k4: d => `Labour market · ${d}`, b4: u => `Unemployment ${u}`, l4: 'Employed persons', mil: 'Million', s4: (s, u, d) => `Lowest unemployment: ${s} (${u}, ${d})`, q4: 'Participation', f4: 'Labour force participation rate',
      k5: 'MPC Data Radar', f5: d => `Updated: ${d}`, cube: 'Malaysia headline figures', latest: d => `Latest data · ${d}`, fastT: 'Fastest growth', bestT: y => `Highest productivity ${y}`, tickerL: 'Latest headline figures' }
  };

  // ---------------------------------------------------------------- markup (built once)
  const face = (cls, i, inner) => `<div class="hx-face ${cls} hx-f${i}" data-face-idx="${i}"><div class="hx-canvas">${inner}</div><div class="hx-light"></div><div class="hx-spec"></div></div>`;
  const MARKUP = () => `
  <div class="hx-bg" aria-hidden="true"><i class="hx-orb a"></i><i class="hx-orb b"></i><i class="hx-orb c"></i><span class="hx-gridbg"></span><span class="hx-spot"></span></div>
  <div class="hx-copy">
    <div class="hx-eyebrow hx-r" style="--d:0"><span class="hx-pill"><i></i><span id="hx-eyebrow"></span></span><span class="hx-chip"><span class="hx-dot"></span><span id="hx-latest"></span></span></div>
    <h2 class="hx-h hx-r" style="--d:1"><span id="hx-h1"></span><br><span class="hx-tw"><span class="hx-w" id="hx-tw"></span><span class="hx-caret" aria-hidden="true"></span></span></h2>
    <p class="hx-lead hx-r" style="--d:2" id="hx-lead"></p>
    <div class="hx-btns hx-r" style="--d:3">
      <a class="hx-btn dark" href="#productivity"><span id="hx-b1"></span> <span id="hx-by"></span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>
      <button type="button" class="hx-btn light" id="hx-more"><span class="hx-play" aria-hidden="true">▼</span><span id="hx-b2"></span></button>
    </div>
    <div class="hx-src hx-r" style="--d:4"><b><span class="hx-chk" aria-hidden="true">✓</span><span id="hx-src"></span></b><span id="hx-upd"></span></div>
  </div>
  <div class="hx-stage hx-r hx-rs" style="--d:1">
    <div class="hx-cstage">
      <div class="hx-vp" id="hx-vp" tabindex="0" aria-roledescription="kiub data">
        <div class="hx-pivot" id="hx-pivot">
          ${[0, 1, 2, 3, 4, 5].map(i => `<i class="hx-core hx-f${i}" aria-hidden="true"></i>`).join('')}
          ${face('hx-grid', 0, `<div class="hx-fh"><span class="hx-k" style="color:#a3a3a3" id="hx-c0k"></span><span class="hx-b" style="background:#e31837;color:#fff" id="hx-c0b"></span></div>
            <div style="margin:auto 0 0;padding-top:4px"><div class="hx-v" style="font-size:38px" id="hx-c0v">…</div>
            <div style="margin-top:10px;display:flex;align-items:center;gap:8px"><span class="hx-b" style="background:rgba(16,185,129,.15);border:1px solid rgba(16,185,129,.4);color:#34d399;font-size:11px" id="hx-c0g"></span><span style="font-size:10.5px;color:#a3a3a3;font-weight:500" id="hx-c0u"></span></div>
            <svg viewBox="0 0 256 64" style="width:100%;height:64px;margin-top:14px;overflow:visible" aria-hidden="true" id="hx-c0z"></svg></div>
            <div class="hx-ff" style="border-top:1px solid rgba(255,255,255,.1)"><span style="color:#d4d4d4;font-weight:500" id="hx-c0f"></span><span class="hx-n">01</span></div>`)}
          ${face('hx-white', 1, `<div class="hx-fh"><span class="hx-k" style="color:#737373" id="hx-c1k"></span><span class="hx-b" style="background:#0b0d12;color:#fff" id="hx-c1b"></span></div>
            <div style="margin:auto 0"><p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#737373" id="hx-c1l"></p><div class="hx-v" style="font-size:34px" id="hx-c1v">…</div>
            <div style="margin-top:18px;padding:12px;border-radius:12px;background:#fff;border:1px solid #e5e5e5;box-shadow:0 1px 2px rgba(0,0,0,.05)">
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:10.5px;font-weight:700;margin-bottom:8px"><span id="hx-c1t"></span><span style="color:#e31837;white-space:nowrap" id="hx-c1p"></span></div>
            <div class="hx-seg" id="hx-c1s"></div><div class="hx-lgd" id="hx-c1g"></div></div></div>
            <div class="hx-ff" style="border-top:1px solid #e5e5e5"><span style="color:#525252;font-weight:600" id="hx-c1f"></span><span class="hx-n">02</span></div>`)}
          ${face('hx-obs', 2, `<div class="hx-fh"><span class="hx-k" style="color:#38bdf8" id="hx-c2k"></span><span class="hx-b" style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);color:#fff" id="hx-c2b"></span></div>
            <div style="margin:auto 0"><svg id="hx-c2m" viewBox="0 0 1000 396" style="width:100%;height:auto;display:block" role="img"></svg></div>
            <div class="hx-ff" style="border-top:1px solid rgba(255,255,255,.1)"><span style="display:flex;gap:10px;color:#d4d4d4;font-weight:500;font-size:10.5px"><span style="display:flex;align-items:center;gap:4px"><b style="width:8px;height:8px;border-radius:2px;background:#ffd000;display:inline-block"></b><span id="hx-c2a"></span></span><span style="display:flex;align-items:center;gap:4px"><b style="width:8px;height:8px;border-radius:2px;background:#3a4a66;display:inline-block"></b><span id="hx-c2c"></span></span></span><span class="hx-n">03</span></div>`)}
          ${face('hx-gold', 3, `<div class="hx-fh"><span class="hx-k" style="color:rgba(0,0,0,.7)" id="hx-c3k"></span><span class="hx-b" style="background:#0b0d12;color:#ffd000" id="hx-c3b"></span></div>
            <div style="margin:auto 0"><div class="hx-v" style="font-size:40px" id="hx-c3v">…</div><p style="margin:4px 0 0;font-size:11px;font-weight:700;color:rgba(0,0,0,.7)" id="hx-c3l"></p>
            <div style="margin-top:14px;display:grid;gap:9px" id="hx-c3r"></div></div>
            <div class="hx-ff" style="border-top:1px solid rgba(0,0,0,.15)"><span style="font-weight:700;color:rgba(0,0,0,.8)" id="hx-c3f"></span><span class="hx-n">04</span></div>`)}
          ${face('hx-crim', 4, `<div class="hx-fh"><span class="hx-k" style="color:rgba(255,255,255,.85)" id="hx-c4k"></span><span class="hx-b" style="background:#fff;color:#e31837" id="hx-c4b"></span></div>
            <div style="margin:auto 0;display:flex;align-items:center;justify-content:space-between;gap:12px"><div><p style="margin:0;font-size:10.5px;font-weight:600;color:rgba(255,255,255,.85)" id="hx-c4l"></p>
            <div class="hx-v" style="font-size:34px;margin-top:4px" id="hx-c4v">…</div><p style="margin:8px 0 0;font-size:10px;color:rgba(255,255,255,.9);font-weight:500" id="hx-c4s"></p></div>
            <div style="position:relative;width:104px;height:104px;flex:0 0 104px"><svg viewBox="0 0 100 100" style="width:100%;height:100%;transform:rotate(-90deg)" aria-hidden="true"><circle cx="50" cy="50" r="39" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="9"/><circle id="hx-c4d" cx="50" cy="50" r="39" fill="none" stroke="#ffd000" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 245.04"/></svg>
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="hx-v" style="font-size:17px" id="hx-c4p"></span><span style="font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:rgba(255,255,255,.85);margin-top:2px" id="hx-c4q"></span></div></div></div>
            <div class="hx-ff" style="border-top:1px solid rgba(255,255,255,.2)"><span style="color:rgba(255,255,255,.9);font-weight:600" id="hx-c4f"></span><span class="hx-n">05</span></div>`)}
          ${face('hx-carbon', 5, `<div class="hx-fh"><span class="hx-k" style="color:#10b981" id="hx-c5k"></span><span style="display:inline-flex;align-items:center;gap:6px;font-size:9.5px;font-weight:700;color:#d4d4d4"><span class="hx-live" style="width:8px;height:8px;border-radius:50%;background:#10b981"></span>LIVE</span></div>
            <div style="margin:auto 0;display:flex;flex-direction:column;align-items:center"><svg viewBox="0 0 200 156" style="width:100%;height:140px" aria-hidden="true">
            <defs><linearGradient id="hx-rsg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#10b981" stop-opacity=".55"/><stop offset="100%" stop-color="#10b981" stop-opacity="0"/></linearGradient></defs>
            <line x1="100" y1="12" x2="100" y2="144" stroke="rgba(16,185,129,.16)"/><line x1="34" y1="78" x2="166" y2="78" stroke="rgba(16,185,129,.16)"/>
            <circle cx="100" cy="78" r="60" fill="none" stroke="rgba(16,185,129,.28)"/><circle cx="100" cy="78" r="40" fill="none" stroke="rgba(16,185,129,.22)" stroke-dasharray="3 3"/><circle cx="100" cy="78" r="20" fill="none" stroke="rgba(16,185,129,.35)"/>
            <g class="hx-beam" style="transform-origin:100px 78px"><path d="M100 78 L100 18 A60 60 0 0 1 152 48 Z" fill="url(#hx-rsg)"/><line x1="100" y1="78" x2="100" y2="18" stroke="#10b981" stroke-width="1.8"/></g>
            <circle cx="128" cy="54" r="3" fill="#ffd000"/><circle cx="76" cy="94" r="2.5" fill="#e31837"/><circle cx="100" cy="78" r="3.5" fill="#10b981"/></svg>
            <div style="font-weight:800;font-size:14px;letter-spacing:.16em;margin-top:-2px">SPPE INTELLIGENCE</div></div>
            <div class="hx-ff" style="border-top:1px solid rgba(255,255,255,.1)"><span style="display:inline-flex;align-items:center;gap:6px;color:#d4d4d4;font-weight:500;font-size:10.5px"><span style="width:6px;height:6px;border-radius:50%;background:#10b981"></span><span id="hx-c5f"></span></span><span class="hx-n">06</span></div>`)}
        </div>
      </div>
      <div class="hx-shadow" id="hx-shadow"></div>
    </div>
    <div class="hx-tabs" role="tablist" aria-label="Metrik">${[0, 1, 2, 3, 4, 5].map(i => `<button type="button" role="tab" aria-selected="${i === 0}" data-hx="${i}"></button>`).join('')}</div>
    <div class="hx-hint" id="hx-hint"></div>
  </div>
  <div class="hx-ticker hx-r" style="--d:5" id="hx-ticker"><div class="hx-track" id="hx-track"></div></div>`;

  // ---------------------------------------------------------------- data
  let D = null;
  function data() {
    if (D) return D;
    if (typeof S === 'undefined' || !S.snap || !S.snap.tables || !S.snap.tables['1']) return null;
    const el = $i('k3-data'); if (!el) return null; const k = JSON.parse(el.textContent);
    const t1 = S.snap.tables['1'], ys = t1.years, Y = ys[ys.length - 1];
    const lp = at(ys, t1.national, Y), lpG = (lp / at(ys, t1.national, Y - 1) - 1) * 100;
    const states = Object.entries(t1.rows).filter(([id]) => NAME[id]).map(([id, v]) => ({ id, n: NAME[id], v: at(ys, v, Y), g: (at(ys, v, Y) / at(ys, v, Y - 1) - 1) * 100 }));
    const fast = states.slice().sort((a, b) => b.g - a.g)[0];
    const ny = k.nat.years, NY = ny[ny.length - 1], gdp = at(ny, k.nat.sectors.p0.gdp, NY), gdpG = (gdp / at(ny, k.nat.sectors.p0.gdp, NY - 1) - 1) * 100;
    const sy = k.sgdp.years, st = Object.entries(k.sgdp.series).filter(([key]) => key.endsWith('|p0') && !key.startsWith('Supra')).map(([key, v]) => [short(key.split('|')[0]), at(sy, v, NY)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
    const tot = st.reduce((s, x) => s + x[1], 0), top3 = st.slice(0, 3).map(x => [x[0], x[1] / tot * 100]);
    const wy = k.wsex.years, WY = wy[wy.length - 1], wm = k.wsex.series['Malaysia|both'], w = at(wy, wm, WY), wG = (w / at(wy, wm, WY - 1) - 1) * 100;
    const ws = Object.entries(k.wsex.series).filter(([key]) => key.endsWith('|both') && !key.startsWith('Malaysia') && !FT(key)).map(([key, v]) => [short(key.split('|')[0]), at(wy, v, WY)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
    const m = k.lfsm, n = m.dates.length - 1, q = k.lfsq, qn = q.dates.length - 1;
    const uLow = Object.entries(q.states).filter(([s]) => !FT(s)).map(([s, v]) => [short(s), v.urate[qn]]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1])[0];
    return (D = { Y, lp, lpG, fast, states, lpSeries: ys.slice(-8).map(y => at(ys, t1.national, y)), NY, gdp, gdpG, top3, WY, w, wG, wHi: ws[0], wLo: ws[ws.length - 1],
      mDate: m.dates[n], emp: m.emp[n], ur: m.urate[n], pr: m.prate[n], qDate: q.dates[qn], uLow, upd: S.snap.processedAt });
  }

  // ---------------------------------------------------------------- text
  let drawnLang = null, counted = false;
  function countUp(id, to, fmt) {
    const el = $i(id); if (!el || RM()) return; const t0 = performance.now(), ms = 1500;
    (function f(now) { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(2, -10 * k); el.innerHTML = fmt(k >= 1 ? to : to * e); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function text() {
    const t = T[L()], d = data(); if (!d) return false;
    const set = (id, v, html) => { const e = $i(id); if (e) e[html ? 'innerHTML' : 'textContent'] = v; };
    const mo = s => { const [y, mm] = s.split('-'); return t.months[+mm - 1] + ' ' + y; }, qq = s => { const [y, mm] = s.split('-'); return t.qn[Math.floor((+mm - 1) / 3)] + ' ' + y; };
    const dt = new Date(d.upd), ud = isNaN(dt) ? '' : dt.getDate() + ' ' + t.months[dt.getMonth()] + ' ' + dt.getFullYear();
    set('hx-eyebrow', t.eyebrow); set('hx-h1', t.h1); set('hx-lead', t.lead); set('hx-b1', t.b1); set('hx-by', d.Y); set('hx-b2', t.b2); set('hx-src', t.src); set('hx-upd', d.mDate ? t.upd + ': ' + mo(d.mDate) : (ud ? t.upd + ': ' + ud : '')); set('hx-hint', t.hint);
    $i('hx-vp').setAttribute('aria-label', t.cube);
    document.querySelectorAll('#hx [data-hx]').forEach((b, i) => { b.textContent = t.tb[i]; });
    set('hx-c0k', t.k0(d.Y)); set('hx-c0b', 'DOSM ' + d.Y); set('hx-c0v', 'RM' + nf(d.lp)); set('hx-c0g', (d.lpG >= 0 ? '▲ ' : '▼ ') + pc(d.lpG) + ' ' + t.yoy); set('hx-c0u', t.u0); set('hx-c0f', t.f0(d.fast.n, pc(d.fast.g)), 1);
    { const v = d.lpSeries, lo = Math.min(...v), hi = Math.max(...v), X = i => i * 256 / (v.length - 1), Yp = x => 54 - (x - lo) / ((hi - lo) || 1) * 46, p = 'M' + v.map((x, i) => X(i).toFixed(1) + ' ' + Yp(x).toFixed(1)).join(' L');
      set('hx-c0z', `<defs><linearGradient id="hx-pag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10b981" stop-opacity=".38"/><stop offset="100%" stop-color="#10b981" stop-opacity="0"/></linearGradient></defs><line x1="0" y1="58" x2="256" y2="58" stroke="rgba(255,255,255,.1)"/><path d="${p} L256 58 L0 58 Z" fill="url(#hx-pag)"/><path d="${p}" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="${Yp(v[v.length - 1]).toFixed(1)}" r="4" fill="#ffd000" stroke="#0b0d12" stroke-width="1.5"/>`, 1); }
    const cols = ['#0b0d12', '#e31837', '#ffd000', '#d4d4d4'], tp = d.top3.reduce((s, x) => s + x[1], 0);
    set('hx-c1k', t.k1(d.NY)); set('hx-c1b', pc(d.gdpG) + ' ' + t.yoy); set('hx-c1l', t.l1); set('hx-c1v', 'RM' + nf(d.gdp / 1e6, 2) + ` <span style="font-size:22px;font-weight:700;color:#525252">${t.tri}</span>`, 1);
    set('hx-c1t', d.top3.map(x => x[0]).join(', ')); set('hx-c1p', nf(tp, 1) + '% ' + t.of); set('hx-c1f', t.f1);
    set('hx-c1s', d.top3.map((x, i) => `<i style="width:${x[1].toFixed(1)}%;background:${cols[i]}" title="${x[0]} ${nf(x[1], 1)}%"></i>`).join('') + `<i style="flex:1;background:${cols[3]}"></i>`, 1);
    set('hx-c1g', d.top3.map((x, i) => `<span><b style="background:${cols[i]}"></b>${x[0] === 'Kuala Lumpur' ? 'KL' : x[0].slice(0, 3).toUpperCase()}</span>`).join('') + `<span><b style="background:${cols[3]}"></b>${t.oth}</span>`, 1);
    set('hx-c2k', t.k2(d.Y)); set('hx-c2b', t.mb); set('hx-c2a', t.a2); set('hx-c2c', t.c2); $i('hx-c2m').setAttribute('aria-label', t.m2);
    if (typeof MAPGEO !== 'undefined') {
      const by = Object.fromEntries(d.states.map(s => [s.id, s])), G = MAPGEO; let svg = '';
      const fill = s => !s ? '#1d2433' : (s.v >= d.lp ? '#ffd000' : '#3a4a66'), tip = (s, id) => s ? `${s.n}: RM${nf(s.v)}` : id;
      for (const [id, g] of Object.entries(G.states)) if (g.d) svg += `<path d="${g.d}" fill="${fill(by[id])}" stroke="#0b0f18" stroke-width="1.2" stroke-linejoin="round"><title>${tip(by[id], id)}</title></path>`;
      for (const [id, g] of Object.entries(G.states)) if (!g.d && g.c) svg += `<circle cx="${g.c[0]}" cy="${g.c[1]}" r="9" fill="${fill(by[id])}" stroke="#0b0f18" stroke-width="2"><title>${tip(by[id], id)}</title></circle>`;
      const fc = G.states[d.fast.id] && G.states[d.fast.id].c;
      if (fc) svg += `<circle cx="${fc[0]}" cy="${fc[1]}" r="16" fill="#10b981" class="hx-pulse"/><circle cx="${fc[0]}" cy="${fc[1]}" r="8" fill="#10b981" stroke="#0b0f18" stroke-width="2"/><text x="${fc[0] + 20}" y="${fc[1] + 30}" fill="#6ee7b7" font-size="40" font-weight="800" font-family="Plus Jakarta Sans,Arial">${d.fast.n.toUpperCase()} ${pc(d.fast.g)}</text>`;
      $i('hx-c2m').setAttribute('viewBox', `0 0 ${G.w} ${G.h}`); $i('hx-c2m').innerHTML = svg;
    }
    const mx = d.wHi[1], bar = (lab, v, c, b) => `<div><div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:${b ? 800 : 700};margin-bottom:4px"><span>${lab}</span><span>RM${nf(v)}</span></div><div class="hx-hb"><i style="width:${(v / mx * 100).toFixed(1)}%;background:${c}"></i></div></div>`;
    set('hx-c3k', t.k3(d.WY)); set('hx-c3b', pc(d.wG) + ' ' + t.yoy); set('hx-c3v', 'RM' + nf(d.w)); set('hx-c3l', t.l3); set('hx-c3f', t.f3);
    set('hx-c3r', bar(d.wHi[0], d.wHi[1], '#0b0d12', 1) + bar(t.nat, d.w, 'rgba(11,13,18,.75)') + bar(d.wLo[0], d.wLo[1], '#e31837'), 1);
    set('hx-c4k', t.k4(mo(d.mDate))); set('hx-c4b', t.b4(nf(d.ur, 1) + '%')); set('hx-c4l', t.l4); set('hx-c4v', nf(d.emp / 1000, 2) + `<span style="display:block;font-size:18px;font-weight:700;color:#ffd000;margin-top:2px">${t.mil}</span>`, 1);
    set('hx-c4s', t.s4(d.uLow[0], nf(d.uLow[1], 1) + '%', qq(d.qDate))); set('hx-c4p', nf(d.pr, 1) + '%'); set('hx-c4q', t.q4); set('hx-c4f', t.f4);
    $i('hx-c4d').setAttribute('stroke-dasharray', (245.04 * d.pr / 100).toFixed(1) + ' 245.04');
    set('hx-c5k', t.k5); set('hx-c5f', t.f5(ud));
    set('hx-latest', t.latest(mo(d.mDate)));
    const best = d.states.slice().sort((a, b) => b.v - a.v)[0];
    const items = [[t.k0(d.Y), 'RM' + nf(d.lp), pc(d.lpG)], [t.k1(d.NY), 'RM' + nf(d.gdp / 1e6, 2) + ' ' + t.tri.toLowerCase(), pc(d.gdpG)], [t.k3(d.WY), 'RM' + nf(d.w), pc(d.wG)],
      [t.l4 + ' · ' + mo(d.mDate), nf(d.emp / 1000, 2) + ' ' + t.mil.toLowerCase(), ''], [t.b4('').trim() + ' · ' + mo(d.mDate), nf(d.ur, 1) + '%', ''], [t.q4 + ' · ' + mo(d.mDate), nf(d.pr, 1) + '%', ''],
      [t.fastT, d.fast.n, pc(d.fast.g)], [t.bestT(d.Y), best.n + ' · RM' + nf(best.v), ''], [d.top3.map(x => x[0]).join(', '), nf(d.top3.reduce((a, x) => a + x[1], 0), 1) + '% ' + t.of, '']];
    const row = items.map(([k, v, g]) => `<span class="hx-ti"><span class="hx-tk">${k}</span><b>${v}</b>${g ? `<em class="${g[0] === '−' ? 'dn' : 'up'}">${g}</em>` : ''}</span>`).join('<span class="hx-sep" aria-hidden="true">◆</span>');
    set('hx-track', `<div class="hx-run">${row}<span class="hx-sep" aria-hidden="true">◆</span></div><div class="hx-run" aria-hidden="true">${row}<span class="hx-sep">◆</span></div>`, 1);
    $i('hx-ticker').setAttribute('aria-label', t.tickerL);
    if (!counted) { counted = true; countUp('hx-c0v', d.lp, v => 'RM' + nf(v)); countUp('hx-c3v', d.w, v => 'RM' + nf(v)); countUp('hx-c1v', d.gdp / 1e6, v => 'RM' + nf(v, 2) + ` <span style="font-size:22px;font-weight:700;color:#525252">${t.tri}</span>`);
      countUp('hx-c4v', d.emp / 1000, v => nf(v, 2) + `<span style="display:block;font-size:18px;font-weight:700;color:#ffd000;margin-top:2px">${t.mil}</span>`); }
    drawnLang = L(); typing(); return true;
  }

  // ---------------------------------------------------------------- typing headline
  let tTimer = null;
  function typing() {
    clearTimeout(tTimer); const el = $i('hx-tw'), words = T[L()].words; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = words[0]; return; }
    let i = 0, del = false, wi = 0;
    (function step() { if (!el.isConnected || $i('hx').hidden) { tTimer = setTimeout(step, 600); return; } const w = words[wi % words.length];
      if (!del) { el.textContent = w.slice(0, ++i); if (i === w.length) { del = true; tTimer = setTimeout(step, 1900); return; } }
      else { el.textContent = w.slice(0, --i); if (i === 0) { del = false; wi++; } }
      tTimer = setTimeout(step, del ? 45 : 85); })();
  }

  // ---------------------------------------------------------------- cube motion
  const NORMALS = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, -1, 0], [0, 1, 0]], TARGET = [[0, 0], [0, -90], [0, -180], [0, 90], [-90, 0], [90, 0]];
  const Lr = [-0.42, -0.58, 0.70], Ll = Math.hypot(...Lr), LIGHT = Lr.map(v => v / Ll);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rx = -20, ry = -34, vx = 0, vy = 0, dragging = false, lx = 0, ly = 0, floatT = 0, lastT = 0, resumeAt = 0, goal = null, active = -1, raf = 0, faces = [], tabs = [];
  const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  function size() { const vp = $i('hx-vp'); if (vp) { const s = vp.getBoundingClientRect().width || 272; $i('hx').style.setProperty('--hx-s', (s / 300).toFixed(4)); } }
  function shade() {
    const ax = rx * Math.PI / 180, ay = ry * Math.PI / 180, cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay); let best = -2, bi = 0;
    faces.forEach((f, i) => { const [nx0, ny0, nz0] = NORMALS[i], x1 = nx0 * cy + nz0 * sy, z1 = -nx0 * sy + nz0 * cy, nx = x1, ny = ny0 * cx - z1 * sx, nz = ny0 * sx + z1 * cx, dot = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
      f.children[1].style.backgroundColor = `rgba(0,0,0,${Math.max(0, Math.min(0.42, (0.72 - dot) * 0.34)).toFixed(3)})`; f.children[2].style.opacity = Math.max(0, Math.min(0.65, (dot - 0.32) * 0.92)).toFixed(3);
      if (nz > best) { best = nz; bi = i; } });
    if (bi !== active) { active = bi; tabs.forEach((b, k) => b.setAttribute('aria-selected', k === bi)); }
  }
  function loop(now) {
    raf = 0; const hx = $i('hx'); if (!hx || hx.hidden || offScreen) return;
    const dt = Math.min(0.05, ((now - (lastT || now)) / 1000)); lastT = now; floatT += dt * 1.9; const floatY = RM() ? 0 : Math.sin(floatT) * 9;
    if (!dragging) {
      if (goal) { const k = 1 - Math.exp(-7 * dt); rx += (goal[0] - rx) * k; ry += wrap(goal[1] - ry) * k; if (Math.abs(goal[0] - rx) < 0.05 && Math.abs(wrap(goal[1] - ry)) < 0.05) goal = null; }
      else if (Math.hypot(vx, vy) > 0.015) { ry += vx; rx += vy; const d = Math.pow(0.935, dt * 60); vx *= d; vy *= d; }
      else if (!RM() && now >= resumeAt) { ry += 18 * dt; rx += (-20 + Math.sin(floatT * 0.55) * 7 - rx) * (1 - Math.exp(-2.2 * dt)); }
    }
    rx = Math.max(-90, Math.min(90, rx));
    $i('hx-vp').style.transform = `translate3d(0,${floatY.toFixed(2)}px,0)`; $i('hx-pivot').style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    const h = (floatY + 9) / 18, sh = $i('hx-shadow'); sh.style.transform = `scale(${(0.88 + h * 0.18).toFixed(3)})`; sh.style.opacity = (0.58 + h * 0.34).toFixed(3);
    shade(); raf = requestAnimationFrame(loop);
  }
  // pause the cube when it is scrolled out of view or the tab is hidden; resume when it comes back
  let offScreen = false, hxIO = null;
  function watch() {
    const hx = $i('hx'); if (!hx || hxIO || !('IntersectionObserver' in window)) return;
    hxIO = new IntersectionObserver(es => { offScreen = !es[0].isIntersecting || document.hidden; if (!offScreen) start(); }); hxIO.observe(hx);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { offScreen = true; return; } const r = hx.getBoundingClientRect(); offScreen = r.bottom < 0 || r.top > innerHeight; if (!offScreen) start(); });
  }
  const start = () => { watch(); if (!raf && !offScreen) { lastT = 0; raf = requestAnimationFrame(loop); } };
  const hold = ms => { resumeAt = performance.now() + ms; };
  const go = i => { vx = vy = 0; goal = TARGET[i].slice(); hold(7000); start(); };

  function build(host) {
    const hx = document.createElement('section'); hx.id = 'hx'; hx.setAttribute('aria-label', 'SPPE Intelligence'); hx.innerHTML = MARKUP(); host.parentNode.insertBefore(hx, host);
    faces = [...hx.querySelectorAll('.hx-face')]; tabs = [...hx.querySelectorAll('[data-hx]')];
    tabs.forEach(b => b.addEventListener('click', () => go(+b.dataset.hx)));
    $i('hx-more').addEventListener('click', () => { const pg = $i('pg-home'); if (pg) pg.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); });
    const vp = $i('hx-vp');
    vp.addEventListener('pointerdown', e => { e.preventDefault(); vp.setPointerCapture(e.pointerId); dragging = true; goal = null; vx = vy = 0; lx = e.clientX; ly = e.clientY; vp.classList.add('drag'); });
    vp.addEventListener('pointermove', e => { if (!dragging) return; vx = (e.clientX - lx) * 0.42; vy = -(e.clientY - ly) * 0.42; ry += vx; rx += vy; lx = e.clientX; ly = e.clientY; });
    const end = () => { if (!dragging) return; dragging = false; vp.classList.remove('drag'); hold(2400); };
    vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
    vp.addEventListener('keydown', e => { const i = active < 0 ? 0 : active, nx = { ArrowRight: [1, 2, 3, 0, 1, 1], ArrowLeft: [3, 0, 1, 2, 3, 3], ArrowUp: [5, 5, 5, 5, 0, 0], ArrowDown: [4, 4, 4, 4, 0, 0] }[e.key]; if (nx) { e.preventDefault(); go(nx[i]); } });
    addEventListener('resize', size); size();
    if (!RM()) {
      hx.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = hx.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        hx.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); hx.style.setProperty('--my', (y * 100).toFixed(1) + '%'); hx.style.setProperty('--tx', ((x - 0.5) * 10).toFixed(2) + 'deg'); hx.style.setProperty('--ty', ((0.5 - y) * 8).toFixed(2) + 'deg'); });
      hx.addEventListener('pointerleave', () => { hx.style.setProperty('--tx', '0deg'); hx.style.setProperty('--ty', '0deg'); });
      hx.querySelectorAll('.hx-btn').forEach(btn => { btn.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = btn.getBoundingClientRect(); btn.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 8}px, ${((e.clientY - r.top) / r.height - 0.5) * 6}px)`; });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; }); });
    }
    return hx;
  }

  // called by the page after every render
  // maps: give each map box the map's own proportions, so the page never under-sizes it in a flex card
  function fixMaps() { document.querySelectorAll('.pg:not([hidden]) .map svg[viewBox]').forEach(svg => { const v = svg.getAttribute('viewBox').split(/[\s,]+/).map(Number); if (v[2] > 0 && v[3] > 0) { const box = svg.parentElement, ar = `${v[2]} / ${v[3]}`; if (box.style.aspectRatio !== ar) box.style.aspectRatio = ar; } }); }
  function navH() { const n = $i('nav'); if (n) document.documentElement.style.setProperty('--navh', Math.round(n.getBoundingClientRect().height) + 'px'); }
  addEventListener('resize', navH);
  // highlight the numbers that matter in findings and explanations: rises green, falls red, ringgit bold
  const NUM = /((?<![A-Za-z0-9])[+−-]\d[\d.,]*\s?(?:%|mata %|mata peratus|mp|percentage points|pp)?)|(RM\s?[\d.,]+(?:\s?(?:bilion|trilion|juta|billion|trillion|million|sebulan|a month))?)|(\d+(?:\.\d+)?\s?(?:kali ganda|times))|(\b\d+(?:\.\d+)?%)/g;
  const LOWER_IS_BETTER = /penganggur|unemploy|jurang|gap|inflasi|inflation/i;
  function highlight() {
    document.querySelectorAll('.pg:not([hidden]) .sq-find li, .pg:not([hidden]) .sq-mean, .pg:not([hidden]) .mean, .pg:not([hidden]) .yr-cap').forEach(box => {
      const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('.hl-n, b, strong, a, button, select') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(n => { const t = n.nodeValue; NUM.lastIndex = 0; if (!NUM.test(t)) return; NUM.lastIndex = 0;
        const f = document.createDocumentFragment(); let last = 0, m;
        while ((m = NUM.exec(t))) { if (m.index > last) f.appendChild(document.createTextNode(t.slice(last, m.index)));
          const ctx = (n.parentElement.closest('li, p, div') || n.parentElement).textContent, inv = LOWER_IS_BETTER.test(ctx), fall = m[1] && /^[−-]/.test(m[1]);
          const sp = document.createElement('span'); sp.className = 'hl-n' + (m[1] ? ((fall !== inv) ? ' dn' : ' up') : ''); sp.textContent = m[0]; f.appendChild(sp); last = m.index + m[0].length; }
        if (last < t.length) f.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(f, n); });
    });
  }
  // MPC logo colours on every headline: page titles end in MPC red; cards alternate red and black accents
  function accents() {
    document.querySelectorAll('.pg:not([hidden]) .ph-t').forEach(h => { if (h.querySelector('.acc')) return; const w = h.lastChild; if (!w || w.nodeType !== 3) return;
      const t = w.nodeValue.replace(/\s+$/, ''), i = t.lastIndexOf(' '); if (i < 1) return;
      const sp = document.createElement('span'); sp.className = 'acc'; sp.textContent = t.slice(i + 1); w.nodeValue = t.slice(0, i + 1); h.appendChild(sp); });
    let k = 0;
    document.querySelectorAll('.pg:not([hidden]) .card').forEach(c => { if (!c.querySelector(':scope > .card-h h2, :scope > .card-h h3, :scope > h2, :scope > h3') || c.offsetParent === null) return; c.dataset.acc = (k++ % 2) ? 'k' : 'r'; });
  }
  function mount(page) {
    setTimeout(accents, 20); setTimeout(accents, 900);
    setTimeout(highlight, 30); setTimeout(highlight, 900);
    navH(); setTimeout(reveal, 60); setTimeout(fixMaps, 0); setTimeout(fixMaps, 400);
    const host = $i('pg-home'); if (!host) return;
    let hx = $i('hx');
    if (page !== 'home') { if (hx) hx.hidden = true; return; }
    if (!data()) return; // data not loaded yet; the next render will try again
    if (!hx) hx = build(host);
    hx.hidden = false; size();
    if (drawnLang !== L()) text();
    if (!hx.classList.contains('hx-in')) requestAnimationFrame(() => requestAnimationFrame(() => hx.classList.add('hx-in')));
    start();
  }
  // gentle reveal of cards as they scroll into view, on every page
  let io = null;
  function reveal() {
    if (RM() || !('IntersectionObserver' in window)) return;
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    document.querySelectorAll('.pg:not([hidden]) .card:not([data-rv])').forEach((el, i) => { el.dataset.rv = '1'; const r = el.getBoundingClientRect(); if (r.top < innerHeight) return; el.classList.add('rv'); io.observe(el); });
  }
  addEventListener('scroll', () => document.documentElement.classList.toggle('is-scrolled', scrollY > 8), { passive: true });
  return { mount };
})();
// the page may have rendered before this file loaded (slow networks): mount the current page now
(() => { const pg = document.querySelector('.pg[id^="pg-"]:not([hidden])'); if (pg && pg.children.length && !document.getElementById('hx')) HERO.mount(pg.id.slice(3)); })();
