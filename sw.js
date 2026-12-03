// Emmaus service worker: makes the app load instantly and work with no connection.
//  - App shell (HTML, CSS, JS, fonts): precached, then served stale-while-revalidate.
//  - Bible data (data/…): cached the first time it is used, then served from cache.
//  - Other origins (the ESV / NLT APIs): never cached, always live.
const VERSION = '9fcba98950';                         // rewritten by tools/build-precache.mjs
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

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('emmaus-shell-') && key !== SHELL) await caches.delete(key);
    await self.clients.claim();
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
