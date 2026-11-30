// Run against the live site (or E2E_BASE=http://127.0.0.1:8811):  node tests/e2e-workflows.js /tmp/e2e-out
// Second pass: deeper user workflows on the live site (save/open/remove, compare, simulate, build reports, exports, every PDF).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const B = process.env.E2E_BASE || 'https://sppeintelligence.pages.dev'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const log = [], issues = []; const step = (n, ok, note = '') => { const l = `${ok ? 'PASS' : 'FAIL'} ${n}${note !== '' ? '  (' + note + ')' : ''}`; log.push(l); if (!ok) issues.push(l); console.log(l); };
const kind = f => { try { return execSync(`file -b "${f}"`).toString().trim(); } catch (e) { return '?'; } };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/status of 401/.test(m.text())) errs.push('console: ' + m.text().slice(0, 140)); });
  const flush = w => { if (errs.length) { step(`${w}: no page errors`, false, [...new Set(errs)].slice(0, 3).join(' | ')); errs.length = 0; } };
  const txt = () => p.evaluate(() => (document.querySelector('.pg:not([hidden])') || document.body).innerText);
  const go = async h => { await p.goto(B + '/#' + h); await p.waitForTimeout(2300); };
  const download = async (label, click) => { const d = p.waitForEvent('download', { timeout: 30000 }).catch(() => null); await click(); const f = await d; if (!f) { step(`${label} downloads`, false, 'no download'); return null; }
    const to = path.join(OUT, f.suggestedFilename()); await f.saveAs(to); const k = kind(to), size = fs.statSync(to).size; step(`${label} downloads a valid file`, size > 1000 && !/empty|ASCII text, with no line/.test(k), `${f.suggestedFilename()} · ${Math.round(size / 1024)} KB · ${k.slice(0, 40)}`); return to; };

  // 1. Kegemaran → Pustaka Saya → open → remove
  await go('productivity'); const fav = (await p.$$('.pg:not([hidden]) .ctools button')).find(async x => /Kegemaran/.test(await x.innerText()));
  const favBtns = []; for (const x of await p.$$('.pg:not([hidden]) .ctools button')) if (/Kegemaran/.test(await x.innerText())) favBtns.push(x);
  await favBtns[0].click(); await p.waitForTimeout(700);
  const favTitle = await favBtns[0].evaluate(b => { const c = b.closest('.card'); const h = c && c.querySelector('h2'); return h ? h.textContent.trim() : ''; });
  await go('tersimpan'); step('Pustaka Saya: the starred chart is listed', !!(await p.$(`.pg:not([hidden]) a.fav[data-fav="${favTitle}"]`)), favTitle);
  const link = await p.$(`.pg:not([hidden]) a.fav[data-fav="${favTitle}"]`);
  if (link) { await link.click({ position: { x: 10, y: 8 } }); await p.waitForTimeout(2200); step('Pustaka Saya: clicking it opens the chart\'s page', p.url().endsWith('#productivity'), p.url().split('#')[1]); await go('tersimpan'); }
  const rm = await p.$(`.pg:not([hidden]) a.fav[data-fav="${favTitle}"] button[data-unpin]`);
  if (rm) { await rm.click(); await p.waitForTimeout(900); step('Pustaka Saya: × removes it', !(await p.$(`.pg:not([hidden]) a.fav[data-fav="${favTitle}"]`))); } else step('Pustaka Saya: × removes it', false, 'no × button');
  flush('Pustaka');

  // 2. Banding Negeri: remove, add, switch indicator, download
  await go('banding'); const t0 = await txt();
  const rmS = await p.$('.pg:not([hidden]) button[aria-label^="Buang"]'); const rmLabel = rmS ? await rmS.getAttribute('aria-label') : ''; if (rmS) { await rmS.click(); await p.waitForTimeout(800); }
  step('Banding: removing a state takes it off the comparison', !!rmS && !(await p.$(`.pg:not([hidden]) button[aria-label="${rmLabel}"]`)), rmLabel);
  const sel = await p.$('.pg:not([hidden]) select'); const opts = await sel.$$eval('option', o => o.map(x => [x.value, x.text]).filter(x => x[0]));
  const add = opts.find(o => /Kedah/.test(o[1])) || opts[opts.length - 1]; await sel.selectOption(add[0]); await p.waitForTimeout(900);
  step('Banding: adding a state puts it in the comparison', !!(await p.$(`.pg:not([hidden]) button[aria-label="Buang ${add[1].trim()}"]`)), add[1]);
  const before = await txt(); await p.click('.pg:not([hidden]) button:has-text("Kadar pengangguran")'); await p.waitForTimeout(900);
  step('Banding: switching the indicator redraws the comparison', (await txt()) !== before && /pengangguran/i.test(await txt()));
  await download('Banding: "Muat turun carta"', () => p.click('.pg:not([hidden]) button:has-text("Muat turun carta")'));
  flush('Banding');

  // 3. Simulasi: change the target, results change, four downloads
  await go('simulasi'); const s0 = await txt(); const nums = await p.$$('.pg:not([hidden]) input[type=number]');
  if (nums[1]) { await nums[1].fill('5'); await nums[1].press('Tab'); await p.waitForTimeout(1200); }
  step('Simulasi: changing the target growth changes the result', (await txt()) !== s0);
  const ssel = await p.$('.pg:not([hidden]) select'); const so = await ssel.$$eval('option', o => o.map(x => x.value)); await ssel.selectOption(so[Math.min(3, so.length - 1)]); await p.waitForTimeout(1000);
  step('Simulasi: choosing another state changes the result', (await txt()) !== s0);
  for (const fmt of ['Word', 'PDF', 'Excel', 'Pakej ZIP']) await download(`Simulasi: "${fmt}"`, () => p.click(`.pg:not([hidden]) button:has-text("${fmt}")`));
  flush('Simulasi');

  // 4. Studio Analitik: pick a template, generate, save
  await go('bina-laporan'); await p.click('.pg:not([hidden]) button:has-text("Profil produktiviti negeri")'); await p.waitForTimeout(700);
  const st0 = await txt(); await p.click('.pg:not([hidden]) button:has-text("Jana laporan")'); await p.waitForTimeout(3000);
  const st1 = await txt(); step('Studio Analitik: "Jana laporan" builds a report preview', st1 !== st0 && st1.length > st0.length, `${st0.length} → ${st1.length} chars`);
  const dlBtns = []; for (const x of await p.$$('.pg:not([hidden]) button')) { const t = (await x.innerText()).trim(); if (/^⤓|Word|PDF|Excel|Muat turun/.test(t) && await x.isVisible()) dlBtns.push(t); }
  for (const t of [...new Set(dlBtns)].slice(0, 4)) await download(`Studio Analitik: "${t.slice(0, 24)}"`, () => p.click(`.pg:not([hidden]) button:has-text("${t}")`));
  const save = await p.$('.pg:not([hidden]) button:has-text("Simpan ke Pustaka")'); if (save) { await save.click(); await p.waitForTimeout(700); await go('tersimpan'); step('Studio Analitik: "Simpan ke Pustaka" shows up in Pustaka Saya', /laporan|report|profil/i.test(await txt())); }
  flush('Studio Analitik');

  // 5. Profil Strategik: preview and PDF
  await go('profil-strategik'); const ps = await p.$$('.pg:not([hidden]) select'); const po = await ps[0].$$eval('option', o => o.map(x => x.value)); await ps[0].selectOption(po[Math.min(5, po.length - 1)]); await p.waitForTimeout(700);
  const pv0 = await txt(); await p.click('.pg:not([hidden]) button:has-text("Pratonton")'); await p.waitForTimeout(3500); step('Profil Strategik: "Pratonton" shows the profile', (await txt()) !== pv0 || await p.isVisible('iframe, .sp-preview, .pv, canvas'));
  await download('Profil Strategik: "Muat turun PDF"', () => p.click('.pg:not([hidden]) button:has-text("Muat turun PDF")'));
  flush('Profil Strategik');

  // 6. Koleksi Wawasan: choose options, preview, Word report
  await go('reports'); for (const t of ['Satu negeri', 'English', 'Terperinci']) { await p.click(`.pg:not([hidden]) button:has-text("${t}")`).catch(() => {}); await p.waitForTimeout(300); }
  await p.click('.pg:not([hidden]) button:has-text("Pratonton laporan")'); await p.waitForTimeout(3000);
  const modal = await p.$('.m6-modal'); step('Koleksi Wawasan: "Pratonton" opens a preview of the report', !!modal && await modal.isVisible() && (await modal.innerText()).length > 300, modal ? (await modal.innerText()).length + ' chars' : 'no preview');
  const closeBtn = await p.$('.m6-modal button:has-text("Tutup"), .m6-modal button:has-text("Close"), .m6-modal [aria-label*="Tutup"], .m6-modal [aria-label*="Close"], .m6-modal button:has-text("×")');
  step('Koleksi Wawasan: the preview has a close button', !!closeBtn);
  if (closeBtn) await closeBtn.click(); else await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  step('Koleksi Wawasan: the preview closes', !(await p.isVisible('.m6-modal')));
  await download('Koleksi Wawasan: "Jana Laporan Word"', () => p.click('.pg:not([hidden]) button:has-text("Jana Laporan Word")'));
  flush('Koleksi Wawasan');

  // 7. Produktiviti: year slider, sector button, Excel export, compare remove
  await go('productivity'); const y0 = await txt(); const rng = await p.$('.pg:not([hidden]) input[type=range]');
  await rng.evaluate(e => { e.value = e.min; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(900);
  step('Produktiviti: moving the year slider changes the map year', (await txt()) !== y0);
  await p.click('.pg:not([hidden]) button:has-text("Lihat sektor")').catch(() => {}); await p.waitForTimeout(900); step('Produktiviti: "Lihat sektor" responds', (await txt()) !== y0);
  await download('Produktiviti: "Muat turun data Excel"', () => p.click('.pg:not([hidden]) button:has-text("Excel, semua jadual")'));
  flush('Produktiviti');

  // 8. Teroka Data
  await go('teroka'); const tk = await p.evaluate(() => { const pg = document.querySelector('.pg:not([hidden])'); return { text: pg.innerText.slice(0, 300), ctrls: pg.querySelectorAll('button, select, input, [role=button], a').length, id: pg.id }; });
  step('Teroka Data: page offers something to use', tk.ctrls > 0, `${tk.id}: ${tk.ctrls} controls · "${tk.text.replace(/\s+/g, ' ').slice(0, 90)}"`);
  flush('Teroka');

  // 9. every state report PDF
  const files = fs.readdirSync(path.join(__dirname, '..', 'website', 'reports')).filter(f => f.endsWith('.pdf')); let ok = 0; const badF = [];
  for (const f of files) { const r = await p.request.get(`${B}/reports/${f}`); const body = await r.body(); if (r.ok() && body.slice(0, 4).toString() === '%PDF') ok++; else badF.push(`${f} ${r.status()}`); }
  step('reports: every state PDF downloads and is a real PDF', ok === files.length, `${ok}/${files.length}${badF.length ? ' · ' + badF.slice(0, 4).join(', ') : ''}`);
  // note: no page links to these PDFs yet (they were uploaded straight to the repo); whether to link or lock them is an open decision

  fs.writeFileSync(path.join(OUT, 'report2.txt'), log.join('\n') + `\n\nISSUES (${issues.length}):\n` + issues.join('\n'));
  console.log(`\nDONE: ${log.filter(l => l.startsWith('PASS')).length} passed, ${issues.length} issues`); await b.close();
})().catch(e => { console.error('E2E CRASH', e); process.exit(1); });
