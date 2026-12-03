#!/usr/bin/env node
// Emmaus data pipeline.
// Converts the raw open-licensed sources (see tools/fetch-sources.sh) into the
// compact JSON files the site loads on demand.
//
//   node tools/build-data.mjs <raw-dir>
//
// Output:  data/text/<TR>/<book>.json   chapters -> verses (strings)
//          data/orig/<book>.json        chapters -> verses -> words [surface, translit, gloss, strong, morph, flag?]
//          data/lex/<h|g><n>.json       lexicon + concordance chunks keyed by Strong's id
//          data/lex/index.json          searchable word list
//          data/xref/<book>.json        cross references
//          data/arcs.json               chapter-to-chapter cross-reference weights
//          assets/js/lib/books.js       canon metadata

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.resolve(process.argv[2] || path.join(ROOT, '.raw'));
const OUT = path.join(ROOT, 'data');

const B = (id, name, osis, sec) => ({ id, name, osis, sec });
const BOOKS = [
  B('Gen', 'Genesis', 'Gen', 'law'), B('Exo', 'Exodus', 'Exod', 'law'), B('Lev', 'Leviticus', 'Lev', 'law'),
  B('Num', 'Numbers', 'Num', 'law'), B('Deu', 'Deuteronomy', 'Deut', 'law'),
  B('Jos', 'Joshua', 'Josh', 'history'), B('Jdg', 'Judges', 'Judg', 'history'), B('Rut', 'Ruth', 'Ruth', 'history'),
  B('1Sa', '1 Samuel', '1Sam', 'history'), B('2Sa', '2 Samuel', '2Sam', 'history'),
  B('1Ki', '1 Kings', '1Kgs', 'history'), B('2Ki', '2 Kings', '2Kgs', 'history'),
  B('1Ch', '1 Chronicles', '1Chr', 'history'), B('2Ch', '2 Chronicles', '2Chr', 'history'),
  B('Ezr', 'Ezra', 'Ezra', 'history'), B('Neh', 'Nehemiah', 'Neh', 'history'), B('Est', 'Esther', 'Esth', 'history'),
  B('Job', 'Job', 'Job', 'wisdom'), B('Psa', 'Psalms', 'Ps', 'wisdom'), B('Pro', 'Proverbs', 'Prov', 'wisdom'),
  B('Ecc', 'Ecclesiastes', 'Eccl', 'wisdom'), B('Sng', 'Song of Songs', 'Song', 'wisdom'),
  B('Isa', 'Isaiah', 'Isa', 'major'), B('Jer', 'Jeremiah', 'Jer', 'major'), B('Lam', 'Lamentations', 'Lam', 'major'),
  B('Ezk', 'Ezekiel', 'Ezek', 'major'), B('Dan', 'Daniel', 'Dan', 'major'),
  B('Hos', 'Hosea', 'Hos', 'minor'), B('Jol', 'Joel', 'Joel', 'minor'), B('Amo', 'Amos', 'Amos', 'minor'),
  B('Oba', 'Obadiah', 'Obad', 'minor'), B('Jon', 'Jonah', 'Jonah', 'minor'), B('Mic', 'Micah', 'Mic', 'minor'),
  B('Nam', 'Nahum', 'Nah', 'minor'), B('Hab', 'Habakkuk', 'Hab', 'minor'), B('Zep', 'Zephaniah', 'Zeph', 'minor'),
  B('Hag', 'Haggai', 'Hag', 'minor'), B('Zec', 'Zechariah', 'Zech', 'minor'), B('Mal', 'Malachi', 'Mal', 'minor'),
  B('Mat', 'Matthew', 'Matt', 'gospels'), B('Mrk', 'Mark', 'Mark', 'gospels'), B('Luk', 'Luke', 'Luke', 'gospels'),
  B('Jhn', 'John', 'John', 'gospels'), B('Act', 'Acts', 'Acts', 'acts'),
  B('Rom', 'Romans', 'Rom', 'paul'), B('1Co', '1 Corinthians', '1Cor', 'paul'), B('2Co', '2 Corinthians', '2Cor', 'paul'),
  B('Gal', 'Galatians', 'Gal', 'paul'), B('Eph', 'Ephesians', 'Eph', 'paul'), B('Php', 'Philippians', 'Phil', 'paul'),
  B('Col', 'Colossians', 'Col', 'paul'), B('1Th', '1 Thessalonians', '1Thess', 'paul'), B('2Th', '2 Thessalonians', '2Thess', 'paul'),
  B('1Ti', '1 Timothy', '1Tim', 'paul'), B('2Ti', '2 Timothy', '2Tim', 'paul'), B('Tit', 'Titus', 'Titus', 'paul'),
  B('Phm', 'Philemon', 'Phlm', 'paul'),
  B('Heb', 'Hebrews', 'Heb', 'general'), B('Jas', 'James', 'Jas', 'general'), B('1Pe', '1 Peter', '1Pet', 'general'),
  B('2Pe', '2 Peter', '2Pet', 'general'), B('1Jn', '1 John', '1John', 'general'), B('2Jn', '2 John', '2John', 'general'),
  B('3Jn', '3 John', '3John', 'general'), B('Jud', 'Jude', 'Jude', 'general'),
  B('Rev', 'Revelation', 'Rev', 'apocalypse'),
];
const TRANSLATIONS = ['BSB', 'KJV', 'ASV', 'YLT', 'NHEB'];
const byStep = new Map(BOOKS.map((b, i) => [b.id, i]));
const byOsis = new Map(BOOKS.map((b, i) => [b.osis, i]));
const fid = (i) => BOOKS[i].id.toLowerCase();

const mkdir = (p) => fs.mkdirSync(p, { recursive: true });
const write = (p, data) => { mkdir(path.dirname(p)); fs.writeFileSync(p, typeof data === 'string' ? data : JSON.stringify(data)); };
const log = (...a) => console.log(...a);

// ---------------------------------------------------------------- translations
log('» translations');
let canon = null; // verse counts per chapter from KJV
for (const tr of TRANSLATIONS) {
  const src = JSON.parse(fs.readFileSync(path.join(RAW, 'text', `${tr}.json`), 'utf8'));
  if (src.books.length !== 66) throw new Error(`${tr}: expected 66 books`);
  let total = 0;
  src.books.forEach((book, bi) => {
    const chapters = [];
    for (const ch of book.chapters) {
      const verses = [];
      for (const v of ch.verses) {
        verses[v.verse - 1] = String(v.text).replace(/\s+/g, ' ').trim();
        total++;
      }
      for (let i = 0; i < verses.length; i++) if (verses[i] == null) verses[i] = '';
      chapters[ch.chapter - 1] = verses;
    }
    write(path.join(OUT, 'text', tr, `${fid(bi)}.json`), chapters);
    if (tr === 'KJV') BOOKS[bi].v = chapters.map((c) => c.length);
  });
  log(`  ${tr}: ${total} verses`);
}
canon = BOOKS.map((b) => b.v);

// global verse / chapter indices
const bookStart = []; const chapStart = []; const chapIndex = [];
{
  let v = 0, c = 0;
  canon.forEach((chs, bi) => {
    bookStart[bi] = v; chapStart[bi] = []; chapIndex[bi] = [];
    chs.forEach((n, ci) => { chapStart[bi][ci] = v; chapIndex[bi][ci] = c++; v += n; });
  });
  log(`  canon: ${v} verses, ${c} chapters`);
}
const vidx = (bi, ch, vs) => {
  const chs = canon[bi];
  const ci = Math.min(Math.max(ch, 1), chs.length) - 1;
  const vi = Math.min(Math.max(vs, 1), chs[ci]) - 1;
  return chapStart[bi][ci] + vi;
};

// ---------------------------------------------------------------- interlinear
log('» interlinear');
const orig = BOOKS.map((b) => b.v.map((n) => Array.from({ length: n }, () => [])));
const conc = new Map(); // strong -> { verses:Set, n, gloss:Map }
const addOcc = (strong, gv, gloss) => {
  let e = conc.get(strong);
  if (!e) conc.set(strong, (e = { verses: new Set(), n: 0, gloss: new Map() }));
  e.verses.add(gv); e.n++;
  const g = normGloss(gloss);
  if (g) e.gloss.set(g, (e.gloss.get(g) || 0) + 1);
};
function normGloss(g) {
  if (!g) return '';
  g = g.replace(/<[^>]*>/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[.,;:!?"“”‘’()]/g, ' ')
    .replace(/\s+/g, ' ').trim().toLowerCase();
  return g.length > 40 ? '' : g;
}
const stripCant = (s) => s.replace(/[֑-ֽ֯׀׃ׅׄ׆]/g, '');
const cleanTranslit = (s) => s.replace(/[\/.\\]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const cleanGloss = (s) => s.replace(/\//g, ' ').replace(/<obj\.>/g, '[obj]').replace(/<([^>]*)>/g, '‹$1›')
  .replace(/\s+/g, ' ').trim();

let hebWords = 0, clampH = 0;
for (let f = 1; f <= 4; f++) {
  const lines = fs.readFileSync(path.join(RAW, 'step', `TAHOT-${f}.txt`), 'utf8').split('\n');
  for (const line of lines) {
    const m = /^([1-3A-Za-z]{3})\.(\d+)\.(\d+)[^#\t]*#(\d+)=([^\t]*)\t/.exec(line);
    if (!m) continue;
    const bi = byStep.get(m[1]);
    if (bi == null || bi > 38) continue;
    const cols = line.split('\t');
    let ch = +m[2], vs = +m[3];
    if (vs === 0) vs = 1; // psalm titles
    const chs = canon[bi];
    if (ch > chs.length || vs > chs[Math.min(ch, chs.length) - 1]) clampH++;
    ch = Math.min(ch, chs.length); vs = Math.min(vs, chs[ch - 1]);
    const heb = (cols[1] || '').split('\\')[0];
    const surface = stripCant(heb.replace(/\//g, '')).trim();
    if (!surface) continue;
    const translit = cleanTranslit((cols[2] || '').split('\\')[0]);
    const rawGloss = cols[3] || '';
    const tags = (cols[4] || '').split('\\')[0];
    const gram = (cols[5] || '').split('\\')[0];
    const tagParts = tags.split('/');
    let ri = tagParts.findIndex((p) => p.includes('{'));
    let strong = '';
    if (ri >= 0) { const sm = /\{([HA]?\d+[A-Za-z]?)\}/.exec(tagParts[ri]) || /\{([^}]+)\}/.exec(tagParts[ri]); strong = sm ? sm[1] : ''; }
    if (strong && !/^H/.test(strong)) strong = 'H' + strong.replace(/^[A-Z]/, '');
    const lang = gram[0] === 'A' ? 'A' : 'H';
    const gParts = gram.split('/');
    let morph = ri >= 0 && gParts[ri] != null ? gParts[ri] : gParts[gParts.length - 1] || '';
    if (ri === 0 || gParts.length === 1) morph = morph.slice(1);
    morph = lang + morph;
    const glossParts = rawGloss.split('/');
    const rootGloss = ri >= 0 && glossParts.length === tagParts.length ? glossParts[ri] : rawGloss.replace(/\//g, ' ');
    orig[bi][ch - 1][vs - 1].push([surface, translit, cleanGloss(rawGloss), strong, morph]);
    if (strong) addOcc(strong, vidx(bi, ch, vs), rootGloss);
    hebWords++;
  }
}
log(`  hebrew words: ${hebWords} (clamped refs: ${clampH})`);

let grkWords = 0, clampG = 0, trOnly = 0;
for (let f = 1; f <= 2; f++) {
  const lines = fs.readFileSync(path.join(RAW, 'step', `TAGNT-${f}.txt`), 'utf8').split('\n');
  for (const line of lines) {
    const m = /^([1-3A-Za-z]{3})\.(\d+)\.(\d+)[^#\t]*#(\d+)=([^\t]*)\t/.exec(line);
    if (!m) continue;
    const bi = byStep.get(m[1]);
    if (bi == null || bi < 39) continue;
    const type = m[5].replace(/\([^)]*\)/g, '');
    const inN = /n/i.test(type), inK = /k/i.test(type);
    if (!inN && !inK) continue; // "other editions" only
    const cols = line.split('\t');
    let ch = +m[2], vs = +m[3];
    const chs = canon[bi];
    if (ch > chs.length || vs > chs[Math.min(ch, chs.length) - 1]) clampG++;
    ch = Math.min(Math.max(ch, 1), chs.length); vs = Math.min(Math.max(vs, 1), chs[ch - 1]);
    const gm = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(cols[1] || '');
    const surface = (gm ? gm[1] : cols[1] || '').trim();
    const translit = (gm ? gm[2] : '').trim();
    if (!surface) continue;
    const gloss = cleanGloss((cols[2] || '').trim());
    const sm = /(G\d+[A-Za-z]?)=([^\s+]+)/.exec(cols[3] || '');
    const strong = sm ? sm[1] : '';
    const morph = sm ? sm[2] : '';
    const lemmaGloss = (cols[4] || '').split('=')[1] || '';
    const w = [surface, translit, gloss, strong, morph];
    if (!inN) { w.push(1); trOnly++; }
    orig[bi][ch - 1][vs - 1].push(w);
    if (strong) addOcc(strong, vidx(bi, ch, vs), gloss.length <= 28 ? gloss : lemmaGloss);
    grkWords++;
  }
}
log(`  greek words: ${grkWords} (TR-only: ${trOnly}, clamped refs: ${clampG})`);
let emptyVerses = 0;
orig.forEach((chs, bi) => { chs.forEach((c) => c.forEach((v) => { if (!v.length) emptyVerses++; })); write(path.join(OUT, 'orig', `${fid(bi)}.json`), chs); });
log(`  verses without interlinear words: ${emptyVerses}`);

// ---------------------------------------------------------------- lexicon
log('» lexicon');
const esc = (s) => s.replace(/&(?!(?:[a-z]+|#\d+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function cleanDef(html) {
  if (!html) return '';
  let s = html.trim();
  const keep = [];
  const hold = (t) => { keep.push(t); return `\u0001${keep.length - 1}\u0002`; };
  s = s.replace(/<ref=['"]([^'"]*)['"]>([\s\S]*?)<\/ref>/gi, (_, r, t) => hold(`<a data-ref="${esc(r).replace(/"/g, '')}">`) + t + hold('</a>'));
  s = s.replace(/<br\s*\/?>/gi, () => hold('<br>'));
  s = s.replace(/<(\/?)(b|i|em|strong|sup|sub)>/gi, (_, c, t) => hold(`<${c}${t.toLowerCase()}>`));
  s = esc(s).replace(/\u0001(\d+)\u0002/g, (_, i) => keep[+i]);
  s = s.replace(/__+/g, ' ').replace(/(<br>\s*){2,}/g, '<br>').replace(/\s+/g, ' ').replace(/^(<br>\s*)+|(<br>\s*)+$/g, '');
  return s.trim().replace(/^:\s*[^<]{0,60}<br>\s*/, '');
}
const lex = new Map();
function loadLex(file, prefix) {
  const lines = fs.readFileSync(path.join(RAW, 'step', file), 'utf8').split('\n');
  let n = 0;
  for (const line of lines) {
    if (!new RegExp(`^${prefix}\\d{4,5}[A-Za-z]?\\t`).test(line)) continue;
    const c = line.split('\t');
    const id = (c[1] || '').trim().split(/\s+/)[0].replace(/[^A-Za-z0-9]/g, '');
    if (!id || lex.has(id)) continue;
    const rel = (c[1] || '').replace(/^\S+\s*=?\s*/, '').trim();
    const e = { w: prefix === 'H' ? stripCant((c[3] || '').trim()) : (c[3] || '').trim(), t: (c[4] || '').trim().replace(/\./g, ''), m: (c[5] || '').trim(), g: (c[6] || '').trim(), d: cleanDef(c[7] || '') };
    if (rel) e.r = `${rel} ${(c[2] || '').trim()}`.replace(/[,\s]+$/, '').trim();
    lex.set(id, e); n++;
  }
  log(`  ${file}: ${n} entries`);
}
loadLex('TBESH.txt', 'H');
loadLex('TBESG.txt', 'G');

let missing = 0;
for (const [id, c] of conc) {
  let e = lex.get(id);
  if (!e) {
    const stem = id.replace(/[A-Za-z]$/, '');
    let base = lex.get(stem) || lex.get(stem + 'G');
    if (!base) for (const [k, v] of lex) if (k.startsWith(stem) && k.length <= stem.length + 1) { base = v; break; }
    if (base && !lex.get(stem)) base = { ...base, g: [...c.gloss.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || base.g, d: '' };
    e = base ? { ...base } : { w: '', t: '', m: '', g: [...c.gloss.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '', d: '' };
    if (!base) missing++;
    lex.set(id, e);
  }
  const vs = [...c.verses].sort((a, b) => a - b);
  const delta = []; let prev = 0;
  for (const v of vs) { delta.push(v - prev); prev = v; }
  e.n = c.n; e.o = delta;
  e.x = [...c.gloss.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
}
log(`  strong ids in text: ${conc.size} (no lexicon entry: ${missing})`);

const chunks = new Map(); const index = [];
for (const [id, e] of lex) {
  const num = parseInt(id.slice(1), 10);
  const key = id[0].toLowerCase() + Math.floor(num / 1000);
  if (!chunks.has(key)) chunks.set(key, {});
  chunks.get(key)[id] = e;
  if (e.n) index.push([id, e.w, e.t, e.g, e.n]);
}
for (const [key, obj] of chunks) write(path.join(OUT, 'lex', `${key}.json`), obj);
index.sort((a, b) => (a[0] < b[0] ? -1 : 1));
write(path.join(OUT, 'lex', 'index.json'), index);
log(`  chunks: ${chunks.size}, index: ${index.length}`);

// ---------------------------------------------------------------- cross references
log('» cross references');
const parseOsis = (s) => {
  const m = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/.exec(s);
  if (!m) return null;
  const bi = byOsis.get(m[1]);
  if (bi == null) return null;
  const ch = +m[2], vs = +m[3];
  if (ch < 1 || ch > canon[bi].length || vs < 1 || vs > canon[bi][ch - 1]) return null;
  return { bi, ch, vs, g: chapStart[bi][ch - 1] + vs - 1 };
};
const xr = new Map(); const arcs = new Map(); let nx = 0;
for (const line of fs.readFileSync(path.join(RAW, 'xref', 'cross_references.txt'), 'utf8').split('\n')) {
  const c = line.split('\t');
  if (c.length < 3 || c[0].startsWith('From')) continue;
  const from = parseOsis(c[0]);
  const [a, b] = c[1].split('-');
  const to = parseOsis(a); const to2 = b ? parseOsis(b) : null;
  const votes = parseInt(c[2], 10);
  if (!from || !to || !(votes > 0)) continue;
  const span = to2 && to2.g > to.g ? Math.min(to2.g - to.g, 60) : 0;
  if (!xr.has(from.g)) xr.set(from.g, []);
  xr.get(from.g).push([votes, to.g, span]);
  nx++;
  const ca = chapIndex[from.bi][from.ch - 1], cb = chapIndex[to.bi][to.ch - 1];
  if (ca !== cb) { const k = ca < cb ? ca * 1200 + cb : cb * 1200 + ca; arcs.set(k, (arcs.get(k) || 0) + 1); }
}
BOOKS.forEach((b, bi) => {
  const out = b.v.map((n, ci) => Array.from({ length: n }, (_, vi) => {
    const list = xr.get(chapStart[bi][ci] + vi);
    if (!list) return [];
    list.sort((p, q) => q[0] - p[0]);
    const flat = [];
    for (const [, g, span] of list.slice(0, 18)) flat.push(g, span);
    return flat;
  }));
  write(path.join(OUT, 'xref', `${fid(bi)}.json`), out);
});
const arcList = [...arcs.entries()].filter(([, w]) => w >= 2).sort((a, b) => b[1] - a[1]).slice(0, 42000);
const flatArcs = [];
for (const [k, w] of arcList) flatArcs.push(Math.floor(k / 1200), k % 1200, w);
write(path.join(OUT, 'arcs.json'), flatArcs);
log(`  refs kept: ${nx}, chapter pairs: ${arcs.size}, arcs written: ${arcList.length}`);

// ---------------------------------------------------------------- canon metadata module
const meta = BOOKS.map((b, i) => `  { id: '${b.id.toLowerCase()}', code: '${b.id}', name: ${JSON.stringify(b.name)}, sec: '${b.sec}', t: '${i < 39 ? 'ot' : 'nt'}', v: [${b.v.join(',')}] },`).join('\n');
write(path.join(ROOT, 'assets/js/lib/books.js'),
`// Generated by tools/build-data.mjs — do not edit by hand.
export const BOOKS = [
${meta}
];
export const TRANSLATIONS = ${JSON.stringify(TRANSLATIONS)};
`);

// ---------------------------------------------------------------- fonts
const fontDir = path.join(RAW, 'fonts');
if (fs.existsSync(fontDir)) {
  mkdir(path.join(ROOT, 'assets/fonts'));
  for (const f of fs.readdirSync(fontDir)) if (f.endsWith('.woff2')) fs.copyFileSync(path.join(fontDir, f), path.join(ROOT, 'assets/fonts', f));
  log('» fonts copied');
}

// ---------------------------------------------------------------- report
const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((s, d) => s + (d.isDirectory() ? size(path.join(dir, d.name)) : fs.statSync(path.join(dir, d.name)).size), 0);
for (const d of ['text', 'orig', 'lex', 'xref']) log(`  data/${d}: ${(size(path.join(OUT, d)) / 1e6).toFixed(1)} MB`);
log('done');
