// Course catalogue. Add a course by dropping its module in this folder and listing its id here.
// The order below is the order shown in the app.
export const COURSE_IDS = [
  'whole-story',
  'emmaus',
  'ruth',
  'ancient-eyes',
  'beginnings',
  'jacob',
  'joseph',
  'exodus',
  'numbers',
  'heaven-and-earth',
  'covenant',
  'sabbath',
  'prayer',
  'psalms',
  'ecclesiastes',
  'job',
  'wisdom',
  'poets-craft',
  'read-hebrew',
  'read-greek',
  'words',
  'judges',
  'samuel',
  'david',
  'isaiah',
  'jeremiah',
  'amos',
  'promised-king',
  'advent',
  'four-portraits',
  'mark',
  'luke',
  'john',
  'sermon',
  'parables',
  'tables',
  'passion',
  'galatians',
  'ephesians',
  'philemon',
  'philippians',
  'romans',
  'hebrews',
  'james',
  'corinth',
  'peter',
  'women-acts',
  'acts',
  'daniel',
  'esther',
  'elijah',
  'jonah',
  'revelation',
  'exile-and-home',
];

const cache = new Map();
export function loadCourse(id) {
  if (!COURSE_IDS.includes(id)) return Promise.resolve(null);
  if (!cache.has(id)) {
    cache.set(id, import(`./${id}.js`).then((m) => m.default).catch((e) => { console.warn(`Course "${id}" failed to load`, e); cache.delete(id); return null; }));
  }
  return cache.get(id);
}
export async function loadAllCourses() {
  return (await Promise.all(COURSE_IDS.map(loadCourse))).filter(Boolean);
}
export function courseMinutes(course) { return course.lessons.reduce((n, l) => n + (l.minutes || 0), 0); }
