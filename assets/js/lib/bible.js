// Bible data access: translations, interlinear, lexicon, cross-references, search.
import CONFIG from '../../../config.js';
import { BOOKS, parseRef, expandRef, gv, fromGv, spanRef, TOTAL_VERSES, verseCount } from './ref.js';
import { settings } from './store.js';

import { owned, isOwned, ownBook } from './own.js';

// Three kinds of translation:
//   bundled  – public-domain text shipped with Emmaus
//   online   – read live from the publisher's API with the reader's own free key (ESV, NLT)
//   own      – copyrighted text the reader adds from an e-book they own; stored on their device only
export const TRANSLATIONS = [
  { id: 'BSB', name: 'Berean Standard Bible', note: 'Modern English · public domain' },
  { id: 'KJV', name: 'King James Version', note: '1611/1769 · public domain' },
  { id: 'ASV', name: 'American Standard Version', note: '1901 · public domain' },
  { id: 'YLT', name: 'Young’s Literal Translation', note: '1898 · very literal · public domain' },
  { id: 'NHEB', name: 'New Heart English Bible', note: 'Modern English · public domain' },
  { id: 'ESV', name: 'English Standard Version', note: 'Add your copy, or read live with a free API key', online: true, own: true,
    notice: 'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.' },
  { id: 'NLT', name: 'New Living Translation', note: 'Add your copy, or read live with a free API key', online: true, own: true,
    notice: 'Scripture quotations marked NLT are taken from the Holy Bible, New Living Translation, copyright © 1996, 2004, 2015 by Tyndale House Foundation. Used by permission of Tyndale House Publishers, Carol Stream, Illinois 60188. All rights reserved.' },
  { id: 'NIV', name: 'New International Version', note: 'Add your own copy from a file', own: true,
    notice: 'Scripture quotations marked NIV are taken from The Holy Bible, New International Version® NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.™ Used by permission. All rights reserved worldwide.' },
  { id: 'NASB', name: 'New American Standard Bible', note: 'Add your own copy from a file', own: true,
    notice: 'Scripture quotations marked NASB are taken from the New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. Used by permission. All rights reserved.' },
  { id: 'CSB', name: 'Christian Standard Bible', note: 'Add your own copy from a file', own: true,
    notice: 'Scripture quotations marked CSB have been taken from the Christian Standard Bible®, Copyright © 2017 by Holman Bible Publishers. Used by permission. Christian Standard Bible® and CSB® are federally registered trademarks of Holman Bible Publishers.' },
  { id: 'NRSV', name: 'New Revised Standard Version', note: 'Add your own copy from a file', own: true,
    notice: 'Scripture quotations marked NRSV are from the New Revised Standard Version Bible, copyright © 1989 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.' },
];
/** Keep the list in step with Bibles added on this device (including ones Emmaus has no entry for). */
export function syncOwned() {
  for (const [id, o] of Object.entries(owned())) {
    if (!TRANSLATIONS.some((t) => t.id === id)) TRANSLATIONS.push({ id, name: o.name || id, note: 'Your own copy', own: true, custom: true });
  }
  for (let i = TRANSLATIONS.length - 1; i >= 0; i--) if (TRANSLATIONS[i].custom && !isOwned(TRANSLATIONS[i].id)) TRANSLATIONS.splice(i, 1);
}
syncOwned();
export const translation = (id) => TRANSLATIONS.find((t) => t.id === id) || TRANSLATIONS[0];
export const onlineKey = (id) => (id === 'ESV' ? settings.esvKey || CONFIG.esvKey : id === 'NLT' ? settings.nltKey || CONFIG.nltKey : '') || '';
export { isOwned };
/** Text is on this device (bundled, or added from the reader's own file). */
export const isLocal = (id) => { const t = translation(id); return isOwned(t.id) || (!t.online && !t.own); };
/** Translations usable right now. */
export const availableTranslations = () => TRANSLATIONS.filter((t) => isLocal(t.id) || (t.online && onlineKey(t.id)));
export const isAvailable = (id) => availableTranslations().some((t) => t.id === id);
export const localTranslations = () => TRANSLATIONS.filter((t) => isLocal(t.id));
/** A translation id that is safe to use for on-device features (search, previews). */
export const localId = (id = settings.translation) => (isLocal(id) ? translation(id).id : 'BSB');

const BASE = new URL('../../../data/', import.meta.url).href;
export const DATA_BASE = BASE;
export const DATA_CACHE = 'emmaus-data-v1';        // shared with sw.js
const cache = new Map();
function json(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(BASE + path).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${path} (${r.status})`);
      return r.json();
    }).catch((e) => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
}

// ---------------------------------------------------------------- text
export const loadBook = (tr, b) => (isOwned(tr) ? ownBook(tr, b) : json(`text/${tr}/${BOOKS[b].id}.json`));

/** Verses of a chapter as an array of strings (index 0 = verse 1). */
export async function getChapter(tr, b, c) {
  const t = translation(tr);
  if (!isLocal(t.id)) {
    if (t.online && onlineKey(t.id)) return onlineChapter(t.id, b, c);
    throw new Error(t.online ? `Add your own copy of the ${t.id}, or a free ${t.id} API key, in Settings.` : `Add your own copy of the ${t.id} in Settings to read it here.`);
  }
  return (await loadBook(t.id, b))[c - 1] || [];
}

/** [{ b, c, v, text }] for any reference, using bundled translations only. */
export async function getPassage(ref, tr = localId()) {
  const r = typeof ref === 'string' ? parseRef(ref) : ref;
  if (!r) return [];
  const book = await loadBook(localId(tr), r.b);
  return expandRef(r, 200).map(({ b, c, v }) => ({ b, c, v, text: book[c - 1]?.[v - 1] || '' }));
}
export async function getVerseText(g, tr = localId()) {
  const { b, c, v } = fromGv(g);
  return (await loadBook(localId(tr), b))[c - 1]?.[v - 1] || '';
}

// ---------------------------------------------------------------- licensed translations (live)
const onlineCache = new Map();
async function onlineChapter(id, b, c) {
  const k = `${id}/${b}/${c}`;
  if (onlineCache.has(k)) return onlineCache.get(k);
  const key = onlineKey(id);
  if (!key) throw new Error(`Add your free ${id} API key in Settings to read the ${id}.`);
  const p = (id === 'ESV' ? esvChapter(key, b, c) : nltChapter(key, b, c)).catch((e) => { onlineCache.delete(k); throw e; });
  onlineCache.set(k, p);
  return p;
}
async function esvChapter(key, b, c) {
  const q = `${BOOKS[b].name} ${c}:1-${verseCount(b, c)}`;
  const opts = 'include-passage-references=false&include-verse-numbers=true&include-first-verse-numbers=true&include-footnotes=false&include-footnote-body=false&include-headings=false&include-short-copyright=false&include-copyright=false&include-passage-horizontal-lines=false&include-heading-horizontal-lines=false&include-selahs=true&indent-poetry=false&indent-paragraphs=0&indent-poetry-lines=0&indent-declares=0&indent-psalm-doxology=0&line-length=0';
  const r = await fetch(`https://api.esv.org/v3/passage/text/?q=${encodeURIComponent(q)}&${opts}`, { headers: { Authorization: `Token ${key}` } });
  if (r.status === 401 || r.status === 403) throw new Error('The ESV API rejected this key. Check it in Settings.');
  if (r.status === 429) throw new Error('The ESV API limit has been reached for now. Try again later.');
  if (!r.ok) throw new Error(`The ESV API is unavailable (${r.status}).`);
  const data = await r.json();
  const text = (data.passages || []).join(' ');
  const out = [];
  const parts = text.split(/\[(\d+)\]/);
  for (let i = 1; i < parts.length; i += 2) out[+parts[i] - 1] = parts[i + 1].replace(/\s+/g, ' ').trim();
  for (let i = 0; i < out.length; i++) if (out[i] == null) out[i] = '';
  if (!out.length) throw new Error('The ESV API returned no text for this chapter.');
  return out;
}
async function nltChapter(key, b, c) {
  const r = await fetch(`https://api.nlt.to/api/passages?ref=${encodeURIComponent(BOOKS[b].name)}.${c}&version=NLT&key=${encodeURIComponent(key)}`);
  if (!r.ok) throw new Error(`The NLT API is unavailable (${r.status}).`);
  const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
  const out = [];
  for (const ve of doc.querySelectorAll('verse_export')) {
    const n = +ve.getAttribute('vn');
    if (!n) continue;
    ve.querySelectorAll('h1,h2,h3,h4,h5,.vn,.tn,a.a-tn,.subhead,.chapter-number').forEach((x) => x.remove());
    const text = [...ve.querySelectorAll('p')].map((p) => p.textContent.trim()).filter(Boolean).join(' ') || ve.textContent;
    out[n - 1] = (out[n - 1] ? out[n - 1] + ' ' : '') + text.replace(/\s+/g, ' ').trim();
  }
  for (let i = 0; i < out.length; i++) if (out[i] == null) out[i] = '';
  if (!out.length) throw new Error('The NLT API returned no text. Check your key in Settings.');
  return out;
}

// ---------------------------------------------------------------- interlinear
/** Words of a verse: [surface, transliteration, gloss, strong, morph, trOnly?] */
export async function getOrig(b, c, v) {
  const book = await json(`orig/${BOOKS[b].id}.json`);
  return book[c - 1]?.[v - 1] || [];
}
export const loadOrigBook = (b) => json(`orig/${BOOKS[b].id}.json`);

// ---------------------------------------------------------------- lexicon
const chunkOf = (id) => `lex/${id[0].toLowerCase()}${Math.floor(parseInt(id.slice(1), 10) / 1000)}.json`;
/** Lexicon entry { id, w, t, m, g, d, n, verses:[gv], x:[[gloss,count]] } or null. */
export async function getLex(id) {
  if (!/^[HG]\d+[A-Za-z]?$/.test(id || '')) return null;
  const chunk = await json(chunkOf(id));
  let e = chunk[id];
  let key = id;
  if (!e) { key = Object.keys(chunk).find((k) => k.replace(/[A-Za-z]$/, '') === id.replace(/[A-Za-z]$/, '') && chunk[k].n) || ''; e = chunk[key]; }
  if (!e) return null;
  if (!e.verses) {
    let g = 0;
    e.verses = (e.o || []).map((d) => (g += d));
  }
  const stem = key.replace(/[A-Za-z]$/, '');
  const siblings = Object.keys(chunk).filter((k) => k !== key && k.replace(/[A-Za-z]$/, '') === stem && chunk[k].n).map((k) => ({ id: k, g: chunk[k].g, n: chunk[k].n }));
  return { id: key, ...e, siblings };
}
let lexIndex = null;
export async function loadLexIndex() { return (lexIndex ||= await json('lex/index.json')); }
/** Find lexicon words by English gloss, transliteration, lemma or Strong's number. */
export async function searchLexicon(q, limit = 12) {
  q = q.trim();
  if (!q) return [];
  const idx = await loadLexIndex();
  const sm = /^([hg])\s*0*(\d{1,5})([a-z])?$/i.exec(q);
  if (sm) {
    const stem = sm[1].toUpperCase() + sm[2].padStart(4, '0');
    return idx.filter((r) => r[0].replace(/[A-Za-z]$/, '') === stem || r[0] === stem).slice(0, limit).map(row);
  }
  const lq = q.toLowerCase().replace(/[’']/g, '');
  const strip = (s) => s.toLowerCase().replace(/[’'ʼʿʾ.\-]/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const sq = strip(lq);
  const scored = [];
  for (const r of idx) {
    const gloss = r[3].toLowerCase();
    let s = 0;
    if (r[1] === q) s = 100;
    else if (strip(r[2]) === sq) s = 90;
    else if (gloss === lq || gloss === `to ${lq}`) s = 80;
    else if (new RegExp(`(^|[^a-z])${lq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`).test(gloss)) s = 55;
    else if (sq.length >= 3 && strip(r[2]).startsWith(sq)) s = 45;
    if (s) scored.push([s + Math.min(20, Math.log2(r[4] + 1) * 2), r]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map((x) => row(x[1]));
}
const row = (r) => ({ id: r[0], w: r[1], t: r[2], g: r[3], n: r[4] });

// ---------------------------------------------------------------- cross references
/** [{ ref }] ordered by relevance. */
export async function getXrefs(b, c, v) {
  const book = await json(`xref/${BOOKS[b].id}.json`);
  const flat = book[c - 1]?.[v - 1] || [];
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push(spanRef(flat[i], flat[i + 1]));
  return out;
}
export const loadArcs = () => json('arcs.json');
/** Raw cross-references of one book: [chapter][verse] = flat [target verse index, span, …] in order of relevance. */
export const loadXrefBook = (b) => json(`xref/${BOOKS[b].id}.json`);

// ---------------------------------------------------------------- full-text search
const corpus = new Map();
/** Load a whole translation into memory (once) for searching. */
/** Drop the in-memory search text for a translation (after its text was added, replaced or removed). */
export const forgetCorpus = (tr) => corpus.delete(tr);
export function loadCorpus(tr = localId()) {
  tr = localId(tr);
  if (!corpus.has(tr)) {
    corpus.set(tr, Promise.all(BOOKS.map((_, b) => loadBook(tr, b))).then((books) => {
      const text = new Array(TOTAL_VERSES); const lower = new Array(TOTAL_VERSES);
      BOOKS.forEach((bk, b) => bk.v.forEach((n, ci) => {
        for (let v = 1; v <= n; v++) { const g = gv(b, ci + 1, v); const t = books[b][ci]?.[v - 1] || ''; text[g] = t; lower[g] = t.toLowerCase(); }
      }));
      return { text, lower };
    }).catch((e) => { corpus.delete(tr); throw e; }));
  }
  return corpus.get(tr);
}

/** Parse a query into terms. Supports "exact phrases", prefix* and -exclusions. */
export function parseQuery(q) {
  const terms = [];
  const re = /(-?)"([^"]+)"|(-?)(\S+)/g;
  let m;
  const clean = q.replace(/[“”]/g, '"');
  while ((m = re.exec(clean))) {
    const neg = !!(m[1] || m[3]);
    let raw = (m[2] || m[4] || '').toLowerCase().replace(/^[^\p{L}\p{N}*]+|[^\p{L}\p{N}*]+$/gu, '');
    if (!raw) continue;
    const prefix = raw.endsWith('*');
    raw = raw.replace(/\*/g, '');
    if (!raw) continue;
    const body = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[\\s\\p{P}]+').replace(/'/g, "['’]");
    terms.push({ raw, neg, prefix, re: new RegExp(`(?<![\\p{L}])${body}${prefix ? '' : '(?![\\p{L}])'}`, 'iu') });
  }
  return terms;
}

/**
 * Search a translation. scope: 'all' | 'ot' | 'nt' | section id | book id.
 * Returns { hits:[gv], perBook:number[66], terms }
 */
export async function search(q, { tr = localId(), scope = 'all', mode = 'all' } = {}) {
  const terms = parseQuery(q);
  const pos = terms.filter((t) => !t.neg), neg = terms.filter((t) => t.neg);
  const perBook = new Array(66).fill(0);
  if (!pos.length) return { hits: [], perBook, terms };
  const { text, lower } = await loadCorpus(tr);
  const inScope = (b) => scope === 'all' || BOOKS[b].t === scope || BOOKS[b].sec === scope || BOOKS[b].id === scope;
  const hits = [];
  BOOKS.forEach((bk, b) => {
    if (!inScope(b)) return;
    const start = gv(b, 1, 1), end = start + bk.v.reduce((a, n) => a + n, 0);
    for (let g = start; g < end; g++) {
      const lo = lower[g];
      if (!lo) continue;
      let ok = mode === 'all';
      for (const t of pos) {
        const hit = lo.includes(t.raw.split(' ')[0].replace(/'/g, '')) || lo.includes(t.raw.split(' ')[0]) ? t.re.test(text[g]) : false;
        if (mode === 'all') { if (!hit) { ok = false; break; } } else if (hit) { ok = true; break; }
      }
      if (!ok) continue;
      if (neg.some((t) => t.re.test(text[g]))) continue;
      hits.push(g); perBook[b]++;
    }
  });
  return { hits, perBook, terms };
}

export { BOOKS };
