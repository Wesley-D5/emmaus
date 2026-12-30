import {studyUrl} from '../lib/study-url.js';
// A study table, vocabulary deck and self-paced alphabet exercises.
import {h,fmt,plural} from '../lib/dom.js';
import {getLex,loadLexIndex,lexRow,getVerseText,formsFor} from '../lib/bible.js';
import {state,keepWord,gradeWord,studyStreak} from '../lib/store.js';
import {fromGv,formatRef,refHref} from '../lib/ref.js';
import {entryLabel,plain} from '../lib/spelling.js';
import {dictionary,wordTile,ico,entryHref,glyph,segments} from '../lib/word-tools.js';
import {painting,artThumb} from '../lib/painting.js';
import {reduced,burstFrom} from '../lib/motion.js';
import {toast} from '../lib/ui.js';
import {alphabets,shelves} from '../content/alphabet.js';

const root='#/words';
const saved=()=>Object.entries(state.vocabulary).sort(([,a],[,b])=>b.t-a.t);
const due=()=>saved().filter(([,s])=>s.due<=Date.now()).sort(([,a],[,b])=>a.due-b.due||a.t-b.t);
function nav(section){
  return h('nav.lx-nav',{'aria-label':'Word study'},[['','Discover','search'],['alphabet','Alphabets','lang'],['saved','Saved','bookmark'],['review','Review','target']].map(([key,name,symbol])=>
    h('a',{href:root+(key?'/'+key:''),'aria-current':key===section?'page':null},ico(symbol),name)));
}
function announce(node){
  if(!reduced())node.animate?.([{opacity:.4,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:235,easing:'ease-out'});
}
const courseLink=id=>h('a.lx-go',{href:'#/learn/'+id},ico('cap'),id==='read-greek'?'First Steps in Greek':'First Steps in Hebrew',ico('arrow-r'));
const countText=el=>{
  el.textContent=saved().length?fmt(saved().length)+' saved · '+fmt(due().length)+' due':'Save a word to begin';
};
function discover(table,query){
  let active=shelves.find(s=>s.art===query.get('set'))||shelves[0];
  const banner=painting('scribe',{seed:'word-study'});
  const shelf=h('div.lx-shelves'),picks=h('section.lx-picks'),intro=h('div.lx-curated',shelf,picks);
  const deck=h('span');
  const update=()=>countText(deck);
  const change=(key,value)=>{
    if(value)query.set(key,value);else query.delete(key);
    if(location.hash.split('?')[0]===root)studyUrl(root+(query.size?'?'+query.toString():''));
  };
  const lookup=dictionary({q:query.get('q')||'',type:['G','H'].includes(query.get('lang'))?query.get('lang'):'',
    onSearch(text,lang){
      change('q',text);change('lang',lang);intro.hidden=!!text;
      if(!text)draw();
    },afterSave:update});
  const el=h('section.lx-discover',
    h('div.lx-cover',banner.el,h('div.lx-cover-text',h('span','Hebrew  ·  Aramaic  ·  Greek  ·  Arabic'),h('h1','Word study'),
      h('p','Look up a word, find its forms and follow it through Scripture.'))),
    h('div.lx-look',lookup.node),intro);
  shelf.append(h('div.lx-set-heading',h('h2','Word sets'),h('a.lx-deck',{href:root+'/saved'},ico('bookmark'),deck)),
    h('a.lx-guide-link',{href:'#/guides?type=word'},ico('lang'),'Browse words in context',ico('arrow-r')),
    h('div.lx-tiles',shelves.map(s=>h('button.lx-shelf',{onclick:ev=>{
      active=s;change('set',s.art);draw();announce(picks);
      ev.currentTarget.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced()?'instant':'smooth'});
    }},artThumb(s.art),h('span',s.name,h('small',plural(s.ids.length,'word'))),ico('chev-r')))));
  function draw(){
    const words=active.ids.map(id=>table.get(id)).filter(Boolean);
    const missing=()=>words.filter(e=>!state.vocabulary[e.id]);
    for(const [i,button] of [...shelf.querySelectorAll('.lx-shelf')].entries())button.setAttribute('aria-pressed',String(shelves[i]===active));
    const add=h('button.btn.btn-soft.btn-sm',{onclick:()=>{
      const list=missing();
      for(const w of list)keepWord(w.id,true);
      draw();toast('Saved '+plural(list.length,'word')+' for review','bookmark');
    }});
    function sync(){
      update();
      add.disabled=!missing().length;
      add.replaceChildren(ico(add.disabled?'check':'plus'),document.createTextNode(add.disabled?'Set saved':'Save set'));
    }
    picks.replaceChildren(h('div.lx-pick-top',h('div',h('h2',active.name),h('p',active.note)),add),
      h('div.lx-grid',words.map(w=>wordTile(w,sync))),
      !active.course?h('p.lx-help','Each set brings related passages into conversation. Entries in different languages have their own ranges of meaning.'):h('div'),
      h('div.lx-study-pair',courseLink('read-hebrew'),courseLink('read-greek')));
    sync();
  }
  draw();
  return {el,mounted:()=>banner.mount(),destroy:()=>{banner.destroy();lookup.destroy()}};
}
function mix(list){
  const array=[...list];
  for(let i=array.length-1;i;i--){
    const j=Math.floor(Math.random()*(i+1));
    [array[i],array[j]]=[array[j],array[i]];
  }
  return array;
}
function alphabet(table,query){
  let type=query.get('lang')==='G'?'G':'H',at=0,game=false;
  const content=h('div.lx-alphabet'),top=h('div.lx-alpha-title');
  const controls=segments([['H','Hebrew'],['G','Greek']],type,value=>{
    type=value;at=0;game=false;
    studyUrl(root+'/alphabet?lang='+value);render();
  },'Alphabet');
  const el=h('section.lx-alpha-view',top,content);
  const byLetter=new Map();
  function examples(letter){
    if(!byLetter.has(letter)){
      const form=plain(letter);
      byLetter.set(letter,[...table.values()].filter(e=>e.id[0]===type&&e.t&&plain(e.w).startsWith(form)).sort((a,b)=>b.n-a.n).slice(0,3));
    }
    return byLetter.get(letter);
  }
  function render(){
    const heb=type==='H',letters=alphabets[type];
    const explain=heb?'Read from right to left. Five letters have a special form at the end of a word. Vowel points and other small marks add information.':
      'Read from left to right. Look for capital and small forms. A small sigma changes shape at the end of a word.';
    top.replaceChildren(h('div',h('div.lx-eyebrow','Learn the letters'),h('h1',heb?'Hebrew alphabet':'Greek alphabet'),h('p',explain)),
      h('div',controls.node,h('button.btn.btn-accent',{onclick:()=>{game=!game;render();announce(content)}},ico(game?'lang':'target'),game?'Study letters':'Try a round')));
    if(game){run(letters);return}
    const symbols=h('div.lx-symbols',{dir:heb?'rtl':'ltr',role:'group','aria-label':heb?'Hebrew letters':'Greek letters'});
    const feature=h('section.lx-feature',{dataset:{color:heb?'gold':'sky'}});
    const exampleList=h('div.lx-firsts');
    content.replaceChildren(symbols,h('div.lx-letter-note',feature,exampleList));
    const select=index=>{
      at=(index+letters.length)%letters.length;
      const v=letters[at],hits=examples(v.letter);
      [...symbols.children].forEach((n,i)=>n.setAttribute('aria-pressed',String(i===at)));
      feature.replaceChildren(h('div.lx-eyebrow','Letter '+(at+1)+' of '+letters.length),
        h('h2',{role:'status'},v.name),h('div.lx-display',
          v.cap?h('div',glyph(v.cap,type),h('small','Capital')):null,
          h('div',glyph(v.letter,type),h('small',heb?'Regular':'Small')),
          v.last?h('div',glyph(v.last,type),h('small','Final')):null),
        h('div.lx-pager',h('button.btn.btn-ghost',{onclick:()=>select(at-1)},ico('arrow-l'),'Previous'),
          h('button.btn.btn-soft',{onclick:()=>select(at+1)},'Next',ico('arrow-r'))));
      exampleList.replaceChildren(h('div.lx-line',h('h3','Starts with '+v.name),h('a.lx-go',{href:root+'?q='+encodeURIComponent(v.letter)+'&lang='+type},'Find more',ico('arrow-r'))),
        h('div.lx-grid',hits.map(e=>wordTile(e))),courseLink(heb?'read-hebrew':'read-greek'));
    };
    letters.forEach((v,i)=>symbols.append(h('button',{'aria-label':v.name,onclick:()=>{select(i);announce(feature)}},
      glyph(v.cap?v.cap+' '+v.letter:v.letter,type),h('small',{dir:'ltr'},v.name))));
    select(at);
  }
  function run(letters){
    let round=mix(letters).slice(0,8),i=0,points=0,answer=false;
    const stage=h('div.lx-game.card'),meter=h('div.lx-game-head'),task=h('h2'),choices=h('div.lx-choices'),reply=h('p',{role:'status'});
    const next=h('button.btn.btn-accent',{onclick:()=>{if(!answer)return;i++;draw(true)}},'Continue',ico('arrow-r'));
    stage.append(meter,task,choices,reply,next);content.replaceChildren(stage);
    function draw(focus=false){
      answer=false;next.disabled=true;reply.textContent='';
      if(i>=round.length){
        const again=h('button.btn.btn-accent',{onclick:()=>{run(letters)}},ico('refresh'),'Another round');
        stage.replaceChildren(h('div.lx-eyebrow','Round complete'),h('h2',points+' of '+round.length+' correct'),
          h('p',points===round.length?'Every letter matched. Try the other alphabet when you’re ready.':'Review any letters that gave you trouble, then try a fresh set.'),again);
        studyStreak();again.focus({preventScroll:true});if(points===round.length)burstFrom(again);return;
      }
      const target=round[i];
      meter.replaceChildren(h('span','Letter '+(i+1)+' of '+round.length),h('b',points+' correct'));
      task.textContent='Find '+target.name;
      const candidates=mix([target,...mix(letters.filter(l=>l!==target)).slice(0,3)]);
      choices.replaceChildren(...candidates.map((v,j)=>{
        const opt=h('button',{'aria-label':'Choice '+(j+1)+' · '+v.letter,onclick:()=>{
          if(answer)return;
          answer=true;
          const right=v===target;
          if(right)points++;
          for(const [k,button] of [...choices.children].entries()){
            button.disabled=true;
            button.dataset.result=candidates[k]===target?'hit':button===opt?'miss':'other';
            button.append(h('small',candidates[k].name));
          }
          meter.lastChild.textContent=points+' correct';
          reply.textContent=right?'That’s '+v.name+'.':'You picked '+v.name+'. Look for '+target.name+' in the highlighted square.';
          next.disabled=false;next.focus({preventScroll:true});
          if(right)burstFrom(opt,{count:14,power:.45});
        }},glyph(v.letter,type));
        return opt;
      }));
      if(focus)choices.firstChild.focus({preventScroll:true});
    }
    draw();
  }
  render();return {el};
}


function emptyDeck(){
  return h('div.card.lx-empty',ico('bookmark'),h('h2','Keep words for later'),
    h('p','Look for the bookmark on a word or save a whole set. Practice it here on your own schedule.'),
    h('a.btn.btn-accent',{href:root},'Explore words',ico('arrow-r')));
}
function collection(table){
  const el=h('section.lx-collection');
  const list=h('div.lx-grid'),counter=h('p');
  const action=h('a.btn.btn-accent',{href:root+'/review'});
  let language='';
  const text=h('input',{type:'search',placeholder:'Filter your words',autocapitalize:'off','aria-label':'Filter your words',oninput:draw});
  const filters=segments([['','All'],['H','Hebrew & Aramaic'],['G','Greek']],language,value=>{language=value;draw()},'Saved language');
  function draw(){
    const words=saved();
    if(!words.length){el.replaceChildren(emptyDeck());return}
    countText(counter);
    const waiting=due().length;
    action.href=root+'/review'+(waiting?'':'?all=1');
    action.replaceChildren(ico('target'),document.createTextNode(waiting?'Review '+Math.min(10,waiting):'Practice again'));
    const q=plain(text.value);
    const rows=words.filter(([id])=>!language||id[0]===language).map(([id,s])=>{
      const e=table.get(id);
      if(!e||q&&![id,entryLabel(id),e.g,e.t,e.w].some(x=>plain(x).includes(q)))return null;
      const tile=wordTile(e,draw);
      const due=s.due<=Date.now();
      tile.querySelector('.lx-hit-text small').textContent=due?s.reps?'Due now':'New word': 'Due '+new Date(s.due).toLocaleDateString(undefined,{month:'short',day:'numeric'});
      if(due)tile.classList.add('due');
      return tile;
    }).filter(Boolean);
    list.replaceChildren(...(rows.length?rows:[h('p','No saved words match these filters.')]));
  }
  el.append(h('div.lx-alpha-title',h('div',h('div.lx-eyebrow','Vocabulary'),h('h1','Saved words'),counter),action),
    h('div.lx-line.lx-collection-filter',filters.node,h('div.lx-search',ico('search'),text)),list);
  draw();return {el};
}
function review(table,query){
  const all=saved();
  if(!all.length)return {el:emptyDeck()};
  const relaxed=query.has('all'),queue=(relaxed?mix(all):due()).filter(([id])=>table.has(id)).slice(0,10);
  let ix=0,attempt=0,success=0,dead=false;
  const el=h('section.lx-review'),stage=h('div.lx-review-card.card'),meter=h('div.lx-meter'),right=h('aside.lx-review-aside');
  const summary=h('div.lx-line',h('div.lx-eyebrow','Vocabulary review'),h('a.lx-go',{href:root+'/saved'},'Saved words',ico('arrow-r')));
  el.append(summary,meter,h('div.lx-review-body',stage,right));
  function end(){
    right.hidden=true;
    const waiting=due().length;
    const next=h('button.btn.btn-accent',{onclick:()=>{
      if(relaxed&&waiting){location.hash=root+'/review';return}
      if(!relaxed&&!waiting){location.hash=root+'/review?all=1';return}
      queue.splice(0,queue.length,...(relaxed?mix(saved()):due()).filter(([id])=>table.has(id)).slice(0,10));
      ix=success=0;draw();
    }},ico('refresh'),waiting?'Review due words':'Another practice');
    const headline=ix===0?'All caught up':relaxed?'Practice complete':success+' of '+ix+' remembered';
    const message=waiting?plural(waiting,'word')+' ready to review.':'You can practice again without changing your schedule.';
    stage.replaceChildren(h('h2',headline),h('p',message),h('div.lx-review-actions',next,h('a.btn.btn-soft',{href:root},'Explore more words')));
    if(ix>0&&success===ix)burstFrom(next);
  }
  async function draw(){
    const ticket=++attempt;
    meter.replaceChildren(...queue.map((_,k)=>h('i',{class:k<ix?'done':k===ix?'here':''})));
    if(ix>=queue.length){end();return}
    right.hidden=false;
    right.replaceChildren(h('div.lx-eyebrow',relaxed?'Extra practice':'Spaced review'),h('h3','Say what you remember'),
      h('p','Try to recall a short meaning. Picture an example from a story, then reveal the word and compare.'),
      h('p.lx-help',relaxed?'You can repeat this round as often as you like. Your scheduled dates stay the same.':
        'Choose Again to keep a word due. Good moves it one step ahead. Easy moves it two. Review intervals grow from one day to five weeks.'));
    const [id,s]=queue[ix],e=table.get(id);
    const form=glyph(e.w,id);
    const prompt=h('div.lx-flash',h('div.lx-eyebrow', (ix+1)+' of '+queue.length+' · '+(id[0]==='H'?'Hebrew & Aramaic':'Greek')),form,
      h('small',entryLabel(id)));
    const reveal=h('button.btn.btn-accent',{onclick:()=>flip()},ico('eye'),'Show answer');
    stage.dataset.color=id[0]==='H'?'gold':'sky';
    stage.replaceChildren(prompt,reveal);
    announce(form);
    if(ix)reveal.focus({preventScroll:true});
    const source=Promise.all([getLex(id),formsFor(id).catch(()=>[])]).catch(()=>[]);
    let flipped=false;
    async function flip(){
      if(flipped)return;flipped=true;
      function grade(choice){
        if(ticket!==attempt||dead)return;
        if(!relaxed)gradeWord(id,choice);
        if(choice!=='again')success++;
        ix++;draw();
      }
      const response=h('div.lx-sense',{role:'status'},h('h2',e.t||entryLabel(id)),h('p',e.g),
        h('a.lx-go',{href:entryHref(id)},'Open word study',ico('arrow-r')));
      const day=n=>n===1?'1 day':n+' days';
      const time=steps=>day([0,1,3,7,16,35][Math.min(5,s.box+steps)]);
      const grades=relaxed?h('button.btn.btn-accent',{onclick:()=>grade('practice')},'Continue',ico('arrow-r')):
        h('div.lx-grades',[['again','Again','Today'],['good','Good',time(1)],['easy','Easy',time(2)]].map(([choice,text,note])=>
          h('button',{onclick:()=>grade(choice)},text,h('small',note))));
      stage.replaceChildren(prompt,response,grades);announce(response);
      (grades.querySelector('button')||grades).focus({preventScroll:true});
      const [entry,forms]=await source;
      if(dead||ticket!==attempt||!entry)return;
      const variants=forms.filter(f=>!f.traditional);
      const variant=variants.length?variants[s.reps%Math.min(variants.length,6)]:forms[0];
      const verses=variant?.verses?.length?variant.verses:entry.verses;
      if(!verses?.length)return;
      const g=verses[s.reps%verses.length],r=fromGv(g);
      const verse=await getVerseText(g,'BSB').catch(()=>'');
      if(dead||ticket!==attempt)return;
      right.replaceChildren(h('div.lx-eyebrow','One occurrence'),
        variant?h('div.lx-example',glyph(variant.w,id),h('em',variant.t)):null,
        h('h3',formatRef(r)+' · BSB'),
        verse?h('p.lx-example-verse',verse):h('p','This verse has no text in this edition.'),
        variant?.traditional?h('small','Traditional Greek text only'):h('span'),
        h('a.lx-go',{href:refHref(r)},'Read in context',ico('arrow-r')));
      announce(right);
    }
  }
  draw();
  return {el,destroy:()=>{dead=true}};
}
export default async function view({params,query}){
  const section=params[0]||'';
  const idx=await loadLexIndex();
  const table=new Map(idx.map(r=>[r[0],lexRow(r)]));
  const body=({alphabet,saved:collection,review})[section]?.(table,query)||discover(table,query);
  const el=h('main.lx-page',nav(section),body.el);
  return {el,title:({alphabet:'Alphabets',saved:'Saved words',review:'Review words'})[section]||'Word study',
    mounted:body.mounted,destroy:body.destroy};
}
