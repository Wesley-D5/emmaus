// Builds a private copy of Emmaus with your own Bibles built in, for hosting behind the PIN gate in private/.
//   node tools/build-private.mjs "<My Bibles.emmausbible>" <output folder>
// The output folder holds site/ (the app, your Bibles under data/own/, and a config.js that loads them by itself)
// plus the gate. It is not part of this repository and must never be pushed to a public place.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [pack, outArg] = process.argv.slice(2);
if (!pack || !outArg) { console.error('usage: node tools/build-private.mjs <pack file> <output folder>'); process.exit(1); }
const out = path.resolve(outArg), site = path.join(out, 'site');
if (out === ROOT || out.startsWith(ROOT + path.sep)) { console.error('Choose an output folder outside the repository.'); process.exit(1); }

fs.rmSync(site, { recursive: true, force: true });
fs.mkdirSync(site, { recursive: true });
// data/tts (model weights, ~350MB) is build-time only: the generator runs on this machine, never in the browser.
// data/audio (generated readings) is copied — it is what the private copy plays on every device.
const noTts = (src) => !src.split(path.sep).includes('tts');
for (const name of ['index.html', '404.html', 'manifest.webmanifest', 'sw.js', 'assets', 'data', 'tools/build-precache.mjs']) fs.cpSync(path.join(ROOT, name), path.join(site, name), { recursive: true, filter: noTts });
for (const name of ['netlify', 'netlify.toml', 'package.json']) fs.cpSync(path.join(ROOT, 'private', name), path.join(out, name), { recursive: true });

const { importBibles } = await import(pathToFileURL(path.join(ROOT, 'assets/js/lib/import.js')).href);
const bibles = await importBibles(new File([await fs.openAsBlob(pack)], 'pack'));
fs.mkdirSync(path.join(site, 'data/own'), { recursive: true });
fs.copyFileSync(pack, path.join(site, 'data/own/bibles.emmausbible'));

const config = fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8').replace(/\n};\s*$/, `
  // private copy: these Bibles are loaded onto each device by themselves, and the site sits behind a PIN
  gate: true,
  bundle: { file: 'data/own/bibles.emmausbible', ids: ${JSON.stringify(bibles.map((b) => b.id))} },
};
`);
if (!config.includes('bundle:')) throw new Error('config.js has changed shape');
fs.writeFileSync(path.join(site, 'config.js'), config);

execFileSync(process.execPath, [path.join(site, 'tools/build-precache.mjs')], { stdio: 'inherit' });
fs.rmSync(path.join(site, 'tools'), { recursive: true });
console.log(`private copy in ${out}: ${bibles.map((b) => `${b.id} ${b.verses}`).join(', ')}`);
