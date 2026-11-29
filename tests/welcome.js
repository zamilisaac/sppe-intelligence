// Welcome page (website/selamat-datang.html): opens from the bare address, figures equal the data, links lead to real pages.
// Run: python3 -m http.server 8811 -d website   then: node tests/welcome.js
const { chromium } = require('playwright'); const B = process.env.WELCOME_BASE || 'http://127.0.0.1:8811';
const ok = (n, c, x = '') => console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x !== '' ? '  (' + x + ')' : ''));
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '/'); await p.waitForTimeout(3500);
  ok('bare address opens the welcome page', new URL(p.url()).pathname === '/selamat-datang.html', p.url());
  const snap = await p.evaluate(() => fetch('/data/snapshot.json').then(r => r.json())), t1 = snap.tables['1'], n = t1.years.length - 1;
  const lp = t1.national[n], g = (lp / t1.national[n - 1] - 1) * 100;
  const c0 = await p.$eval('[data-face-idx="0"]', e => e.innerText);
  ok('cube: national productivity equals the data', c0.includes('RM' + lp.toLocaleString('en-US')), lp);
  ok('cube: productivity growth equals the data', c0.includes('+' + g.toFixed(1) + '%'), g.toFixed(2));
  const k = await p.evaluate(() => fetch('/index.html').then(r => r.text()).then(h => JSON.parse(h.match(/id="k3-data">([\s\S]*?)<\/script>/)[1])));
  const gdp = k.nat.sectors.p0.gdp, w = k.wsex.series['Malaysia|both'], m = k.lfsm;
  const all = await p.$eval('#cubePivot', e => e.innerText);
  ok('cube: GDP equals the data', all.includes('RM' + (gdp[gdp.length - 1] / 1e6).toFixed(2)));
  ok('cube: median wage equals the data', all.includes('RM' + w[w.length - 1].toLocaleString('en-US')));
  ok('cube: unemployment rate equals the latest month', all.includes(m.urate[m.urate.length - 1].toFixed(1) + '%'));
  ok('says 14 states, never 16', /14 negeri/.test(all) && !/16 negeri/i.test(await p.$eval('body', e => e.innerText)));
  ok('cube: map uses the real state boundaries (16 shapes)', (await p.$$('#c2m path.map-st')).length + (await p.$$('#c2m circle')).length >= 16);
  for (let i = 0; i < 6; i++) { await p.click(`.tabs button[data-i="${i}"]`); await p.waitForTimeout(1300); }
  ok('cube: the last tab turns the cube to the Radar face', await p.$eval('.tabs [aria-selected=true]', e => e.dataset.i) === '5');
  const login = await p.$eval('.top .cta.login', e => ({ t: e.innerText.trim(), h: e.getAttribute('href') }));
  ok('header: login button says "LOG MASUK" and goes to the login', login.t === 'LOG MASUK' && login.h.startsWith('/auth/login'), login.t);
  ok('header: official MPC logo', await p.$eval('.brand img', e => e.getAttribute('src') === '/assets/mpc-logo.png' && e.naturalWidth > 0));
  ok('Makmal Data and Laporan are in the public menu', (await p.$$eval('.nav a', l => l.map(a => a.textContent))).join('|').includes('Makmal Data|Laporan'));
  const routes = await p.evaluate(() => fetch('/index.html').then(r => r.text()).then(h => [...h.matchAll(/h: '([a-z-]+)'/g)].map(x => x[1])));
  const hashes = await p.$$eval('a[href^="/#"]', l => [...new Set(l.map(a => a.getAttribute('href').slice(2)))]);
  const bad = hashes.filter(h => !routes.includes(h)); ok('every page link leads to a real page', bad.length === 0, bad.join(','));
  await p.click('#en'); await p.waitForTimeout(800);
  const en = await p.$eval('body', e => e.innerText);
  ok('EN mode shows English only', /Data That Moves/.test(en) && !/Teroka Data|Pengangguran|tahunan|Laman awam/.test(en));
  await p.click('#bm');
  for (const u of ['/?app=1', '/#home', '/#productivity']) { await p.goto(B + u); await p.waitForTimeout(1200); ok(`${u} stays on the data pages`, new URL(p.url()).pathname === '/', p.url()); }
  const s = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await s.addInitScript(() => { window.SPPE_USER = { name: 'Ujian Staf', email: '' }; }); await s.goto(B + '/selamat-datang.html'); await s.waitForTimeout(1500);
  ok('logged in: name shown, login button hidden, Radar Data button shown', await s.isVisible('.user') && !(await s.isVisible('.top .cta.login')) && await s.isVisible('.top .cta.staffonly'));
  const ph = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(); await ph.goto(B + '/selamat-datang.html'); await ph.waitForTimeout(2000);
  ok('phone: no sideways scroll', !(await ph.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  ok('phone: brand and login do not overlap', await ph.evaluate(() => { const a = document.querySelector('.brand').getBoundingClientRect(), c = document.querySelector('.top .cta.login').getBoundingClientRect(); return a.right <= c.left; }));
  ok('no page errors', !errs.length, errs.join(' | ')); await b.close();
})();
