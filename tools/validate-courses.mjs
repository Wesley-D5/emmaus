#!/usr/bin/env node
// Validates course modules against the schema in tools/COURSES.md.
//   node tools/validate-courses.mjs            validate every course
//   node tools/validate-courses.mjs jonah      validate one course by id / filename
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseRef } from '../assets/js/lib/ref.js';
import { passageText, lexicon } from './verse.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'assets/js/content/courses');
const COLORS = ['gold', 'ember', 'rose', 'violet', 'lapis', 'teal', 'olive', 'sky', 'coral', 'magenta'];
const GLYPHS = ['scroll', 'tree', 'crown', 'flame', 'mountain', 'wave', 'star', 'lamp', 'quill', 'dove', 'key', 'eye', 'harp', 'fish', 'temple', 'seed', 'rings', 'path'];
const LEVELS = ['Foundations', 'Intermediate', 'Deep Dive'];
const SCENES = ['light', 'stars', 'waters', 'garden', 'fire', 'mountain', 'city', 'scroll', 'dust', 'dawn'];
const TONES = ['insight', 'context', 'question', 'caution', 'key'];
const KINDS = ['echo', 'contrast', 'build', 'intensify'];
const TAGS = new Set(['p', 'strong', 'em', 'b', 'i', 'ul', 'ol', 'li', 'br', 'h3', 'h4', 'span', 'blockquote', 'sup']);

const strongs = new Set(lexicon().map((r) => r[0]));
const norm = (s) => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[—–]/g, '-').replace(/\s+/g, ' ');

let errors = 0, warnings = 0;
let where = '';
const err = (m) => { errors++; console.log(`  ✗ ${where}: ${m}`); };
const warn = (m) => { warnings++; console.log(`  ! ${where}: ${m}`); };
const need = (o, k, type = 'string') => {
  const v = o[k];
  const ok = type === 'array' ? Array.isArray(v) && v.length > 0 : typeof v === type && (type !== 'string' || v.trim().length > 0);
  if (!ok) err(`missing or invalid "${k}" (${type})`);
  return ok;
};
const ref = (r, label = 'ref') => { const p = parseRef(r); if (!p) err(`${label} does not parse or is out of range: "${r}"`); return p; };
const inText = (phrase, text, label) => { if (!norm(text).includes(norm(phrase))) err(`${label}: phrase "${phrase}" not found in text`); };

function html(s, label = 'html') {
  if (typeof s !== 'string') return;
  for (const m of s.matchAll(/<\/?([a-zA-Z0-9]+)[^>]*>/g)) if (!TAGS.has(m[1].toLowerCase())) err(`${label}: tag <${m[1]}> is not allowed`);
  if (/<[a-zA-Z]+\s+[^>]*(on\w+|style|href|src)\s*=/.test(s)) err(`${label}: attributes are not allowed`);
  for (const m of s.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) ref(m[1], `${label} [[ref]]`);
  for (const m of s.matchAll(/\{\{([^}|]+)(?:\|[^}]*)?\}\}/g)) if (!strongs.has(m[1].trim())) err(`${label}: unknown Strong's id {{${m[1]}}}`);
  const open = (s.match(/\[\[/g) || []).length, close = (s.match(/\]\]/g) || []).length;
  if (open !== close) err(`${label}: unbalanced [[ ]]`);
}

const BLOCKS = {
  text(b) { if (need(b, 'html')) html(b.html); },
  heading(b) { need(b, 'title'); },
  scripture(b) {
    if (!need(b, 'ref')) return;
    const p = ref(b.ref); if (!p) return;
    const t = passageText(p, b.translation || 'BSB');
    for (const h of b.highlight || []) inText(h, t, `highlight (${b.ref})`);
    if (b.caption) html(b.caption, 'caption');
  },
  callout(b) { if (!TONES.includes(b.tone)) err(`tone must be one of ${TONES.join(', ')}`); need(b, 'title'); if (need(b, 'html')) html(b.html); },
  word(b) { if (need(b, 'strong') && !strongs.has(b.strong)) err(`unknown Strong's id "${b.strong}" — look it up with: node tools/verse.mjs --word <english>`); if (b.note) html(b.note, 'note'); },
  chiasm(b) {
    need(b, 'title'); if (!need(b, 'lines', 'array')) return;
    if (b.ref) ref(b.ref);
    const labels = b.lines.map((l) => { if (!l.label || !l.text) err('each chiasm line needs label and text'); if (l.ref) ref(l.ref, 'line ref'); return String(l.label || '').replace(/[′']/g, ''); });
    const counts = {}; labels.forEach((l) => (counts[l] = (counts[l] || 0) + 1));
    for (const [l, n] of Object.entries(counts)) if (n > 2) err(`chiasm label ${l} used ${n} times`);
    if (b.note) html(b.note, 'note');
  },
  parallel(b) {
    if (b.ref) ref(b.ref);
    if (!need(b, 'lines', 'array')) return;
    for (const l of b.lines) {
      if (!l.a || !l.b) { err('each parallel line needs a and b'); continue; }
      if (l.kind && !KINDS.includes(l.kind)) err(`kind must be one of ${KINDS.join(', ')}`);
      for (const pair of l.links || []) { inText(pair[0], l.a, 'parallel link (a)'); inText(pair[1], l.b, 'parallel link (b)'); }
    }
  },
  timeline(b) { need(b, 'title'); if (need(b, 'events', 'array')) for (const e of b.events) { if (!e.date || !e.title) err('each event needs date and title'); if (e.ref) ref(e.ref, 'event ref'); } },
  thread(b) { need(b, 'title'); if (need(b, 'stops', 'array')) { if (b.stops.length < 3) err('thread needs at least 3 stops'); for (const s of b.stops) { if (!s.title || !s.text) err('each stop needs title and text'); if (!s.ref) err('each stop needs ref'); else ref(s.ref, 'stop ref'); } } },
  compare(b) {
    need(b, 'title');
    for (const side of ['left', 'right']) { if (!b[side] || !b[side].ref) { err(`${side}.ref required`); return; } if (!ref(b[side].ref, `${side}.ref`)) return; }
    const lt = passageText(b.left.ref), rt = passageText(b.right.ref);
    if (need(b, 'links', 'array')) for (const l of b.links) { if (!l.a || !l.b) { err('each link needs a and b'); continue; } inText(l.a, lt, `compare left (${b.left.ref})`); inText(l.b, rt, `compare right (${b.right.ref})`); }
    if (b.note) html(b.note, 'note');
  },
  pairs(b) { need(b, 'title'); need(b, 'leftHead'); need(b, 'rightHead'); if (need(b, 'rows', 'array')) for (const r of b.rows) { for (const s of ['left', 'right']) { if (!r[s] || !r[s].title) err(`row.${s}.title required`); else if (r[s].ref) ref(r[s].ref, `row.${s}.ref`); } } },
  steps(b) { need(b, 'title'); if (need(b, 'items', 'array')) for (const i of b.items) { if (!i.title) err('step needs title'); html(i.html, 'step html'); } },
  cards(b) { if (need(b, 'items', 'array')) for (const i of b.items) { if (!i.front || !i.back) err('card needs front and back'); if (i.ref) ref(i.ref, 'card ref'); } },
  quiz(b) { if (need(b, 'questions', 'array')) for (const q of b.questions) { if (!q.q || !Array.isArray(q.options) || q.options.length < 2) { err('question needs q and options'); continue; } if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) err(`answer index out of range for "${q.q.slice(0, 40)}"`); if (!q.explain) err('question needs explain'); } },
  reflect(b) { need(b, 'prompt'); },
  practice(b) { need(b, 'title'); if (need(b, 'ref')) ref(b.ref); if (need(b, 'task')) html(b.task, 'task'); need(b, 'reveal', 'array'); },
  structure(b) { need(b, 'title'); if (need(b, 'parts', 'array')) for (const p of b.parts) { if (!p.label || !p.range) err('part needs label and range'); else ref(p.range, 'range'); } },
  layers(b) { need(b, 'title'); if (b.shape && !['rings', 'stack'].includes(b.shape)) err('shape must be rings or stack'); if (need(b, 'layers', 'array')) for (const l of b.layers) { if (!l.label) err('layer needs label'); if (l.ref) ref(l.ref, 'layer ref'); } },
  quote(b) { need(b, 'text'); },
  scene(b) { if (!SCENES.includes(b.scene)) err(`scene must be one of ${SCENES.join(', ')}`); },
  stats(b) { if (need(b, 'items', 'array')) for (const i of b.items) if (i.value == null || !i.label) err('stat needs value and label'); },
};

function validate(course, file) {
  where = file;
  if (!course || typeof course !== 'object') return err('default export must be an object');
  need(course, 'id'); need(course, 'title'); need(course, 'subtitle'); need(course, 'description');
  if (!/^[a-z0-9-]+$/.test(course.id || '')) err('id must be kebab-case');
  if (!COLORS.includes(course.color)) err(`color must be one of ${COLORS.join(', ')}`);
  if (!GLYPHS.includes(course.glyph)) err(`glyph must be one of ${GLYPHS.join(', ')}`);
  if (!LEVELS.includes(course.level)) err(`level must be one of ${LEVELS.join(', ')}`);
  need(course, 'outcomes', 'array');
  if (!need(course, 'lessons', 'array')) return;
  const ids = new Set();
  let blocks = 0, words = 0;
  for (const lesson of course.lessons) {
    where = `${file} › ${lesson.id || '?'}`;
    need(lesson, 'id'); need(lesson, 'title'); need(lesson, 'summary'); need(lesson, 'minutes', 'number');
    if (ids.has(lesson.id)) err('duplicate lesson id'); ids.add(lesson.id);
    if (!SCENES.includes(lesson.scene)) err(`scene must be one of ${SCENES.join(', ')}`);
    if (need(lesson, 'keyVerse')) ref(lesson.keyVerse, 'keyVerse');
    if (!need(lesson, 'blocks', 'array')) continue;
    const types = new Set();
    lesson.blocks.forEach((b, i) => {
      where = `${file} › ${lesson.id} › block ${i + 1} (${b && b.type})`;
      if (!b || !BLOCKS[b.type]) return err(`unknown block type "${b && b.type}"`);
      BLOCKS[b.type](b); types.add(b.type); blocks++;
      words += JSON.stringify(b).split(/\s+/).length;
    });
    where = `${file} › ${lesson.id}`;
    if (!types.has('quiz')) warn('lesson has no quiz');
    if (types.size < 5) warn(`only ${types.size} different block types — add more interactive variety`);
  }
  console.log(`  ${course.id}: ${course.lessons.length} lessons, ${blocks} blocks, ~${words} words`);
}

const only = process.argv[2];
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.js') && f !== 'index.js' && (!only || f.includes(only))) : [];
if (!files.length) { console.log('no course files found'); process.exit(1); }
for (const f of files) {
  console.log(f);
  try { validate((await import(pathToFileURL(path.join(DIR, f)).href + `?t=${Date.now()}`)).default, f); }
  catch (e) { where = f; err(`failed to load: ${e.message}`); }
}
console.log(`\n${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
