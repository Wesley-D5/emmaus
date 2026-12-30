// Emmaus service worker: makes the app load instantly and work with no connection.
//  - App shell (HTML, CSS, JS, fonts): cached per build. Artwork loads as needed.
//  - Bible data (data/…): cached the first time it is used, then served from cache.
//  - Audio stays online unless saved explicitly. A saved file supports seek requests.
//  - Private imports, login, and other origins never enter these caches.
const VERSION = '83a71e482be811';                         // rewritten by tools/build-precache.mjs
const SHELL = `emmaus-shell-${VERSION}`;
const AUDIO = 'emmaus-audio-v1';
const DATA = 'emmaus-data-v1';                 // keep in step with DATA_CACHE in assets/js/lib/bible.js

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // Install a consistent reader. Keep the previous worker if the network
    // cannot provide the essential scripts for this particular edition.
    const response=await fetch('precache.json',{cache:'no-cache'});
    if(!response.ok||response.redirected)throw new Error('Cannot load the offline index');
    const list=await response.json();
    if(list.version!==VERSION)throw new Error('Build changed');
    const core=new Set(list.core||['index.html']);
    const save=async file=>{
      const r=await fetch(file,{cache:'no-cache'});
      const type=r.headers.get('content-type')||'';
      if(!r.ok||r.redirected||type.includes('text/html')&&!['index.html','./'].includes(file))throw Error(file);
      await cache.put(file,r);
    };
    // A single response carries the course transcripts and the short
    // scripts for the cast. Expose them at their ordinary URLs offline.
    const unpack=async()=>{
      if(!list.pack)return;
      if(!/^assets\/js\/content\/offline-[a-f0-9]{14}\.json$/.test(list.pack))throw Error('Unknown script collection');
      const r=await fetch(list.pack,{cache:'no-cache'});
      if(!r.ok||r.redirected)throw Error('Script collection unavailable');
      const bytes=await r.arrayBuffer();
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      const hash=Array.from(digest.slice(0,7),x=>x.toString(16).padStart(2,'0')).join('');
      if(!list.pack.endsWith('-'+hash+'.json'))throw Error('Script update pending');
      const {scripts,transcripts,previews,motion={},portraits={}}=JSON.parse(new TextDecoder().decode(bytes));
      if(scripts.length!==list.parts||new Set(scripts).size!==list.parts)throw Error('Missing scripts');
      for(const key of scripts){
        if(!/^assets\/js\/content\/(parts|narration)\/[a-z0-9-]+\.json$/.test(key))throw Error('Unknown script');
      }
      let booklets;
      if(typeof DecompressionStream==='function'){
        try{
          const zipped=Uint8Array.from(atob(transcripts),c=>c.charCodeAt(0));
          const stream=new Response(zipped).body.pipeThrough(new DecompressionStream('gzip'));
          booklets=await new Response(stream).json();
        }catch{ /* Use the original script files on older browsers. */ }
      }
      if(booklets&&scripts.every(key=>booklets[key])){
        for(const key of scripts){
          await cache.put(key,new Response(JSON.stringify(booklets[key]),{headers:{'Content-Type':'application/json;charset=utf-8'}}));
        }
      }else{
        let i=0;
        const copy=async()=>{while(i<scripts.length){await save(scripts[i++]).catch(()=>{});}};
        await Promise.all([copy(),copy(),copy()]);
      }
      if(Object.keys(previews).length!==list.previews)throw Error('Missing previews');
      for(const [key,value] of Object.entries(previews)){
        if(!/^assets\/art\/[a-z0-9-]+\.webp$/.test(key))throw Error('Unknown image');
        const image=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
        await cache.put(key+'?preview',new Response(image,{headers:{'Content-Type':'image/webp'}}));
      }
      for(const [digest,value] of Object.entries(portraits)){
        if(!/^[a-f0-9]{18}$/.test(digest))throw Error('Invalid portrait reference');
        const image=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
        await cache.put('assets/art/portrait/'+digest+'.webp',new Response(image,{headers:{'Content-Type':'image/webp'}}));
      }
      for(const [key,value] of Object.entries(motion)){
        if(!/^assets\/art\/motion\/base-[a-z0-9-]+-[0-9a-f]{15}\.json$/.test(key))throw Error('Unknown painting motion');
        await cache.put(key,new Response(value,{headers:{'Content-Type':'application/json'}}));
      }
    };
    const files=['data/manifest.json',...list.files];
    let next=0;
    const worker=async()=>{
      while(next<files.length){
        const file=files[next++];
        try{await save(file)}catch(err){if(core.has(file))throw err}
      }
    };
    // A slow network must never prevent the user from reading a passage
    // in the open tab. Optional items are also cached on first use.
    await Promise.all([worker(),worker(),worker(),unpack().catch(()=>{})]);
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
  const url=new URL(request.url);
  const retry=url.searchParams.has('recover');
  if(retry)url.searchParams.delete('recover');
  const key=retry?url.href:request;
  const existing=await cache.match(key);
  if(existing&&!retry)return existing;
  const story=!url.pathname.includes('/folio/');
  const preview=async()=>{url.search='?preview';return (await caches.open(SHELL)).match(url.href)};
  try{
    const res=await fetch(request);
    if(res.ok&&!res.redirected&&(res.headers.get('content-type')||'').includes('image/webp')){
      event.waitUntil(cache.put(key,res.clone()).catch(()=>{}));
      return res;
    }
    if(existing)return existing;
    return story&&!res.redirected&&res.status>=500?(await preview()||res):res;
  }catch{
    if(existing)return existing;
    if(story)return await preview()||Response.error();
    const alt=url.pathname.includes('/folio/small/')?
      url.href.replace('/folio/small/','/folio/'):url.href.replace('/folio/','/folio/small/');
    return await cache.match(alt)||Response.error();
  }
}

async function cacheFirst(request,event) {
  const cache = await caches.open(DATA);
  const retry=request.cache==='reload'&&new URL(request.url).pathname.includes('/assets/art/motion/');
  const hit = retry?null:await cache.match(request);
  // The first edition used the same chapter paths. Upgrade old notes once
  // when online, retaining an existing offline copy if the request fails.
  const guide=new URL(request.url).pathname.includes('/data/lex/guides/');
  if(!retry&&!hit&&new URL(request.url).pathname.includes('/assets/art/motion/base-')){
    const entry=await (await caches.open(SHELL)).match(request);
    if(entry)return entry;
  }
  if(hit&&(!guide||await hit.clone().json().then(r=>r?.at?.(-1)?.[2]==='gz2').catch(()=>false)))return hit;
  try{
    const res=await fetch(request,guide?{cache:'no-cache'}:undefined);
    if(res.ok&&!res.redirected&&(res.headers.get('content-type')||'').includes('json')){
      const saving=cache.put(request,res.clone()).catch(()=>{});
      if(guide)await saving;
      else event.waitUntil(saving);
      return res;
    }
    return hit||res;
  }catch(err){if(hit)return hit;throw err}
}

async function staleWhileRevalidate(request, event, key = request) {
  const cache = await caches.open(SHELL);
  const art=/\/assets\/art\/[a-z0-9-]+\.webp$/.test(new URL(request.url).pathname);
  const hit = await cache.match(key,{ignoreSearch:!art});
  // 'no-cache' asks the server every time (a cheap “not modified” when nothing changed). Without it the browser may
  // hand back its own copy from minutes ago, and an older file would overwrite a newer one saved here.
  // Compiled assets and transcripts are versioned with the reader.
  if(hit&&(self.navigator.onLine===false||new URL(request.url).pathname.includes('/assets/')))return hit;
  const fresh = fetch(key, { cache: 'no-cache' }).then((res) => { if (res.ok && !res.redirected && !(res.headers.get('content-type')||'').includes('text/html')) cache.put(key, res.clone()).catch(()=>{}); return res; });
  if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
  if(art) {
    const preview=cache.match(request.url+'?preview');
    try{const r=await fresh;return r.ok?r:(await preview)||r}catch(e){const saved=await preview;if(saved)return saved;throw e}
  }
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
  if (url.pathname.includes('/assets/art/folio/')||(/\/assets\/art\/[a-z0-9-]+\.webp$/.test(url.pathname)&&url.searchParams.has('v'))) {
    event.respondWith(picture(request,event));return;
  }
  if (url.pathname.includes('/assets/art/motion/')) {event.respondWith(cacheFirst(request,event));return;}
  if (url.pathname.includes('/data/voice/')) {
    event.respondWith((async()=>{
      // Refresh the small player with the app, keeping the installed voice.
      if(url.pathname.endsWith('/data/voice/reader.mjs')||url.pathname.endsWith('/data/voice/narrate.mjs')){
        const current=await (await caches.open(SHELL)).match(request);
        if(current)return current;
      }
      const saved=await caches.open('emmaus-cedar-v1');
      const response=await saved.match(request);
      return response||fetch(request);
    })());
    return;
  }
  if (url.pathname.includes('/data/audio/')) { event.respondWith(recording(request)); return; }
  if (url.pathname.endsWith('/data/manifest.json')) { event.respondWith(staleWhileRevalidate(request,event));return; }
  if (url.pathname.includes('/data/')) { event.respondWith(cacheFirst(request,event)); return; }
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
        // A cached public reader can still open during a transient outage.
        // Never replace a sign-in, permission failure, or redirect.
        if(!net.redirected&&(net.status===429||net.status>=500)){
          const cached=await (await caches.open(SHELL)).match('index.html');
          if(cached)return cached;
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
