// Bring-your-own Bible: reads an e-book you own (EPUB or Kindle/MOBI without DRM) on this
// device and turns it into book → chapter → verse text. Nothing is uploaded and nothing is
// bundled with Emmaus; the result is stored only in this browser (see own.js).
// Pure module (no DOM): also runs under Node for testing.
import { BOOKS } from './books.js';

// ---------------------------------------------------------------- known translations
export const KNOWN = [
  { id: 'NIV', name: 'New International Version', re: /\bNIV\b|new international version/i },
  { id: 'NRSV', name: 'New Revised Standard Version', re: /\bNRSV(UE)?\b|new revised standard/i },
  { id: 'CSB', name: 'Christian Standard Bible', re: /\bCSB\b|christian standard/i },
  { id: 'NASB', name: 'New American Standard Bible', re: /\bNASB?\b|new american standard/i },
  { id: 'ESV', name: 'English Standard Version', re: /\bESV\b|english standard version/i },
  { id: 'NLT', name: 'New Living Translation', re: /\bNLT\b|new living translation/i },
  { id: 'NKJV', name: 'New King James Version', re: /\bNKJV\b|new king james/i },
  { id: 'NET', name: 'New English Translation', re: /\bNET\b bible|new english translation/i },
  { id: 'MSG', name: 'The Message', re: /\bMSG\b|^the message\b/i },
  { id: 'AMP', name: 'Amplified Bible', re: /\bAMPC?\b|amplified bible/i },
  { id: 'RSV', name: 'Revised Standard Version', re: /\bRSV\b|^revised standard/i },
  { id: 'LSB', name: 'Legacy Standard Bible', re: /\bLSB\b|legacy standard/i },
  { id: 'NAB', name: 'New American Bible', re: /\bNABRE?\b|new american bible/i },
];
const RESERVED = new Set(['BSB', 'KJV', 'ASV', 'YLT', 'NHEB']);
function identify(...hints) {
  const text = hints.filter(Boolean).join(' | ');
  const k = KNOWN.find((x) => x.re.test(text));
  if (k) return { id: k.id, name: k.name };
  const title = (hints.find(Boolean) || 'My Bible').replace(/\.(epub|mobi|azw3?|prc)$/i, '').replace(/[_]+/g, ' ').trim();
  let id = (title.match(/\b[A-Z]{2,6}\b/) || [])[0] || title.split(/\s+/).map((w) => w[0]).join('').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5) || 'OWN';
  if (RESERVED.has(id)) id += '2';
  return { id, name: title.slice(0, 60) };
}

// ---------------------------------------------------------------- book names
const norm = (s) => s.toLowerCase().replace(/&nbsp;| /g, ' ').replace(/[^a-z0-9]/g, '');
const NAME = new Map();
BOOKS.forEach((bk, i) => { NAME.set(norm(bk.name), i); });
for (const [alias, name] of [['psalm', 'Psalms'], ['songofsolomon', 'Song of Songs'], ['thesongofsolomon', 'Song of Songs'], ['canticles', 'Song of Songs'], ['songs', 'Song of Songs'], ['theacts', 'Acts'], ['actsoftheapostles', 'Acts'], ['therevelation', 'Revelation'], ['revelationtojohn', 'Revelation'], ['ecclesiastesorthepreacher', 'Ecclesiastes'],
  ['1stsamuel', '1 Samuel'], ['2ndsamuel', '2 Samuel'], ['1stkings', '1 Kings'], ['2ndkings', '2 Kings'], ['1stchronicles', '1 Chronicles'], ['2ndchronicles', '2 Chronicles'], ['1stcorinthians', '1 Corinthians'], ['2ndcorinthians', '2 Corinthians'], ['1stthessalonians', '1 Thessalonians'], ['2ndthessalonians', '2 Thessalonians'], ['1sttimothy', '1 Timothy'], ['2ndtimothy', '2 Timothy'], ['1stpeter', '1 Peter'], ['2ndpeter', '2 Peter'], ['1stjohn', '1 John'], ['2ndjohn', '2 John'], ['3rdjohn', '3 John']]) {
  NAME.set(alias, NAME.get(norm(name)));
}
const bookOf = (name) => { const i = NAME.get(norm(name)); return i == null ? -1 : i; };
/** "Genesis 12" → { b, c } (strict: a real book and a chapter that exists), else null. */
function chapterLabel(label) {
  const m = /^(.*?\D)\s*(\d{1,3})$/.exec(label.replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim());
  if (!m) return null;
  const b = bookOf(m[1]);
  const c = +m[2];
  return b >= 0 && c >= 1 && c <= BOOKS[b].v.length ? { b, c } : null;
}

// ---------------------------------------------------------------- tiny HTML walker
const VOID = new Set(['br', 'img', 'hr', 'meta', 'link', 'input', 'col', 'wbr', 'mbp:pagebreak', 'reference']);
const attrRe = new Map();
function attr(attrs, name) {
  let re = attrRe.get(name);
  if (!re) attrRe.set(name, (re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>/]+))`, 'i')));
  const m = re.exec(attrs);
  return m ? (m[1] ?? m[2] ?? m[3]) : '';
}
/**
 * Walk markup without building a DOM (tolerant of sloppy e-book HTML).
 * h.open(name, attrs) may return 'skip' (ignore the subtree) or a function, which then
 * receives the subtree's text when the element closes instead of h.text getting it.
 */
function walk(html, h) {
  const re = /<!--[\s\S]*?-->|<[?!][^>]*>|<(\/?)([A-Za-z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</g;
  const stack = [];
  const caps = [];
  let skip = 0;
  let m;
  while ((m = re.exec(html))) {
    const s = m[0];
    if (m[2] === undefined) {
      if (s.charCodeAt(0) === 60 && s.length > 1) continue;            // comment
      if (!skip) { if (caps.length) caps[caps.length - 1].buf += s; else h.text(s); }
      continue;
    }
    const name = m[2].toLowerCase();
    if (m[1]) {
      let i = stack.length - 1;
      while (i >= 0 && stack[i].name !== name) i--;
      if (i < 0) continue;
      while (stack.length > i) {
        const e = stack.pop();
        if (e.skip) skip--;
        if (e.cap) { caps.pop(); if (caps.length) caps[caps.length - 1].buf += e.buf; e.cap(e.buf); }
        if (h.close && !skip) h.close(e.name);
      }
      continue;
    }
    const attrs = m[3];
    h.pos = m.index;
    const r = skip ? undefined : name === 'head' || name === 'script' || name === 'style' ? 'skip' : h.open(name, attrs);
    if (VOID.has(name) || attrs.charCodeAt(attrs.length - 1) === 47) continue;
    const e = { name };
    if (skip || r === 'skip') { e.skip = true; skip++; } else if (typeof r === 'function') { e.cap = r; e.buf = ''; caps.push(e); }
    stack.push(e);
  }
}
const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', shy: '', ensp: ' ', emsp: ' ', thinsp: ' ', copy: '©', reg: '®', deg: '°', eacute: 'é', egrave: 'è', iuml: 'ï', ouml: 'ö', aelig: 'æ' };
const decodeEntities = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (all, e) => {
  if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n ? String.fromCodePoint(n) : ''; }
  return e.toLowerCase() in ENT ? ENT[e.toLowerCase()] : all;
});
const stripTags = (s) => decodeEntities(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
function clean(s) {
  return decodeEntities(s).replace(/[     ]/g, ' ').replace(/­/g, '')
    .replace(/\[\s*\]/g, ' ').replace(/\s+/g, ' ')
    .replace(/ ([,.;:?!’”)\]])/g, '$1').replace(/([“‘(\[]) /g, '$1').replace(/^[\s\[]+$/, '').replace(/\s*\[$/, '').trim();
}

/** A verse number, or the first of a joined range like "20-21" (the rest of the range stays empty). */
const verseNo = (raw) => { const m = /^(\d{1,3})(?:\s*[-–—,]\s*\d{1,3})?$/.exec(stripTags(raw)); return m ? +m[1] : 0; };

// ---------------------------------------------------------------- collected text
class Out {
  constructor() { this.books = BOOKS.map(() => []); this.cur = null; this.title = ''; }
  at(b, c, v) {
    this.cur = b >= 0 && b < 66 && c >= 1 && c <= BOOKS[b].v.length && v >= 1 && v <= 200 ? { b, c, v } : null;
    if (this.cur && this.title) { if (v === 1) this.add(`${this.title} `); this.title = ''; }
  }
  stop() { this.cur = null; this.title = ''; }
  add(text) {
    const p = this.cur;
    if (!p) return;
    const ch = (this.books[p.b][p.c - 1] ||= []);
    ch[p.v - 1] = (ch[p.v - 1] || '') + text;
  }
  empty() { const p = this.cur; return !p || !(this.books[p.b][p.c - 1]?.[p.v - 1] || '').trim(); }
}
/** Tidy the text, fit it to the canon's verse numbering and report how complete it is. */
function finish(out, decode = (s) => s) {
  let verses = 0, chapters = 0;
  const missing = [];
  const books = out.books.map((chs, b) => BOOKS[b].v.map((n, ci) => {
    const src = Array.from(chs[ci] || [], (t) => clean(decode(t || '')));
    if (src.length > n) src.splice(n - 1, src.length - n + 1, src.slice(n - 1).filter(Boolean).join(' '));   // extra verses fold into the last
    while (src.length < n) src.push('');
    const got = src.filter(Boolean).length;
    verses += got;
    if (got) chapters++;
    if (got < n * 0.6) missing.push(`${BOOKS[b].name} ${ci + 1}`);
    return src;
  }));
  return { books, verses, chapters, missing };
}

// ---------------------------------------------------------------- zip (EPUB container)
async function openZip(blob) {
  const tailSize = Math.min(blob.size, 66000);
  const tail = new DataView(await blob.slice(blob.size - tailSize).arrayBuffer());
  let p = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { p = i; break; }
  if (p < 0) throw new Error('This file is not a readable EPUB.');
  const cdSize = tail.getUint32(p + 12, true), cdOff = tail.getUint32(p + 16, true);
  const cd = new DataView(await blob.slice(cdOff, cdOff + cdSize).arrayBuffer());
  const dec = new TextDecoder();
  const entries = new Map();
  for (let i = 0; i + 46 <= cd.byteLength && cd.getUint32(i, true) === 0x02014b50;) {
    const method = cd.getUint16(i + 10, true), csize = cd.getUint32(i + 20, true), nameLen = cd.getUint16(i + 28, true), extraLen = cd.getUint16(i + 30, true), commentLen = cd.getUint16(i + 32, true), off = cd.getUint32(i + 42, true);
    const name = dec.decode(new Uint8Array(cd.buffer, i + 46, nameLen));
    entries.set(name, { method, csize, off });
    i += 46 + nameLen + extraLen + commentLen;
  }
  async function bytes(name) {
    const e = entries.get(name);
    if (!e) throw new Error(`The book is missing ${name}.`);
    const lh = new DataView(await blob.slice(e.off, e.off + 30).arrayBuffer());
    const start = e.off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true);
    const data = blob.slice(start, start + e.csize);
    if (e.method === 0) return new Uint8Array(await data.arrayBuffer());
    if (e.method !== 8) throw new Error('This EPUB uses a compression Emmaus cannot read.');
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open EPUB files. Update it and try again.');
    return new Uint8Array(await new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  return { names: [...entries.keys()], has: (n) => entries.has(n), text: async (n) => dec.decode(await bytes(n)) };
}
const resolvePath = (base, href) => {
  const parts = base.split('/').slice(0, -1);
  for (const seg of decodeURIComponent(href.split('#')[0]).split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.' && seg) parts.push(seg); }
  return parts.join('/');
};
async function readEpub(blob) {
  const zip = await openZip(blob);
  if (zip.has('META-INF/encryption.xml') && /EncryptedData/.test(await zip.text('META-INF/encryption.xml')) && (zip.has('META-INF/rights.xml') || zip.has('META-INF/sinf.xml'))) {
    throw new Error('This book is copy-protected (DRM), so its text cannot be read. A DRM-free EPUB of the same Bible will work.');
  }
  const container = zip.has('META-INF/container.xml') ? await zip.text('META-INF/container.xml') : '';
  const opfPath = attr((/<rootfile\b([^>]*)>/i.exec(container) || [])[1] || '', 'full-path') || zip.names.find((n) => /\.opf$/i.test(n));
  if (!opfPath) throw new Error('This file is not a readable EPUB.');
  const opf = await zip.text(opfPath);
  const title = stripTags((/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i.exec(opf) || [])[1] || '');
  const items = new Map();
  for (const m of opf.matchAll(/<item\b([^>]*)>/gi)) items.set(attr(m[1], 'id'), resolvePath(opfPath, attr(m[1], 'href')));
  const docs = [];
  for (const m of opf.matchAll(/<itemref\b([^>]*)>/gi)) { const p = items.get(attr(m[1], 'idref')); if (p && zip.has(p)) docs.push(p); }
  return { zip, title, docs };
}

// ---------------------------------------------------------------- EPUB layouts
const BLOCK = new Set(['p', 'div', 'br', 'blockquote', 'li', 'td', 'tr', 'section', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table']);
const hasClass = (cls, name) => cls === name || (` ${cls} `).includes(` ${name} `);

/** Verse ids like v01001001 (book, chapter, verse) on any element — Crossway's ESV e-books. */
function parseCrossway(html, out) {
  const SKIP_P = /^(heading|psalm-acrostic-title|psalm-book|speaker|textual-note)$/;
  const SKIP_SPAN = /^(verse-num|chapter-num|book-name|crossref|footnote)$/;
  walk(html, {
    open(name, a) {
      const id = attr(a, 'id');
      if (id.length === 9 && id[0] === 'v') { const m = /^v(\d\d)(\d{3})(\d{3})$/.exec(id); if (m) out.at(+m[1] - 1, +m[2], +m[3]); }
      if (name === 'a' || name === 'small') return 'skip';
      const cls = attr(a, 'class');
      if (name === 'p') { if (SKIP_P.test(cls)) return 'skip'; out.add(' '); } else if (name === 'span' && SKIP_SPAN.test(cls)) return 'skip';
      return undefined;
    },
    text(t) { out.add(t); },
  });
}
/** Anchors <a id="v01001001"/> before each verse — Zondervan's NIV e-books. */
function parseZondervan(html, out) {
  const TEXT_P = /^(sl\w*|ul\w*|pf|pcon|pcust\d*|psec|paft|p|)$/;
  let upper = 0;
  walk(html, {
    open(name, a) {
      const cls = attr(a, 'class');
      if (name === 'a') {
        const m = /^v(\d\d)(\d{3})(\d{3})$/.exec(attr(a, 'id'));
        if (m) out.at(+m[1] - 1, +m[2], +m[3]);
        return cls === 'enref' || cls === 'fnref' ? 'skip' : undefined;
      }
      if (name === 'sup' || name === 'table' || /^h\d$/.test(name)) return 'skip';
      if (name === 'p') {
        if (cls === 'cs') return (t) => { out.title = clean(t.replace(/<[^>]*>/g, '')); };
        if (!TEXT_P.test(cls)) return 'skip';
        out.add(' ');
      } else if (name === 'div') {
        if (cls === 'chapter') out.stop(); else if (cls && !/^(book|senseline|list)$/.test(cls)) return 'skip';
      } else if (name === 'span' && (cls === 'tetr' || cls === 'sm')) upper++;
      else if (name === 'br') out.add(' ');
      return undefined;
    },
    close(name) { if (name === 'span' && upper) upper--; },
    text(t) { out.add(upper ? t.toUpperCase() : t); },
  });
}
/** <span epub:type="z3998:verse" id="start-Genesis.1.1"> — Holman's CSB e-books. */
function parseCsb(html, out) {
  let upper = 0, afterNote = false;
  const spans = [];
  walk(html, {
    open(name, a) {
      if (name === 'span') {
        const cls = attr(a, 'class');
        spans.push(cls === 'smallcaps');
        if (cls === 'smallcaps') upper++;
        if (a.includes('z3998:verse')) { const m = /^start-(.+)\.(\d+)\.(\d+)$/.exec(attr(a, 'id')); if (m) out.at(bookOf(m[1]), +m[2], +m[3]); return undefined; }
        return cls === 'chapterNumber' || cls === 'verseNumber' ? 'skip' : undefined;
      }
      if (name === 'a' || name === 'aside') { afterNote = true; return 'skip'; }
      if (name === 'nav' || name === 'h1' || name === 'h3' || name === 'h4' || name === 'h5') return 'skip';
      if (name === 'h2') return (t) => { out.title = clean(t); };
      if (name === 'section') { const cls = attr(a, 'class'); if (cls === 'xrfSection' || cls === 'fnSection') return 'skip'; if (a.includes('"chapter"')) out.stop(); }
      if (name === 'p') { const cls = attr(a, 'class'); if (cls === 'speaker' || cls === 'supertitle') return 'skip'; }
      if (BLOCK.has(name)) out.add(' ');
      return undefined;
    },
    close(name) { if (name === 'span' && spans.pop()) upper--; },
    text(t) {
      if (afterNote) { if (/^[\s,]*$/.test(t)) return; afterNote = false; }   // commas between footnote marks
      out.add(upper ? t.toUpperCase() : t);
    },
  });
}
/** Book name in a heading, "Chapter N" in the next, verse numbers in <sup> — plain conversions. */
function parseSimple(html, out, st) {
  out.stop();
  walk(html, {
    open(name) {
      if (/^h[1-4]$/.test(name)) {
        return (raw) => {
          const t = stripTags(raw);
          const b = bookOf(t);
          const m = /^(?:chapter|psalm)\s+(\d+)$/i.exec(t);
          const full = chapterLabel(t);
          if (b >= 0) { st.b = b; st.c = BOOKS[b].v.length === 1 ? 1 : 0; out.stop(); } else if (full) { st.b = full.b; st.c = full.c; out.stop(); } else if (m && st.b >= 0) { st.c = +m[1]; out.stop(); }
        };
      }
      if (name === 'sup') return (raw) => { const v = verseNo(raw); if (v && st.b >= 0 && st.c > 0) out.at(st.b, st.c, v); };
      if (name === 'a') return 'skip';
      if (BLOCK.has(name)) out.add(' ');
      return undefined;
    },
    text(t) { out.add(t); },
  });
}

// ---------------------------------------------------------------- MOBI
function mobiText(buf) {
  const d = new Uint8Array(buf), dv = new DataView(buf);
  const tag = String.fromCharCode(...d.subarray(60, 68));
  if (tag !== 'BOOKMOBI' && tag !== 'TEXtREAd') throw new Error('This Kindle file is in a format Emmaus cannot read. A .mobi or .epub of the same Bible will work.');
  const n = dv.getUint16(76);
  const offs = [];
  for (let i = 0; i < n; i++) offs.push(dv.getUint32(78 + 8 * i));
  offs.push(d.length);
  const r0 = offs[0];
  const comp = dv.getUint16(r0), textLen = dv.getUint32(r0 + 4), recs = dv.getUint16(r0 + 8), enc = dv.getUint16(r0 + 12);
  if (enc) throw new Error('This Kindle book is copy-protected (DRM), so its text cannot be read. A DRM-free file of the same Bible will work.');
  if (comp !== 1 && comp !== 2) throw new Error('This Kindle file uses a compression Emmaus cannot read. An EPUB of the same Bible will work.');
  const isMobi = tag === 'BOOKMOBI';
  const hlen = isMobi ? dv.getUint32(r0 + 20) : 0;
  const codepage = isMobi ? dv.getUint32(r0 + 28) : 1252;
  const flags = isMobi && hlen >= 0xe4 && offs[1] - r0 >= 0xf4 ? dv.getUint16(r0 + 0xf2) : 0;
  let title = '';
  if (isMobi) { const to = dv.getUint32(r0 + 0x54), tl = dv.getUint32(r0 + 0x58); if (to && tl < 400) title = new TextDecoder(codepage === 65001 ? 'utf-8' : 'windows-1252').decode(d.subarray(r0 + to, r0 + to + tl)); }
  const out = new Uint8Array(textLen + 8192);
  let o = 0;
  for (let r = 1; r <= recs && r < offs.length - 1; r++) {
    let end = offs[r + 1];
    const start = offs[r];
    for (let bit = 15; bit >= 1; bit--) {                               // trailing entries, highest flag first
      if (!(flags & (1 << bit))) continue;
      let size = 0;
      for (let k = Math.max(start, end - 4); k < end; k++) { const b = d[k]; if (b & 0x80) size = 0; size = (size << 7) | (b & 0x7f); }
      end -= size;
    }
    if (flags & 1) end -= (d[end - 1] & 3) + 1;
    if (comp === 1) { out.set(d.subarray(start, end), o); o += end - start; continue; }
    for (let i = start; i < end;) {
      const c = d[i++];
      if (c === 0 || (c >= 9 && c <= 0x7f)) out[o++] = c;
      else if (c <= 8) { for (let k = 0; k < c; k++) out[o++] = d[i++]; } else if (c >= 0xc0) { out[o++] = 32; out[o++] = c ^ 0x80; } else {
        const w = (c << 8) | d[i++];
        const dist = (w >> 3) & 0x7ff;
        let len = (w & 7) + 3;
        while (len--) { out[o] = out[o - dist]; o++; }
      }
    }
  }
  const bytes = out.subarray(0, Math.min(o, textLen));
  let bin = '';                                                         // 1 char = 1 byte, so link targets (byte offsets) line up
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const dec = new TextDecoder(codepage === 65001 ? 'utf-8' : 'windows-1252');
  const decode = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return dec.decode(u); };
  return { bin, decode, title };
}
const COMMON = new Set('a about after afterward again alas all am an and as at but come concerning day days do early every for from happy have he hear his how i if in it later let listen moreover my no not now observe of on once one so some since suppose surely that the then there therefore these they this those three thus was we what when while who woe you your'.split(' '));
/** Chapter-opening small capitals ("IN THE beginning") back to normal case; names keep a capital. */
const openingCase = (s) => s.toLowerCase().split(' ').map((w, i) => (i === 0 || !COMMON.has(w.replace(/[^a-z]/g, '')) ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ').replace(/\bLord\b/g, 'LORD');

/**
 * Chapter headings are links back to the contents list ("Genesis 1") — HarperCollins NRSV.
 * This conversion has quirks the parser allows for: a few verse numbers are plain text or
 * missing (an empty <sup>), and some body text is tagged with the heading font.
 */
function parseMobiLinks(bin, out) {
  let b = -1, c = 0, seen = false, inSup = false, inA = false, fresh = false, bigPending = false, pStart = false;
  const next = () => { const p = out.cur; if (p && c > 0) { out.at(p.b, p.c, p.v + 1); fresh = true; } };
  const h = {
    pos: 0,
    open(name, a) {
      if (name === 'a') {
        const target = +attr(a, 'filepos');
        if (!target || target > h.pos) return 'skip';                   // forward link: a footnote mark
        inA = true;
        return (raw) => {                                               // back link: a chapter heading, or the end of the text
          inA = false;
          const at = chapterLabel(stripTags(raw));
          out.stop();
          if (at) { b = at.b; c = at.c; seen = false; } else { b = -1; c = 0; }
        };
      }
      if (name === 'sup') {
        inSup = true;
        return (raw) => {
          inSup = false;
          if (c <= 0) return;
          const t = stripTags(raw), v = verseNo(t);
          if (v) { out.at(b, c, v); seen = true; fresh = true; } else if (!t && seen) next();
        };
      }
      if (name === 'font' && !inSup && !inA) {
        const size = attr(a, 'size');
        if (size === '4' || size === '5' || size === '6') { bigPending = true; return undefined; }
        if (size === '2') {
          return (t) => {
            const opening = fresh && out.cur && out.cur.v === 1 && /^[A-Z][A-Z ,']*$/.test(t) && t !== 'LORD';
            if (t.trim()) fresh = false;
            out.add(opening ? openingCase(t) : t);
          };
        }
      }
      if (name === 'i' || name === 'b') {
        if (bigPending) { bigPending = false; return (raw) => { if (stripTags(raw) === 'Selah') out.add(' Selah '); }; }   // a section heading
        if (c > 0 && !seen && b === 18) return (raw) => { out.title = stripTags(raw); };                                    // a psalm title
      }
      if (name === 'p') pStart = true;
      if (name === 'p' || name === 'blockquote' || name === 'br' || name === 'td' || name === 'tr') out.add(' ');
      return undefined;
    },
    text(t) {
      const solid = !!t.trim();
      if (bigPending && solid) bigPending = false;
      if (!out.cur && c > 0 && !seen && solid) { out.at(b, c, 1); seen = true; fresh = true; }   // a first verse printed without its number
      const p = out.cur;
      if (p) {
        const m = /(^|\s)(\d{1,3}) \[$/.exec(t);                         // "55 [" + footnote mark: a verse number left as plain text
        const n = m ? +m[2] : 0;
        if (n && (n === p.v + 1 || (pStart && m.index === 0 && n <= BOOKS[p.b].v[p.c - 1] && !(out.books[p.b][p.c - 1]?.[n - 1] || '').trim()))) {
          out.add(t.slice(0, m.index)); out.at(p.b, p.c, n); fresh = true; out.add(' ['); pStart = false; return;
        }
      }
      if (solid) { fresh = false; pStart = false; }
      out.add(t);
    },
  };
  walk(bin, h);
}
/** Chapter headings in a large bold font ("Genesis 1"), verse numbers in <sup> — Tyndale NLT. */
function parseMobiFont(bin, out) {
  let b = -1, c = 0, seen = false;
  walk(bin, {
    open(name, a) {
      if (name === 'font') {
        const size = attr(a, 'size');
        if (size === '5' || size === '6' || size === '7') {
          return (raw) => { const at = chapterLabel(stripTags(raw)); out.stop(); if (at) { b = at.b; c = at.c; seen = false; } else { b = -1; c = 0; } };
        }
        if (size === '+1' || size === '+2') return (raw) => { if (c > 0 && !seen && b === 18) out.title = stripTags(raw); };
        return undefined;
      }
      if (name === 'mbp:pagebreak') { out.stop(); b = -1; c = 0; return undefined; }
      if (name === 'sup') return (raw) => { const v = verseNo(raw); if (v && c > 0) { out.at(b, c, v); seen = true; } };
      if (name === 'a') return 'skip';
      if (name === 'p' || name === 'br' || name === 'div' || name === 'td') out.add(' ');
      return undefined;
    },
    text(t) { out.add(t); },
  });
}

// ---------------------------------------------------------------- packs (device-to-device copies)
const PACK = 'emmaus-bible';
/** One Bible ({ id, name, books }) or several in a single file. */
export async function makePack(bibles) {
  const list = Array.isArray(bibles) ? bibles : [bibles];
  const json = JSON.stringify(list.length === 1 ? { format: PACK, v: 1, ...list[0] } : { format: PACK, v: 2, bibles: list });
  if (typeof CompressionStream === 'undefined') return new Blob([json], { type: 'application/json' });
  return new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
async function readPack(blob, head) {
  const text = head[0] === 0x1f && head[1] === 0x8b ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text() : await blob.text();
  const data = JSON.parse(text);
  const list = data.format === PACK && Array.isArray(data.bibles) ? data.bibles : [data];
  if (data.format !== PACK || !list.length || list.some((x) => !Array.isArray(x.books) || x.books.length !== 66)) throw new Error('This file is not an Emmaus Bible copy.');
  return list.map((x) => {
    const out = new Out();
    out.books = x.books;
    return { ...finish(out), id: String(x.id).slice(0, 8), name: String(x.name).slice(0, 60), layout: 'pack' };
  });
}

// ---------------------------------------------------------------- entry point
/**
 * Read a Bible e-book. Returns { id, name, books[66][chapter][verse], verses, chapters, missing[], layout }.
 * onProgress(fraction 0..1) is called as it works.
 */
const isPack = (head) => (head[0] === 0x1f && head[1] === 0x8b) || head[0] === 0x7b;
/** Every Bible in a file: one for an e-book, one or more for a copy made in Emmaus. */
export async function importBibles(file, onProgress = () => {}) {
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (isPack(head)) { const list = await readPack(file, head); onProgress(1); return list; }
  return [await importBible(file, onProgress)];
}
export async function importBible(file, onProgress = () => {}) {
  const head = new Uint8Array(await file.slice(0, 68).arrayBuffer());
  const fileName = file.name || '';
  const tick = () => new Promise((r) => setTimeout(r, 0));
  if (isPack(head)) return (await readPack(file, head))[0];

  if (head[0] === 0x50 && head[1] === 0x4b) {
    const { zip, title, docs } = await readEpub(file);
    const out = new Out();
    const st = { b: -1, c: 0 };
    let layout = '';
    for (let i = 0; i < docs.length; i++) {
      if (/\.(x?html?|xml)$/i.test(docs[i]) === false) continue;
      const html = await zip.text(docs[i]);
      out.stop();
      const kind = /class="verse-num"/.test(html) && /id="v\d{8}"/.test(html) ? 'crossway'
        : /<a id="v\d{8}"/.test(html) ? 'zondervan'
          : html.includes('z3998:verse') ? 'csb'
            : (layout === '' || layout === 'simple') && (/<sup>\s*\d+\s*<\/sup>/.test(html) || /<h[1-4][^>]*>/.test(html)) ? 'simple' : '';
      if (kind && (!layout || layout === 'simple' || kind === layout)) {
        if (kind !== 'simple') layout = kind; else if (!layout) layout = 'simple';
        if (kind === 'crossway') parseCrossway(html, out);
        else if (kind === 'zondervan') parseZondervan(html, out);
        else if (kind === 'csb') parseCsb(html, out);
        else if (layout === 'simple') parseSimple(html, out, st);
      }
      if (i % 8 === 0) { onProgress((i + 1) / docs.length); await tick(); }
    }
    const res = finish(out);
    onProgress(1);
    if (res.verses < 500) throw new Error('No Bible text could be found in this EPUB. It may be laid out in a way Emmaus does not know yet.');
    return { ...identify(title, fileName), ...res, layout, title };
  }

  if (head.length >= 68 && (String.fromCharCode(...head.subarray(60, 68)) === 'BOOKMOBI' || String.fromCharCode(...head.subarray(60, 68)) === 'TEXtREAd')) {
    const { bin, decode, title } = mobiText(await file.arrayBuffer());
    onProgress(0.4); await tick();
    const out = new Out();
    const layout = /<a filepos=\d+\s*><font size="4"><font color="blue"><u>[^<]+ \d+<\/u>/.test(bin) ? 'mobi-links' : 'mobi-font';
    if (layout === 'mobi-links') parseMobiLinks(bin, out); else parseMobiFont(bin, out);
    onProgress(0.9); await tick();
    const res = finish(out, decode);
    onProgress(1);
    if (res.verses < 500) throw new Error('No Bible text could be found in this Kindle file. It may be laid out in a way Emmaus does not know yet.');
    return { ...identify(title, fileName), ...res, layout, title };
  }
  throw new Error('Choose an EPUB or Kindle (.mobi) Bible file.');
}
