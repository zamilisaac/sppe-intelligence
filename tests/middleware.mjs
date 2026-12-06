// Login rules in functions/_middleware.js: the public site is open, staff tools need an MPC login.
// Run: node tests/middleware.mjs   (no server needed; calls the middleware directly)
import { onRequest } from '../functions/_middleware.js';
const ok = (n, c, x = '') => console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x !== '' ? '  (' + x + ')' : ''));
const ENV = { AZURE_CLIENT_ID: 'test-client', AZURE_CLIENT_SECRET: 'test-secret', SESSION_SECRET: 'x'.repeat(40) };
async function call(path, { env = ENV, html = true, cookie = '' } = {}) {
  let served = false;
  const headers = { Accept: html ? 'text/html' : 'application/json' }; if (cookie) headers.Cookie = cookie;
  const request = new Request('https://sppe.test' + path, { headers });
  const res = await onRequest({ request, env, data: {}, next: async () => { served = true; return new Response('<html><head></head><body>page</body></html>', { headers: { 'Content-Type': 'text/html' } }); } });
  return { status: res.status, served, body: await res.text(), loc: res.headers.get('Location') || '', cache: res.headers.get('Cache-Control') || '' };
}
const pub = ['/', '/selamat-datang.html', '/index.html', '/data/snapshot.json', '/data/data-manifest.json', '/reports/johor-bm.pdf', '/radar.js', '/assets/mpc-logo.png'];
for (const p of pub) { const r = await call(p); ok(`public: ${p} opens without a login`, r.status === 200 && r.served, r.status); }
for (const p of ['/api/radar', '/api/radar?refresh=1', '/newsletter.js']) {
  const r = await call(p, { html: false }); ok(`staff: ${p} refused without a login`, r.status === 401 && !r.served, r.status);
}
{ const r = await call('/api/radar'); ok('staff: a browser asking for /api/radar sees the login page', r.status === 401 && /Log masuk/.test(r.body)); }
{ const r = await call('/api/radar', { cookie: 'sppe_session=forged.value' }); ok('staff: a forged session cookie is refused', r.status === 401 && !r.served); }
{ const r = await call('/'); ok('public pages are not marked private (no user data inside)', !/private/.test(r.cache) && !/SPPE_USER/.test(r.body), r.cache); }
{ const r = await call('/auth/login?r=%2Fselamat-datang.html'); ok('login button goes to Microsoft', r.status === 302 && r.loc.startsWith('https://login.microsoftonline.com/'), r.loc.slice(0, 50)); }
{ const r = await call('/selamat-datang.html', { env: {} }); ok('login not configured: public site still opens', r.status === 200 && r.served); }
{ const r = await call('/api/radar', { env: {}, html: false }); ok('login not configured: staff tools stay closed', r.status === 503 && !r.served, r.status); }
// login return address stays on this site (open-redirect check); safeReturn is read from the file because Pages exports only onRequest
{
  const src = (await import('node:fs')).readFileSync(new URL('../functions/_middleware.js', import.meta.url), 'utf8');
  const fn = src.slice(src.indexOf('function safeReturn'), src.indexOf('\n}\n', src.indexOf('function safeReturn')) + 2);
  const safeReturn = new Function(fn + '; return safeReturn;')();
  const bad = ['//evil.example', '/\\evil.example', '/\t/evil.example', '/\n/evil.example', 'https://evil.example', '/auth/logout', '/%0d%0aSet-Cookie:x'];
  ok('login return: addresses that leave the site go to /', bad.every(r => { const out = safeReturn(r); return out === '/' || (out.startsWith('/') && !out.startsWith('//') && new URL(out, 'https://sppe.test').origin === 'https://sppe.test'); }), bad.map(safeReturn).join(' '));
  ok('login return: normal site paths are kept', safeReturn('/#radar-data') === '/#radar-data' && safeReturn('/selamat-datang.html?x=1') === '/selamat-datang.html?x=1');
}
{
  const r = await onRequest({ request: new Request('https://sppe.test/'), env: ENV, data: {}, next: async () => new Response('x', { headers: { 'Content-Type': 'text/html' } }) });
  ok('security headers on public pages', r.headers.get('X-Content-Type-Options') === 'nosniff' && /frame-ancestors 'self'/.test(r.headers.get('Content-Security-Policy') || '') && !!r.headers.get('Strict-Transport-Security') && !!r.headers.get('Referrer-Policy'));
  const lib = await onRequest({ request: new Request('https://sppe.test/lib/xlsx.full.min.js'), env: ENV, data: {}, next: async () => new Response('x', { headers: { 'Content-Type': 'text/javascript' } }) });
  ok('libraries cached for a week, pages checked every visit', /max-age=604800/.test(lib.headers.get('Cache-Control')) && r.headers.get('Cache-Control') === 'no-cache', lib.headers.get('Cache-Control'));
}
