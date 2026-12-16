// Local-only reader server. Keep chapter seeks fast even on very long recordings.
import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { extname, join, sep } from 'node:path';

const base = await realpath(process.argv[3] || fileURLToPath(new URL('../', import.meta.url)));
const sourceMode=process.argv.includes('--source');
const port = Number(process.argv[2] || 4173);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid port');
// A fresh checkout has the edition manifests and no mounted studio audio.
// In that case use exactly the same media sources as the public site.
const localAudio=await stat(join(base,'data/audio/studio/BSB/gen-1.m4a')).then(s=>s.isFile()&&s.size>0,()=>false);
const types = {
  '.mjs':'text/javascript; charset=utf-8', '.bin':'application/octet-stream',
  '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.json':'application/json', '.webmanifest':'application/manifest+json', '.html':'text/html; charset=utf-8',
  '.woff2':'font/woff2', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.jpg':'image/jpeg',
  '.txt':'text/plain; charset=utf-8', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.wasm':'application/wasm',
  '.emmausbible':'application/octet-stream',
};

createServer(async (req,res) => {
  const done = code => { res.writeHead(code); res.end(); };
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) return done(400);
  if (req.method !== 'GET' && req.method !== 'HEAD') return done(405);
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','SAMEORIGIN');
  try {
    const url = new URL(req.url,'http://localhost');
    const path = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    if (!/^(assets\/|data\/(?:arcs\.json$|manifest\.json$|(?:text|lex|forms|orig|xref|voice|editions|own|audio\/(?:studio|readers))\/)|(?:index\.html|config\.js|sw\.js|manifest\.webmanifest|precache\.json)$)/.test(path)
        || path.split('/').some(s => !s || s.startsWith('.')) || path.includes('\\') || !types[extname(path)]) return done(404);
    // Local editing loads the unbundled modules on a separate preview port.
    if(sourceMode&&path==='index.html'){
      const source=await readFile(join(base,'tools/index.source.html'),'utf8');
      res.writeHead(200,{'Content-Type':types['.html'],'Cache-Control':'no-store'});
      return res.end(req.method==='HEAD'?'':source.replace('<html lang="en"','<html data-source lang="en"'));
    }
    const file = await realpath(join(base,path));
    if (!file.startsWith(base+sep)) return done(404);
    const info = await stat(file);
    if (!info.isFile()) return done(404);
    if(path==='config.js'&&!localAudio){
      const source=await readFile(file,'utf8');
      const config=source.replace('export default {','export default {publicAudio:true,');
      res.writeHead(200,{'Content-Type':types['.js'],'Content-Length':Buffer.byteLength(config),'Cache-Control':'no-store'});
      res.end(req.method==='GET'?config:undefined);
      return;
    }
    const size=info.size;
    const etag='"'+size+'-'+Math.floor(info.mtimeMs)+'"';
    res.setHeader('Content-Type',types[extname(file)]);
    res.setHeader('Accept-Ranges','bytes');
    res.setHeader('ETag',etag);
    res.setHeader('Cache-Control','private, no-cache');
    if (!req.headers.range && req.headers['if-none-match'] === etag) return done(304);
    let start=0, end=size-1, code=200;
    if (req.headers.range) {
      const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (m && m[1]) {
        start=Number(m[1]);
        if (m[2]) end=Math.min(end, Number(m[2]));
      } else if (m && m[2]) start=Math.max(0,size-Number(m[2]));
      if (!m || (!m[1] && !m[2]) || start>end || start>=size || !Number.isSafeInteger(start)) {
        res.setHeader('Content-Range','bytes */'+size);
        return done(416);
      }
      code=206;
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
    }
    res.setHeader('Content-Length',end-start+1);
    if (req.method==='HEAD' || !size) return done(code);
    const body=createReadStream(file,{start,end});
    body.on('error',() => res.destroy());
    res.on('close',() => body.destroy());
    res.writeHead(code);
    body.pipe(res);
  } catch { if (!res.headersSent) done(404); else res.destroy(); }
}).listen(port,'127.0.0.1',()=>console.log('Emmaus at http://127.0.0.1:'+port+'/'));
