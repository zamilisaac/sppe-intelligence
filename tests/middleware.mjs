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
