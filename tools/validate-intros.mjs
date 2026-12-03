#!/usr/bin/env node
// Validates assets/js/content/book-intros.js
//   export const INTROS = { gen: { tagline, summary, setting, themes[], outline[{label, range, text}], keyVerses[], connects }, ... }
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BOOKS, parseRef } from '../assets/js/lib/ref.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { INTROS } = await import(pathToFileURL(path.join(ROOT, 'assets/js/content/book-intros.js')).href);
let errors = 0;
const err = (id, m) => { errors++; console.log(`  ✗ ${id}: ${m}`); };
const str = (id, o, k, min, max) => { const v = o[k]; if (typeof v !== 'string' || !v.trim()) return err(id, `missing ${k}`); const w = v.trim().split(/\s+/).length; if (w < min || w > max) err(id, `${k} should be ${min}–${max} words (has ${w})`); };

BOOKS.forEach((bk, b) => {
  const o = INTROS[bk.id];
  if (!o) return err(bk.id, 'missing entry');
  str(bk.id, o, 'tagline', 3, 18); str(bk.id, o, 'summary', 40, 110); str(bk.id, o, 'setting', 12, 70); str(bk.id, o, 'connects', 12, 70);
  if (!Array.isArray(o.themes) || o.themes.length < 3 || o.themes.length > 5) err(bk.id, 'themes: 3–5 short strings');
  if (!Array.isArray(o.keyVerses) || o.keyVerses.length < 2 || o.keyVerses.length > 4) err(bk.id, 'keyVerses: 2–4 references');
  else for (const k of o.keyVerses) { const r = parseRef(k); if (!r || r.b !== b) err(bk.id, `keyVerse "${k}" invalid or in another book`); }
  if (!Array.isArray(o.outline) || o.outline.length < 2 || o.outline.length > 8) return err(bk.id, 'outline: 2–8 parts');
  let next = 1;
  for (const p of o.outline) {
    if (!p.label || !p.text) err(bk.id, 'outline part needs label and text');
    const r = parseRef(p.range);
    if (!r || r.b !== b) { err(bk.id, `outline range "${p.range}" invalid`); continue; }
    if (bk.v.length > 1) {
      if (r.c !== next && !(r.c === next - 1 && r.v != null)) err(bk.id, `outline is not contiguous at "${p.range}" (expected chapter ${next})`);
      next = r.ce + 1;
    }
  }
  if (bk.v.length > 1 && next !== bk.v.length + 1) err(bk.id, `outline must end at chapter ${bk.v.length} (ends at ${next - 1})`);
});
for (const k of Object.keys(INTROS)) if (!BOOKS.some((b) => b.id === k)) err(k, 'unknown book id');
console.log(`${Object.keys(INTROS).length} intros, ${errors} error(s)`);
process.exit(errors ? 1 : 0);
