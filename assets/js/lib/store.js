// Local notes, progress and reading preferences. Audio files have their own storage.
import {combineBackup} from './backup.js';
const KEY = 'emmaus:v1';
export const POSITION_KEY='emmaus:audio:v2';
export function readPositions(){
  try{const values=JSON.parse(localStorage.getItem(POSITION_KEY));return Array.isArray(values)?values:[]}
  catch{return []}
}

const DEFAULTS = {
  settings: {
    theme: 'dark',            // dark | light | auto
    translation: 'BSB',
    parallel: '',             // second translation id or ''
    fontSize: 19,
    readerFace: 'book', readWeight: 370, readHeight: 1.78, readSpacing: 0,
    readWidth: 96, readColumns: 'auto', readPaper: 'auto', scaleText: true,
    verseSeek: true, verseScene: 'cinema', verseAlign: 'start', verseShade: 53, verseTone: 'gold',
    guideWords: true, compactBars: true, readerFocus: false, readGuide: false, readerArt: true, studyWidth: 0,
    audioFollow: true, audioContinue: true, lessonContinue: false, lessonPause: false, lessonCare: 'pause',
    lessonSpeed: 1, lessonVoice: 'olive',
    galleryFollow: true, galleryPause: false, galleryContinue: false,
    layout: 'paragraph',      // paragraph | lines
    verseNumbers: true,
    reduceMotion: false, artStrength: 'natural', shootingStars: true,
    panelOpen: true,
    speechRate: 1,
    listenWith: 'human',      // human | device
    narrator: 'souer',        // recorded reader (see lib/audio.js)
    voice: '',                // device voice URI, '' = best available
    narratorBy: {},           // preferred narrator by translation
    canonOrder: 'english',    // english | tanak
    accent: 'gold',           // highlight color of the whole app: gold | ember | rose | violet | lapis | teal | olive | sky | coral | magenta
  },
  excerpts: {},              // exact text ranges, scoped to the edition or lesson
  highlights: {},             // gv -> color
  notes: {},                  // gv -> { text, t }
  bookmarks: {},              // gv -> t
  practice: {rounds:{}, review:{}, best:{}},
  mapRounds:{},               // journey id -> saved map practice and best first-try score
  discoveries: {},          // book.chapter -> time of a completed close reading
  read: {},                   // "b.c" -> t
  history: [],                // [{ b, c, t }]
  guide: {topics:[],t:0},   // interests selected in Start here
  courses: {},                // courseId -> { done: {lessonId: t}, quiz: {lessonId: [score,total]}, last: lessonId }
  vocabulary:{},              // exact entry id -> saved time & recall history
  playlists:{},               // personal, ordered scripture references
  listeningSets:{},           // current selection and finished items per set
  performances: {},          // scene -> {key,part,at,t,finished,done}
  melodies: {},               // activity -> {notes: [[string,ms]], t}
  reflections: {},            // key -> text
  docs: {},                   // notebook pages: id -> { title, body, verses: [{ g, n, text? }], t, created }
  customPlans:{},             // book ranges and the number of daily readings
  plans: {},                  // planId -> { start, done: {dayIndex: t} }
  memory: [],                 // memorization cards: [{ id, ref: {b,c,v,ce,ve}, text, tr, box, due, reps, t }]
  streak: { last: '', n: 0 },
};

let lastStored,studyHooks;
function load() {
  let saved = {};
  try { lastStored=localStorage.getItem(KEY);saved = JSON.parse(lastStored || '{}') || {}; } catch { saved = {}; }
  const s = structuredClone(DEFAULTS);
  for (const k of Object.keys(s)) {
    if (saved[k] == null) continue;
    s[k] = Array.isArray(s[k]) ? saved[k] : typeof s[k] === 'object' ? { ...s[k], ...saved[k] } : saved[k];
  }
  return s;
}

export const state = load();
export const settings = state.settings;

let timer=0,storageWarning=false;
function flush(){
  clearTimeout(timer);timer=0;
  try{
    studyHooks?.reconcile(lastStored,localStorage.getItem(KEY));
    const value=JSON.stringify(state);
    localStorage.setItem(KEY,value);
    lastStored=value;
    storageWarning=false;
    studyHooks?.changed();
  }catch{
    if(!storageWarning)emit('storage-failed');
    storageWarning=true;
  }
}
export function save(){
  clearTimeout(timer);
  timer=setTimeout(flush,150);
}
// A read-only tab must never rewrite newer notes when it closes.
window.addEventListener('pagehide',()=>{if(timer||storageWarning)flush()});
window.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)flush()});

const subs = new Map();
export function subscribe(topic, fn) {
  if (!subs.has(topic)) subs.set(topic, new Set());
  subs.get(topic).add(fn);
  return () => subs.get(topic).delete(fn);
}
export function emit(topic, detail) {
  for (const fn of subs.get(topic) || []) fn(detail);
  for (const fn of subs.get('*') || []) fn(topic, detail);
}

export function setSetting(key, value) {
  settings[key] = value;
  save();
  emit('settings', key);
}

// ---- highlights / notes / bookmarks ----------------------------------------
export const HL_COLORS = ['gold', 'rose', 'teal', 'lapis', 'violet'];
export function setExcerpt(id,value) {
  if(value)state.excerpts[id]=value;
  else delete state.excerpts[id];
  save();emit('excerpts');
}
export function setHighlight(g, color) {
  if (color) state.highlights[g] = color; else delete state.highlights[g];
  save(); emit('marks');
}
export function setNote(g, text) {
  const t = (text || '').trim();
  if (t) state.notes[g] = { text: t, t: Date.now() }; else delete state.notes[g];
  save(); emit('marks');
}
export function toggleBookmark(g) {
  if (state.bookmarks[g]) delete state.bookmarks[g]; else state.bookmarks[g] = Date.now();
  save(); emit('marks');
  return !!state.bookmarks[g];
}

// ---- reading ----------------------------------------------------------------
// Use the reader’s local calendar, including days with a DST change.
export const localDate=(offset=0)=>{
  const date=new Date();
  date.setDate(date.getDate()+offset);
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
};
const today=()=>localDate();
function touchStreak() {
  const d = today();
  if (state.streak.last === d) return;
  const y = localDate(-1);
  state.streak = { last: d, n: state.streak.last === y ? state.streak.n + 1 : 1 };
}
export function pushHistory(b, c) {
  state.history = [{ b, c, t: Date.now() }, ...state.history.filter((x) => !(x.b === b && x.c === c))].slice(0, 30);
  save();
}
export function markRead(b, c) {
  const k = `${b}.${c}`;
  let any=false;
  for(const p of Object.values(state.plans)){
    if(p.seen&&!p.seen[k]){p.seen[k]=Date.now();any=true;}
  }
  if(any){save();emit('plans');}
  if (state.read[k]) return false;
  state.read[k] = Date.now();
  touchStreak(); save(); emit('read');
  return true;
}
export function unmarkRead(b,c) {
  delete state.read[b+'.'+c]; save(); emit('read');
}
export function rememberDiscovery(b,c) {
  state.discoveries[b+'.'+c]=Date.now();
  studyStreak(); emit('discovery');
}
export const isRead = (b, c) => !!state.read[`${b}.${c}`];
export function bookReadCount(b, chapters) {
  let n = 0;
  for (let c = 1; c <= chapters; c++) if (state.read[`${b}.${c}`]) n++;
  return n;
}
export const lastRead = () => state.history[0] || null;

// Keep one local bookmark for Continue reading. Unlike the temporary
// navigation hand-off, it never stores selections, text or pixel offsets.
// A separate key means scrolling cannot overwrite notes from another tab.
const LOCATION_KEY='emmaus:reading-location:v1';
export function rememberedVerse(last=lastRead()){
  if(!last)return null;
  try{
    const p=JSON.parse(localStorage.getItem(LOCATION_KEY));
    if(p?.b!==last.b||p?.c!==last.c||p?.visit!==last.t||
       !Number.isInteger(p.v)||p.v<1||p.v>300||typeof p.tr!=='string')return null;
    return p;
  }catch{return null}
}
export function rememberVerse(b,c,v,tr){
  const last=lastRead();
  if(last?.b!==b||last?.c!==c||!Number.isInteger(v)||v<1)return;
  try{
    const old=rememberedVerse(last);
    if(old?.v===v&&old.tr===tr)return;
    localStorage.setItem(LOCATION_KEY,JSON.stringify({b,c,v,tr,visit:last.t}));
  }catch{/* Volatile in private browsing. */}
}

// ---- courses ----------------------------------------------------------------
function course(id) { return (state.courses[id] ||= { done: {}, quiz: {}, last: '' }); }
export function lessonDone(courseId, lessonId) { return !!state.courses[courseId]?.done?.[lessonId]; }
export function completeLesson(courseId, lessonId) {
  const c = course(courseId);
  const first = !c.done[lessonId];
  c.done[lessonId] = c.done[lessonId] || Date.now();
  touchStreak(); save(); emit('courses');
  return first;
}
export function visitLesson(courseId, lessonId) {
  const c=course(courseId);c.last=lessonId;c.t=Date.now();save();
}
export function savePlace(courseId,lessonId,block) {
  const c=course(courseId);
  (c.place ||= {})[lessonId]=block;c.t=Date.now();save();
}
export function saveCourse(id) {
  const c=course(id);c.pinned=!c.pinned;
  save();emit('courses');
  return c.pinned;
}
export function saveQuiz(courseId, lessonId, score, total) { course(courseId).quiz[lessonId] = [score, total]; save(); }
export function courseProgress(c) {
  const done = c.lessons.filter((l) => lessonDone(c.id, l.id)).length;
  return { done, total: c.lessons.length, pct: c.lessons.length ? Math.round((done / c.lessons.length) * 100) : 0, last: state.courses[c.id]?.last || '' };
}
export function setReflection(key, text) {
  if ((text || '').trim()) state.reflections[key] = text; else delete state.reflections[key];
  save();
}

// ---- notebook: your own notes, each with any verses you attach -----------------
const newDocId = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const docList = () => Object.entries(state.docs).map(([id, d]) => ({ id, ...d })).sort((a, z) => (z.t || 0) - (a.t || 0));
export function createDoc(title = '', verses = []) {
  const id = newDocId(), now = Date.now();
  state.docs[id] = { title: title.trim(), body: '', verses: [...new Set(verses)], t: now, created: now };
  save(); emit('docs');
  return id;
}
/** silent: skip the change event (used while typing, so the editor is not redrawn under the cursor). */
export function updateDoc(id, patch, silent = false) {
  const d = state.docs[id];
  if (!d) return;
  Object.assign(d, patch, { t: Date.now() });
  save();
  if (!silent) emit('docs', id);
}
export function deleteDoc(id) { delete state.docs[id]; save(); emit('docs'); }
/** Attach verses (global verse numbers) to a note. Returns how many were new. */
export function addToDoc(id, gs) {
  const d = state.docs[id];
  if (!d) return 0;
  let n = 0;
  for (const g of gs) if (!d.verses.includes(g)) { d.verses.push(g); n++; }
  d.t = Date.now(); save(); emit('docs', id);
  return n;
}
export function removeFromDoc(id, gs) {
  const d = state.docs[id];
  if (!d) return;
  const drop = new Set(gs);
  d.verses = d.verses.filter((g) => !drop.has(g));
  d.t = Date.now(); save(); emit('docs', id);
}

// ---- plans ------------------------------------------------------------------
export function planState(id) { return state.plans[id] || null; }
export function startPlan(id,prior=false) {
  if(state.plans[id])return;
  state.plans[id]={start:today(),t:Date.now(),done:{},seen:prior?{...state.read}:{},manual:{}};
  save();emit('plans');
}
export function leavePlan(id) { delete state.plans[id]; save(); emit('plans'); }
export function togglePlanDay(id, i) {
  const p = state.plans[id]; if (!p) return;
  p.manual??={};
  p.t=Date.now();
  if(p.done[i]){delete p.done[i];p.manual[i]=p.t;}
  else {p.done[i]=p.t;delete p.manual[i];touchStreak();}
  save(); emit('plans');
}

// ---- memory cards (spaced repetition) ---------------------------------------------
// A card is one verse or verse-range. `box` is 0..5; `due` is a millisecond timestamp.
const BOX_DAYS = [0, 1, 3, 7, 16, 35];
const refKey = (r) => `${r.b}.${r.c}.${r.v}${r.ce && r.ce !== r.c ? `-${r.ce}` : ''}${r.ve && r.ve !== r.v ? `.${r.ve}` : ''}`;
export const memoryKey = refKey;
export const memoryList = () => state.memory;
export function addMemoryCard({ ref, text, tr }) {
  const key = refKey(ref);
  if (state.memory.some((m) => memoryKey(m.ref) === key)) return 0;
  state.memory.push({ id: `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, ref: { ...ref }, text: text || '', tr: tr || '', box: 0, due: 0, reps: 0, t: Date.now() });
  save(); emit('memory');
  return 1;
}
export function removeMemoryCard(id) {
  const i = state.memory.findIndex((m) => m.id === id);
  if (i < 0) return;
  state.memory.splice(i, 1);
  save(); emit('memory');
}
/** Grade a card: 'again' | 'good' | 'easy'. Returns the new due date. */
export function gradeMemory(id, grade) {
  const m = state.memory.find((x) => x.id === id);
  if (!m) return 0;
  m.reps = (m.reps || 0) + 1;
  if (grade === 'again') m.box = 0;
  else if (grade === 'easy') m.box = Math.min(5, m.box + 2);
  else m.box = Math.min(5, m.box + 1);
  const days = BOX_DAYS[m.box];
  m.due = grade === 'again' ? Date.now() : Date.now() + days * 864e5;
  touchStreak(); save(); emit('memory');
  return m.due;
}
export const memoryDue = () => state.memory.filter((m) => (m.due || 0) <= Date.now());
export function memoryStats() {
  const all = state.memory;
  const due = all.filter((m) => (m.due || 0) <= Date.now()).length;
  const learned = all.filter((m) => m.box >= 4).length;
  return { total: all.length, due, learned };
}

export function keepWord(id,keep=!state.vocabulary[id]){
  if(!/^[HG]\d{4,5}[A-Za-z]?$/.test(id))return false;
  if(keep)state.vocabulary[id]??={t:Date.now(),box:0,reps:0,due:0};
  else delete state.vocabulary[id];
  save();emit('vocabulary');
  return !!keep;
}
export function gradeWord(id,grade){
  const item=state.vocabulary[id];
  if(!item)return;
  item.t=Date.now();item.reps++;
  item.box=grade==='again'?0:Math.min(5,item.box+(grade==='easy'?2:1));
  item.due=item.t+BOX_DAYS[item.box]*864e5;
  touchStreak();save();emit('vocabulary');
  return item.due;
}

/** Count a study session toward the daily streak (reviewing cards, finishing a plan day). */
export function studyStreak() { touchStreak(); save(); }

// ---- backup -----------------------------------------------------------------
export function exportData() {
  return JSON.stringify({app:'emmaus',version:2,exported:new Date().toISOString(),data:state,listening:readPositions()},null,2);
}
function install(next,positions){
  const old=localStorage.getItem(POSITION_KEY);
  try{
    if(positions.length)localStorage.setItem(POSITION_KEY,JSON.stringify(positions));
    else localStorage.removeItem(POSITION_KEY);
    const value=JSON.stringify({...next,settings});
    localStorage.setItem(KEY,value);lastStored=value;storageWarning=false;
  }catch{
    try{
      if(old===null)localStorage.removeItem(POSITION_KEY);
      else localStorage.setItem(POSITION_KEY,old);
    }catch{}
    throw new Error('Storage is unavailable or full. Free some space before trying again.');
  }
  clearTimeout(timer);timer=0;
  Object.assign(state,next,{settings});
  for(const topic of ['marks','excerpts','courses','read','plans','docs','memory','practice','vocabulary'])emit(topic);
}
export function importData(json) {
  const {out,listening,copies}=combineBackup(json,state,readPositions(),refKey);
  install(out,listening);
  studyHooks?.changed();
  return copies?'Restored. Alternate versions in My notes · '+copies:'Backup restored';
}
export function wipe() {
  try{localStorage.removeItem(LOCATION_KEY)}catch{}
  studyHooks?.disconnect();
  install({...structuredClone(DEFAULTS),settings},[]);
}
// Device preferences and recordings are intentionally outside the synced file.
export const studyDefaults=()=>{const s=structuredClone(DEFAULTS);delete s.settings;return s};
export function studyHooksFor(hooks){studyHooks=hooks}
export function studyCopy(){
  if(timer||storageWarning||studyHooks&&lastStored!==localStorage.getItem(KEY))flush();
  if(storageWarning)throw Error('This browser could not save your study data. Check your available space.');
  const {settings:ignore,...data}=state;
  return {data:JSON.parse(JSON.stringify(data)),listening:readPositions()};
}
export function acceptRemote({data,listening}){
  install(data,listening);
  emit('synced');
}
