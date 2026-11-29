// Home hero (website/hero.js + brand.css): one design for the whole site, hero fits the first screen, figures equal the data.
// Run: python3 -m http.server 8811 -d website   then: node tests/welcome.js
const { chromium } = require('playwright'); const B = process.env.WELCOME_BASE || 'http://127.0.0.1:8811';
const ok = (n, c, x = '') => console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x !== '' ? '  (' + x + ')' : ''));
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1440, height: 790 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '/'); await p.waitForTimeout(3500);
  ok('home shows the hero with the data cube', await p.isVisible('#hx') && await p.isVisible('#hx-vp'));
  const fit = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return { h: innerHeight, tabs: r('#hx .hx-tabs').bottom, src: r('#hx .hx-src').bottom, cube: r('#hx-vp').width }; });
  ok('1440×790: the whole hero is visible without scrolling', fit.tabs <= fit.h && fit.src <= fit.h, JSON.stringify(fit));
  ok('cube is at most 272px (15% smaller than 320px)', fit.cube <= 272.5, fit.cube);
  const snap = await p.evaluate(() => fetch('/data/snapshot.json').then(r => r.json())), t1 = snap.tables['1'], n = t1.years.length - 1;
  const lp = t1.national[n], g = (lp / t1.national[n - 1] - 1) * 100;
  const all = await p.$eval('#hx-pivot', e => e.innerText);
  ok('cube: national productivity equals the data', all.includes('RM' + lp.toLocaleString('en-US')), lp);
  ok('cube: productivity growth equals the data', all.includes('+' + g.toFixed(1) + '%'), g.toFixed(2));
  const k = await p.evaluate(() => JSON.parse(document.getElementById('k3-data').textContent));
  const gdp = k.nat.sectors.p0.gdp, w = k.wsex.series['Malaysia|both'], m = k.lfsm;
  ok('cube: GDP equals the data', all.includes('RM' + (gdp[gdp.length - 1] / 1e6).toFixed(2)));
  ok('cube: median wage equals the data', all.includes('RM' + w[w.length - 1].toLocaleString('en-US')));
  ok('cube: unemployment rate equals the latest month', all.includes(m.urate[m.urate.length - 1].toFixed(1) + '%'));
  ok('hero says 14 states', /14 negeri/.test(await p.$eval('#hx', e => e.innerText)));
  ok('cube: map uses the real state boundaries (16 shapes)', (await p.$$('#hx-c2m path')).length + (await p.$$('#hx-c2m circle')).length >= 16);
  ok('buttons: "Teroka Data" and "Lihat Ringkasan"', /Teroka Data/.test(await p.$eval('#hx-b1', e => e.textContent)) && /Lihat Ringkasan/.test(await p.$eval('#hx-b2', e => e.textContent)));
  for (let i = 0; i < 6; i++) { await p.click(`#hx [data-hx="${i}"]`); await p.waitForTimeout(1300); }
  ok('cube: the last tab turns the cube to the Radar face', await p.$eval('#hx [aria-selected=true]', e => e.dataset.hx) === '5');
  const head = async () => p.evaluate(() => ({ nav: [...document.querySelectorAll('#nav a')].map(a => a.textContent.trim()).join('|'), bg: getComputedStyle(document.querySelector('header.top'), '::before').backgroundColor, logo: !!document.querySelector('header.top .logo-l') }));
  const h0 = await head();
  ok('header: clean white bar with the official MPC logo', h0.logo && await p.$eval('header.top .logo-l', e => getComputedStyle(e).display !== 'none' && e.naturalWidth > 0), h0.bg);
  ok('header: "Log masuk" for visitors', /LOG MASUK|Log masuk/i.test(await p.$eval('#hello', e => e.innerText)) && !!(await p.$('#hello a[href^="/auth/login"]')));
  await p.goto(B + '/#productivity'); await p.waitForTimeout(2000); const h1 = await head();
  ok('same header and menu on other pages', h1.nav === h0.nav && h1.bg === h0.bg, h1.nav);
  ok('hero only on the home page', !(await p.isVisible('#hx')));
  await p.goto(B + '/#home'); await p.waitForTimeout(1500); await p.click('#lang-en'); await p.waitForTimeout(900);
  const en = await p.$eval('#hx', e => e.innerText);
  ok('EN mode: hero in English only', /Data That Moves/.test(en) && !/Teroka|Pengangguran|tahunan|negeri/.test(en));
  await p.click('#lang-bm');
  await p.goto(B + '/selamat-datang.html'); await p.waitForTimeout(1500);
  ok('old welcome address goes to the home page', new URL(p.url()).pathname === '/', p.url());
  const s = await (await b.newContext({ viewport: { width: 1440, height: 790 } })).newPage();
  await s.addInitScript(() => { window.SPPE_USER = { name: 'Ujian Staf', email: '' }; }); await s.goto(B + '/'); await s.waitForTimeout(2500);
  ok('logged in: same design, name shown, no login button', /Ujian Staf/.test(await s.$eval('#hello', e => e.innerText)) && !(await s.$('#hello a[href^="/auth/login"]')) && await s.isVisible('#hx'));
  const ph = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(); await ph.goto(B + '/'); await ph.waitForTimeout(2500);
  ok('phone: no sideways scroll', !(await ph.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  ok('phone: hero shown', await ph.isVisible('#hx'));
  ok('no page errors', !errs.length, errs.join(' | ')); await b.close();
})();
