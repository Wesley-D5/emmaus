import {arabicKey,arabicShard} from './arabic-key.js';
import {arabicPins} from '../content/arabic-index.js';
import {referenceData} from './reference-data.js';
import {fromGv,formatRef} from './ref.js';

export function arabicLink(id,code){
  const r=fromGv(Math.floor(code/256));
  const ref=formatRef({...r,ce:r.c,ve:r.v});
  return '#/word/'+id+'?'+new URLSearchParams({ref,version:'BSB',token:String(code%256),focus:'ar'});
}
export async function arabicResults(q,idx,language,limit){
  const key=arabicKey(q);
  if(!key||!/^[\p{Script=Arabic} ]+$/u.test(key))return [];
  const n=arabicShard(key);
  const data=await referenceData('study/ar-words/'+n+'.json',arabicPins[n]);
  if(!data)throw Error('Arabic word index unavailable');
  const found=data[key];
  if(!found)return [];
  // Keep articles and conjunctions visible but surface lexical words first.
  const lighter=id=>Number(['G3588','G2532','H0853','G1161'].includes(id));
  return idx.filter(([id])=>(!language||id[0]===language)&&found[id])
    .sort(([a],[b])=>lighter(a)-lighter(b)||found[b].length-found[a].length||a.localeCompare(b))
    .slice(0,limit).map(([id,w,t,g,n])=>({id,w,t,g,n,arabic:found[id],href:arabicLink(id,found[id][0])}));
}
