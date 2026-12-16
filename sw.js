// Emmaus service worker: makes the app load instantly and work with no connection.
//  - App shell (HTML, CSS, JS, fonts): precached, then served stale-while-revalidate.
//  - Bible data (data/…): cached the first time it is used, then served from cache.
//  - Audio stays online unless saved explicitly. A saved file supports seek requests.
//  - Private imports, login, and other origins never enter these caches.
const VERSION = '4e660c7ca8';                         // rewritten by tools/build-precache.mjs
const SHELL = `emmaus-shell-${VERSION}`;
const AUDIO = 'emmaus-audio-v1';
const DATA = 'emmaus-data-v1';                 // keep in step with DATA_CACHE in assets/js/lib/bible.js

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    try {
      const list = await (await fetch('precache.json', { cache: 'no-cache' })).json();
      if(list.version!==VERSION)throw new Error('Build changed');
      await cache.add(new Request('data/manifest.json',{cache:'reload'})).catch(()=>{});
      let next=0;
      await Promise.all(Array.from({length:6},async()=>{
        while(next<list.files.length){
          const file=list.files[next++];
          await cache.add(new Request(file,{cache:'reload'})).catch(()=>{});
        }
      }));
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
    // Deliberately not waited for: a page reload started from here cannot be answered until activation has finished,
    // so waiting on it inside this event would leave both stuck.
    if (update) announce();
  })());
});

async function announce() {
  try {
    const pages = await self.clients.matchAll({ type: 'window' });
    for (const page of pages) page.postMessage({ type: 'emmaus-update', version: VERSION });
    await new Promise((done) => setTimeout(done, 1500));
    for (const page of pages) {
      if (answered.has(page.id)) continue;
      const url = new URL(page.url);
      if (url.searchParams.has('v')) continue;                  // reloaded this way once already: never loop
      url.searchParams.set('v', VERSION);                       // a changed address, so every browser really reloads
      page.navigate(url.href).catch(() => { /* already gone or reloading */ });
    }
  } catch { /* nothing open */ }
}

// Safari probes media with a two-byte request before it starts playing.
// Respond to a single byte range with the requested slice, even offline.
// The player never downloads a whole book in order to seek within a chapter.
async function recording(request){
  const cache=await caches.open(AUDIO);
  const hit=await cache.match(request.url);
  if(!hit)return fetch(request);
  const range=request.headers.get('range');
  if(!range)return hit;
  const file=await hit.blob();
  const size=file.size;
  const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  const start=m?.[1]?Number(m[1]):Math.max(0,size-Number(m?.[2]||0));
  const end=m?.[1]&&m?.[2]?Math.min(size-1,Number(m[2])):size-1;
  if(!m||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size){
    return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  }
  const headers=new Headers(hit.headers);
  headers.delete('Content-Encoding');
  headers.set('Accept-Ranges','bytes');
  headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
  headers.set('Content-Length',String(end-start+1));
  return new Response(file.slice(start,end+1,file.type),{status:206,statusText:'Partial Content',headers});
}

// Artwork filenames include a content digest. Save only the pictures
// this device opens, or an explicit selection in Downloads.
async function picture(request,event) {
  const cache=await caches.open(DATA);
  const existing=await cache.match(request);
  if(existing)return existing;
  const url=new URL(request.url);
  try{
    const res=await fetch(request);
    if(res.ok&&!res.redirected&&(res.headers.get('content-type')||'').includes('image/webp')){
      event.waitUntil(cache.put(request,res.clone()).catch(()=>{}));
      return res;
    }
    return res;
  }catch{
    const alt=url.pathname.includes('/folio/small/')?
      request.url.replace('/folio/small/','/folio/'):request.url.replace('/folio/','/folio/small/');
    return await cache.match(alt)||Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(DATA);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && !res.redirected && (res.headers.get('content-type')||'').includes('json')) cache.put(request, res.clone()).catch(() => { /* storage full: play without caching */ });
  return res;
}

async function staleWhileRevalidate(request, event, key = request) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(key, { ignoreSearch: true });
  // 'no-cache' asks the server every time (a cheap “not modified” when nothing changed). Without it the browser may
  // hand back its own copy from minutes ago, and an older file would overwrite a newer one saved here.
  // Fonts are versioned with the application and replaced on install.
  if(hit&&(self.navigator.onLine===false||request.destination==='font'))return hit;
  const fresh = fetch(key, { cache: 'no-cache' }).then((res) => { if (res.ok && !res.redirected && !(res.headers.get('content-type')||'').includes('text/html')) cache.put(key, res.clone()).catch(()=>{}); return res; });
  if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.headers.has('X-Emmaus-Download')) return;
  // Leave account, consent, and sync requests entirely outside the offline store.
  if (/\/(?:signin-with-chatgpt|signout-with-chatgpt|callback|me|_next|_app|api|__openai|library-index)(?:\/|$)/.test(url.pathname)) return;
  if (url.pathname.includes('/__pin')) return;                      // a private copy's PIN pages always go to the server
  if (url.pathname.includes('/data/own/') || url.pathname.includes('/.netlify/')) return;
  if (url.pathname.includes('/assets/art/folio/')) {event.respondWith(picture(request,event));return;}
  if (url.pathname.includes('/data/voice/')) {
    event.respondWith((async()=>{
      const saved=await caches.open('emmaus-cedar-v1');
      const response=await saved.match(request);
      return response||fetch(request);
    })());
    return;
  }
  if (url.pathname.includes('/data/audio/')) { event.respondWith(recording(request)); return; }
  if (url.pathname.endsWith('/data/manifest.json')) { event.respondWith(staleWhileRevalidate(request,event));return; }
  if (url.pathname.includes('/data/')) { event.respondWith(cacheFirst(request)); return; }
  if (request.mode === 'navigate') {
    const path = new URL('./',self.registration.scope).pathname;
    if (url.pathname!==path&&url.pathname!==path+'index.html')return;
    // The sign-in gate gets first say while online. A real network outage
    // can still use a copy explicitly saved on this device.
    event.respondWith((async()=>{
      try{
        const net=await fetch(request);
        if(net.ok&&!net.redirected&&net.headers.get('X-Emmaus-Shell')==='1'){
          const cache=await caches.open(SHELL);
          event.waitUntil(cache.put('index.html',net.clone()).catch(()=>{}));
        }
        return net;
      }catch{
        return (await caches.match('index.html',{ignoreSearch:true}))||Response.error();
      }
    })());
    return;
  }
  event.respondWith(staleWhileRevalidate(request, event));
});
