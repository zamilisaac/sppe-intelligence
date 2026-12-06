// Fixes from the two-person UX review (web developer + system developer). Run: python3 -m http.server 8811 -d website   then: node tests/ux-review.js
const { chromium, devices } = require('playwright'); const B = process.env.UX_BASE || 'http://127.0.0.1:8811';
const ok = (n, c, x = '') => console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x !== '' ? '  (' + x + ')' : ''));
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '/#productivity'); await p.waitForTimeout(2200);
  // chart toolbars follow the language
  await p.click('#lang-en'); await p.waitForTimeout(1200);
  const tools = await p.$$eval('#pg-prod .ctools', l => l.map(e => e.innerText).join(' | '));
  ok('EN: chart toolbars are in English only', tools.length > 0 && /Download chart/.test(tools) && !/Muat turun carta|Lihat data|Kegemaran/.test(tools), tools.slice(0, 80));
  await p.click('#lang-bm'); await p.waitForTimeout(1200);
  const tools2 = await p.$$eval('#pg-prod .ctools', l => l.map(e => e.innerText).join(' | '));
  ok('BM again: chart toolbars back in BM', /Muat turun carta/.test(tools2) && !/Download chart/.test(tools2));
  // search
  const srch = async v => { await p.evaluate(() => { const w = document.querySelector('.srch'); if (w && !w.classList.contains('open')) document.getElementById('srch-btn').click(); }); await p.fill('#q', v); await p.press('#q', 'Enter'); await p.waitForTimeout(900); return p.evaluate(() => location.hash); };
  ok('search "singapura" opens Antarabangsa', (await srch('singapura')) === '#antarabangsa');
  ok('search "pengangguran" opens Pasaran Buruh', (await srch('pengangguran')) === '#labour-market');
  ok('search "KL" opens the state page', (await srch('KL')) === '#negeri');
  await srch('zzqqxx'); const t = await p.$eval('#toast', e => e.hidden ? '' : e.textContent);
  ok('search with no match says so', /Tiada hasil/.test(t), t.slice(0, 50));
  // reports text points to the Negeri page
  await p.goto(B + '/#reports'); await p.waitForTimeout(1500);
  ok('Laporan Siap points to the Negeri page for PDFs', /halaman Negeri/.test(await p.$eval('#ph-reports', e => e.innerText)));
  // focus moves to the page title after a nav click
  await p.click('#nav a[href="#wages"]'); await p.waitForTimeout(1500);
  ok('after a nav click, focus is on the page title', await p.evaluate(() => !!document.activeElement && document.activeElement.matches('.ph-t, h2')));
  // Back restores the scroll position
  await p.goto(B + '/#productivity'); await p.waitForTimeout(1800); await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(300);
  await p.click('#nav a[href="#wages"]'); await p.waitForTimeout(1400); await p.goBack(); await p.waitForTimeout(1500);
  const y = await p.evaluate(() => scrollY); ok('Back returns to where you were', y > 1000, y);
  // skip link
  await p.goto(B + '/#gdp'); await p.reload(); await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.waitForTimeout(400);
  ok('first Tab shows the skip link', await p.evaluate(() => document.activeElement.classList.contains('skip-link') && document.activeElement.getBoundingClientRect().top >= 0));
  // Radar lock, footer, intl freshness, methodology
  ok('logged out: Radar item shows a staff lock', !!(await p.$('#nav a[href="#radar-data"] .nav-lock')));
  const ft = await p.$eval('#foot-page', e => e.innerText);
  ok('footer names MPC, DOSM, Methodology', /Perbadanan Produktiviti Malaysia/.test(ft) && /DOSM/.test(ft) && /Metodologi/.test(ft));
  await p.goto(B + '/#antarabangsa'); await p.waitForTimeout(2200);
  ok('Antarabangsa shows when data was checked', /Data disemak: .*Tahun terkini: 20\d\d/.test(await p.$eval('#it-fresh', e => e.innerText)));
  const tick = await p.$eval('.it-svg text', e => e.getBoundingClientRect().height);
  ok('trend chart labels at least 11px on screen', tick >= 11, tick.toFixed(1));
  await p.goto(B + '/#metodologi'); await p.waitForTimeout(1200);
  ok('Methodology covers World Bank, ILO and PPP', /Bank Dunia/.test(await p.$eval('#pg-method', e => e.innerText)) && /PPP/.test(await p.$eval('#pg-method', e => e.innerText)));
  // contrast of the small grey text
  const lum = c => { const [r, g, bb] = c.match(/\d+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bb; };
  const tg = await p.$eval('header.top .tagline', e => getComputedStyle(e).color); const cr = (1.05) / (lum(tg) + 0.05);
  ok('header tagline contrast at least 4.5:1', cr >= 4.5, cr.toFixed(2));
  // intl error has a retry button that works
  const p2 = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); let block = true;
  await p2.route('**/data/intl.json', r => block ? r.abort() : r.continue());
  await p2.goto(B + '/#antarabangsa'); await p2.waitForTimeout(2000);
  ok('intl data fails: error shows a retry button', !!(await p2.$('[data-itretry]')));
  block = false; await p2.click('[data-itretry]'); await p2.waitForTimeout(1500);
  ok('retry loads the page', (await p2.$$('.it-bar')).length === 11);
  // phone: Escape closes the Topik sheet, touch targets
  const m = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); m.on('pageerror', e => errs.push(e.message));
  await m.goto(B + '/#productivity'); await m.waitForTimeout(1800);
  await m.focus('.nav-topic'); await m.keyboard.press('Enter'); await m.waitForTimeout(300);
  const open = await m.$eval('#nav-sheet', e => !e.hidden); await m.keyboard.press('Escape'); await m.waitForTimeout(200);
  ok('phone: Escape closes the Topik sheet', open && await m.$eval('#nav-sheet', e => e.hidden));
  const small = await m.$$eval('#ticks button, #lang-en', l => l.filter(e => e.offsetParent && e.getBoundingClientRect().height < 38).length);
  ok('phone: year and language buttons at least 38px tall', small === 0, small);
  ok('phone: no sideways scroll', !(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  // slow network: hero.js, suku.js and intl.js arrive after the page has drawn, yet still show up
  const sl = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); sl.on('pageerror', e => errs.push(e.message));
  await sl.route(/\/(hero|suku|intl)\.js$/, async r => { await new Promise(z => setTimeout(z, 3000)); r.continue(); });
  await sl.goto(B + '/'); await sl.waitForTimeout(6000);
  ok('slow scripts: home hero still appears', await sl.evaluate(() => !!document.getElementById('hx') && !document.getElementById('hx').hidden));
  await sl.goto(B + '/#antarabangsa'); await sl.reload(); await sl.waitForTimeout(7000);
  ok('slow scripts: Antarabangsa still fills in', (await sl.$$('.it-bar')).length === 11);
  await sl.goto(B + '/#productivity'); await sl.reload(); await sl.waitForTimeout(7000);
  ok('slow scripts: quarterly block still appears on Produktiviti', !!(await sl.$('#pg-prod .sq-root')));
  const asof = await sl.$eval('#pg-prod .ph-asof', e => e.textContent);
  ok('page shows the latest data period from the manifest', /Data terkini: 20\d\d.*ST\d 20\d\d/.test(asof), asof);
  const pause = await sl.evaluate(async () => { location.hash = ''; await new Promise(z => setTimeout(z, 1500)); scrollTo(0, 4000); await new Promise(z => setTimeout(z, 800)); const el = document.getElementById('hx-pivot'); const a = el.style.transform; await new Promise(z => setTimeout(z, 700)); return a === el.style.transform; });
  ok('cube animation pauses when scrolled out of view', pause);
  ok('no page errors', !errs.length, errs.join(' | ')); await b.close();
})();
