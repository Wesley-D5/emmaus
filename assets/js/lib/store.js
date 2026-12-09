// Local, private persistence. Everything lives in this browser's localStorage.
const KEY = 'emmaus:v1';

const DEFAULTS = {
  settings: {
    theme: 'dark',            // dark | light | auto
    translation: 'BSB',
    parallel: '',             // second translation id or ''
    fontSize: 19,
    layout: 'paragraph',      // paragraph | lines
    verseNumbers: true,
    reduceMotion: false,
    panelOpen: true,
    speechRate: 1,
    listenWith: 'human',      // human | device
    narrator: 'souer',        // recorded reader (see lib/audio.js)
    voice: '',                // device voice URI, '' = best available
    narratorBy: {},           // chosen recording per translation (other than the BSB): { KJV: 'lv-kjv' }
    own: {},                  // Bibles added from the reader's own files: id -> { name, verses, t, file }
    canonOrder: 'english',    // english | tanak
    accent: 'gold',           // highlight color of the whole app: gold | ember | rose | violet | lapis | teal | olive | sky | coral | magenta
    aiEndpoint: '',           // OpenAI-compatible server for Ask Emmaus, '' = discover automatically
    aiModel: '',              // chosen chat model id, '' = best available
  },
  highlights: {},             // gv -> color
  notes: {},                  // gv -> { text, t }
  bookmarks: {},              // gv -> t
  read: {},                   // "b.c" -> t
  history: [],                // [{ b, c, t }]
  courses: {},                // courseId -> { done: {lessonId: t}, quiz: {lessonId: [score,total]}, last: lessonId }
  reflections: {},            // key -> text
  docs: {},                   // notebook pages: id -> { title, body, verses: [{ g, n, text? }], t, created }
  plans: {},                  // planId -> { start, done: {dayIndex: t} }
  memory: [],                 // memorization cards: [{ id, ref: {b,c,v,ce,ve}, text, tr, box, due, reps, t }]
  aiChats: {},               // chatId -> { title, t, msgs: [{ role, content, t }] }
  aiPlans: {},               // planId -> { title, text, glyph, days: [[{b,c,n}]], t }   (built by Ask Emmaus)
  streak: { last: '', n: 0 },
};

function load() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { saved = {}; }
  const s = structuredClone(DEFAULTS);
  for (const k of Object.keys(s)) {
    if (saved[k] == null) continue;
    s[k] = Array.isArray(s[k]) ? saved[k] : typeof s[k] === 'object' ? { ...s[k], ...saved[k] } : saved[k];
  }
  return s;
}

export const state = load();
export const settings = state.settings;

let timer = 0;
export function save() {
  clearTimeout(timer);
  timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } }, 150);
}
window.addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } });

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
const today = () => new Date().toISOString().slice(0, 10);
function touchStreak() {
  const d = today();
  if (state.streak.last === d) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  state.streak = { last: d, n: state.streak.last === y ? state.streak.n + 1 : 1 };
}
export function pushHistory(b, c) {
  state.history = [{ b, c, t: Date.now() }, ...state.history.filter((x) => !(x.b === b && x.c === c))].slice(0, 30);
  save();
}
export function markRead(b, c) {
  const k = `${b}.${c}`;
  if (state.read[k]) return false;
  state.read[k] = Date.now();
  touchStreak(); save(); emit('read');
  return true;
}
export const isRead = (b, c) => !!state.read[`${b}.${c}`];
export function bookReadCount(b, chapters) {
  let n = 0;
  for (let c = 1; c <= chapters; c++) if (state.read[`${b}.${c}`]) n++;
  return n;
}
export const lastRead = () => state.history[0] || null;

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
export function visitLesson(courseId, lessonId) { course(courseId).last = lessonId; save(); }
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
export function startPlan(id) { state.plans[id] = { start: today(), done: {} }; save(); emit('plans'); }
export function leavePlan(id) { delete state.plans[id]; save(); emit('plans'); }
export function togglePlanDay(id, i) {
  const p = state.plans[id]; if (!p) return;
  if (p.done[i]) delete p.done[i]; else { p.done[i] = Date.now(); touchStreak(); }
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

// ---- Ask Emmaus chats and AI-built reading plans -----------------------------------
export const chatList = () => Object.entries(state.aiChats).map(([id, c]) => ({ id, ...c })).sort((a, z) => (z.t || 0) - (a.t || 0));
export function saveChat(id, title, msgs) {
  state.aiChats[id] = { title: title || 'Chat', t: Date.now(), msgs };
  const ids = Object.keys(state.aiChats).sort((a, z) => (state.aiChats[z].t || 0) - (state.aiChats[a].t || 0));
  for (const old of ids.slice(30)) delete state.aiChats[old];   // keep the 30 most recent
  save(); emit('ai');
}
export function deleteChat(id) { delete state.aiChats[id]; save(); emit('ai'); }
export function chatMsgs(id) { return state.aiChats[id]?.msgs || null; }

export const aiPlanList = () => Object.entries(state.aiPlans).map(([id, p]) => ({ id, ...p })).sort((a, z) => (z.t || 0) - (a.t || 0));
export function saveAiPlan(plan) {
  state.aiPlans[plan.id] = { ...plan, t: Date.now() };
  const ids = Object.keys(state.aiPlans).sort((a, z) => (state.aiPlans[z].t || 0) - (state.aiPlans[a].t || 0));
  for (const old of ids.slice(12)) delete state.aiPlans[old];
  save(); emit('ai');
}
export function deleteAiPlan(id) { delete state.aiPlans[id]; delete state.plans[id]; save(); emit('ai'); }

/** Count a study session toward the daily streak (reviewing cards, finishing an AI plan day). */
export function studyStreak() { touchStreak(); save(); }

// ---- backup -----------------------------------------------------------------
export function exportData() {
  const copy = structuredClone(state);
  return JSON.stringify({ app: 'emmaus', version: 1, exported: new Date().toISOString(), data: copy }, null, 2);
}
export function importData(json) {
  const parsed = JSON.parse(json);
  const data = parsed?.data;
  if (parsed?.app !== 'emmaus' || !data || typeof data !== 'object') throw new Error('This is not an Emmaus backup file.');
  for (const k of Object.keys(DEFAULTS)) {
    if (k === 'settings' || data[k] == null) continue;
    state[k] = Array.isArray(DEFAULTS[k]) ? data[k] : { ...state[k], ...data[k] };
  }
  save(); emit('marks'); emit('courses'); emit('read'); emit('plans'); emit('docs');
}
export function wipe() {
  const fresh = structuredClone(DEFAULTS);
  fresh.settings = settings;                       // keep the same settings object (and its values)
  Object.assign(state, fresh);
  save(); emit('marks'); emit('courses'); emit('read'); emit('plans'); emit('docs');
}
