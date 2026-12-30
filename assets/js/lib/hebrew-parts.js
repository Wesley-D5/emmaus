// A written word can include connectors, prepositions and pronouns.
// Use TAHOT's boundaries at this position, even for repeated spellings.
import {h} from './dom.js';
import {BOOKS} from './ref.js';
import {parseMorph} from './morph.js';
import {studyLabel} from './word-pairs.js';
import {referenceData} from './reference-data.js';
import {partsPins} from '../content/hebrew-parts.js';

const clean=raw=>raw.replace(/[\s־]/gu,'');
export function partAt(data,info){
  const {a,token,word}=info;
  const raw=data?.[a.c-1]?.[a.v-1]?.[token];
  if(!raw||!word?.[0]||raw.map(row=>row[0]).join('')!==clean(word[0]))return;
  return raw;
}
export function describePart(row,language){
  const [,gloss,tag,role]=row;
  const text=studyLabel(gloss).replace(/[<>]/g,'').replace(/\(object marker\)/i,'object marker');
  const form=parseMorph((language==='Aramaic'?'A':'H')+role);
  if(role==='Ta')return ['Article',text==='O'?'direct address':'the',
    text==='O'?'This form is used here in addressing the person directly.':'The definite ending comes after the word in Aramaic. In English, “the” usually comes first.'];
  if(role==='Td')return ['Article',text,'This marks the noun or phrase as definite. It helps identify which person or thing the writer means.'];
  if(role==='Ti'&&tag===8)return ['Question','question','This small addition turns the following words into a question. English may do this by changing the word order.'];
  if(role==='Tr'&&tag)return ['Link',text,'This introduces a description of someone or something. English often uses “who,” “which” or “that.”'];
  if(role==='Sd')return ['Direction','toward','This ending can turn a place name into a direction. In English we often put “toward” or “to” before the place.'];
  if(role==='Sh'||role==='Sn')return ['Ending',role==='Sh'?'final he':'final nun','The last letter belongs to an extended form of the verb. It usually has no word of its own in English.'];
  if(/^Sp/.test(role)){
    const possessive=/^(?:my|our|your|his|her|its|their|mine|yours|ours|theirs)$/i.test(text)&&tag>=20&&tag<30;
    const note=possessive?'This ending tells you whose it is. English puts the pronoun before the noun.':
      'The final letters carry a pronoun. Look for the person or thing it points to in the surrounding sentence.';
    return ['Pronoun',text,note,form];
  }
  if(tag===1||tag===2)return ['Connector',text,
    role==='c'?'Attached to this verb, this connector often carries a story on to its next action. Try reading the preceding line with it.':
    'This part joins the expression to the thought before it. English may leave that connection unspoken.'];
  if(role[0]==='R'&&tag){
    const note=tag===3?'This prefix often sets an action in a place or time. It can also tell us how something happens.':
      tag===4?'This prefix can make a comparison or express a standard. Look for the two ideas it relates.':
      tag===5?'This prefix can point to a destination, a recipient or a purpose. Read the surrounding words to see the relationship.':
      'This prefix can mark a starting point, separation or comparison. Read what comes before it to see which fits.';
    return ['Preposition',/‹the›/.test(gloss)?text.replace(/ the$/,''):text,
      role==='Rd'&&/\bthe$/i.test(gloss)?'The vowel on this prefix also carries the sense of “the.” '+note:note];
  }
  const name=role[0]==='N'?'Noun':role[0]==='V'?'Verb':role[0]==='A'?'Adjective':
    role[0]==='P'?'Pronoun':role[0]==='D'?'Adverb':role[0]==='R'?'Preposition':'Word';
  const sense=text||gloss;
  return [name,sense,role==='To'?'This marks the direct object. Find what the verb acts on.':
    role[0]==='N'?'Here “'+sense+'” names the person, place, thing or idea that the rest of this expression describes.':
    role[0]==='V'?'The form of a verb can carry a subject as well as an action. Compare the number of English words with the letters in this one part.':
    role[0]==='A'?'This part helps describe or identify something. Look for the noun that goes with it.':
    'The short label gives this part’s sense here. Read it with the adjoining letters to see how the whole expression works.',form];
}
function diagram(rows,info){
  const {language,word}=info;
  const parts=rows.map(row=>describePart(row,language));
  const notes=h('div.wi-join-note',{'aria-live':'polite'});
  const script=language==='Hebrew'?'he':'arc';
  const controls=parts.map(([name,text],i)=>h('button.wi-piece',{type:'button',dir:'ltr',onclick:()=>show(i)},
    h('b.heb',{dir:'rtl',lang:script},rows[i][0]),h('span',text),h('small',name)));
  function show(at){
    controls.forEach((button,i)=>button.setAttribute('aria-pressed',String(at===i)));
    const [,,note,form]=parts[at];
    notes.replaceChildren(h('p.wi-detail',note));
    if(form)notes.append(h('small',form));
  }
  const pieces=h('div.wi-pieces',{dir:'rtl',role:'group','aria-label':'Parts of '+word[0]+' in reading order'},controls);
  pieces.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    const next=controls[controls.indexOf(event.target)+(event.key==='ArrowRight'?-1:1)];
    if(next){event.preventDefault();event.stopPropagation();next.focus({preventScroll:true});next.click()}
  });
  const first=rows.findIndex(row=>!!row[2]);
  show(Math.max(0,first));
  const title=h('div.wi-caption','One word in '+rows.length+' parts');
  return h('div.wi-join',title,pieces,notes,
    h('details.wi-credit',h('summary','How to read the parts'),
      h('p','Start on the right. Choose a part to learn what it does. The short English labels show its sense here. The spelling of a part on its own may be different.'),
      h('p','Word boundaries and glosses adapted from TAHOT by Tyndale House, Cambridge, and ',
        h('a',{href:'https://github.com/STEPBible/STEPBible-Data',target:'_blank',rel:'noopener noreferrer'},'STEPBible.org'),' · ',
        h('a',{href:'https://creativecommons.org/licenses/by/4.0/',target:'_blank',rel:'noopener noreferrer'},'CC BY 4.0'))));
}
export function wordParts(info,goToSource){
  const {a,word,token}=info;
  if(!word?.[0]||a.b>38||token<0)return;
  const book=BOOKS[a.b].id;
  const out=h('div',{hidden:true});
  async function read(){
    const data=await referenceData('study/parts/'+book+'.json',partsPins[book]);
    if(!data){
      if(!goToSource){
        out.hidden=false;
        out.replaceChildren(h('button.wi-action',{type:'button',onclick:read},'Retry word breakdown'));
      }
      return;
    }
    const rows=partAt(data,info);
    if(!rows){out.remove();return}
    out.hidden=false;
    if(goToSource){
      const text=rows.map(r=>describePart(r,info.language)[1]).join(' + ');
      out.replaceChildren(h('button.wi-see-parts',{type:'button',onclick:goToSource},
        h('span',text),h('b','See the parts ›')));
    }else out.replaceChildren(diagram(rows,info));
  }
  read();
  return out;
}
