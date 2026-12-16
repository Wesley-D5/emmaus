#!/usr/bin/env node
// Validates course modules against the schema in tools/COURSES.md.
//   node tools/validate-courses.mjs            validate every course
//   node tools/validate-courses.mjs jonah      validate one course by id / filename
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {byImage} from '../assets/js/lib/folio.js';
import {ensemble} from '../assets/js/content/ensemble.js';
import {JOURNEYS} from '../assets/js/content/atlas/journeys.js';
import { BOOKS,parseRef } from '../assets/js/lib/ref.js';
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

const validArt=key=>typeof key==='string'&&(/^[a-z0-9-]+$/.test(key)||Object.hasOwn(byImage,key))&&fs.existsSync(path.join(ROOT,'assets/art',key+'.webp'));
const BLOCKS = {
  arrange(b) {
    need(b,'title');need(b,'task');
    if(need(b,'items','array')){
      if(b.items.length<3||b.items.length>8)err('An arrangement needs 3 to 8 events');
      for(const row of b.items){need(row,'title');if(need(row,'ref'))ref(row.ref);need(row,'text');}
    }
  },
  evidence(b){
    need(b,'title');need(b,'task');need(b,'note');
    if(need(b,'ref')&&ref(b.ref)&&!passageText(b.ref))err('No text to check claims against');
    if(need(b,'claims','array')){
      if(b.claims.length<3||b.claims.length>6)err('Write 3–6 claims');
      const key=new Set();
      for(const e of b.claims){
        need(e,'claim');need(e,'reason');
        if(!['stated','open','out'].includes(e.answer))err('Use stated, open or out');
        key.add(e.answer);
      }
      if(key.size!==3)err('Include a clear example of each verdict');
    }
  },
  decision(b){
    need(b,'title');need(b,'task');
    if(need(b,'options','array')){
      if(b.options.length<2)err('Include at least two readings');
      for(const o of b.options){need(o,'title');need(o,'note');if(need(o,'ref'))ref(o.ref);}
    }
  },
  observe(b){
    need(b,'title');need(b,'task');
    if(!need(b,'ref')||!ref(b.ref))return;
    const t=passageText(b.ref).toLowerCase();
    const selected=[];
    if(need(b,'targets','array'))for(const e of b.targets){
      if(!need(e,'phrase')||!need(e,'note'))continue;
      const query=e.phrase.toLowerCase();
      let start=0,hits=0;
      while((start=t.indexOf(query,start))!==-1){
        const end=start+query.length;
        if(!/\p{L}/u.test(t[start-1]||'')&&!/\p{L}/u.test(t[end]||'')){
          if(selected.some(([a,z])=>a<end&&z>start))err('Overlapping observations '+e.phrase);
          selected.push([start,end]);hits++;
        }
        start=end;
      }
      if(!hits)err('Observation needs an exact BSB phrase '+e.phrase);
    }
  },
  voices(b){
    for(const key of ['title','scene','ref','role','task','note'])need(b,key);
    const s=ensemble.find(e=>e.id===b.scene);
    if(!s||!s.cast.some(p=>p.name===b.role))err('Unknown part '+b.role+' for '+b.scene);
    if(s?.ref!==b.ref)err('The workshop and its scene must reference the same passage');
    ref(b.ref);
  },
  journey(b){
    need(b,'title');need(b,'task');
    const j=JOURNEYS.find(j=>j.id===b.route);
    if(!j||!j.stops[b.step||0])err('Unknown atlas journey or stop '+b.route);
  },
  seasons(b){
    for(const key of ['title','task','note'])need(b,key);
    if(b.ref!=='Ecclesiastes 3:2–8')err('The seasons dial uses Ecclesiastes 3:2–8');
    if(!need(b,'pairs','array'))return;
    if(b.pairs.length!==14||new Set(b.pairs.map(row=>row[1])).size!==14)err('Provide fourteen distinct pairs');
    for(const [i,[left,right,prompt]] of b.pairs.entries()){
      if(!left||!right||!prompt)err('Include both halves and a reading question for pair '+(i+1));
      const source=passageText('Ecclesiastes 3:'+(2+Math.floor(i/2)));
      inText('a time '+left+' and a time '+right,source,'seasons');
    }
  },
  deed(b){
    for(const key of ['title','task','note'])need(b,key);
    if(b.ref!=='Jeremiah 32:9–14')err('The scale follows Jeremiah 32:9–14');
    inText('seventeen shekels',passageText(b.ref),'transaction');
  },
  ledger(b){
    for(const key of ['title','task','note'])need(b,key);
    if(b.ref!=='Luke 16:5–7')err('The two bills exercise uses Luke 16:5–7');
  },
  measure(b){
    for(const key of ['title','task','note'])need(b,key);
    if(need(b,'ref'))ref(b.ref);
  },
  lyre(b){
    need(b,'title');need(b,'task');need(b,'note');
    if(need(b,'ref'))ref(b.ref);
    if(!/^[1-6](?:[1-6]|-(?=[1-6])){2,19}$/.test(b.pattern)||b.pattern.replace(/-/g,'').length<3)
      err('A refrain needs 3 to 20 notes on strings 1–6 with optional dashes for rests');
  },
  trace(b){
    for(const key of ['title','task','note','strong','ref'])need(b,key);
    if(!strongs.has(b.strong))err('Unknown entry '+b.strong);
    const r=ref(b.ref);
    if(!r||!r.v||r.c!==r.ce||r.ve-r.v>4){err('Choose 1 to 5 verses in one chapter');return}
    const book=JSON.parse(fs.readFileSync(path.join(ROOT,'data/orig/'+BOOKS[r.b].id+'.json'),'utf8'));
    const words=book[r.c-1].slice(r.v-1,r.ve).flat().filter(w=>!w[5]);
    if(!words.some(w=>w[3]===b.strong))err('No occurrences of '+b.strong+' in '+b.ref);
    if(words.length>60)warn('Consider a shorter passage for the word activity');
  },
  gallery(b){
    need(b,'title');need(b,'caption');need(b,'alt');
    if(!validArt(b.art))err('Unknown painting '+b.art);
    if(need(b,'spots','array'))for(const s of b.spots){
      if(![s.x,s.y].every(n=>Number.isFinite(n)&&n>=4&&n<=96))err('Markers must be on the artwork');
      need(s,'title');need(s,'note');if(s.ref)ref(s.ref);
    }
  },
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
  if(course.art&&!validArt(course.art))err('Unknown cover art '+course.art);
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
    if(lesson.art&&!validArt(lesson.art))err('Unknown art '+lesson.art);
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
    const discussion = course.care?.[lesson.id] && types.has('reflect') && types.has('evidence');
    if (!types.has('quiz') && !discussion) warn('lesson has no quiz');
    if (types.size < 5) warn(`only ${types.size} different block types — add more interactive variety`);
  }
  for(const [id,note] of Object.entries(course.care||{})){
    if(!ids.has(id)||typeof note!=='string'||!note.trim())err('Invalid content note '+id);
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
