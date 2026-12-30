// This spelling index answers "where is this phrasing used?" A phrase can
// represent several source words and is never an independent definition.
import {h,plural} from './dom.js';
import {arabicKey,arabicShard} from './arabic-key.js';
import {usagePins} from '../content/arabic-usage.js';
import {referenceData} from './reference-data.js';
import {phraseGroup,linkedWords} from './phrase-links.js';
import {surface} from './spelling.js';
import {ico} from './word-tools.js';

export async function arabicUses(id,verse,here){
  const pin=arabicShard(id);
  const file=await referenceData('study/ar-usage/'+pin+'.json',usagePins[pin]);
  const rows=file?.[id];
  if(!rows?.length)return null;
  const key=arabicKey(here||'');
  // Use the other reference if the example is already open.
  const choices=rows.map(([phrase,n,first,alt])=>{
    const code=Math.floor(first/256)===verse&&alt!=null?alt:first;
    return {phrase,n,code,here:phrase===key};
  });
  return choices;
}
export function frequencyPanel(rows,change){
  const region=h('div.we-frequencies');
  const list=h('div.we-bars',{role:'group','aria-label':'Arabic phrases by frequency'});
  const count=rows.reduce((n,item)=>n+item.n,0);
  const pageSize=4,last=Math.floor((rows.length-1)/pageSize);
  let page=-1;
  const turn=h('button.we-var-next',{type:'button',title:'Next phrases','aria-label':'Next phrases',onclick:()=>change((page+1)*pageSize)},ico('chev-r'));
  const back=h('button.we-var-next',{type:'button',title:'Previous phrases','aria-label':'Previous phrases',onclick:()=>change((page-1)*pageSize)},ico('chev-l'));
  const number=h('span');
  const tools=h('div.we-browse',back,number,turn);
  const focus=rows.findIndex(r=>r.here);
  const jump=focus<0?null:h('button.we-here',{type:'button',onclick:()=>change(focus)},'Wording here',h('b',{lang:'ar',dir:'rtl'},rows[focus].phrase),rows[focus].n.toLocaleString());
  region.append(h('p.we-total',h('b',plural(rows.length,'spelling')),' in '+plural(count,'tagged use')),
    h('p.wi-detail','Choose a spelling to compare a verse. Prefixes and endings count separately. Vowel marks don’t change the count.'));
  if(jump)region.append(jump);
  region.append(list);
  if(last>0)region.append(tools);
  region.append(h('small.we-joint','An Arabic phrase may carry several source words. The counts show where the words appear together.'));
  function mark(index){
    const next=Math.floor(index/pageSize);
    if(next!==page){
      page=next;
      const first=page*pageSize;
      const end=Math.min(first+pageSize,rows.length);
      number.textContent=(first+1)+'–'+end+' of '+rows.length.toLocaleString();
      back.disabled=page===0;turn.disabled=page===last;
      list.replaceChildren(...rows.slice(first,end).map(({phrase,n},j)=>{
        const row=h('button.we-bar',{type:'button',onclick:()=>change(first+j)},
          h('b',{lang:'ar',dir:'rtl'},phrase),
          h('span',n.toLocaleString()));
        row.style.setProperty('--we-pct',Math.max(1,n*100/rows[0].n)+'%');
        return row;
      }));
    }
    if(jump)jump.hidden=page===Math.floor(focus/pageSize);
    [...list.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index%pageSize)));
  }
  return {region,mark};
}
export function phraseNote(pair,words,i){
  if(!pair||!words[i])return;
  const group=phraseGroup(pair,linkedWords(pair,words),i);
  const parts=group.members.map(n=>words[n]).filter(Boolean);
  const joined=parts.length>1||pair[1][i]<0;
  if(!joined)return;
  return h('div.we-joined',h('small',parts.length>1?'Shared by these source words':'Part of a longer phrase'),
    h('div',{dir:words[i][3].startsWith('H')?'rtl':'ltr'},group.members.map((n,k)=>[
      k?' ':null,h(n===i?'mark':'span',surface(words[n][0]))])));
}
