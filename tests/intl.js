// Antarabangsa page (website/intl.js + data/intl.json): every figure equals the data file, tabs and countries respond, BM/EN, phone.
// Run: python3 -m http.server 8811 -d website   then: node tests/intl.js
const { chromium, devices } = require('playwright'); const B = process.env.INTL_BASE || 'http://127.0.0.1:8811';
const ok = (n, c, x = '') => console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x !== '' ? '  (' + x + ')' : ''));
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '/'); await p.waitForTimeout(2000);
  ok('menu: Antarabangsa sits after Pasaran Buruh', (await p.$$eval('#nav a .nl', l => l.map(a => a.textContent.trim()))).join('|').includes('Pasaran Buruh|Antarabangsa|Kecerdasan'));
  await p.click('#nav a[href="#antarabangsa"]'); await p.waitForTimeout(2500);
  const D = await p.evaluate(() => fetch('/data/intl.json').then(r => r.json()));
  const Y = String(D.lastYear), my = D.data.wb_lp.MYS[Y], uk = D.data.wb_lp.GBR[Y];
  ok('data file: 11 countries for each indicator, completed years only', Object.values(D.data).every(s => Object.keys(s).length === 11) && Object.values(D.data).every(s => Object.values(s).every(ys => Object.keys(ys).every(y => +y <= D.lastYear))));
  const page = await p.$eval('#pg-intl', e => e.innerText);
  ok('Malaysia GDP per worker equals the data file', page.includes('$' + Math.round(my).toLocaleString('en-US')), my);
  ok('share of the UK level equals the data file', page.includes(Math.round(my / uk * 100) + '%'), Math.round(my / uk * 100));
  const asean = Object.keys(D.countries).filter(c => D.countries[c].asean).sort((a, c) => D.data.wb_lp[c][Y] - D.data.wb_lp[a][Y]);
  ok('ASEAN rank equals the data file', page.includes(`${asean.indexOf('MYS') + 1} / ${asean.length}`), `${asean.indexOf('MYS') + 1}/${asean.length}`);
  ok('ranking lists 11 countries with Malaysia highlighted', (await p.$$('.it-bar')).length === 11 && !!(await p.$('.it-bar.my')));
  ok('table lists 11 countries', (await p.$$('.it-table tbody tr')).length === 11);
  ok('method note says PPP figures differ from DOSM ringgit figures', /BUKAN sama dengan angka DOSM/.test(page));
  ok('"ke-3" and "RMK-13" are not mistaken for minus numbers', !(await p.$$eval('#pg-intl .hl-n', l => l.some(e => /^[−-]\d/.test(e.textContent) && /ke|RMK/.test(e.previousSibling ? e.previousSibling.textContent.slice(-3) : '')))));
  const t0 = await p.$eval('.it-rank h2', e => e.textContent); await p.click('[data-iti="wb_urate"]'); await p.waitForTimeout(600);
  const t1 = await p.$eval('.it-rank h2', e => e.textContent), first = await p.$eval('.it-bar b', e => parseFloat(e.textContent)), last = await p.$$eval('.it-bar b', l => parseFloat(l[l.length - 1].textContent));
  ok('indicator tab changes the ranking (unemployment sorted lowest first)', t0 !== t1 && first <= last, `${first} … ${last}`);
  const lines0 = await p.$$eval('.it-svg path', l => l.length); await p.click('[data-itc="PHL"]'); await p.waitForTimeout(500);
  ok('country chip adds a line to the trend chart', (await p.$$eval('.it-svg path', l => l.length)) === lines0 + 1);
  await p.click('#lang-en'); await p.waitForTimeout(1200);
  const en = await p.$eval('#pg-intl', e => e.innerText);
  ok('EN mode in English only', /International Stage/.test(en) && /Key findings/.test(en) && !/Dapatan utama|Kedudukan negara|setahun/.test(en));
  await p.click('#lang-bm');
  const m = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); await m.goto(B + '/#productivity'); await m.waitForTimeout(1800); await m.click('.nav-topic'); await m.waitForTimeout(400);
  ok('phone: Antarabangsa is in the Topik sheet', !!(await m.$('#nav-sheet a[href="#antarabangsa"]')));
  await m.click('#nav-sheet a[href="#antarabangsa"]'); await m.waitForTimeout(2200);
  ok('phone: page opens with no sideways scroll', /antarabangsa/.test(m.url()) && !(await m.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  ok('no page errors', !errs.length, errs.join(' | ')); await b.close();
})();
