import {gloss,isReal} from './verse-alignment.js';
import {plain} from './spelling.js';

// The interlinear preserves the source word order. The study prompt needs
// ordinary English, with a possessive before its noun and visible word endings.
export function phraseLabel(term){
  if(!term)return '';
  const [, , raw,id,morph]=term;
  const text=gloss(raw);
  if(!text||text==='null')return '';
  if(text==='¿')return 'marks a question';
  if(id==='H0853'&&/\bobj\b/i.test(text)){
    const part=text.replace(/\bobj\b/i,'').replace(/^¿/,'').replace(/\s+/g,' ').trim();
    return part?part+' · object marker':'object marker';
  }
  let out=text.replace(/^¿\s*/,'').replace(/\bobj\b/gi,'object marker')
    .replace(/\b(the) (me|you|him|her|us|them)\b/i,'$2');
  if(/^[HA](?:N|A|V.q?[rs])/.test(morph||'')){
    // Restrict this to noun phrases. The final "her" can be the object of a verb.
    const m=/^((?:(?:and|for|from|but|because of|according to|more than|belonged to|in|on|of|by|to|with|at|as|over|O|is|are|was|were) )*)(?:the |an? )?([a-zA-Z’'-]+|covenant loyalty|dwelling places?|right hands?|left hands?|covenant loyalties|burnt offerings?|holy name|steadfast love|young (?:man|men|women|woman)|brothers and sisters) (my|our|your|his|her|its|their)$/i.exec(out);
    if(m&&!/\b(to|of|from|as|with|against|for|and|by|in|at|on|upon|before|after|about|is|are|isn't)$/i.test(m[2]))
      out=m[1]+m[3]+' '+m[2];
  }
  return out;
}
export const sentenceCase=value=>value?value[0].toUpperCase()+value.slice(1):'';
export function senseInVerse(entry,term,story){
  if(story?.[1])return story[1];
  const label=phraseLabel(term);
  if(isReal(label))return sentenceCase(label);
  return sentenceCase(gloss(entry?.g))||'In the original text';
}

// A Strong’s number can have several tagged senses. Only redirect to a
// sibling if it occurs here and the requested token or spelling confirms it.
export function tagForVerse(entry,words,token){
  const existing=entry.id;
  const related=new Set(entry.siblings?.map(s=>s.id));
  const given=Number.isInteger(token)&&token>=0?words[token]:null;
  if(given?.[3]===existing)return existing;
  if(given&&related.has(given[3]))return given[3];
  if(words.some(w=>w[3]===existing))return existing;
  const alternatives=[...new Set(words.filter(w=>related.has(w[3])).map(w=>w[3]))];
  return alternatives.length===1?alternatives[0]:existing;
}
export function sameHeadword(a,b){
  return !!a?.w&&!!b?.w&&plain(a.w)===plain(b.w)&&a.id.replace(/[A-Z]$/,'')===b.id.replace(/[A-Z]$/,'');
}
