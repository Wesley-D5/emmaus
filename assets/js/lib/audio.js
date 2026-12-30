// Select recordings strictly by translation. Every generated file also has to
// match the exact edition fingerprint before its audio can start.
import { BOOKS, TRANSLATIONS } from './books.js';
import CONFIG from '../../../config.js';
import { archive } from '../content/editions-art.js';
import { retakes } from '../content/retakes.js';
import { staticHost,publicTimings } from './distribution.js';
import { kjvReader } from '../content/kjv-readers.js';
import { yltReader } from '../content/ylt-readers.js';
import { GUESTS } from '../content/guest-readers.js';
import { RECORDING_NOTES } from '../content/recording-notes.js';

import {attachWordStarts} from './remote-words.js';
export const AUDIO_BASE = new URL('../../../data/audio/', import.meta.url);
const media = path => new URL(path, AUDIO_BASE).href;
const HUMAN = {
  BSB: { id:'souer', name:'Bob Souer', note:'Berean Bible' },
  ASV: { id:'altman', name:'Ron Altman', note:'LibriVox' },
  KJV: { id:'wagner', name:'Dan Wagner', note:'Audio Scriptures International' },
  YLT: { id:'librivox', name:'LibriVox readers', note:'Mark Penfold and others' },
};

export function humanAvailable(tr) { return !!HUMAN[tr] || tr==='ESV'; }

export function bibleTracks(tr,b,c) {
  if (!TRANSLATIONS.includes(tr) || !BOOKS[b] || !BOOKS[b].v[c-1]) return [];
  const name=tr+'/'+BOOKS[b].id+'-'+c;
  const tracks=[];
  if (HUMAN[tr]) {
    const root=media('readers/'+name);
    const speaker=yltReader(BOOKS[b].id,c);
    const narrator=GUESTS[name]||(tr==='YLT'&&speaker?{...HUMAN.YLT,name:speaker,note:'LibriVox · Readers vary by chapter'}:HUMAN[tr]);
    const info=RECORDING_NOTES[name];
    if(staticHost&&tr==='KJV'){
      tracks.push({tr,kind:'human',id:'kjv-readers',name:kjvReader(BOOKS[b].id,c)||'LibriVox readers',note:'LibriVox · Online',
        recording:name,catalog:true,meta:'catalog/'+name,remote:true});
    }else if(staticHost&&!info?.edited) {
      tracks.push({...narrator,tr,kind:'human',note:narrator.note+' · Online',recording:name,
        catalog:true,meta:'catalog/'+name,remote:true});
    }else tracks.push({...narrator,tr,kind:'human',edited:!!info?.edited,mixed:!!info?.mixed,
      note:info?.note||narrator.note+(GUESTS[name]||tr==='YLT'?'':' · Complete Bible'),
      src:root+'.mp3',meta:root+'.json',alternative:tr==='BSB'?openbible('souer','BSB','')(b,c):null,
      recording:name});
  }
  if(tr==='BSB'){
    for (const [id,n,suffix] of [['hays','Barry Hays','_H'],['gilbert','Jordan Gilbert','_G']]) {
      tracks.push({id,name:n,kind:'human',tr,note:'Berean Bible · Online',
        src:openbible(id,'BSB',suffix)(b,c),remote:true});
    }
  }
  if(tr==='ESV') {
    const ref=(BOOKS[b].id==='sng'?'Song of Solomon':BOOKS[b].name).replace(/ /g,'+')+'+'+c;
    tracks.push({id:'crossway',name:'David Cochran Heath',tr,kind:'embed',
      note:'ESV.org player · Online',embed:'https://www.esv.org/audio-player/'+ref+'/'});
  }
  const root=media('studio/'+name);
  if(staticHost)tracks.push({tr,id:'cedar',name:'Cedar',kind:'ai',note:'Low, measured reading · All chapters · Shared 110 MB setup',
    onDevice:true,book:BOOKS[b].id,chapter:c});
  else tracks.push({tr,id:'cedar',name:'Cedar',kind:'ai',note:'Low, measured voice · Complete Bible',
    src:root+'.m4a',meta:root+'.json'});
  tracks.push({tr,id:'olive',name:'Olive',kind:'ai',
    note:'Warm, clear reading · All chapters · Shared 110 MB setup',
    onDevice:true,book:BOOKS[b].id,chapter:c});
  return tracks;
}

export function lessonTracks(course,lesson,voices=['olive']) {
  // A revised recording and its timing sheet ship together. Signed-in
  // editions keep the existing library for lessons that have not changed.
  const revision=Object.hasOwn(retakes,course+'-'+lesson);
  const streamed=CONFIG.online&&revision;
  const base=streamed?'https://raw.githubusercontent.com/Wesley-D5/emmaus/'+archive+'/recordings/':publicTimings;
  return voices.map(id=>{
    const path=(id==='olive'?'lessons':'lessons-'+id)+'/'+course+'-'+lesson;
    const root=media('studio/'+path);
    return {tr:'lessons',id,name:id==='olive'?'Olive':'Cedar',kind:'ai',
      note:id==='olive'?'Warm, conversational teaching voice':'Low, measured teaching voice',
      ...(staticHost||streamed?{remote:true,release:true,meta:new URL(path+'.json',base).href}:{src:root+'.m4a',meta:root+'.json'})};
  });
}

export function preferredTrack(tracks,wanted) {
  const usable=tracks.filter(t=>navigator.onLine!==false || !(t.remote||t.embed));
  return usable.find(t=>t.id===wanted) || usable.find(t=>t.kind==='human' || t.kind==='embed') || usable[0] || tracks[0];
}

export function trackType(t) {
  if (!t) return '';
  if(t.mixed)return 'Human + AI';
  if(t.edited&&t.kind==='human')return 'Human edit';
  return t.kind==='ai' ? 'AI' : t.kind==='device' ? 'Device' : t.kind==='owned' ? 'My audio' : 'Human';
}

const metaCache=new Map();
export function recordingInfo(track) {
  if (track.catalog)return remoteRecording(track);
  if (!track.meta) return Promise.resolve(null);
  const key=track.meta;
  if (!metaCache.has(key)) {
    const request = fetch(key).then(r=>r.ok?r.json():null).catch(()=>null).then(data=>{
      if (!data) metaCache.delete(key);
      return data;
    });
    metaCache.set(key,request);
    if (metaCache.size>80) metaCache.delete(metaCache.keys().next().value);
  }
  return metaCache.get(key);
}

export function validTiming(info,count,k,voice) {
  if (!info || info.k!==k || info.voice!==voice || !Number.isFinite(info.d) || info.d<=0 ||
      !Array.isArray(info.m) || info.m.length!==count) return false;
  let last=-1;
  for(const mark of info.m) {
    if(mark===null) continue;
    if(!Number.isFinite(mark) || mark<0 || mark<=last || mark>=info.d)return false;
    last=mark;
  }
  return last>=0;
}

// When the local media pack is absent, seek inside the same LibriVox recording.
// The catalog contains public URLs, time marks and book identifiers only.
const catalogs=new Map();
export async function remoteRecording(track,key) {
  if (track.edited || !track.recording || navigator.onLine===false) return null;
  const path=track.id==='kjv-readers'?'kjv-web.json':'recordings.json';
  if(!catalogs.has(path))catalogs.set(path,fetch(new URL('../content/'+path,import.meta.url))
    .then(r=>r.ok?r.json():null).catch(()=>null));
  const catalog=await catalogs.get(path);
  if(!catalog) {catalogs.delete(path);return null;}
  const r=catalog.chapters[track.recording];
  if(!r || key!=null&&r[0]!==key)return null;
  const [k,i,lo,d,marks,quiet]=r;
  const [source,reader]=catalog.files[i];
  const info={k,source,reader,quiet,voice:track.id,start:lo/100,d:d/100,m:marks.map(t=>t==null?null:t/100)};
  // Do not hold up the first breath if the optional timing bundle is offline.
  attachWordStarts(info,track,r).catch(()=>{});
  return info;
}

// A handful of intact recordings carry up to five seconds of studio silence
// before the reader starts. Keep the file, cues, seek bar and bookmarks in the
// same time base. Skip only silence measured on that verified recording.
export function chapterSilence(info) {
  const [lead,tail]=Array.isArray(info?.quiet)?info.quiet:[];
  const cues=info?.m;
  if(!cues||![lead,tail].every(n=>Number.isInteger(n)&&n>=0&&n<=1000))return [0,0];
  const first=cues.find(t=>t!=null),last=cues.findLast(t=>t!=null);
  if(first==null || last==null)return [0,0];
  return [lead<65?0:Math.max(0,Math.min(lead/100-.24,first-.35)),
          tail<135?0:Math.max(0,Math.min(tail/100-.80,info.d-last-1))];
}

export function cueAt(marks,time) {
  let index=-1;
  for(let i=0;i<marks.length;i++){
    if(marks[i]===null)continue;
    if(marks[i]>time+.045)break;
    index=i;
  }
  return index;
}

export function cueIndex(marks,first,direction=1) {
  for(let i=first;i>=0&&i<marks.length;i+=direction) if(marks[i]!=null)return i;
  return -1;
}


const HOST = 'https://openbible.com/audio/';
const CODES = ['Gen', 'Exo', 'Lev', 'Num', 'Deu', 'Jos', 'Jdg', 'Rut', '1Sa', '2Sa', '1Ki', '2Ki', '1Ch', '2Ch', 'Ezr', 'Neh', 'Est', 'Job', 'Psa', 'Pro', 'Ecc', 'Sng', 'Isa', 'Jer', 'Lam', 'Ezk', 'Dan', 'Hos', 'Jol', 'Amo', 'Oba', 'Jon', 'Mic', 'Nam', 'Hab', 'Zep', 'Hag', 'Zec', 'Mal',
  'Mat', 'Mrk', 'Luk', 'Jhn', 'Act', 'Rom', '1Co', '2Co', 'Gal', 'Eph', 'Php', 'Col', '1Th', '2Th', '1Ti', '2Ti', 'Tts', 'Phm', 'Heb', 'Jas', '1Pe', '2Pe', '1Jn', '2Jn', '3Jn', 'Jud', 'Rev'];
const openbible = (dir, pre, suf) => (b, c) => `${HOST}${dir}/${pre}_${String(b + 1).padStart(2, '0')}_${CODES[b]}_${String(c).padStart(3, '0')}${suf}.mp3`;

// ---------------------------------------------------------------- the publishers' own free players
// Copyrighted recordings are not streamed here. These open the right chapter on the owner's site.
const BG = ['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs', '2Kgs', '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov', 'Eccl', 'Song', 'Isa', 'Jer', 'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal',
  'Matt', 'Mark', 'Luke', 'John', 'Acts', 'Rom', '1Cor', '2Cor', 'Gal', 'Eph', 'Phil', 'Col', '1Thess', '2Thess', '1Tim', '2Tim', 'Titus', 'Phlm', 'Heb', 'Jas', '1Pet', '2Pet', '1John', '2John', '3John', 'Jude', 'Rev'];
const gateway = (path, by) => ({ site: 'Bible Gateway', by, href: (b, c) => `https://www.biblegateway.com/audio/${path}/${BG[b]}.${c}` });
const youversion = (id, code, by) => ({ site: 'YouVersion', by, href: (b, c) => `https://www.bible.com/audio-bible/${id}/${BOOKS[b].id.toUpperCase()}.${c}.${code}` });
const OFFICIAL = {
  NIV: [gateway('mclean/niv', 'Max McLean'), youversion(111, 'NIV', 'Max McLean')],
  CSB: [youversion(1713, 'CSB', 'Jon Mohr')],
  NASB: [gateway('mcconachie/nasb', 'Dale McConachie'), youversion(2692, 'NASB2020', '')],
  NLT: [youversion(116, 'NLT', 'Theon Hill')],
  ESV: [{ site: 'ESV.org', by: 'David Cochran Heath', href: (b, c) => `https://www.esv.org/${BOOKS[b].name.replace(/ /g, '+')}+${c}/` }, gateway('heath/esv', 'David Cochran Heath'), youversion(59, 'ESV', '')],
  KJV: [gateway('mclean/kjv', 'Max McLean')],
  NRSV: [{site:'Olive Tree', by:'Stephen Johnston', note:'Complete NRSV recording · Purchase from the publisher',href:()=> 'https://www.olivetree.com/store/product/45382'}],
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
  return w.map((x) => { const t = lead + (acc / total) * (duration - lead - tail); acc += x; return x?t:null; });
}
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
