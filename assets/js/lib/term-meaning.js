import {wordKeys} from '../content/word-keys.js';
import {guidesById} from '../content/word-senses.js';
import {phraseLabel} from './word-meaning.js';
import {studyLabel} from './word-pairs.js';
import {surface,plain} from './spelling.js';
import {parseMorph} from './morph.js';

const text=s=>String(s||'').replace(/<[^>]+>/gu,' ').replace(/&amp;/g,'&').replace(/&[a-z#0-9]+;/gi,' ')
  .replace(/\s+/g,' ').replace(/\s+([,.])/gu,'$1').trim();
const usable=s=>s.length<95&&/[a-z]{2}/i.test(s)&&!/^(?:see |cf\.|also means|from [HG]\d|LXX|obj\.?$)|\b(?:ibid|seq|adj|prep|subj|transl|acc|gen|opp|fig|lit|esp|prop|pl|abs|sc|adv)\.|\b[GH]\d{4}|\betc\.$/i.test(s);
const uniq=rows=>Array.from(new Set(rows.filter(Boolean)));
export function dictionaryRange(entry){
  if(!entry)return [];
  const h=entry.id?.startsWith('H');
  const html=entry.d||'';
  const phrases=h?html.split(/<br\s*\/?>/i).slice(0,10).map(p=>text(p).replace(/^\d+[a-z0-9]*\)\s*/i,'').trim()):
    Array.from(html.matchAll(/<b>([^<]+)<\/b>/gi),m=>text(m[1]));
  const used=new Set(),words=[];
  for(let term of phrases){
    term=term.replace(/^\(?(?:Qal|Piel|Niphal|Hiphil|Peal|Pual|Hithpael)\)?\s*/i,'').replace(/^[,;. ]+|[,;. ]+$/g,'');
    if(!usable(term)||/^[a-z]\b(?! [a-z])|[=\p{Script=Greek}\p{Script=Hebrew}\[\]<>]|(?:This name means|^\d|^and$|^in (?:NT|LXX|Gr)|^Other |known as |^of the )/iu.test(term))continue;
    const key=plain(term);
    if(!key||used.has(key))continue;
    words.push(term);
    for(const s of [term,...term.split(/, +/)])used.add(plain(s));
    if(words.length>=3||words.join(' ').length>94)break;
  }
  return words;
}
export function hebrewEcho(entry){
  if(!entry?.id?.startsWith('G'))return [];
  const hint=entry.d?.match(/\[\s*in LXX\b([^\]]{1,850})\]/i)?.[1];
  if(!hint||!/\bfor\b/i.test(hint))return [];
  // Only read the lexicon's positive “for” clause. Do not present Hebrew
  // words cited as negatives, etymologies or quotations as equivalents.
  const first=text(hint).split(/\bfor\b/i)[1]?.replace(/^[\s,;]+/,'');
  if(!/^\p{Script=Hebrew}/u.test(first||''))return [];
  return uniq(first.match(/^[\p{Script=Hebrew}\p{M}]+/u));
}
export function plainRole(word){
  if(!word)return '';
  const morphology=parseMorph(word[4],word[3]);
  const rules=[
    [/\bdirect object marker/i,'It introduces the person or thing affected by the action. English can express this with word order alone.'],
    [/\bconstruct\b/,'The form links this word to the noun or phrase that follows. English often uses “of” to make that connection.'],
    [/\bimperative\b/,'The speaker is addressing someone directly. The situation gives this form the force of an order, an invitation or a plea.'],
    [/\bjussive\b/,'This form expresses a wish or a direction about what someone should do.'],
    [/\bcohortative\b/,'The speaker expresses a resolve or desire, often rendered “let me” or “let us.”'],
    [/\bsequential imperfect\b/,'This verb form often moves a Hebrew story to the next action. Read it alongside the preceding verb to follow the sequence.'],
    [/\bparticiple\b/,'This verbal form can describe a person or thing by an action. It can also tell what was happening alongside the main action.'],
    [/\binfinitive absolute\b/,'When this form repeats the main verb, it can give the action emphasis or certainty.'],
    [/\binfinitive\b/,'This form names the action without specifying a person. English often uses “to” followed by a verb.'],
    [/\bsubjunctive\b/,'This form often occurs in a purpose, possibility or appeal. The words introducing the clause help decide which.'],
    [/\bvocative\b/,'The speaker uses this word to address someone directly.'],
    [/\barticle\b/i,'This small word goes with a noun or a larger phrase. Its form helps the reader see which words belong together.'],
    [/\bgenitive\b/,'This ending often links two ideas. It can describe whose something is, where it comes from or what kind it is.'],
    [/\bdative\b/,'Look for a recipient, a means or a setting. A nearby preposition can determine the role of this form.'],
    [/\baccusative\b/,'This form often names what an action affects. After a preposition it can also mark direction or another relationship.'],
    [/\bnominative\b/,'This form can identify the subject of the sentence or say who or what that subject is.'],
    [/\bimperfect\b.*\bindicative\b/,'This form looks at a past action or state from within it, often as ongoing or repeated.'],
    [/\baorist\b/,'The speaker presents the action as a whole. Its duration has to come from the surrounding story.'],
    [/\bpassive\b(?! deponent)/,'The subject receives the action. Look for who acts and whether the writer leaves that person unnamed.'],
    [/\bhiphil\b/i,'This verb pattern often describes bringing about an action or a change. The dictionary entry shows its particular sense.'],
    [/\b1st person\b/,'The speaker is included in the action. English usually signals this with “I” or “we.”'],
    [/\b2nd person\b/,'The form points to the person or people being addressed.'],
    [/\b3rd person\b/,'The verb describes someone or something being spoken about. Look in the sentence for its subject.'],
    [/\bdual\b/,'The ending marks a pair. Some Hebrew nouns keep this form even when they name a familiar set.'],
    [/\bpreposition\b/i,'It links a noun or phrase to the surrounding thought, often by showing place, time, means or direction.'],
    [/\bconjunction\b/i,'This word shows how the surrounding ideas fit together. Look at the clauses on either side.'],
    [/\b(?:proper noun|personal name)\b/i,'This is a name. The nearby people, family ties and places help distinguish others with the same name.'],
    [/\badjective\b/i,'This form describes a person or thing. Its grammatical features can help identify the word it belongs to.'],
    [/\bplural\b/,'The noun has a plural form. The surrounding verbs and descriptions help show whether it refers to several things or to a group.']
  ];
  return rules.find(([re])=>re.test(morphology))?.[1]||'';
}
export function meaningFor(entry,word){
  const id=entry?.id||word?.[3]||'';
  const common=/^(?:H7965[GIJK]|H5315[GHIJKL]|G3754[GH])$/.test(id)?id.slice(0,5)+'G':id;
  const note=wordKeys[common]||guidesById.get(id)?.meaning||'';
  const label=phraseLabel(word);
  const range=dictionaryRange(entry);
  const main=studyLabel(entry?.g||'').replace(/\s*:\s*/g,' · ');
  const samples=uniq((entry?.x||[]).map(([label])=>studyLabel(label))).filter(s=>s.length<42&&plain(s)!==plain(label)&&plain(s)!==plain(main)&&!s.includes('¿'));
  return {note,label,range,main,samples:samples.slice(0,4),role:plainRole(word),echo:hebrewEcho(entry),form:surface(word?.[0])};
}
