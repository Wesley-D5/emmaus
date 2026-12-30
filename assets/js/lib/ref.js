// Scripture reference parsing, formatting and canon arithmetic.
// Pure module: used by the browser app and by the Node validation tools.
import { BOOKS } from './books.js';

export { BOOKS };

export const SECTIONS = {
  law: { name: 'Torah', color: 'gold' },
  history: { name: 'History', color: 'ember' },
  wisdom: { name: 'Poetry & Wisdom', color: 'violet' },
  major: { name: 'Major Prophets', color: 'rose' },
  minor: { name: 'The Twelve', color: 'coral' },
  gospels: { name: 'Gospels', color: 'lapis' },
  acts: { name: 'Acts', color: 'teal' },
  paul: { name: "Paul's Letters", color: 'olive' },
  general: { name: 'General Letters', color: 'sky' },
  apocalypse: { name: 'Revelation', color: 'magenta' },
};

const EXTRA = {
  gen: 'ge gn', exo: 'ex exod', lev: 'le lv', num: 'nu nm nb numb', deu: 'dt deut de',
  jos: 'josh jsh', jdg: 'judg jg jdgs judges', rut: 'ru rth', '1sa': '1sam 1sm 1s', '2sa': '2sam 2sm 2s',
  '1ki': '1kgs 1kings 1k 1kin', '2ki': '2kgs 2kings 2k 2kin', '1ch': '1chr 1chron 1chronicles', '2ch': '2chr 2chron 2chronicles',
  ezr: 'ezra', neh: 'ne', est: 'esth es', job: 'jb', psa: 'ps psalm pss pslm psm', pro: 'prov pr prv',
  ecc: 'eccl eccles ec qoh qoheleth', sng: 'song sos songofsolomon songofsongs canticles cant so',
  isa: 'is', jer: 'je jr', lam: 'la', ezk: 'ezek eze', dan: 'da dn', hos: 'ho', jol: 'joel jl', amo: 'amos am',
  oba: 'obad ob', jon: 'jonah jnh', mic: 'mi mc', nam: 'nah na nahum', hab: 'hb', zep: 'zeph zp', hag: 'hg',
  zec: 'zech zc', mal: 'ml', mat: 'matt mt', mrk: 'mark mk mr', luk: 'luke lk', jhn: 'john jn joh',
  act: 'acts ac', rom: 'ro rm', '1co': '1cor 1corinthians', '2co': '2cor 2corinthians', gal: 'ga', eph: 'ephes',
  php: 'phil pp philippians', col: 'co', '1th': '1thess 1thes 1thessalonians', '2th': '2thess 2thes 2thessalonians',
  '1ti': '1tim 1timothy', '2ti': '2tim 2timothy', tit: 'titus ti', phm: 'phlm philem pm philemon', heb: 'he hebrews',
  jas: 'james jm', '1pe': '1pet 1pt 1peter', '2pe': '2pet 2pt 2peter', '1jn': '1john 1jo 1jhn', '2jn': '2john 2jo 2jhn',
  '3jn': '3john 3jo 3jhn', jud: 'jude jd', rev: 're rv revelations apocalypse revelationofjohn',
};

const norm = (s) => String(s).toLowerCase()
  .replace(/^\s*(first|1st|i)\s+/, '1').replace(/^\s*(second|2nd|ii)\s+/, '2').replace(/^\s*(third|3rd|iii)\s+/, '3')
  .replace(/[\s.]/g, '');

const ALIAS = new Map();
BOOKS.forEach((b, i) => {
  for (const a of [b.id, b.name, ...(EXTRA[b.id] || '').split(' ')]) if (a) ALIAS.set(norm(a), i);
});

/** Index of a book from an id, name or common abbreviation. -1 if unknown. */
export function bookIndex(s) {
  if (typeof s === 'number') return s >= 0 && s < 66 ? s : -1;
  const k = norm(s);
  if (ALIAS.has(k)) return ALIAS.get(k);
  // unique prefix of a full name ("philip" -> Philippians)
  if (k.length >= 3) {
    const hits = BOOKS.map((b, i) => [norm(b.name), i]).filter(([n]) => n.startsWith(k));
    if (hits.length === 1) return hits[0][1];
  }
  return -1;
}

export const chapterCount = (b) => BOOKS[b].v.length;
export const verseCount = (b, c) => BOOKS[b].v[c - 1] || 0;

/**
 * Parse a human reference.
 * Returns { b, c, v, ce, ve } (v/ve null for whole chapters) or null.
 *   "John 3:16"  "Gen 1:1-5"  "Gen 1:26-2:3"  "Ps 23"  "Gen 1-3"  "Jude 5"  "Jhn.3.16"
 */
export function parseRef(input) {
  if (!input) return null;
  let s = String(input).trim().replace(/[‒-―]/g, '-').replace(/\s+/g, ' ');
  let m = /^([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?\.?$/.exec(s);
  if (m) {
    const b = bookIndex(m[1]);
    if (b < 0) return null;
    return check({ b, c: +m[2], v: m[3] ? +m[3] : null, ce: +m[2], ve: m[3] ? +m[3] : null });
  }
  m = /^((?:[1-3]|i{1,3}|first|second|third|1st|2nd|3rd)?\s*[A-Za-z][A-Za-z. ]*?)\.?\s*(\d[\d\s:.,\-ab]*)?$/i.exec(s);
  if (!m) return null;
  const b = bookIndex(m[1]);
  if (b < 0) return null;
  let rest = (m[2] || '').replace(/\s/g, '').replace(/[ab]/g, '').split(',')[0];
  if (!rest) return check({ b, c: 1, v: null, ce: 1, ve: null });
  const single = chapterCount(b) === 1;
  const [left, right] = rest.split('-');
  const pl = left.split(/[:.]/).map(Number);
  let c, v = null, ce, ve = null;
  if (pl.length >= 2) { c = pl[0]; v = pl[1]; } else if (single) { c = 1; v = pl[0]; } else { c = pl[0]; }
  ce = c; ve = v;
  if (right) {
    const pr = right.split(/[:.]/).map(Number);
    if (pr.length >= 2) { ce = pr[0]; ve = pr[1]; if (v == null) v = 1; }
    else if (v != null) { ve = pr[0]; }
    else { ce = pr[0]; }
  }
  return check({ b, c, v, ce, ve });
}

function check(r) {
  const n = chapterCount(r.b);
  if (!(r.c >= 1 && r.c <= n && r.ce >= r.c && r.ce <= n)) return null;
  if (r.v != null) {
    if (!(r.v >= 1 && r.v <= verseCount(r.b, r.c))) return null;
    if (!(r.ve >= 1 && r.ve <= verseCount(r.b, r.ce))) return null;
    if (r.ce === r.c && r.ve < r.v) return null;
  }
  return r;
}

export function formatRef(r, { short = false } = {}) {
  if (typeof r === 'string') r = parseRef(r);
  if (!r) return '';
  const book = BOOKS[r.b];
  let name = short ? book.code.replace(/^(\d)/, '$1 ') : book.name;
  if (!short && book.id === 'psa' && r.ce === r.c) name = 'Psalm';
  const single = chapterCount(r.b) === 1;
  if (r.v == null) return r.ce > r.c ? `${name} ${r.c}–${r.ce}` : single ? name : `${name} ${r.c}`;
  const head = single ? `${name} ${r.v}` : `${name} ${r.c}:${r.v}`;
  if (r.ce > r.c) return `${head}–${r.ce}:${r.ve}`;
  return r.ve > r.v ? `${head}–${r.ve}` : head;
}

/** Hash route for a reference. */
export function refHref(r) {
  if (typeof r === 'string') r = parseRef(r);
  if (!r) return '#/read';
  let h = `#/read/${BOOKS[r.b].id}/${r.c}`;
  if (r.v != null) h += `/${r.v}${r.ce === r.c && r.ve > r.v ? '-' + r.ve : ''}`;
  return h;
}

/** Expand to a list of {b,c,v}. Whole chapters expand to every verse. */
export function expandRef(r, cap = 400) {
  if (typeof r === 'string') r = parseRef(r);
  const out = [];
  if (!r) return out;
  for (let c = r.c; c <= r.ce; c++) {
    const from = c === r.c && r.v != null ? r.v : 1;
    const to = c === r.ce && r.ve != null ? r.ve : verseCount(r.b, c);
    for (let v = from; v <= to; v++) { out.push({ b: r.b, c, v }); if (out.length >= cap) return out; }
  }
  return out;
}

// ---- canon arithmetic -------------------------------------------------------
const BOOK_START = []; const CHAP_START = []; const CHAP_INDEX = []; const CHAPTERS = [];
{
  let g = 0;
  BOOKS.forEach((bk, b) => {
    BOOK_START[b] = g; CHAP_START[b] = []; CHAP_INDEX[b] = [];
    bk.v.forEach((n, i) => { CHAP_START[b][i] = g; CHAP_INDEX[b][i] = CHAPTERS.length; CHAPTERS.push({ b, c: i + 1, n, g }); g += n; });
  });
}
export const TOTAL_VERSES = 31102;
export const TOTAL_CHAPTERS = CHAPTERS.length;
export { CHAPTERS };

/** Global verse index (0-based) for book index, chapter, verse. */
export const gv = (b, c, v = 1) => CHAP_START[b][c - 1] + v - 1;
export const chapIndex = (b, c) => CHAP_INDEX[b][c - 1];
export const bookStart = (b) => BOOK_START[b];

/** Inverse of gv. */
export function fromGv(g) {
  let lo = 0, hi = CHAPTERS.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (CHAPTERS[mid].g <= g) lo = mid; else hi = mid - 1; }
  const ch = CHAPTERS[lo];
  return { b: ch.b, c: ch.c, v: g - ch.g + 1 };
}

/** Reference object for a global index plus span (as stored in cross-reference data). */
export function spanRef(g, span = 0) {
  const a = fromGv(g);
  const z = span ? fromGv(Math.min(g + span, TOTAL_VERSES - 1)) : a;
  if (z.b !== a.b) return { b: a.b, c: a.c, v: a.v, ce: a.c, ve: a.v };
  return { b: a.b, c: a.c, v: a.v, ce: z.c, ve: z.v };
}

export function nextChapter(b, c) {
  if (c < chapterCount(b)) return { b, c: c + 1 };
  return b < 65 ? { b: b + 1, c: 1 } : null;
}
export function prevChapter(b, c) {
  if (c > 1) return { b, c: c - 1 };
  return b > 0 ? { b: b - 1, c: chapterCount(b - 1) } : null;
}

/** Pretty Strong's label: "H7965G" -> "H7965". */
export const strongLabel = (id) => id ? id[0] + String(parseInt(id.slice(1), 10)) : '';
export const strongLang = (id) => (id && id[0] === 'G' ? 'Greek' : 'Hebrew');

// Stay inside the selected book, but let the thought run across a chapter
// boundary. Traverse the printed edition so joined or absent verses don't
// appear twice, including the end of 2 Corinthians in CSB and NRSV.
export function neighbours(book,{b,c,v},direction,count=1){
  const rows=[];
  for(;c>0&&c<=book.length;c+=direction){
    const chapter=book[c-1]||[];
    for(v+=direction;v>0&&v<=chapter.length;v+=direction){
      const text=chapter[v-1];
      if(!text||!text.trim())continue;
      rows.push({b,c,v,text});
      if(rows.length>=count)return rows;
    }
    v=direction===1?0:(book[c-2]?.length||0)+1;
  }
  return rows;
}
