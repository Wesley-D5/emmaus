import {phraseLabel} from './word-meaning.js';
// Match the lexical ID on each occurrence. Surface spelling, translation and
// homographs alone cannot tell us that two forms belong to the same entry.
import {h,esc} from './dom.js';
import {icon} from './icons.js';
import {getOrig,getLex} from './bible.js';
import {parseRef,formatRef,refHref,strongLabel} from './ref.js';
import {parseMorph} from './morph.js';
import {rich} from './ui.js';
import {burstFrom,reduced} from './motion.js';

const label=id=>strongLabel(id)+(id.match(/[A-Za-z]$/)?.[0]||'');
const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
const explanation=s=>s?h('p',{html:rich(esc(s))}):null;
export function trace(b) {
  const r=parseRef(b.ref), greek=r.b>=39, lang=greek?'grc':'he', face=greek?'.grk':'.heb';
  const language=b.language||(greek?'Greek':'Hebrew'), dir=greek?'ltr':'rtl', hits=new Set();
  const form=s=>h('b'+face,{lang:language==='Aramaic'?'arc':lang,dir},(s||'…').replace(/¶/g,''));
  const head=h('div.tr-head'), tree=h('div.tr-board',{'aria-busy':'true'},'Loading the words…');
  const count=h('strong.tr-count'), pick=h('span.tr-pick',{'aria-hidden':'true'}), message=h('div.tr-info',{role:'status','aria-live':'polite','aria-atomic':'true'});
  const names=[], rows=[], out=h('div.act-results'), tip=h('button.btn.btn-soft.btn-sm',{onclick:()=>finish(true)},glyph('eye'),'Show matches');
  let total=0, solved=false, ready=false, playAnswer=false;
  const restart=h('button.btn.btn-soft.btn-sm',{onclick:reset},glyph('refresh'),'Try again');
  const options=h('div.tr-aids',h('small',greek?'Read left to right →':'← Read right to left'),
    ...[['Letters','letters'],['Romanized','sounds'],['Glosses','glosses']].map(([name,key],i)=>{
      const n=h('button',{onclick:()=>aid(i)},name);
      names.push([n,key]);return n;
    }));
  function aid(i) {
    tree.dataset.aid=names[i][1];
    names.forEach(([n],k)=>n.setAttribute('aria-pressed',String(k===i)));
    changed();
  }
  function changed(){host.dispatchEvent(new CustomEvent('emmaus:content',{bubbles:true}))}
  function progress(){
    count.textContent=hits.size+' / '+total+' found';
    restart.disabled=!(ready&&(hits.size||rows.some(row=>row.btn.classList.contains('tr-active'))||solved));
    tip.disabled=!ready||solved;
  }
  const host=h('section.b-trace.card.act-box',h('header.blk-head',
    h('div.blk-kicker',glyph('eye'),'Find the word · '+language),h('h3',b.title)),
    explanation(b.task),h('div.tr-stage',h('div.tr-prompt',head,h('div.tr-result',count,pick)),options,tree),message,h('div.act-bottom',restart,tip,
      h('a.ref',{href:refHref(r),dataset:{ref:b.ref}},formatRef(r))),out);
  function reset(){
    solved=false;playAnswer=false;hits.clear();pick.textContent='';
    rows.forEach(({btn})=>{btn.classList.remove('tr-active','tr-ok','tr-shown');btn.setAttribute('aria-pressed','false')});
    out.replaceChildren();
    message.textContent='Find every form of this dictionary word. Select any word to inspect it.';
    progress();changed();
  }
  function select(row) {
    const {w,btn,match}=row;
    rows.forEach(item=>item.btn.classList.toggle('tr-active',item===row));
    if(!solved&&match&&!hits.has(row)){
      hits.add(row);btn.classList.add('tr-ok');btn.setAttribute('aria-pressed','true');
      if(!reduced())btn.animate?.([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],{duration:260});
    }
    const result=match?'Match':solved?'Another entry':'Different entry';
    pick.textContent=result+(phraseLabel(w)?' · '+phraseLabel(w):'');
    const item=w[3]?h('a',{href:'#/word/'+w[3]},label(w[3])):null;
    message.replaceChildren(h('span',form(w[0]),' ',w[1],phraseLabel(w)?' · '+phraseLabel(w):''),
      h('small',h('strong',result),item?[' · ',item]:null, [parseMorph(w[4],w[3])].filter(Boolean).map(t=>' · '+t)));
    if(!solved&&hits.size===total)finish(false,btn);
    progress();changed();
  }
  function finish(reveal,btn){
    if(!ready||solved)return;
    solved=true;
    rows.forEach(row=>{
      if(row.match&&!hits.has(row)){
        row.btn.classList.add('tr-shown');row.btn.setAttribute('aria-pressed','true');
      }
    });
    if(!reveal&&btn&&!reduced())burstFrom(btn);
    const result=reveal?'Matches shown':'You found them all';
    if(reveal)message.textContent='Each marked word belongs to the same entry. Tap one for its grammar.';
    out.replaceChildren(h('div.act-solution',h('div.act-sum',h('strong',{role:'status'},result),explanation(b.note)),
      b.practice?null:h('a.tr-study',{href:'#/word/'+b.strong},'Study '+label(b.strong),glyph('arrow-r'))));
    progress();changed();
  }
  host.addEventListener('emmaus:narrate',({detail})=>{
    if(detail.k==='answer'){playAnswer=true;finish(true)}
    else if(detail.k==='prompt'&&playAnswer&&ready)reset();
  });
  async function build(){
    const [entry,...verses]=await Promise.all([getLex(b.strong),...Array.from({length:r.ve-r.v+1},(_,i)=>getOrig(r.b,r.c,r.v+i))]);
    if(!entry)throw new Error('Missing target');
    head.replaceChildren(form(entry.w),h('span',entry.t,h('small',label(b.strong)+' · dictionary form')));
    tree.replaceChildren();rows.splice(0);
    total=0;
    verses.forEach((verse,i)=>{
      const words=h('div.tr-verse',{dir,role:'group','aria-label':'Verse '+(r.v+i)},h('span.tr-v',String(r.v+i)));
      for(const w of verse.filter(w=>!w[5])){
        const match=w[3]===b.strong,row={w,match};
        if(match)total++;
        const btn=h('button.tr-word',{dir:'ltr',onclick:()=>select(row),'aria-pressed':'false'},
          form(w[0]),h('em',w[1]),h('small',phraseLabel(w)||'·'),h('span.tr-tick',glyph('check')));
        row.btn=btn;rows.push(row);words.append(btn);
      }
      tree.append(words);
    });
    if(!total)throw new Error('No matches');
    tree.setAttribute('aria-busy','false');
    ready=true;
    const requested=playAnswer;
    reset();if(requested){playAnswer=true;finish(true)}
  }
  function load(){
    tree.replaceChildren('Loading the words…');
    build().catch(()=>{
      tree.setAttribute('aria-busy','false');
      tree.replaceChildren('The original text is unavailable. ',h('button.btn.btn-soft.btn-sm',{onclick:load},'Retry'));
      out.replaceChildren(h('div.act-solution',explanation(b.note)));
    });
  }
  progress();aid(1);load();
  return host;
}
