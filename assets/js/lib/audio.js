// Listening. Human narration is streamed chapter by chapter from the Berean Bible's free
// recordings (openbible.com); nothing is bundled. Where no recording matches the
// translation on screen, or the device is offline, the best voice on the device is used.

const HOST = 'https://openbible.com/audio/';
const CODES = ['Gen', 'Exo', 'Lev', 'Num', 'Deu', 'Jos', 'Jdg', 'Rut', '1Sa', '2Sa', '1Ki', '2Ki', '1Ch', '2Ch', 'Ezr', 'Neh', 'Est', 'Job', 'Psa', 'Pro', 'Ecc', 'Sng', 'Isa', 'Jer', 'Lam', 'Ezk', 'Dan', 'Hos', 'Jol', 'Amo', 'Oba', 'Jon', 'Mic', 'Nam', 'Hab', 'Zep', 'Hag', 'Zec', 'Mal',
  'Mat', 'Mrk', 'Luk', 'Jhn', 'Act', 'Rom', '1Co', '2Co', 'Gal', 'Eph', 'Php', 'Col', '1Th', '2Th', '1Ti', '2Ti', 'Tts', 'Phm', 'Heb', 'Jas', '1Pe', '2Pe', '1Jn', '2Jn', '3Jn', 'Jud', 'Rev'];

export const NARRATORS = [
  { id: 'souer', name: 'Bob Souer', tr: 'BSB', dir: 'souer', pre: 'BSB', suf: '' },
  { id: 'hays', name: 'Barry Hays', tr: 'BSB', dir: 'hays', pre: 'BSB', suf: '_H' },
  { id: 'gilbert', name: 'Jordan Gilbert', tr: 'BSB', dir: 'gilbert', pre: 'BSB', suf: '_G' },
  { id: 'kjv', name: 'King James recording', tr: 'KJV', dir: 'kjv', pre: 'KJV', suf: '' },
];
export const narratorsFor = (trId) => NARRATORS.filter((n) => n.tr === trId);
export const audioUrl = (n, b, c) => `${HOST}${n.dir}/${n.pre}_${String(b + 1).padStart(2, '0')}_${CODES[b]}_${String(c).padStart(3, '0')}${n.suf}.mp3`;

/**
 * Rough start time of every verse in a chapter recording: time is shared out by verse
 * length after a short spoken heading. Good enough to keep your place, not word-exact.
 */
export function verseMarks(verses, duration) {
  const lead = Math.min(3, duration * 0.04), tail = Math.min(1, duration * 0.01);
  const w = verses.map((t) => (t ? t.length + 14 : 0));
  const total = w.reduce((a, x) => a + x, 0) || 1;
  let acc = 0;
  return w.map((x) => { const t = lead + (acc / total) * (duration - lead - tail); acc += x; return t; });
}
export const verseAt = (marks, t) => { let i = 0; while (i + 1 < marks.length && marks[i + 1] <= t) i++; return i + 1; };

// ---------------------------------------------------------------- device voices
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|pipe|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grand(ma|pa)|reed|rocko|sandy|shelley|fred|junior|kathy|ralph|espeak/i;
function score(v) {
  const n = v.name; let s = 0;
  if (/natural|neural/i.test(n)) s += 100;
  if (/premium/i.test(n)) s += 90;
  if (/enhanced/i.test(n)) s += 80;
  if (/siri/i.test(n)) s += 70;
  if (/google/i.test(n)) s += 45;
  if (/\b(ava|zoe|evan|nathan|allison|tom|serena|jamie|aria|jenny|guy)\b/i.test(n)) s += 30;
  if (/\b(samantha|daniel|karen|moira|alex)\b/i.test(n)) s += 20;
  if (/^en[-_]US/i.test(v.lang)) s += 6; else if (/^en[-_]GB/i.test(v.lang)) s += 4;
  if (NOVELTY.test(n)) s -= 200;
  return s;
}
/** English voices on this device, most natural first. */
export function deviceVoices() {
  const all = window.speechSynthesis?.getVoices?.() || [];
  return all.filter((v) => /^en/i.test(v.lang)).map((v) => ({ v, s: score(v) })).sort((a, z) => z.s - a.s).map((x) => x.v);
}
export function pickVoice(uri) {
  const list = deviceVoices();
  return list.find((v) => v.voiceURI === uri) || list[0] || null;
}
export const voiceLabel = (v) => v.name.replace(/\s*\((?:English|Enhanced|Premium)[^)]*\)/gi, (m) => (/enhanced|premium/i.test(m) ? m : '')).replace(/^Microsoft |^Google /, '').replace(/ Online \(Natural\).*$/, ' (Natural)').trim();
export const fmtTime = (s) => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
