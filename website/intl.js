/* =====================================================================
   Antarabangsa: Malaysia against the other ASEAN countries and the UK.
   All figures come from /data/intl.json, written by scripts/intl_fetch.py from the
   World Bank (WDI) and ILOSTAT APIs and refreshed automatically each week.
   PPP figures are in constant 2021 international dollars, so they are NOT the same
   as DOSM's ringgit figures; the page says so.
   ===================================================================== */
const INTL = (() => {
  const L = () => (typeof S !== 'undefined' && S.lang === 'en');
  const X = (bm, en) => L() ? en : bm;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (v, d = 0) => v == null ? '–' : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sg = v => v == null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), 1) + '%';
  let pack = null, loading = null, ind = 'wb_lp', root = null, shown = null, wired = false;
  const TABS = ['wb_lp', 'ilo_lph', 'wb_gdppc', 'wb_urate', 'wb_prate'];
  const LOWER = { wb_urate: true };
  const COL = { MYS: '#e31837', GBR: '#0b0d12', SGP: '#2563eb', THA: '#0f9d76', IDN: '#d97706', VNM: '#7c3aed', PHL: '#0891b2', BRN: '#9ca3af', LAO: '#a3a3a3', MMR: '#b4b4b4', KHM: '#c4c4c4' };
  const DEF = ['MYS', 'SGP', 'THA', 'IDN', 'VNM', 'GBR'];

  const cname = c => pack.countries[c] ? pack.countries[c][L() ? 'en' : 'bm'] : c;
  const iname = k => pack.indicators[k][L() ? 'en' : 'bm'];
  const unit = k => pack.indicators[k].unit === '%' ? '%' : X('USD PPP (harga 2021)', 'USD PPP (2021 prices)');
  const fmt = (k, v) => v == null ? '–' : pack.indicators[k].unit === '%' ? nf(v, 1) + '%' : '$' + nf(v, k === 'ilo_lph' ? 1 : 0);
  const series = (k, c) => (pack.data[k] || {})[c] || {};
  const latestYear = k => Math.max(...Object.values(pack.data[k] || {}).flatMap(s => Object.keys(s).map(Number)));
  const at = (k, c, y) => { const v = series(k, c)[String(y)]; return v == null ? null : v; };
  const cagr = (k, c, y0, y1) => { const a = at(k, c, y0), b = at(k, c, y1); return a && b ? (Math.pow(b / a, 1 / (y1 - y0)) - 1) * 100 : null; };

  async function load() {
    if (pack) return pack;
    loading = loading || fetch('/data/intl.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    pack = await loading; shown = shown || DEF.filter(c => pack.countries[c]); return pack;
  }

  function findings() {
    const k = 'wb_lp', Y = latestYear(k), all = Object.keys(pack.countries).filter(c => at(k, c, Y) != null).sort((a, b) => at(k, b, Y) - at(k, a, Y));
    const asean = all.filter(c => pack.countries[c].asean), my = at(k, 'MYS', Y), uk = at(k, 'GBR', Y), sgp = at(k, 'SGP', Y);
    const y0 = Y - 10, gM = cagr(k, 'MYS', y0, Y), gU = cagr(k, 'GBR', y0, Y);
    const aseanG = asean.filter(c => c !== 'MYS').map(c => cagr(k, c, y0, Y)).filter(v => v != null).sort((a, b) => a - b), med = aseanG.length ? aseanG[Math.floor(aseanG.length / 2)] : null;
    const items = [
      X(`Malaysia di tempat ke-${asean.indexOf('MYS') + 1} daripada ${asean.length} negara ASEAN bagi KDNK setiap pekerja ${Y}: $${nf(my)} (PPP), selepas ${asean.slice(0, asean.indexOf('MYS')).map(cname).join(' dan ')}.`,
        `Malaysia ranks ${asean.indexOf('MYS') + 1} of ${asean.length} ASEAN countries on GDP per person employed in ${Y}: $${nf(my)} (PPP), behind ${asean.slice(0, asean.indexOf('MYS')).map(cname).join(' and ')}.`),
      X(`Setiap pekerja Malaysia menghasilkan ${nf(my / uk * 100, 0)}% daripada pekerja UK dan ${nf(my / sgp * 100, 0)}% daripada pekerja Singapura.`,
        `Each Malaysian worker produces ${nf(my / uk * 100, 0)}% of a UK worker's output and ${nf(my / sgp * 100, 0)}% of a Singapore worker's.`),
      X(`Pertumbuhan ${y0}–${Y}: Malaysia ${sg(gM)} setahun, UK ${sg(gU)}, penengah ASEAN lain ${sg(med)}.`,
        `Growth ${y0}–${Y}: Malaysia ${sg(gM)} a year, UK ${sg(gU)}, median of other ASEAN countries ${sg(med)}.`),
    ];
    let mean;
    if (gM != null && gU != null && gM > gU) {
      const n = Math.log(uk / my) / Math.log((1 + gM / 100) / (1 + gU / 100));
      mean = X(`Jika Malaysia dan UK terus berkembang pada kadar ${y0}–${Y}, Malaysia mengambil kira-kira ${nf(n, 0)} tahun untuk menyamai paras produktiviti UK. Untuk merapatkan jurang lebih cepat, pertumbuhan produktiviti perlu lebih tinggi, selaras sasaran RMK-13 3.6% setahun.`,
        `If Malaysia and the UK keep growing at their ${y0}–${Y} rates, Malaysia would take about ${nf(n, 0)} years to reach the UK's productivity level. Closing the gap faster needs higher productivity growth, in line with the 13MP target of 3.6% a year.`);
    } else mean = X('Pada kadar pertumbuhan semasa, jurang dengan UK tidak mengecil.', 'At current growth rates, the gap with the UK is not closing.');
    return `<section class="card sq-find" aria-label="${esc(X('Dapatan utama', 'Key findings'))}"><div class="sq-find-g"><div><h2>${esc(X('Dapatan utama', 'Key findings'))}</h2><ol>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ol></div>
      <div class="sq-mean"><h3>${esc(X('Apa maksudnya?', 'What does it mean?'))}</h3><p>${esc(mean)}</p></div></div>
      <p class="sq-src">${esc(X('Dikira automatik daripada data Bank Dunia (KDNK setiap pekerja, PPP harga 2021); dikemas kini setiap kali sumber menerbitkan data baharu.', 'Calculated automatically from World Bank data (GDP per person employed, PPP at 2021 prices); updated whenever the source publishes new data.'))}</p></section>`;
  }

  function ranking() {
    const k = ind, Y = latestYear(k), rows = Object.keys(pack.countries).filter(c => at(k, c, Y) != null).sort((a, b) => LOWER[k] ? at(k, a, Y) - at(k, b, Y) : at(k, b, Y) - at(k, a, Y));
    const mx = Math.max(...rows.map(c => at(k, c, Y)));
    return `<article class="card it-rank"><div class="card-h"><div><h2>${esc(X('Kedudukan negara: ', 'Country ranking: ') + iname(k))}</h2><p class="sub">${esc(`${Y} · ${unit(k)}${LOWER[k] ? X(' · lebih rendah lebih baik', ' · lower is better') : ''} · ${pack.indicators[k].source}`)}</p></div></div>
      <div class="it-bars">${rows.map((c, i) => `<div class="it-bar${c === 'MYS' ? ' my' : ''}${c === 'GBR' ? ' uk' : ''}"><span class="it-n">${i + 1}</span><span class="it-c">${esc(cname(c))}</span><span class="it-t"><i style="width:${(at(k, c, Y) / mx * 100).toFixed(1)}%"></i></span><b>${fmt(k, at(k, c, Y))}</b></div>`).join('')}</div></article>`;
  }

  function trend() {
    const k = ind, ys = [...new Set(Object.values(pack.data[k]).flatMap(s => Object.keys(s)))].map(Number).sort((a, b) => a - b), y0 = ys[0], y1 = ys[ys.length - 1];
    const W = 640, H = 300, pl = 52, pr = 112, pt = 14, pb = 28, cs = shown.filter(c => Object.keys(series(k, c)).length);
    const vals = cs.flatMap(c => Object.values(series(k, c))), hi = Math.max(...vals), pad = (hi - Math.min(...vals)) * 0.08 || 1, lo = Math.max(0, Math.min(...vals) - pad) + pad;
    const X0 = y => pl + (y - y0) / ((y1 - y0) || 1) * (W - pl - pr), Y0 = v => pt + (1 - (v - (lo - pad)) / ((hi + pad) - (lo - pad))) * (H - pt - pb);
    const ticks = 4, grid = [...Array(ticks + 1)].map((_, i) => lo - pad + i * ((hi + pad) - (lo - pad)) / ticks);
    const P = cs.map(c => ({ c, pts: ys.filter(y => at(k, c, y) != null).map(y => [X0(y), Y0(at(k, c, y))]) })).filter(o => o.pts.length);
    const lab = P.map(o => ({ c: o.c, y: o.pts[o.pts.length - 1][1] })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 15) lab[i].y = lab[i - 1].y + 15;
    const over = lab.length ? lab[lab.length - 1].y - (H - pb) : 0; if (over > 0) lab.forEach(l => { l.y -= over; });
    const LY = Object.fromEntries(lab.map(l => [l.c, l.y]));
    const lines = P.map(({ c, pts }) => { const l = pts[pts.length - 1];
      return `<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}" fill="none" stroke="${COL[c] || '#888'}" stroke-width="${c === 'MYS' ? 3 : 2}" ${c === 'GBR' ? 'stroke-dasharray="6 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/><circle cx="${l[0]}" cy="${l[1]}" r="${c === 'MYS' ? 4.5 : 3.5}" fill="${COL[c] || '#888'}"/><text x="${l[0] + 8}" y="${LY[c] + 4}" font-size="14" font-weight="${c === 'MYS' ? 800 : 600}" fill="${COL[c] || '#555'}">${esc(cname(c))}</text>`; }).join('');
    return `<article class="card it-trend"><div class="card-h"><div><h2>${esc(X('Trend ', 'Trend ') + y0 + '–' + y1 + ': ' + iname(k))}</h2><p class="sub">${esc(unit(k) + X(' · pilih negara di bawah untuk dibandingkan', ' · choose countries below to compare'))}</p></div></div>
      <svg class="it-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(iname(k))}">${grid.map(g => `<line x1="${pl}" x2="${W - pr}" y1="${Y0(g)}" y2="${Y0(g)}" stroke="#ececef"/><text x="${pl - 8}" y="${Y0(g) + 4}" font-size="15" text-anchor="end" fill="#5f5f68">${esc(pack.indicators[k].unit === '%' ? nf(g, 1) + '%' : nf(g / 1000, 0) + 'k')}</text>`).join('')}
      ${ys.filter((y, i) => i % 2 === (ys.length - 1) % 2).map(y => `<text x="${X0(y)}" y="${H - 8}" font-size="15" text-anchor="middle" fill="#5f5f68">${y}</text>`).join('')}${lines}</svg>
      <div class="it-chips" role="group" aria-label="${esc(X('Negara', 'Countries'))}">${Object.keys(pack.countries).map(c => `<button type="button" data-itc="${c}" aria-pressed="${shown.includes(c)}"><i style="background:${COL[c]}"></i>${esc(cname(c))}</button>`).join('')}</div></article>`;
  }

  function table() {
    const Y = latestYear('wb_lp'), y5 = Y - 5, rows = Object.keys(pack.countries).sort((a, b) => (at('wb_lp', b, Y) || 0) - (at('wb_lp', a, Y) || 0));
    const head = [X('Negara', 'Country'), X(`KDNK setiap pekerja ${Y}`, `GDP per worker ${Y}`), X('Output setiap jam', 'Output per hour'), X(`Pertumbuhan ${y5}–${Y}`, `Growth ${y5}–${Y}`), X('KDNK per kapita', 'GDP per capita'), X('Pengangguran', 'Unemployment'), X('Penyertaan', 'Participation')];
    return `<article class="card it-table"><div class="card-h"><div><h2>${esc(X('Semua penunjuk, ', 'All indicators, ') + Y)}</h2><p class="sub">${esc(X('Nilai dalam USD PPP harga 2021, kecuali kadar. Pertumbuhan ialah purata setahun bagi KDNK setiap pekerja.', 'Values in USD PPP at 2021 prices, except rates. Growth is the yearly average for GDP per worker.'))}</p></div></div>
      <div class="tbl-w"><table class="tbl tight"><thead><tr>${head.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>
      ${rows.map(c => { const g = cagr('wb_lp', c, y5, Y); return `<tr${c === 'MYS' ? ' class="sq-tot"' : ''}><td>${esc(cname(c))}</td><td class="num">${fmt('wb_lp', at('wb_lp', c, Y))}</td><td class="num">${fmt('ilo_lph', at('ilo_lph', c, Y))}</td><td class="num ${g == null ? '' : g >= 0 ? 'sq-up' : 'sq-dn'}">${sg(g)}</td><td class="num">${fmt('wb_gdppc', at('wb_gdppc', c, Y))}</td><td class="num">${fmt('wb_urate', at('wb_urate', c, Y))}</td><td class="num">${fmt('wb_prate', at('wb_prate', c, Y))}</td></tr>`; }).join('')}
      </tbody></table></div></article>`;
  }

  function method() {
    const s = pack.sources, d = new Date(pack.fetchedAt);
    return `<article class="card it-note"><div class="card-h"><div><h2>${esc(X('Sumber dan kaedah', 'Sources and method'))}</h2></div></div><ul class="it-ul">
      <li>${esc(X('Sumber: ', 'Sources: '))}<a href="${s.wb.url}" target="_blank" rel="noopener">${esc(s.wb.name)}</a> (${esc(X('kemas kini sumber ', 'source updated '))}${esc(s.wb.lastUpdated)}) ${esc(X('dan', 'and'))} <a href="${s.ilo.url}" target="_blank" rel="noopener">${esc(s.ilo.name)}</a>. ${esc(X('Ditarik automatik setiap minggu; terakhir ', 'Fetched automatically every week; last '))}${isNaN(d) ? '' : d.toISOString().slice(0, 10)}.</li>
      <li>${esc(X('PPP (pariti kuasa beli) dalam dolar antarabangsa pada harga 2021 menjadikan negara boleh dibandingkan. Angka ini BUKAN sama dengan angka DOSM dalam ringgit (contohnya RM104,556 setiap pekerja) kerana unit dan kaedahnya berbeza.', 'PPP (purchasing power parity) in international dollars at 2021 prices makes countries comparable. These figures are NOT the same as DOSM\'s ringgit figures (for example RM104,556 per worker) because the unit and method differ.'))}</li>
      <li>${esc(X('Kadar pengangguran dan penyertaan ialah anggaran model ILO supaya setara antara negara; ia boleh berbeza daripada angka rasmi DOSM (contohnya pengangguran Malaysia).', 'Unemployment and participation rates are ILO modelled estimates so that countries are comparable; they can differ from DOSM\'s official figures (for example Malaysia\'s unemployment).'))}</li>
      <li>${esc(X('Hanya tahun yang lengkap dipaparkan. Unjuran ILO bagi tahun akan datang tidak dimasukkan, dan tiada angka dianggar atau diisi.', 'Only completed years are shown. ILO projections for coming years are left out, and no figure is estimated or filled in.'))}</li></ul></article>`;
  }

  function render() {
    if (!root || !pack) return;
    const Y = latestYear('wb_lp'), my = at('wb_lp', 'MYS', Y), asean = Object.keys(pack.countries).filter(c => pack.countries[c].asean && at('wb_lp', c, Y) != null).sort((a, b) => at('wb_lp', b, Y) - at('wb_lp', a, Y));
    const g = cagr('wb_lp', 'MYS', Y - 10, Y);
    root.innerHTML = findings()
      + `<section class="kpis it-kpis">
        <div class="kpi it-k dark"><span class="it-kh">${esc(X('Malaysia, KDNK setiap pekerja ', 'Malaysia, GDP per worker ') + Y)}</span><b>$${nf(my)}</b><span>${esc(X('USD PPP harga 2021', 'USD PPP, 2021 prices'))}</span></div>
        <div class="kpi it-k"><span class="it-kh">${esc(X('Kedudukan dalam ASEAN', 'Rank in ASEAN'))}</span><b>${asean.indexOf('MYS') + 1} / ${asean.length}</b><span>${esc(X('Tertinggi: ', 'Highest: ') + cname(asean[0]))}</span></div>
        <div class="kpi it-k"><span class="it-kh">${esc(X('Berbanding UK', 'Compared with the UK'))}</span><b>${nf(my / at('wb_lp', 'GBR', Y) * 100, 0)}%</b><span>${esc(X('daripada paras UK', 'of the UK level'))}</span></div>
        <div class="kpi it-k"><span class="it-kh">${esc(X(`Pertumbuhan ${Y - 10}–${Y}`, `Growth ${Y - 10}–${Y}`))}</span><b>${sg(g)}</b><span>${esc(X('setahun, purata', 'a year, average'))}</span></div></section>`
      + `<div class="subnav it-sub"><div class="seg site-seg" role="group" aria-label="${esc(X('Penunjuk', 'Indicator'))}">${TABS.map(t => `<button type="button" data-iti="${t}" aria-pressed="${t === ind}">${esc(iname(t))}</button>`).join('')}</div></div>`
      + `<section class="row r3">${ranking()}${trend()}</section>` + table() + method();
  }

  function fresh() {
    const f = document.getElementById('it-fresh'); if (!f || !pack) return;
    const d = new Date(pack.fetchedAt), dt = isNaN(d) ? '' : d.toLocaleDateString(X('ms-MY', 'en-GB'), { day: 'numeric', month: 'short', year: 'numeric' });
    f.innerHTML = esc(X('Data disemak: ', 'Data checked: ') + dt + X(` · Tahun terkini: ${pack.lastYear} · Sumber: Bank Dunia (WDI) dan ILOSTAT`, ` · Latest year: ${pack.lastYear} · Source: World Bank (WDI) and ILOSTAT`)) + ` · <a href="#metodologi">${esc(X('Metodologi', 'Methodology'))}</a>`;
  }
  async function mount(el) {
    root = el;
    if (!wired) { wired = true; document.addEventListener('click', e => {
      if (!root || !root.isConnected) return;
      const t = e.target.closest('[data-iti]'); if (t && root.contains(t)) { ind = t.dataset.iti; render(); return; }
      const c = e.target.closest('[data-itc]'); if (c && root.contains(c)) { const k = c.dataset.itc; shown = shown.includes(k) ? shown.filter(x => x !== k) : [...shown, k]; if (!shown.length) shown = ['MYS']; render(); }
    }); }
    if (!pack) root.innerHTML = `<p class="sub">${esc(X('Memuatkan data antarabangsa…', 'Loading international data…'))}</p>`;
    try { await load(); render(); fresh(); }
    catch (err) { pack = null; loading = null; root.innerHTML = `<div class="banner err">${esc(X('Data antarabangsa tidak dapat dimuatkan. Semak sambungan internet anda.', 'International data could not be loaded. Check your internet connection.'))} <button type="button" class="btn" data-itretry>${esc(X('Cuba lagi', 'Try again'))}</button></div>`; const b = root.querySelector('[data-itretry]'); if (b) b.addEventListener('click', () => mount(root)); }
  }
  return { mount };
})();
// the page may have rendered before this file loaded (slow networks): mount it now
(() => { const r = document.querySelector('#pg-intl:not([hidden]) .it-root'); if (r && !r.children.length) INTL.mount(r); })();
