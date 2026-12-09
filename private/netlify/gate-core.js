// The PIN gate for a private copy of Emmaus. Nothing on the site is served without a signed cookie, and the cookie
// is only given for the right PIN. The check runs on the server, so the files cannot be fetched around it.
//
//   GET  /__pin          the PIN page          POST /__pin          { pin } form → cookie
//   GET  /__pin/setup    choose the PIN        POST /__pin/setup    { token, pin } JSON (token = SETUP_TOKEN)
//   GET  /__pin/check    204 signed in, 401 not (also renews the cookie)
//   POST /__pin/health   { token } JSON: proves the store can be written, touches nothing else
//
// A 7-digit PIN (10 million possibilities) is only as strong as the limit on guesses: after 5 wrong tries the gate locks for 5 minutes, and the
// lock doubles with every further wrong try, up to a day. Each try first claims its turn in the store, so a flood
// of guesses sent at once still counts one by one. The setup link clears a lock.
//
// Written against plain Request/Response so it can be tested outside Netlify: `store` is { read(), write(data, etag) }.
const COOKIE = 'emmaus_pin';
const YEAR = 400 * 86400;                       // seconds; browsers cap cookies at about 400 days
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export const PIN_LENGTH = 7;
const validPin = (p) => typeof p === 'string' && new RegExp(`^\\d{${PIN_LENGTH}}$`).test(p);
export const lockFor = (fails) => (fails < 5 ? 0 : Math.min(86400e3, 300e3 * 2 ** (fails - 5)));

async function pinHash(pin, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 20000 }, key, 256));
}

export function createGate({ store, setupToken, sessionSecret, now = () => Date.now() }) {
  let hmacKey = null;
  const sign = async (text) => {
    hmacKey ||= await crypto.subtle.importKey('raw', enc.encode(sessionSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return hex(await crypto.subtle.sign('HMAC', hmacKey, enc.encode(text)));
  };
  const cookie = async () => { const exp = Math.floor(now() / 1000) + YEAR; return `${COOKIE}=${exp}.${await sign(`v1.${exp}`)}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`; };
  async function signedIn(request) {
    const m = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})`).exec(request.headers.get('cookie') || '');
    return !!m && +m[1] * 1000 > now() && same(m[2], await sign(`v1.${m[1]}`));
  }
  const ready = () => !!setupToken && setupToken.length >= 24 && !!sessionSecret && sessionSecret.length >= 24;
  const head = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' };
  const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: { ...head, 'content-type': 'text/html; charset=utf-8', ...extra } });
  const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...head, 'content-type': 'application/json', ...extra } });
  const go = (to, extra = {}) => new Response(null, { status: 303, headers: { ...head, location: to, ...extra } });
  const waitText = (ms) => { const m = Math.ceil(ms / 60e3); return m >= 120 ? `${Math.ceil(m / 60)} hours` : m > 1 ? `${m} minutes` : 'a minute'; };

  /** One guess. Claims its turn in the store before the PIN is looked at. */
  async function attempt(pin) {
    const cur = await store.read();
    const st = cur?.data;
    if (!st?.hash) return { ok: false, why: 'unset' };
    if (st.until > now()) return { ok: false, why: 'locked', wait: st.until - now() };
    if (!validPin(pin)) return { ok: false, why: 'wrong', left: Math.max(0, 5 - (st.fails || 0)) };
    const fails = (st.fails || 0) + 1, until = now() + lockFor(fails);
    if (!(await store.write({ ...st, fails, until }, cur.etag))) return { ok: false, why: 'busy' };
    if (!same(await pinHash(pin, st.salt), st.hash)) return until > now() ? { ok: false, why: 'locked', wait: until - now() } : { ok: false, why: 'wrong', left: Math.max(0, 5 - fails) };
    const again = await store.read();                                       // right PIN: clear the count
    if (again) await store.write({ ...again.data, fails: 0, until: 0 }, again.etag);
    return { ok: true };
  }
  async function setPin(pin) {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const next = { v: 1, salt, hash: await pinHash(pin, salt), fails: 0, until: 0, set: now() };
    for (let i = 0; i < 4; i++) { const cur = await store.read(); if (await store.write(next, cur?.etag ?? null)) return true; }
    return false;
  }

  return async function handle(request) {
    const url = new URL(request.url), path = url.pathname.replace(/\/+$/, '') || '/';
    if (!ready()) return html(page('Not set up', '<p>This private copy is missing its secrets, so it stays closed.</p>'), 503);

    if (path === '/__pin/check') return (await signedIn(request)) ? new Response(null, { status: 204, headers: { ...head, 'set-cookie': await cookie() } }) : json({ signedIn: false }, 401);

    if (path === '/__pin/health' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      if (!same(String(body.token || ''), setupToken)) return json({ ok: false }, 403);
      const cur = await store.read('selftest'), stamp = now();
      const wrote = await store.write({ stamp }, cur?.etag ?? null, 'selftest');
      const stale = cur ? await store.write({ stamp: 0 }, 'W/"no-such-version"', 'selftest') : null;      // must be refused
      const back = await store.read('selftest');
      return json({ ok: wrote && back?.data?.stamp === stamp && stale !== true, wrote, refusedStale: stale === null ? 'first run' : !stale, pinSet: !!(await store.read())?.data?.hash });
    }

    if (path === '/__pin/setup') {
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        if (!same(String(body.token || ''), setupToken)) return json({ ok: false, error: 'This setup link is not valid.' }, 403);
        if (!validPin(body.pin)) return json({ ok: false, error: `Use exactly ${PIN_LENGTH} digits.` }, 400);
        if (!(await setPin(body.pin))) return json({ ok: false, error: 'Could not save it. Try again.' }, 503);
        return json({ ok: true }, 200, { 'set-cookie': await cookie() });
      }
      return html(page('Choose your PIN', SETUP));
    }

    if (path === '/__pin') {
      if (request.method === 'POST') {
        const form = await request.formData().catch(() => null);
        const r = await attempt(String(form?.get('pin') || ''));
        if (r.ok) return go('/', { 'set-cookie': await cookie() });
        const msg = r.why === 'locked' ? `Too many wrong tries. Try again in ${waitText(r.wait)}.` : r.why === 'unset' ? 'No PIN has been chosen yet. Open your setup link first.'
          : r.why === 'busy' ? 'Please try once more.' : r.left > 0 ? `That is not it. ${r.left} ${r.left === 1 ? 'try' : 'tries'} left before a pause.` : 'That is not it.';
        return html(page('Enter your PIN', login(msg)), r.why === 'locked' ? 429 : 401);
      }
      if (await signedIn(request)) return go('/');
      const st = (await store.read())?.data;
      const msg = !st?.hash ? 'No PIN has been chosen yet. Open your setup link first.' : st.until > now() ? `Too many wrong tries. Try again in ${waitText(st.until - now())}.` : '';
      return html(page('Enter your PIN', login(msg)));
    }

    if (await signedIn(request)) return undefined;                           // through to the site
    const wantsPage = request.method === 'GET' && (request.headers.get('sec-fetch-mode') === 'navigate' || (request.headers.get('accept') || '').includes('text/html'));
    return wantsPage ? go('/__pin') : new Response('Sign in first.', { status: 401, headers: { ...head, 'content-type': 'text/plain' } });
  };
}

// ---------------------------------------------------------------- pages
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#08090f"><title>${esc(title)} · Emmaus</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}html,body{height:100%}
body{margin:0;display:grid;place-items:center;padding:24px;background:#08090f;color:#f1eadb;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif}
main{width:min(360px,100%);text-align:center}
h1{font:600 28px/1.15 Georgia,"Times New Roman",serif;margin:0 0 6px;letter-spacing:-.01em}
p{margin:0 0 18px;color:#9f998b;font-size:15px}
.mark{width:54px;height:54px;margin:0 auto 18px;border-radius:16px;display:grid;place-items:center;background:#131624;border:1px solid rgba(255,244,220,.14);color:#ecbb4f;font-size:26px}
input{width:100%;height:58px;border-radius:16px;border:1px solid rgba(255,244,220,.2);background:#131624;color:#f1eadb;font-size:28px;letter-spacing:.5em;text-align:center;padding-left:.5em;outline:0;margin-bottom:12px}
input:focus{border-color:#ecbb4f;box-shadow:0 0 0 3px rgba(236,187,79,.18)}
button{width:100%;height:52px;border:0;border-radius:999px;background:#ecbb4f;color:#1a1405;font:600 16px/1 inherit;cursor:pointer}
button:disabled{opacity:.5}
.msg{min-height:1.5em;margin:14px 0 0;color:#f0a08a;font-size:14.5px}
label{display:block;text-align:left;font-size:13px;color:#9f998b;margin:0 4px 6px}
</style></head><body><main><div class="mark" aria-hidden="true">✦</div>${body}</main></body></html>`;
const login = (msg) => `<h1>Emmaus</h1><p>Enter your 7-digit PIN to open your Bible.</p>
<form method="post" action="/__pin" autocomplete="off">
<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{7}" minlength="7" maxlength="7" autocomplete="current-password" aria-label="7-digit PIN" autofocus required>
<button type="submit">Open</button></form><p class="msg" role="alert">${esc(msg || '')}</p>
<script>const i=document.querySelector('input[name=pin]');i.addEventListener('input',()=>{i.value=i.value.replace(/\\D/g,'').slice(0,7);if(i.value.length===7)i.form.requestSubmit()});</script>`;
const SETUP = `<h1>Choose your PIN</h1><p>You will type it once on each device. Keep this setup link: it is also how you change the PIN later.</p>
<form id="f" autocomplete="off">
<label for="a">New PIN (7 digits)</label><input id="a" type="password" inputmode="numeric" pattern="[0-9]{7}" minlength="7" maxlength="7" autocomplete="new-password" required autofocus>
<label for="b">Again</label><input id="b" type="password" inputmode="numeric" pattern="[0-9]{7}" minlength="7" maxlength="7" autocomplete="new-password" required>
<button type="submit">Save PIN</button></form><p class="msg" id="m" role="alert"></p>
<script>
const f=document.getElementById('f'),m=document.getElementById('m'),token=decodeURIComponent(location.hash.slice(1));
if(!token)m.textContent='Open the full setup link, including the part after #.';
f.addEventListener('submit',async(e)=>{e.preventDefault();const a=document.getElementById('a').value,b=document.getElementById('b').value;
if(a!==b){m.textContent='The two do not match.';return}
f.querySelector('button').disabled=true;
try{const r=await fetch('/__pin/setup',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,pin:a})});const d=await r.json();
if(d.ok){history.replaceState(null,'','/__pin/setup');location.replace('/')}else m.textContent=d.error||'That did not work.'}catch{m.textContent='No connection. Try again.'}
f.querySelector('button').disabled=false});
</script>`;
