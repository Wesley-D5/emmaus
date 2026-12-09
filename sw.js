// Emmaus service worker: makes the app load instantly and work with no connection.
//  - App shell (HTML, CSS, JS, fonts): precached, then served stale-while-revalidate.
//  - Bible data (data/…): cached the first time it is used, then served from cache.
//  - Other origins (the ESV / NLT APIs): never cached, always live.
const VERSION = 'dccada5532';                         // rewritten by tools/build-precache.mjs
const SHELL = `emmaus-shell-${VERSION}`;
const DATA = 'emmaus-data-v1';                 // keep in step with DATA_CACHE in assets/js/lib/bible.js

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    try {
      const list = await (await fetch('precache.json', { cache: 'no-cache' })).json();
      await Promise.all(list.files.map((f) => cache.add(new Request(f, { cache: 'reload' })).catch(() => {})));
    } catch { /* offline install: the shell fills in as files are requested */ }
    await self.skipWaiting();
  })());
});

// Pages that are open while a new version takes over still run the old files. Mixing the two breaks things (a new
// screen imports what an old file does not have), so every open page is told. A current page answers and restarts
// itself at a quiet moment; one that does not answer is older than this handshake and is simply reloaded.
const answered = new Set();
self.addEventListener('message', (event) => { if (event.data?.type === 'emmaus-ack' && event.source?.id) answered.add(event.source.id); });

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    let update = false;
    for (const key of await caches.keys()) if (key.startsWith('emmaus-shell-') && key !== SHELL) { update = true; await caches.delete(key); }
    await self.clients.claim();
    if (!update) return;
    const pages = await self.clients.matchAll({ type: 'window' });
    for (const page of pages) page.postMessage({ type: 'emmaus-update', version: VERSION });
    await new Promise((done) => setTimeout(done, 2500));
    for (const page of pages) if (!answered.has(page.id)) { try { await page.navigate(page.url); } catch { /* already gone or reloading */ } }
  })());
});

async function cacheFirst(request) {
  const cache = await caches.open(DATA);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request, event, key = request) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(key, { ignoreSearch: true });
  const fresh = fetch(request).then((res) => { if (res.ok) cache.put(key, res.clone()); return res; });
  if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/data/')) { event.respondWith(cacheFirst(request)); return; }
  if (request.mode === 'navigate') {
    // one page app: every navigation is index.html
    event.respondWith(staleWhileRevalidate(request, event, new Request('index.html')).catch(() => caches.match('index.html', { ignoreSearch: true })));
    return;
  }
  event.respondWith(staleWhileRevalidate(request, event));
});
