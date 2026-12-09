// Lists the app-shell files for the service worker and the data files for "download for offline".
// Run after changing any file:  node tools/build-precache.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))
  .filter((f) => !/\/\.|\.DS_Store$/.test(f));

const files = ['./', 'index.html', 'config.js', 'manifest.webmanifest', ...walk('assets')].sort();
const hash = crypto.createHash('sha1');
for (const f of files) if (f !== './') hash.update(f).update(fs.readFileSync(path.join(ROOT, f)));
const version = hash.digest('hex').slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'precache.json'), JSON.stringify({ version, files }) + '\n');

const swPath = path.join(ROOT, 'sw.js');
fs.writeFileSync(swPath, fs.readFileSync(swPath, 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`));

// data packs: [path relative to data/, bytes]
const size = (f) => fs.statSync(path.join(ROOT, f)).size;
// data/audio (generated readings) and data/tts (model weights) stay out of the offline pack:
// audio is cached lazily by the service worker as chapters are played; the model is build-time only.
const data = walk('data').filter((f) => f !== 'data/manifest.json' && !f.startsWith('data/own/') && !f.startsWith('data/audio/') && !f.startsWith('data/tts/')).map((f) => [f.slice(5), size(f)]);
const packs = { core: data.filter(([f]) => !f.startsWith('text/') || f.startsWith('text/BSB/')), translations: {} };
for (const [f, n] of data) {
  const m = /^text\/([^/]+)\//.exec(f);
  if (m && m[1] !== 'BSB') (packs.translations[m[1]] ||= []).push([f, n]);
}
fs.writeFileSync(path.join(ROOT, 'data/manifest.json'), JSON.stringify(packs) + '\n');

const mb = (list) => (list.reduce((a, x) => a + x[1], 0) / 1048576).toFixed(1);
console.log(`precache: ${files.length} shell files, version ${version}`);
console.log(`data: core ${packs.core.length} files / ${mb(packs.core)} MB; ` + Object.entries(packs.translations).map(([k, v]) => `${k} ${mb(v)} MB`).join(', '));
