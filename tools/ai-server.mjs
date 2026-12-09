#!/usr/bin/env node
// Emmaus AI bridge — serves the app from this folder and proxies /v1/* to your local model server.
//
// Why a bridge: browsers block pages on one origin from calling LM Studio on another, so the smooth
// way to run Emmaus with AI is to serve everything from one place. This file has no dependencies.
//
//   node tools/ai-server.mjs            →  http://localhost:4173
//   node tools/ai-server.mjs 8080      →  any port you like
//   LMSTUDIO_URL=http://host:1234 node tools/ai-server.mjs
//
// Then open the printed address, go to Ask Emmaus, and it finds the model by itself.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.argv[2] || process.env.PORT || 4173);
const PRIMARY = (process.env.LMSTUDIO_URL || 'http://localhost:1235').replace(/\/+$/, '');
// LM Studio usually listens on 1234; the bridge tries every usual port before giving up.
const CANDIDATES = [...new Set([PRIMARY, 'http://localhost:1234', 'http://localhost:1235'])];
const UPSTREAM = PRIMARY;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.map': 'application/json',
};

// ---------------------------------------------------------------- proxy → LM Studio
const failJson = (res, message) => {
  const body = JSON.stringify({ error: { message } });
  if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body), 'access-control-allow-origin': '*' });
  res.end(body);
};
function proxyToLm(req, res, u) {
  // Buffer the request, then try each candidate upstream until one connects.
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    const tryNext = (i) => {
      if (i >= CANDIDATES.length) return failJson(res, `Cannot reach a model server (tried ${CANDIDATES.join(', ')}). Is LM Studio running with a chat model loaded?`);
      const headers = { ...req.headers, host: undefined, 'accept-encoding': 'identity', 'content-length': body.length };
      delete headers.host;
      const up = http.request(`${CANDIDATES[i]}${u.pathname}${u.search}`, { method: req.method, headers }, (ur) => {
        const h = { ...ur.headers };
        h['access-control-allow-origin'] = '*';
        h['cache-control'] = 'no-store';
        res.writeHead(ur.statusCode || 502, h);
        ur.pipe(res);
      });
      up.on('error', (e) => { if (['ECONNREFUSED', 'EHOSTUNREACH', 'ENOTFOUND'].includes(e.code)) tryNext(i + 1); else failJson(res, `Model server error: ${e.message}`); });
      up.end(body);
    };
    tryNext(0);
  });
  req.on('error', () => { if (!res.headersSent) res.writeHead(400, { 'content-type': 'application/json' }); res.end('{}'); });
}

// ---------------------------------------------------------------- static files
function serveStatic(req, res, u) {
  let pathname = decodeURIComponent(u.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  let file = path.normalize(path.join(ROOT, pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(file, (err, st) => {
    if ((err || !st?.isFile()) && !path.extname(file)) {
      // extensionless paths fall back to index.html (the app is hash-routed, but be kind)
      file = path.join(ROOT, 'index.html');
      try { st = fs.statSync(file); err = null; } catch (e) { err = e; st = null; }
    }
    if (err || !st?.isFile()) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const isHtml = ext === '.html';
    res.writeHead(200, {
      'content-type': type,
      'content-length': st.size,
      'cache-control': isHtml || ext === '.webmanifest' ? 'no-cache' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (u.pathname.startsWith('/v1/') || u.pathname === '/v1') return proxyToLm(req, res, u);
  return serveStatic(req, res, u);
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { console.error(`\nPort ${PORT} is already taken. Try: node tools/ai-server.mjs ${PORT + 1}\n`); process.exit(1); }
  throw e;
});
server.listen(PORT, () => {
  console.log(`\n  ✦ Emmaus is open`);
  console.log(`\n  App:      http://localhost:${PORT}`);
  console.log(`  AI proxy: ${UPSTREAM}  →  http://localhost:${PORT}/v1`);
  console.log(`\n  Open the app address, then visit Ask Emmaus — it will find the model itself.`);
  console.log(`  (LM Studio must be running with a chat model loaded. Change the upstream with LMSTUDIO_URL.)\n`);
});
process.on('uncaughtException', (e) => { console.error('request error (server stays up):', e.message); });
process.on('SIGINT', () => { console.log('\n  Emmaus closed. Your notes were never anywhere but your device.'); process.exit(0); });