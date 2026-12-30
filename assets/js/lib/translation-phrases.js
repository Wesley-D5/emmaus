// The reference stays fixed while the reader switches editions. A missing
// label is not proof that an edition omits a word.
import {h} from './dom.js';
import {refHref,formatRef} from './ref.js';
import {surface} from './spelling.js';
import {guideLine,taggedEditions,marksFromOrder} from './english-order.js';
import {splitVerse} from './verse-alignment.js';
import {ico} from './word-tools.js';

export function translationPhrases({words,a,token,tr,word,language}){
  if(!a||!word?.[3]||token<0||words?.[token]!==word)return null;
  const src=h('b',{dir:language==='Greek'?'ltr':'rtl',lang:language==='Greek'?'grc':language==='Hebrew'?'he':'arc'},surface(word[0]));
  const title=h('summary',h('span','Compare English phrases'),src,ico('chev-d'));
  const panel=h('div.wt-lines');
  const box=h('details.wt',title,panel);
  let busy=false,done=false;
  const load=async()=>{
    if(busy||done)return;
    busy=true;panel.setAttribute('aria-busy','true');
    panel.replaceChildren(h('small','Finding this occurrence…'));
    const versions=await Promise.all(taggedEditions.map(edition=>guideLine(a,edition,words).catch(()=>null)));
    const lines=versions.filter(Boolean).map(({tr:edition,text,order})=>{
      const pieces=marksFromOrder(order,[token],0,text)?.spans||[];
      const phrase=pieces.map(p=>text.slice(p.start,p.end)).join(' … ');
      return {edition,text,pieces,phrase};
    });
    const set=h('div.wt-list',{role:'group','aria-label':'Choose wording to read in context'});
    const sentence=h('div.wt-sentence',{'aria-live':'polite'});
    const render=i=>{
      const {edition,text,pieces}=lines[i];
      Array.from(set.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      sentence.replaceChildren(
        h('blockquote',splitVerse(text,pieces,s=>h('mark',s)).runs),
        h('a.wi-action',{href:refHref(a)+'?t='+edition},'Read '+formatRef({...a,ce:a.c,ve:a.v})+' · '+edition,ico('arrow-r')));
    };
    const first=lines.findIndex(v=>v.edition===tr&&v.phrase);
    const next=lines.findIndex(v=>v.phrase);
    lines.forEach(({edition,phrase},i)=>{
      set.append(h('button',{type:'button',onclick:()=>render(i)},h('b',edition),
        phrase?h('span',phrase):h('small','No separate tag'),ico('chev-r')));
    });
    if(lines.length){
      render(first>=0?first:Math.max(0,next));
      panel.replaceChildren(h('small',next<0?'The guides don’t mark a separate phrase for this form. Read the sentences side by side.':
        'Choose a phrase to see its place in the sentence. A translator can use several English words for one '+language+' form.'),set,sentence);
    }else panel.replaceChildren(h('small','The word guides for this passage are unavailable.'));
    if(lines.length<versions.length){
      panel.append(h('button.wt-again',{type:'button',onclick:load},'Retry missing guides'));
    }
    done=lines.length===versions.length;
    panel.removeAttribute('aria-busy');busy=false;
  };
  box.ontoggle=()=>{if(box.open)load()};
  return box;
}
