// Match short STEPBible labels to the exact tagged forms in one verse.
// A label describes this occurrence. It need not be a separate word in
// the reader's edition, or the only legitimate way to translate the term.
import {phraseLabel} from './word-meaning.js';
import {plain,surface} from './spelling.js';
import {gloss,isReal} from './verse-alignment.js';

export function studyLabel(raw){
  if(String(raw).trim()==='¿')return 'marks a question';
  return gloss(raw).replace(/^¿\s*/,'').replace(/\bobj\b/gi,'(object marker)').trim();
}
const light=/^(the|a|an|and|or|by|for|to|from|in|of|at|as|but|then|is|you|he|me|now|it|that|which|him|we|with|on|his|she|be|was|are|all|not|i|my|this|us|they|so|also|our|them|into|have|one|do|there|if|who|how|your|no|when|will|whom|their|her|than|these|out|what|were|has|shall)$/i;
export function wordsToPair(tokens){
  return tokens.map(([raw,reading,note,id,morph,traditional],token)=>{
    const text=surface(raw),label=id==='H0853'?studyLabel(note):phraseLabel([raw,reading,note,id,morph]),name=String(reading||'').trim().replace(/[-,.;:?!]+$/u,'');
    if(!text||!plain(text)||!isReal(label)||!name||label.length>52||!id)return null;
    // Preserve distinct surface vowels for display. Avoid lookalikes in a quiz.
    return {text,name,label,id,token,traditional:!!traditional,key:plain(text),sense:plain(label),spoken:plain(name),
      light:light.test(label)||label.includes('(object marker)')};
  });
}
export function selectPairs(pool,focus,round=0){
  const anchor=pool[focus];
  if(!anchor)return [];
  const result=[anchor];
  const peers=pool.filter(row=>row&&row.token!==focus&&(anchor.traditional||!row.traditional)).sort((a,b)=>{
    const distance=2*(Number(b.traditional)-Number(a.traditional))+Number(a.light)-Number(b.light);
    if(!round)return distance||Math.abs(a.token-focus)-Math.abs(b.token-focus)||a.token-b.token;
    const offset=(focus+round*3)%pool.length;
    return distance||(a.token-offset+pool.length)%pool.length-(b.token-offset+pool.length)%pool.length;
  });
  for(const r of peers){
    if(result.some(s=>r.id===s.id||r.key===s.key||r.sense===s.sense||r.spoken===s.spoken))continue;
    result.push(r);
    if(result.length===3)break;
  }
  return result.length<2?[]:result.sort((a,b)=>a.token-b.token);
}
export function deal(rows,seed){
  if(rows.length<2)return rows;
  // Never start with all the matches in the same order.
  const offset=1+Math.abs(seed)%(rows.length-1);
  const mixed=rows.slice(offset).concat(rows.slice(0,offset));
  if(rows.length>2&&(Math.abs(seed)%5===1||Math.abs(seed)%5===3))mixed.reverse();
  return mixed;
}
