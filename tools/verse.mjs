#!/usr/bin/env node
// Authoring helper.
//   node tools/verse.mjs "Gen 1:1-3"            print the BSB text of a passage
//   node tools/verse.mjs "John 1:1" KJV          another translation
//   node tools/verse.mjs --word shalom           find Strong's ids by gloss / transliteration / lemma
//   node tools/verse.mjs --strong H7965G         show a lexicon entry
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRef, expandRef, formatRef, BOOKS } from '../assets/js/lib/ref.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
export function bookText(b, tr = 'BSB') {
  const k = `${tr}/${b}`;
  if (!cache.has(k)) cache.set(k, JSON.parse(fs.readFileSync(path.join(ROOT, 'data/text', tr, `${BOOKS[b].id}.json`), 'utf8')));
  return cache.get(k);
}
export function passageText(ref, tr = 'BSB') {
  const r = typeof ref === 'string' ? parseRef(ref) : ref;
  if (!r) return null;
  return expandRef(r, 2000).map(({ b, c, v }) => bookText(b, tr)[c - 1][v - 1] || '').join(' ');
}
let lexIndex = null;
export function lexicon() {
  if (!lexIndex) lexIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/lex/index.json'), 'utf8'));
  return lexIndex;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [a, b] = process.argv.slice(2);
  if (a === '--word') {
    const q = (b || '').toLowerCase();
    const hits = lexicon().filter((r) => r[3].toLowerCase() === q || r[2].toLowerCase() === q || r[1] === b)
      .concat(lexicon().filter((r) => r[3].toLowerCase().includes(q) && r[3].toLowerCase() !== q))
      .sort((x, y) => y[4] - x[4]).slice(0, 25);
    for (const r of hits) console.log(`${r[0].padEnd(8)} ${r[1]}  ${r[2]}  — ${r[3]}  (${r[4]}×)`);
    if (!hits.length) console.log('no matches');
  } else if (a === '--strong') {
    const id = b; const num = parseInt(id.slice(1), 10);
    const chunk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/lex', `${id[0].toLowerCase()}${Math.floor(num / 1000)}.json`), 'utf8'));
    const e = chunk[id];
    if (!e) { console.log('not found; nearby:', Object.keys(chunk).filter((k) => k.startsWith(id.replace(/[A-Z]$/, ''))).join(' ')); }
    else console.log(`${id}  ${e.w}  ${e.t}  — ${e.g}  (${e.n || 0}×)\n${e.d.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')}`);
  } else if (a) {
    const r = parseRef(a);
    if (!r) { console.error('Could not parse reference:', a); process.exit(1); }
    console.log(formatRef(r), `(${b || 'BSB'})`);
    for (const { b: bi, c, v } of expandRef(r, 2000)) console.log(`${c}:${v}  ${bookText(bi, b || 'BSB')[c - 1][v - 1]}`);
  } else {
    console.log('usage: node tools/verse.mjs "<ref>" [translation] | --word <english> | --strong <id>');
  }
}
