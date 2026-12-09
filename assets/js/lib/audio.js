// Listening. Nothing is bundled: every recording is streamed, chapter by chapter, from where its
// owner publishes it.
//   BSB   – the Berean Bible's own narrators (openbible.com, CC0)
//   KJV / ASV / YLT – LibriVox volunteer readings (archive.org, public domain) for the books that have one
// Translations generated on this machine (data/audio/<TR>/) are offered too, once tools/tts_bible.py
// has written their index.json — see registerLocalAudio below.
// Other translations have no free recording that may be played inside another app. For those a
// narrator reads the BSB while you follow along, and the menu links to the publisher's own free player.
// Offline, or when the reader prefers it, the best voice on the device reads the text on screen.
import { BOOKS } from './books.js';
import { LIBRIVOX } from './audio-lv.js';

const HOST = 'https://openbible.com/audio/';
const CODES = ['Gen', 'Exo', 'Lev', 'Num', 'Deu', 'Jos', 'Jdg', 'Rut', '1Sa', '2Sa', '1Ki', '2Ki', '1Ch', '2Ch', 'Ezr', 'Neh', 'Est', 'Job', 'Psa', 'Pro', 'Ecc', 'Sng', 'Isa', 'Jer', 'Lam', 'Ezk', 'Dan', 'Hos', 'Jol', 'Amo', 'Oba', 'Jon', 'Mic', 'Nam', 'Hab', 'Zep', 'Hag', 'Zec', 'Mal',
  'Mat', 'Mrk', 'Luk', 'Jhn', 'Act', 'Rom', '1Co', '2Co', 'Gal', 'Eph', 'Php', 'Col', '1Th', '2Th', '1Ti', '2Ti', 'Tts', 'Phm', 'Heb', 'Jas', '1Pe', '2Pe', '1Jn', '2Jn', '3Jn', 'Jud', 'Rev'];
const openbible = (dir, pre, suf) => (b, c) => `${HOST}${dir}/${pre}_${String(b + 1).padStart(2, '0')}_${CODES[b]}_${String(c).padStart(3, '0')}${suf}.mp3`;
const librivox = (tr) => (b, c) => {
  const [item, files] = LIBRIVOX[tr][b];
  const file = Array.isArray(files) ? files[c - 1] : files.replace(/\{(\d)\}/, (_, w) => String(c).padStart(+w, '0'));
  return `https://archive.org/download/${item}/${file}`;
};
/**
 * kind 'human' = a known person reading. kind 'other' = a recording whose maker does not say.
 * has(b)       = the recording covers that book (omitted: all of them).
 */
export const NARRATORS = [
  { id: 'souer', name: 'Bob Souer', tr: 'BSB', kind: 'human', note: 'Recorded reading · public domain', url: openbible('souer', 'BSB', '') },
  { id: 'hays', name: 'Barry Hays', tr: 'BSB', kind: 'human', note: 'Recorded reading · public domain', url: openbible('hays', 'BSB', '_H') },
  { id: 'gilbert', name: 'Jordan Gilbert', tr: 'BSB', kind: 'human', note: 'Recorded reading · public domain', url: openbible('gilbert', 'BSB', '_G') },
  { id: 'lv-kjv', name: 'LibriVox volunteer', tr: 'KJV', kind: 'human', note: 'A person reading the KJV · public domain · archive.org', has: (b) => !!LIBRIVOX.KJV[b], url: librivox('KJV') },
  { id: 'kjv', name: 'King James recording', tr: 'KJV', kind: 'other', note: 'From openbible.com, which does not say who or what the voice is', url: openbible('kjv', 'KJV', '') },
  { id: 'lv-asv', name: 'LibriVox volunteer', tr: 'ASV', kind: 'human', note: 'A person reading the ASV · public domain · archive.org', has: (b) => !!LIBRIVOX.ASV[b], url: librivox('ASV') },
  { id: 'lv-ylt', name: 'LibriVox volunteer', tr: 'YLT', kind: 'human', note: 'A person reading Young’s Literal · public domain · archive.org', has: (b) => !!LIBRIVOX.YLT[b], url: librivox('YLT') },
];
/** Recordings of this translation that cover this book. */
export const narratorsFor = (trId, b = 0) => NARRATORS.filter((n) => n.tr === trId && (!n.has || n.has(b)));

// ---------------------------------------------------------------- locally generated audio
// A translation whose audio was generated on this machine keeps its index at data/audio/<TR>/index.json.
// When that file answers, the generated reading joins the narrator list like any other recording, and
// its chapters are fetched (and cached by the service worker) one chapter at a time, on demand.
const LOCAL_REG = {};
export function registerLocalAudio(trId) {
  if (!trId || LOCAL_REG[trId]) return;
  LOCAL_REG[trId] = fetch(`data/audio/${trId}/index.json`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((idx) => {
      if (!idx || !idx.books) throw new Error('no local audio');
      const id = `local-${trId}`;
      if (!NARRATORS.some((n) => n.id === id)) {
        NARRATORS.push({
          id, name: `Local voice · ${idx.voice || 'Kokoro'}`, tr: trId, kind: 'local',
          note: 'Generated on this device with Kokoro-82M · no free human recording of this translation exists',
          url: (b, c) => `data/audio/${trId}/${BOOKS[b].id}-${c}.m4a`,
        });
      }
    })
    .catch(() => { delete LOCAL_REG[trId]; });   // not generated yet: try again next time the menu opens
}
/** Narrators who can stand in when a translation has no recording of its own: they read the BSB. */
export const standIns = () => NARRATORS.filter((n) => n.tr === 'BSB');
export const audioUrl = (n, b, c) => n.url(b, c);

// ---------------------------------------------------------------- the publishers' own free players
// Copyrighted recordings are not streamed here. These open the right chapter on the owner's site.
const BG = ['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs', '2Kgs', '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov', 'Eccl', 'Song', 'Isa', 'Jer', 'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal',
  'Matt', 'Mark', 'Luke', 'John', 'Acts', 'Rom', '1Cor', '2Cor', 'Gal', 'Eph', 'Phil', 'Col', '1Thess', '2Thess', '1Tim', '2Tim', 'Titus', 'Phlm', 'Heb', 'Jas', '1Pet', '2Pet', '1John', '2John', '3John', 'Jude', 'Rev'];
const gateway = (path, by) => ({ site: 'Bible Gateway', by, href: (b, c) => `https://www.biblegateway.com/audio/${path}/${BG[b]}.${c}` });
const youversion = (id, code, by) => ({ site: 'YouVersion', by, href: (b, c) => `https://www.bible.com/audio-bible/${id}/${BOOKS[b].id.toUpperCase()}.${c}.${code}` });
const OFFICIAL = {
  NIV: [gateway('mclean/niv', 'Max McLean'), youversion(111, 'NIV', 'Max McLean')],
  CSB: [gateway('audio/csb', 'Jon Mohr'), youversion(1713, 'CSB', 'Jon Mohr')],
  NASB: [gateway('mcconachie/nasb', 'Dale McConachie'), youversion(2692, 'NASB2020', '')],
  NLT: [youversion(116, 'NLT', 'Theon Hill')],
  ESV: [{ site: 'ESV.org', by: 'David Cochran Heath', href: (b, c) => `https://www.esv.org/${BOOKS[b].name.replace(/ /g, '+')}+${c}/` }, gateway('heath/esv', 'David Cochran Heath'), youversion(59, 'ESV', '')],
  KJV: [gateway('mclean/kjv', 'Max McLean')],
  NRSV: [
    { site: 'Olive Tree', by: 'Stephen Johnston reads the complete NRSV aloud', note: 'Paid · about $29.99 for the whole Bible (Hendrickson)', href: () => 'https://www.olivetree.com/store/product/45382' },
    { site: 'Audible', by: 'Michael Beck reads the NRSVue aloud', note: 'Paid · audiobook, free with a trial', href: () => 'https://www.audible.com/search?keywords=B0CJB4NCHY' },
    { site: 'Logos', by: 'Michael Beck reads the NRSVue New Testament', note: 'Paid · about $24.95', href: () => 'https://www.logos.com/product/261673' },
  ],
};
/** Where you can hear this translation: [{ site, by, note?, href }] for this chapter. */
export const officialAudio = (trId, b, c) => (OFFICIAL[trId] || []).map((o) => ({ site: o.site, by: o.by, note: o.note, href: o.href(b, c) }));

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
