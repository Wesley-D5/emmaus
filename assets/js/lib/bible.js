import {arabicText} from './arabic-key.js';
import {arabicResults} from './arabic-search.js';
import {alignOriginal,studyLocations} from './numbering.js';
import { cleanBook } from './edition-text.js';
// Bible data access: translations, interlinear, lexicon, cross-references, search.
import { BOOKS, parseRef, expandRef, gv, fromGv, spanRef, TOTAL_VERSES, verseCount } from './ref.js';
import { settings } from './store.js';
import {plain,normalizeId,lexChunk} from './spelling.js';

// Every translation below ships with Emmaus, in data/text/<TR>/. Ordered by
// popularity (most-used English translations first), then by era.
export const TRANSLATIONS = [
  { id: 'NIV', name: 'New International Version', note: 'Between literal and thought for thought',
    notice: 'Scripture quotations marked NIV are taken from The Holy Bible, New International Version® NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.™ Used by permission. All rights reserved worldwide.' },
  { id: 'ESV', name: 'English Standard Version', note: 'Essentially literal',
    notice: 'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.' },
  { id: 'NLT', name: 'New Living Translation', note: 'Thought for thought, easy to read',
    notice: 'Scripture quotations marked NLT are taken from the Holy Bible, New Living Translation, copyright © 1996, 2004, 2015 by Tyndale House Foundation. Used by permission of Tyndale House Publishers, Carol Stream, Illinois 60188. All rights reserved.' },
  { id: 'KJV', name: 'King James Version', note: '1611/1769 · public domain' },
  { id: 'CSB', name: 'Christian Standard Bible', note: 'Clear and close to the original',
    notice: 'Scripture quotations marked CSB have been taken from the Christian Standard Bible®, Copyright © 2017 by Holman Bible Publishers. Used by permission. Christian Standard Bible® and CSB® are federally registered trademarks of Holman Bible Publishers.' },
  { id: 'NASB', name: 'New American Standard Bible', note: 'Very literal',
    notice: 'Scripture quotations marked NASB are taken from the New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. Used by permission. All rights reserved.' },
  { id: 'NRSV', name: 'New Revised Standard Version', note: 'Widely used in churches and study',
    notice: 'Scripture quotations marked NRSV are from the New Revised Standard Version Bible, copyright © 1989 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.' },
  { id: 'BSB', name: 'Berean Standard Bible', note: 'Modern English · public domain' },
  { id: 'ASV', name: 'American Standard Version', note: '1901 · public domain' },
  { id: 'YLT', name: 'Young’s Literal Translation', note: '1898 · very literal · public domain' },
  { id: 'NHEB', name: 'New Heart English Bible', note: 'Modern English · public domain' },
];
export const translation = (id) => TRANSLATIONS.find((t) => t.id === id) || TRANSLATIONS[0];
export const availableTranslations = () => TRANSLATIONS;
export const localTranslations = availableTranslations;
export const isAvailable = (id) => translation(id).id === id;
export const isLocal = isAvailable;
/** A translation id that is safe to use (falls back to the first known translation). */
export const localId = (id = settings.translation) => translation(id).id;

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
const rawBook = (tr, b) => json(`text/${tr}/${BOOKS[b].id}.json`);

const normalized = new WeakMap();
export async function loadBook(tr, b) {
  const chapters = await rawBook(tr, b);
  if (!normalized.has(chapters)) normalized.set(chapters, cleanBook(tr, BOOKS[b].id, chapters));
  return normalized.get(chapters);
}

/** Verses of a chapter as an array of strings (index 0 = verse 1). */
export async function getChapter(tr, b, c) {
  return (await loadBook(translation(tr).id, b))[c - 1] || [];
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

// ---------------------------------------------------------------- interlinear
/** Words of a verse: [surface, transliteration, gloss, strong, morph, trOnly?] */
export async function getOrig(b, c, v, tr) {
  const book = await loadOrigBook(b,tr);
  return book[c - 1]?.[v - 1] || [];
}
export const loadOrigBook = async (b,tr) => alignOriginal(await json(`orig/${BOOKS[b].id}.json`),b,tr);

// ---------------------------------------------------------------- lexicon
const chunkOf = (id) => `lex/${id[0].toLowerCase()}${Math.floor(parseInt(id.slice(1), 10) / 1000)}.json`;
/** Lexicon entry { id, w, t, m, g, d, n, verses:[gv], x:[[gloss,count]] } or null. */
export async function getLex(id) {
  id=normalizeId(id);
  if (!/^[HG]\d+[A-Za-z]?$/.test(id || '')) return null;
  const chunk = await json(chunkOf(id));
  let e = chunk[id];
  let key = id;
  if (!e) { key = Object.keys(chunk).filter(k=>k.replace(/[A-Za-z]$/, '')===id.replace(/[A-Za-z]$/, '')&&chunk[k].n).sort((a,b)=>chunk[b].n-chunk[a].n)[0] || ''; e = chunk[key]; }
  if (!e) return null;
  if (!e.verses) {
    let g = 0;
    e.verses = studyLocations(key,(e.o || []).map((d) => (g += d)));
  }
  const stem = key.replace(/[A-Za-z]$/, '');
  const siblings = Object.keys(chunk).filter((k) => k !== key && k.replace(/[A-Za-z]$/, '') === stem && chunk[k].n).map((k) => ({ id: k, g: chunk[k].g, n: chunk[k].n }));
  return { id: key, ...e, siblings };
}
let lexIndex = null;
export async function loadLexIndex() { return (lexIndex ||= await json('lex/index.json')); }
export async function formsFor(id) {
  const chunk=await json('forms/'+lexChunk(id)+'.json');
  if(!chunk[id])return [];
  return chunk[id].map(([w,t,m,x,deltas],index)=>{
    let v=0;
    return {w,t,m,traditional:!!x,index,verses:studyLocations(id,deltas.map(d=>v+=d),m)};
  });
}
export const lessonWords=()=>{
  const key='lessons-for-words';
  if(!cache.has(key))cache.set(key,fetch(new URL('../content/lex-lessons.json',import.meta.url)).then(r=>r.json()).catch(e=>{cache.delete(key);throw e}));
  return cache.get(key);
};
let searchRows;
export const lexRow=r=>({id:r[0],w:r[1],t:r[2],g:r[3],n:r[4]});
/** Lemma, sense ID, inflected form, English gloss, transliteration or prefix. */
export async function searchLexicon(q, limit=12, language='') {
  q=String(q||'').trim().slice(0,90);
  if(!q)return [];
  const idx=await loadLexIndex(),key=normalizeId(q);
  if(arabicText(q))return arabicResults(q,idx,language,limit);
  if(/^[HG]\d{4,5}[A-Z]?$/.test(key)){
    return idx.filter(r=>(!language||r[0][0]===language)&&(r[0]===key||r[0].replace(/[A-Za-z]$/,'')===key))
      .sort((a,b)=>b[4]-a[4]).slice(0,limit).map(lexRow);
  }
  const sq=plain(q);
  if(!sq)return [];
  const lang=/\p{Script=Hebrew}/u.test(q)?'h':/\p{Script=Greek}/u.test(q)?'g':'';
  const ids=lang?new Set((await json('forms/lookup-'+lang+'.json').catch(()=>({})))[sq]||[]):null;
  const tokens=q.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const part=' '+tokens+' ';
  searchRows??=idx.map(r=>[plain(r[1]),plain(r[2]),' '+r[3].toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ']);
  const scored=[];
  for(let i=0;i<idx.length;i++){
    const r=idx[i];
    if(language&&r[0][0]!==language)continue;
    const [original,roman,gloss]=searchRows[i];
    let s=0;
    if(lang){
      if(original===sq)s=120;
      else if(ids.has(r[0]))s=110;
      else if(original.startsWith(sq))s=48;
    }else if(roman===sq)s=108;
    else if(gloss===part||gloss===' to'+part)s=96;
    else if(gloss.includes(part))s=76;
    else if(roman.startsWith(sq)&&sq.length>1)s=58;
    else if(sq.length>2&&gloss.includes(' '+tokens))s=50;
    if(s)scored.push([s+Math.min(16,Math.log2(r[4]+1)*1.6),r]);
  }
  return scored.sort((a,b)=>b[0]-a[0]).slice(0,limit).map(x=>lexRow(x[1]));
}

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
