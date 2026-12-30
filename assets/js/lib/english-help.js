// For a word with no tag of its own, offer evidence a reader can check.
// A neighboring label is never evidence for a different verse.
import {englishTokens} from './phrase-evidence.js';
import {phraseLabel} from './word-meaning.js';

const notes=new Map();
const help=(keys,description)=>keys.split(' ').forEach(key=>notes.set(key,description));
help('the','Look at the noun that follows. English can add “the” for clarity, and the original can mark a whole phrase together.');
help('a an','Read this together with the person or thing being introduced. The article may be supplied in English.');
help('and then','Which two actions or ideas does this connect? The link can carry the story into its next scene.');
help('but yet however','Read the line before this one. Which expectation does the second thought change?');
help('so because therefore','Check the line before this one for a reason, and the words that follow for a result.');
help('to','What follows “to”? A place or person can show direction. A verb can tell you the action or its purpose.');
help('of','Read the words on both sides together. This link can show possession, origin or a description, sometimes through the form of a noun.');
help('in on at by with from into through upon for unto','Try reading the whole expression, through the noun that follows. Does it give a place, a time, a relationship or a way of doing something?');
help('you thou ye thee your thy thine yours','Who is being addressed? Check a nearby verb to see whether the speaker addresses one person or a group.');
help('he she they him her them it his their its hers theirs','Look back for the person or thing this points to. A pronoun in the translation can be part of a longer form in the original.');
help('i me my mine we us our ours','Who is speaking here? An English pronoun may express a detail carried by the form of the verb.');
help('is am are was were be been being','Read the words after this verb. It can link two descriptions or help another verb form a phrase.');
help('shall will do did does have has had hath would should could may might must','Check whether this works with another verb. A translation may use several words to bring out the time, possibility or force of an action.');
help('who which that this these those','What person, thing or idea does this point to or introduce? The surrounding sentence helps narrow it down.');
help('no not never','Locate the action or claim being denied. Read to the end of the clause to see how far the negative reaches.');
help('one all every each any','Look for the person or group being counted or described. The wording around it tells you how broad the statement is.');
help('as like','Look for the two details being compared, or an action happening alongside another one.');
export const readingClue=selected=>notes.get(englishTokens(selected?.text)[0]?.key)||'';

const nameKey=k=>['jehovah','yahweh','yhwh','jehovahs','yahwehs','yhwhs'].includes(k);
export function nameInVerse(words,verse,selected){
  if(!selected||!nameKey(englishTokens(selected.text)[0]?.key))return null;
  if(/[-‐‑]$/u.test(verse.slice(0,selected.a))||/^[-‐‑]/u.test(verse.slice(selected.z)))return null;
  const names=words.flatMap((w,i)=>/^H(?:3068[GH]?|3069)$/.test(w[3])&&!w[5]?[i]:[]);
  if(!names.length)return null;
  const n=englishTokens(verse).filter(t=>nameKey(t.key)||verse.slice(t.start,t.end)==='LORD').length;
  if(names.length===1&&n===1)return {i:names[0],exact:false,byName:true};
  if(names.length>1)return {i:-1,byName:true,alternatives:names.map(i=>[i,['YHWH']])};
  return null;
}

export function sharedLabel(words,verse,selected,order){
  if(!selected)return null;
  const printed=order||englishTokens(verse);
  const at=printed.findIndex(t=>t.start<selected.z&&t.end>selected.a);
  if(at<0)return null;
  const result=[];
  words.forEach((word,i)=>{
    if(!word[3]||word[5])return;
    const sequence=englishTokens(phraseLabel(word));
    if(sequence.length<2)return;
    for(let k=0;k<sequence.length;k++){
      if(sequence[k].key!==printed[at].key)continue;
      let left=at,right=at;
      while(left>0&&k>at-left&&sequence[k-at+left-1].key===printed[left-1].key)left--;
      while(right+1<printed.length&&k+right-at+1<sequence.length&&sequence[k+right-at+1].key===printed[right+1].key)right++;
      if(left===right)continue;
      const group=printed.slice(left,right+1);
      if(group.some(t=>t.alternatives||t.index>=0&&t.index!==i))continue;
      if(!group.some(t=>t.index===i)&&!group.some(t=>t.key.length>=4))continue;
      if(printed.some((_,j)=>j!==left&&group.every((t,x)=>printed[j+x]?.key===t.key)))continue;
      const a=group[0].start,z=group.at(-1).end,quote=verse.slice(a,z);
      if(/[.!?;:]/.test(quote))continue;
      result.push({i,exact:false,phrase:quote,a,z});
    }
  });
  return result.length===1?result[0]:null;
}

export function neighbors(verse,selected,order){
  if(!order?.length||!selected)return [];
  const n=order.findIndex(t=>t.start<selected.z&&t.end>selected.a);
  if(n<0)return [];
  const found=new Map();
  for(const d of [-1,1])for(let j=n+d;j>=0&&j<order.length&&Math.abs(j-n)<=3;j+=d){
    const t=order[j];
    if(/[.!?;:]/.test(verse.slice(Math.min(t.end,selected.z),Math.max(t.start,selected.a))))break;
    if(t.index<0||found.has(t.index))continue;
    found.set(t.index,'“'+verse.slice(t.start,t.end)+'”');break;
  }
  return Array.from(found,([i,title])=>[i,[title]]);
}
