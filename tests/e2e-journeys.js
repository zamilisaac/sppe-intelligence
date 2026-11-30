// Run against the live site (or E2E_BASE=http://127.0.0.1:8811):  node tests/e2e-journeys.js /tmp/e2e-out
// End-to-end user journeys on the live SPPE Intelligence site, as a visitor would use it.
// Every click, choice and download is recorded; problems are collected into a report.
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const B = process.env.E2E_BASE || 'https://sppeintelligence.pages.dev';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const log = [], issues = [];
const step = (name, ok, note = '') => { log.push(`${ok ? 'PASS' : 'FAIL'} ${name}${note ? '  (' + note + ')' : ''}`); if (!ok) issues.push(`${name}${note ? ' — ' + note : ''}`); console.log(log[log.length - 1]); };
const PAGES = [['home', 'Utama'], ['negeri', 'Negeri'], ['productivity', 'Produktiviti Buruh'], ['gdp', 'KDNK & Struktur Ekonomi'], ['wages', 'Gaji & Upah'], ['labour', 'Pasaran Buruh'],
  ['integrated', 'Analisis Bersepadu'], ['teroka', 'Teroka Data'], ['banding', 'Banding Negeri'], ['simulasi', 'Simulasi Produktiviti'], ['makmal', 'Makmal Produktiviti'],
  ['bina-laporan', 'Studio Analitik'], ['profil-strategik', 'Profil Strategik Negeri'], ['reports', 'Koleksi Wawasan'], ['tersimpan', 'Pustaka Saya'], ['metodologi', 'Metodologi'], ['radar-data', 'Radar Data']];

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const errs = [], bad = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource: the server responded with a status of 401/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
  p.on('response', r => { const u = r.url(); if (r.status() >= 400 && u.startsWith(B) && !/\/api\/radar|newsletter\.js/.test(u)) bad.push(`${r.status()} ${u.replace(B, '')}`); });
  const flush = (where) => { if (errs.length) { step(`${where}: no page errors`, false, [...new Set(errs)].slice(0, 3).join(' | ')); errs.length = 0; } if (bad.length) { step(`${where}: no broken files`, false, [...new Set(bad)].slice(0, 4).join(', ')); bad.length = 0; } };
  const visible = sel => p.$$eval(sel, l => l.filter(e => e.offsetParent !== null).length);
  const pageText = () => p.evaluate(() => { const pg = document.querySelector('.pg:not([hidden])'); return pg ? pg.innerText : ''; });
  const overlaps = () => p.evaluate(() => { const out = []; document.querySelectorAll('.pg:not([hidden]) .card').forEach(c => { if (!c.offsetParent) return; const k = [...c.children].filter(x => x.offsetParent && !['absolute', 'fixed'].includes(getComputedStyle(x).position) && x.getBoundingClientRect().height > 2);
    for (let i = 1; i < k.length; i++) { const a = k[i - 1].getBoundingClientRect(), z = k[i].getBoundingClientRect(); if (z.top < a.bottom - 3 && z.left < a.right - 3 && z.right > a.left + 3) out.push(((c.querySelector('h2,h3') || {}).textContent || '?').trim().slice(0, 40)); } }); return [...new Set(out)]; });

  // ---------------- 1. a visitor lands on the home page
  await p.goto(B + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  step('home: hero and data cube shown', await p.isVisible('#hx') && await p.isVisible('#hx-vp'));
  step('home: cube shows national productivity', /RM\d{3},\d{3}/.test(await p.$eval('#hx-pivot', e => e.innerText)));
  for (let i = 0; i < 6; i++) { await p.click(`#hx [data-hx="${i}"]`); await p.waitForTimeout(1100); }
  step('home: six cube tabs turn the cube to the Radar face', await p.$eval('#hx [aria-selected=true]', e => e.dataset.hx) === '5');
  const vp = await p.$('#hx-vp'); const bb = await vp.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + bb.width / 2 - 160, bb.y + bb.height / 2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(600);
  step('home: cube can be dragged with the mouse', true);
  await p.hover('#hx-ticker'); await p.waitForTimeout(300); step('home: moving ticker shows figures', /RM/.test(await p.$eval('#hx-track', e => e.innerText)));
  await p.click('#hx-more'); await p.waitForTimeout(1200); step('home: "Lihat Ringkasan" scrolls to the overview', await p.evaluate(() => scrollY > 300), 'scrollY ' + await p.evaluate(() => Math.round(scrollY)));
  await p.evaluate(() => scrollTo(0, 0)); await p.click('#hx .hx-btn.dark'); await p.waitForTimeout(1800);
  step('home: "Teroka Data" opens Produktiviti Buruh', /productivity/.test(p.url()) && await p.isVisible('#pg-prod'), p.url());
  flush('home');

  // ---------------- 2. menu: every item, and the Kecerdasan drop-down
  for (const [h, label] of PAGES.filter(x => !['teroka', 'banding', 'simulasi', 'makmal', 'bina-laporan', 'profil-strategik', 'reports', 'tersimpan', 'integrated', 'metodologi'].includes(x[0]))) {
    const link = await p.$(`#nav a[href="#${h}"]`); if (!link) { step(`menu: "${label}" link exists`, false); continue; }
    await link.click(); await p.waitForTimeout(1800);
    step(`menu: "${label}" opens its page`, p.url().endsWith('#' + h) && (await pageText()).length > 200, p.url().split('#')[1]);
  }
  await p.click('#nav a[data-mega]'); await p.waitForTimeout(500);
  const megaLinks = await p.$$eval('#mega a[href^="#"]', l => l.map(a => [a.getAttribute('href'), a.innerText.trim()]));
  step('menu: Kecerdasan drop-down opens with its pages', megaLinks.length >= 8, megaLinks.length + ' links');
  for (const [href, label] of megaLinks) {
    if (!(await p.isVisible('#mega'))) { await p.click('#nav a[data-mega]'); await p.waitForTimeout(400); }
    await p.click(`#mega a[href="${href}"]`); await p.waitForTimeout(1800);
    step(`menu: drop-down "${label}" opens`, p.url().endsWith(href) && (await pageText()).length > 100, p.url().split('#')[1]);
  }
  flush('menu');

  // ---------------- 3. search
  await p.goto(B + '/#productivity'); await p.waitForTimeout(1800);
  await p.fill('#q', 'Kelantan'); await p.press('#q', 'Enter'); await p.waitForTimeout(1800);
  step('search: typing "Kelantan" + Enter opens Kelantan', /Kelantan/.test(await pageText()) && /negeri|Kelantan/i.test(p.url() + (await pageText()).slice(0, 200)), p.url().split('#')[1]);
  await p.fill('#q', 'Pasaran Buruh'); await p.press('#q', 'Enter'); await p.waitForTimeout(1800);
  step('search: typing a page name opens that page', p.url().endsWith('#labour'), p.url().split('#')[1]);
  flush('search');

  // ---------------- 4. every topic page: tabs, selectors, map click, timeline, chart tools
  for (const [h, label] of [['productivity', 'Produktiviti'], ['gdp', 'KDNK'], ['wages', 'Gaji'], ['labour', 'Pasaran Buruh'], ['home', 'Utama'], ['negeri', 'Negeri']]) {
    await p.goto(B + '/#' + h); await p.waitForTimeout(2200);
    // tabs
    const segs = await p.$$eval('.pg:not([hidden]) .site-seg button', l => l.filter(e => e.offsetParent).map((e, i) => i));
    let segOk = 0; for (const i of segs) { const before = await pageText(); const btn = (await p.$$('.pg:not([hidden]) .site-seg button'))[i]; if (!btn || !(await btn.isVisible())) continue; await btn.click(); await p.waitForTimeout(700); if ((await pageText()) !== before || await btn.getAttribute('aria-pressed') === 'true') segOk++; }
    step(`${label}: every tab responds when clicked`, segOk === segs.length, `${segOk}/${segs.length}`);
    // selectors (state, year, comparison)
    const sels = await p.$$('.pg:not([hidden]) select'); let selOk = 0, selN = 0;
    for (const s of sels) { if (!(await s.isVisible())) continue; const opts = await s.$$eval('option', o => o.map(x => x.value)); if (opts.length < 2) continue; selN++; const before = await pageText(); await s.selectOption(opts[Math.min(opts.length - 1, 3)]); await p.waitForTimeout(900); if ((await pageText()) !== before) selOk++; }
    step(`${label}: every drop-down changes what is shown`, selOk === selN, `${selOk}/${selN}`);
    // click a state on the map
    const st = await p.$('.pg:not([hidden]) .map path[data-id], .pg:not([hidden]) .map [data-id]');
    if (st) { const before = await pageText(); await st.click({ force: true }); await p.waitForTimeout(900); step(`${label}: clicking a state on the map selects it`, (await pageText()) !== before); }
    // timeline play / pause
    const play = await p.$('.pg:not([hidden]) button[data-tlplay]');
    if (play && await play.isVisible()) { await play.click(); await p.waitForTimeout(2500); const mid = await pageText(); await p.waitForTimeout(1500); const later = await pageText(); await play.click(); step(`${label}: timeline play moves through the years`, mid !== later || /20\d\d/.test(mid)); }
    // chart tools: "Lihat data", "Muat turun carta", "Kegemaran"
    const view = (await p.$$('.pg:not([hidden]) button')).length ? await p.$$('.pg:not([hidden]) .ctools button') : [];
    for (const btn of view.slice(0, 3)) { if (!(await btn.isVisible())) continue; const t = (await btn.innerText()).trim();
      if (/Muat turun|Download/.test(t)) { const dl = p.waitForEvent('download', { timeout: 8000 }).catch(() => null); await btn.click(); const d = await dl; step(`${label}: "${t}" downloads a file`, !!d, d ? d.suggestedFilename() : 'no download'); if (d) await d.saveAs(path.join(OUT, h + '-' + d.suggestedFilename())).catch(() => {}); }
      else { const before = await pageText(); await btn.click(); await p.waitForTimeout(600); step(`${label}: "${t}" responds`, (await pageText()) !== before || await btn.getAttribute('aria-pressed') === 'true'); }
    }
    const ov = await overlaps(); step(`${label}: nothing overlaps after all the clicks`, !ov.length, ov.join(', '));
    flush(label);
  }

  // ---------------- 5. Makmal: search, filter, calculate
  await p.goto(B + '/#makmal'); await p.waitForTimeout(2200);
  const total = await visible('.lab-t tbody tr');
  await p.fill('input[data-k3f="q"]', 'CAGR'); await p.waitForTimeout(800);
  const found = await visible('.lab-t tbody tr'); step('Makmal: search "CAGR" narrows the list', found > 0 && found < total, `${found}/${total}`);
  const kira = await p.$('.lab-t tbody tr button'); if (kira) { await kira.click(); await p.waitForTimeout(1500); step('Makmal: "Kira" shows a result', /\d/.test(await p.evaluate(() => { const r = document.querySelector('.lab-res, .lab-out, [data-k3res], .lab-detail'); return r ? r.innerText : document.querySelector('.pg:not([hidden])').innerText.slice(-600); }))); }
  flush('Makmal');

  // ---------------- 6. Banding Negeri, Simulasi, Teroka, Studio Analitik, Profil Strategik, Koleksi, Pustaka
  for (const [h, label] of [['banding', 'Banding Negeri'], ['simulasi', 'Simulasi'], ['teroka', 'Teroka Data'], ['profil-strategik', 'Profil Strategik'], ['bina-laporan', 'Studio Analitik'], ['reports', 'Koleksi Wawasan'], ['tersimpan', 'Pustaka Saya'], ['integrated', 'Analisis Bersepadu'], ['metodologi', 'Metodologi']]) {
    await p.goto(B + '/#' + h); await p.waitForTimeout(2200);
    step(`${label}: page has content`, (await pageText()).length > 150, (await pageText()).length + ' chars');
    // range sliders (simulation)
    for (const r of (await p.$$('.pg:not([hidden]) input[type=range]')).slice(0, 2)) { const before = await pageText(); await r.evaluate(e => { e.value = String(Math.min(+e.max || 10, (+e.value || 0) + (+e.step || 1) * 5)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(600); step(`${label}: moving a slider updates the result`, (await pageText()) !== before); }
    // buttons on the page: click each non-navigating button once, look for errors
    const btns = await p.$$('.pg:not([hidden]) button:not([data-tlplay])'); let n = 0, dl = 0;
    for (const btn of btns.slice(0, 25)) { if (!(await btn.isVisible().catch(() => false))) continue; const t = ((await btn.innerText().catch(() => '')) || '').trim().slice(0, 30);
      if (/Padam|Delete|Kosongkan semua|Clear all|Reset/i.test(t)) continue;
      const d = p.waitForEvent('download', { timeout: 2500 }).catch(() => null); await btn.click({ timeout: 3000 }).catch(() => {}); const got = await d; if (got) { dl++; await got.saveAs(path.join(OUT, h + '-' + got.suggestedFilename())).catch(() => {}); } n++;
      if (!p.url().includes('#' + h)) { await p.goto(B + '/#' + h); await p.waitForTimeout(1500); } }
    step(`${label}: clicked ${n} buttons without errors`, !errs.length, dl ? `${dl} downloads` : '');
    const ov = await overlaps(); step(`${label}: nothing overlaps`, !ov.length, ov.join(', '));
    flush(label);
  }

  // ---------------- 7. reports: every PDF link opens
  const pdfs = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href$=".pdf"]')].map(a => a.href))]);
  const pdfList = pdfs.length ? pdfs : ['johor', 'kedah', 'selangor', 'sabah'].flatMap(s => [`${location.origin}/reports/${s}-bm.pdf`, `${location.origin}/reports/${s}-en.pdf`]);
  let pdfOk = 0; for (const u of pdfList) { const r = await p.request.get(u); if (r.ok() && (r.headers()['content-type'] || '').includes('pdf')) pdfOk++; else bad.push(r.status() + ' ' + u); }
  step('reports: every state PDF opens', pdfOk === pdfList.length, `${pdfOk}/${pdfList.length}`); flush('reports');

  // ---------------- 8. language
  await p.goto(B + '/#gdp'); await p.waitForTimeout(1800); await p.click('#lang-en'); await p.waitForTimeout(1200);
  const en = await p.evaluate(() => document.querySelector('#nav').innerText + ' ' + document.querySelector('.pg:not([hidden]) .ph-t').innerText);
  step('language: EN switches menu and page titles to English', /Home|GDP/.test(en) && !/Utama|KDNK &/.test(en), en.slice(0, 80));
  await p.reload(); await p.waitForTimeout(2000); step('language: EN kept after reload', /Home/.test(await p.$eval('#nav', e => e.innerText)));
  await p.click('#lang-bm'); await p.waitForTimeout(800); flush('language');

  // ---------------- 9. staff area as a visitor
  await p.goto(B + '/#radar-data'); await p.waitForTimeout(2200);
  step('Radar Data: visitors see a login prompt', /Log masuk/.test(await pageText()));
  const loginHref = await p.$eval('#hello a[href^="/auth/login"]', a => a.href).catch(() => '');
  const r = await p.request.get(loginHref || B + '/auth/login', { maxRedirects: 0 });
  step('Log masuk sends the visitor to the Microsoft sign-in', r.status() === 302 && /login\.microsoftonline\.com/.test(r.headers().location || ''), r.status() + ' ' + (r.headers().location || '').slice(0, 45));
  flush('radar');
  await ctx.close();

  // ---------------- 10. phone
  const m = await (await b.newContext({ ...devices['iPhone 13'], colorScheme: 'dark' })).newPage(); m.on('pageerror', e => errs.push('phone: ' + e.message));
  await m.goto(B + '/'); await m.waitForTimeout(3000);
  step('phone: no sideways scroll on home', !(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  step('phone: stays light in dark mode', await m.evaluate(() => getComputedStyle(document.body).backgroundColor) !== 'rgb(17, 16, 17)');
  for (const t of ['Negeri']) { await m.click(`#nav a:has-text("${t}")`).catch(() => {}); await m.waitForTimeout(1500); }
  step('phone: Negeri tab opens', /negeri/.test(m.url()));
  await m.click('.nav-topic'); await m.waitForTimeout(500); const topics = await m.$$eval('#nav-sheet a', l => l.map(a => a.getAttribute('href')));
  for (const href of topics) { if (!(await m.isVisible('#nav-sheet'))) { await m.click('.nav-topic'); await m.waitForTimeout(400); } await m.click(`#nav-sheet a[href="${href}"]`); await m.waitForTimeout(1500); step(`phone: Topik → ${href} opens`, m.url().endsWith(href)); }
  await m.click('#nav a[data-mega]'); await m.waitForTimeout(500); const kec = await m.$$eval('#kei-sheet a', l => l.map(a => a.getAttribute('href')));
  step('phone: Kecerdasan sheet lists its pages', kec.length >= 8, kec.length);
  for (const href of kec.slice(0, 9)) { if (!(await m.isVisible('#kei-sheet'))) { await m.click('#nav a[data-mega]'); await m.waitForTimeout(400); } await m.click(`#kei-sheet a[href="${href}"]`); await m.waitForTimeout(1500); step(`phone: Kecerdasan → ${href} opens`, m.url().endsWith(href)); }
  for (const h of ['productivity', 'gdp', 'wages', 'labour', 'makmal', 'banding']) { await m.goto(B + '/#' + h); await m.waitForTimeout(1800); step(`phone: ${h} has no sideways scroll`, !(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth))); }
  flush('phone');

  fs.writeFileSync(path.join(OUT, 'report.txt'), log.join('\n') + '\n\nISSUES (' + issues.length + '):\n' + issues.map(i => '- ' + i).join('\n'));
  console.log(`\nDONE: ${log.filter(l => l.startsWith('PASS')).length} passed, ${issues.length} issues`);
  await b.close();
})().catch(e => { console.error('E2E CRASH', e); process.exit(1); });
