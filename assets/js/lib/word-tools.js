import {arabicKeys,arabicText} from './arabic-key.js';
import {h,fmt,plural} from './dom.js';
import {icon} from './icons.js';
import {entryLabel} from './spelling.js';
import {searchLexicon} from './bible.js';
import {state,keepWord} from './store.js';
import {alphabets} from '../content/alphabet.js';

export const ico=k=>h('i',{'aria-hidden':'true',html:icon(k)});
export const face=id=>id.startsWith('G')?'grk':'heb';
export const lang=id=>id.startsWith('G')?{lang:'grc',dir:'ltr'}:{lang:'he',dir:'rtl'};
export const glyph=(w,id)=>h('span.'+face(id),lang(id),w||'—');
export const entryHref=(id,ref,tr,token)=>{
  const q=new URLSearchParams();
  if(ref)q.set('ref',ref);
  if(tr)q.set('version',tr);
  if(Number.isInteger(token)&&token>=0)q.set('token',token);
  return '#/word/'+id+(q.size?'?'+q:'');
};
export function saveButton(e,after,show=false) {
  const btn=h('button.lx-keep',{onclick:()=>{
    const on=keepWord(e.id);sync();after?.(on);
  }});
  function sync(){
    const on=!!state.vocabulary[e.id],title=(on?'Remove from saved words':'Save for review')+' · '+(e.t||entryLabel(e.id));
    btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',title);btn.title=title;
    btn.replaceChildren(ico(on?'check':'bookmark'));
    if(show)btn.append(on?'Saved':'Save word');
  }
  sync();return btn;
}
export function wordTile(e,after,select){
  const holder=h('article.lx-tile',{dataset:{color:e.id[0]==='G'?'sky':'gold',id:e.id}});
  const name=e.t||entryLabel(e.id);
  holder.append(h(select?'button.lx-hit':'a.lx-hit',select?{onclick:()=>select(e)}:{href:e.href||entryHref(e.id)},
    h('div.lx-letters',glyph(e.w,e.id),h('small',entryLabel(e.id))),
    h('div.lx-hit-text',h('em',name),h('span',e.g||'Open the entry'),h('small',e.arabic?plural(e.arabic.length,'Arabic match','Arabic matches'):plural(e.n,'occurrence')))),
    select?null:saveButton(e,after));
  return holder;
}
export function segments(values,value,change,title) {
  const node=h('div.lx-segments',{role:'group','aria-label':title});
  const items=values.map(([id,name])=>h('button',{onclick:()=>{set(id);change(id)}},name));
  function set(key){items.forEach((it,i)=>it.setAttribute('aria-pressed',String(key===values[i][0])))}
  node.append(...items);set(value);
  return {node,set};
}
const languages=[['','All'],['H','Hebrew & Aramaic'],['G','Greek']];
export function dictionary({q='',type='',pick=null,onSearch,afterSave,placeholder,compact=false,keyboard=true}={}){
  let filter=type,time,stamp=0,max=18,keys='';
  const input=h('input',{type:'search',placeholder:placeholder||'Try shalom, λόγος, سلام or H2617',dir:'auto',spellcheck:'false',
    autocomplete:'off',autocapitalize:'off','aria-label':placeholder||'Look up a word',value:q,oninput:()=>schedule()});
  const empty=h('button.lx-clear',{title:'Clear search','aria-label':'Clear search',onclick:()=>{input.value='';input.focus();schedule(true)}},ico('x'));
  const box=h('div.lx-search',ico('search'),input,empty);
  const status=h('span.lx-status',{role:'status','aria-live':'polite'});
  const controls=h('div.lx-filter');
  const filters=segments(languages,type,v=>{filter=v;if(keys&&keys!=='A'&&v&&v!==keys)showKeys(v);schedule(true)},'Language');
  if(!compact)controls.append(filters.node);
  const pad=h('div.lx-keyboard');
  const keyOptions=segments([['','Off'],['H','א'],['G','Ω'],['A','ع']],keys,v=>showKeys(v),'On-screen keyboard');
  const button=k=>h('button',{title:k.name,'aria-label':k.name,onclick:()=>{
    const value=keys==='A'?input.value:input.value.replace(/\s+$/,'');input.value=value+k.letter;schedule(true);
  }},keys==='A'?h('span',{lang:'ar',dir:'rtl'},k.letter):glyph(k.letter,keys));
  function showKeys(key){
    keys=key;keyOptions.set(key);pad.replaceChildren();pad.hidden=!key;
    if(!key)return;
    if(key!=='A'&&filter&&key!==filter){filter=key;filters.set(key);schedule(true)}
    const letters=key==='A'?arabicKeys:alphabets[key],finals=letters.filter(t=>t.last).map(t=>({name:t.name+' · final',letter:t.last}));
    pad.append(h('div.lx-keys',{dir:key!=='G'?'rtl':'ltr'},letters.map(button),finals.map(button)),
      h('div.lx-key-tools',h('small',key==='A'?'Arabic':key==='H'?'Hebrew · right to left':'Greek · left to right'),
        key==='A'?h('button',{type:'button',onclick:()=>{input.value=input.value.trimEnd()+' ';input.focus()}},'Space'):null,
        h('button',{onclick:()=>{
          const letters=input.value.normalize('NFD').replace(/\P{M}\p{M}*$/u,'');
          input.value=letters.normalize('NFC');schedule(true);
        }},'⌫ Delete'),
        h('button',{onclick:()=>showKeys('')},'Hide keyboard')));
  }
  if(keyboard)controls.append(h('div.lx-input-keys',h('small','Keyboard'),keyOptions.node));
  controls.append(status);
  const items=h('div.lx-grid');
  const arabic=h('div.lx-arabic-note',{hidden:true});
  const more=h('button.btn.btn-soft.btn-sm.lx-more',{onclick:()=>{max+=24;schedule(true,true)}},'Show more');
  const node=h('div.lx-dict',{class:compact?'compact':''},box,controls,pad,arabic,items,more);
  function schedule(now=false,expand=false){
    const n=++stamp;
    clearTimeout(time);
    if(!expand)max=compact?6:18;
    const text=input.value.trim();
    empty.hidden=!text;
    arabic.hidden=true;
    if(!text){items.replaceChildren();status.textContent='';more.hidden=true;onSearch?.('',filter);return}
    status.textContent='Looking up…';
    time=setTimeout(async()=>{
      try{
        const result=await searchLexicon(text,max+1,filter);
        if(n!==stamp)return;
        more.hidden=result.length<=max;
        const count=Math.min(result.length,max);
        status.textContent=count?(more.hidden?plural(count,'entry','entries'):fmt(count)+'+ entries'):'No matches';
        items.replaceChildren(...result.slice(0,max).map(e=>wordTile(e,afterSave,pick)));
        if(arabicText(text)){
          arabic.hidden=false;
          arabic.replaceChildren(h('span',count?'Source words behind this Arabic expression in the Van Dyck Bible.':'Try an exact Van Dyck spelling without vowel marks. Attached letters count.'),
            h('a',{href:'#/search?q='+encodeURIComponent(text)},'Find passages',ico('arrow-r')));
        }else if(!count)items.append(h('p.lx-help','Try another spelling, a shorter word or a Strong’s number.'));
        onSearch?.(text,filter);
      }catch{
        if(n!==stamp)return;
        items.replaceChildren();more.hidden=true;status.textContent='Dictionary unavailable. Reconnect and try again.';
      }
    },now?0:145);
  }
  schedule(true);
  return {node,input,destroy(){clearTimeout(time);stamp++}};
}
