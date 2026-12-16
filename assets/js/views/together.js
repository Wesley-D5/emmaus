import {h,clamp} from '../lib/dom.js';
import {ic} from '../lib/school.js';
import {parseRef,refHref} from '../lib/ref.js';
import {castArt} from '../content/scene-paintings.js';
import {painting,artThumb} from '../lib/painting.js';
import {sceneText,partReader} from '../lib/part-reader.js';
import {ensemble} from '../content/ensemble.js';
import {state,save,settings} from '../lib/store.js';
import {applyReading,readingControls} from '../lib/reading.js';
import {makePopover} from '../lib/popover.js';
import {reduced,burstFrom} from '../lib/motion.js';

const scenes='#/together',where=s=>scenes+'/'+s.id;
const story=(scene)=>refHref(parseRef(scene.ref))+'?t=BSB';
const finish=s=>state.performances[s.id]?.done;
const describe=s=>s.cast.length+' parts · '+Math.max(1,Math.round(s.words/147))+' min';
const shade=i=>['#e1bf7c','#79dacc','#f19c7d','#aabfff','#eb9dbf','#b5d582','#d1a8f4','#e5e3c6'][i%8];
const swatch=k=>({'--voice':shade(k)});
const button=(label,icon,act,cls='')=>h('button.tg-key',{class:cls,type:'button',title:label,'aria-label':label,onclick:act},ic(icon));
const section=s=>s.b>=17&&s.b<=21?'Poetry':s.b<39?'Israel’s story':s.b<=42?'The Gospels':'Early church';

function lobby(){
  const latest=ensemble.slice().filter(s=>state.performances[s.id]?.at&&!finish(s)).sort((a,b)=>state.performances[b.id].t-state.performances[a.id].t)[0]||ensemble[0];
  const art=painting(castArt(latest),{seed:'together'});
  const filters=['All scenes',...new Set(ensemble.map(section)),'Finished'];
  const count=h('span.tg-count');
  const list=h('div.tg-scenes');
  const search=h('input',{type:'search',placeholder:'Find a speaker or passage','aria-label':'Find a speaker or passage',autocomplete:'off'});
  const options=filters.map((label,i)=>h('button',{onclick:()=>{selected=i;render()}},label));
  const hero=h('header.tg-banner',art.el,h('div.tg-intro',
    h('a.tg-origin',{href:'#/listen'},ic('chev-l'),'Audio library'),
    h('h1','Read together'),
    h('p','Take a part or listen to the whole cast. The reading pauses for your lines. Read at your own pace, alone or with a group.'),
    h('a.tg-feature',{href:where(latest)},ic('play'),h('span',state.performances[latest.id]?.at&&!finish(latest)?'Continue · ':'',latest.title)),
    h('small','Berean Standard Bible · AI voices · No microphone needed')));
  const bar=h('div.tg-filters',h('nav',{'aria-label':'Filter scenes'},options),h('label',ic('search'),search));
  const el=h('div.tg-lobby',hero,bar,h('div.tg-sort',count,h('a',{href:'#/downloads?kind=ensemble'},ic('download'),'Downloads')),list);
  let selected=0;
  function render(){
    options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
    const q=search.value.toLowerCase().trim();
    const matches=ensemble.filter(s=>{
      if(selected&&(filters[selected]==='Finished'?!finish(s):section(s)!==filters[selected]))return false;
      return !q||[s.ref,s.title,...s.cast.map(p=>p.name)].join(' ').toLowerCase().includes(q);
    });
    count.textContent=matches.length+(matches.length===1?' scene':' scenes');
    list.replaceChildren(...matches.map(s=>{
      const played=state.performances[s.id];
      const copy=h('div',h('b',s.title),h('small',s.ref,' · ',describe(s)));
      return h('a.tg-card',{href:where(s)},
        h('div.tg-still',artThumb(castArt(s)),h('i',ic(finish(s)?'check':'play')),
          played&&(played.at||played.done)?h('span',finish(s)?'Finished':'Line '+(played.at+1)):null),
        copy);
    }));
    if(!matches.length)list.append(h('div.tg-empty',h('p',q?'No matching scenes.':'Your finished readings will appear here.'),
      h('button.btn.btn-soft',{onclick:()=>{selected=0;search.value='';render()}},'Show all scenes')));
  }
  search.oninput=render;render();
  return {el,title:'Read together',mounted:art.mount,destroy:art.destroy};
}

function classroom(query){
  const p=/^([a-z0-9-]+)\/([a-z0-9-]+)\/([1-9][0-9]?)$/.exec(query?.get('lesson')||'');
  return p?'#/learn/'+p[1]+'/'+p[2]+'?section='+p[3]:'';
}

function perform(scene,cues,query){
  const back=classroom(query),target=back||scenes;
  const choice=Number(query?.get('part'));
  const assignment=!!back&&query.has('part')&&Number.isInteger(choice)&&choice>=-1&&choice<scene.cast.length;
  const old=state.performances[scene.id];
  const usable=old?.key===scene.key;
  const initial=!assignment&&usable&&Number.isInteger(old.at)&&!old.finished?clamp(old.at,0,cues.length-1):0;
  const part=assignment?choice:usable&&Number.isInteger(old.part)?clamp(old.part,-1,scene.cast.length-1):-1;
  const art=painting(castArt(scene),{seed:'parts-'+scene.id});
  const menu=makePopover();
  let over=0,origin=0,here=-1,frame=0,free=false,ready=false,closed=false,lastMode='',lastPart=-2,scrollY=0;
  const role=h('select',{'aria-label':'Choose your part',onchange:()=>{free=false;engine.take(+role.value);focusLine()}},
    h('option',{value:-1},'Listen to everyone'),
    scene.cast.map(({name,count},i)=>h('option',{value:i},'Read as '+name+' · '+count+(count===1?' line':' lines'))));
  role.value=part;
  const roleName=h('span.tg-select-text');
  const caption=h('span.tg-prompt');
  const picker=h('label.tg-picker',ic('people'),roleName,ic('chev-d'),role);
  const home=h('a.tg-exit',{href:target},ic('chev-l'),back?'Lesson':'All scenes');
  const source=h('a.tg-bible',{href:story(scene),title:'Read the passage in the BSB'},ic('book'),scene.ref);
  const close=h('header.tg-header',home,source);
  const lead=h('div.tg-lead',h('div.tg-edition','BSB · AI voices'),h('h1',scene.title),h('p',scene.question));
  const artwork=h('div.tg-art',art.el,close,lead);
  const preference=button('Reading comfort','type',e=>menu.open(e.currentTarget,[readingControls(()=>{applyReading(el);focusLine()},true,'lesson')]));
  const reset=button('Return to the start','replay',()=>{free=false;engine.reset();focusLine()});
  const upper=h('div.tg-upper',picker,reset,preference);
  const index=h('span.tg-index');
  const jump=h('button.tg-catch',{hidden:true,onclick:()=>{free=false;focusLine()}},ic('target'),'Current line');
  const status=h('div.tg-status',{'aria-live':'polite'},caption,index);
  const rows=cues.map(([who,turn],i)=>{
    const speaker=scene.cast[who];
    const label=h('div.tg-speaker',h('i.tg-orb'),h('b',speaker.name),h('span.tg-yours','Your part'));
    return h('button.tg-line',{class:cues[i-1]?.[0]===who?'continuation':'',dataset:{who},style:swatch(who),onclick:()=>{
      free=false;
      if(engine.snapshot().at===i&&engine.snapshot().mode==='playing'){engine.pause();focusLine();return}
      engine.seek(i);focusLine();
    }},label,h('div.tg-prose',turn.map(([v,text],j)=>[j?' ':'',h('sup',v),text])));
  });
  const script=h('div.tg-script',{role:'region','aria-label':'Script · Berean Standard Bible',tabindex:0},rows);
  const prev=button('Previous line','skip-back',()=>step(-1));
  const next=button('Next line','skip-next',()=>step(1));
  const toggle=h('button.tg-toggle',{onclick:go});
  const listen=h('button.tg-model',{onclick:()=>{free=false;engine.example();focusLine()}});
  const progress=h('div.tg-fill',h('i'));
  const dock=h('div.tg-dock',progress,status,h('div.tg-actions',prev,toggle,next,listen));
  const card=h('div.tg-answer',{hidden:true},h('span.tg-award',ic('check'),'Scene complete'),h('h2',scene.question),
    h('div.tg-last',h('a',{href:story(scene)},ic('book'),'Read in context'),h('a',{href:target},back?'Return to lesson':'More scenes',ic('arrow-r'))));
  const panel=h('div.tg-panel',upper,h('div.tg-pane',script,jump,card),dock);
  const el=h('section.tg-reader',artwork,panel);
  applyReading(el);
  function focusLine(snap=false){
    if(closed||!ready||here<0||free||script.hidden)return;
    cancelAnimationFrame(frame);
    jump.hidden=true;
    frame=requestAnimationFrame(()=>{
      const row=rows[here];
      if(!row||closed||free)return;
      const delta=row.getBoundingClientRect().top-script.getBoundingClientRect().top;
      const inset=Math.min(script.clientHeight*.19,Math.max(9,(script.clientHeight-row.offsetHeight)*.45));
      const top=script.scrollTop+delta-inset;
      origin=top;over=row.offsetHeight-script.clientHeight+inset+11;
      const smooth=!snap&&!reduced()&&over<=0&&Math.abs(delta)<script.clientHeight*1.2;
      script.scrollTo({top,behavior:smooth?'smooth':'instant'});
    });
  }
  function unlock(){
    if(engine.snapshot().mode==='finished')return;
    free=true;jump.hidden=false;
  }
  script.addEventListener('wheel',unlock,{passive:true});
  script.addEventListener('touchmove',unlock,{passive:true});
  script.addEventListener('keydown',e=>{
    if(['PageDown','PageUp','Home','End','ArrowDown','ArrowUp'].includes(e.key))unlock();
  });
  script.addEventListener('scroll',()=>{
    const delta=script.scrollTop-scrollY;scrollY=script.scrollTop;
    if(free&&settings.compactBars&&Math.abs(delta)>5)el.classList.toggle('slim',delta>0&&scrollY>72);
  },{passive:true});
  function go(){free=false;engine.toggle();focusLine()}
  function step(n){free=false;engine.move(n);focusLine()}
  function update({at,mode,mine,part,total}){
    const finished=mode==='finished',row=rows[at],reader=scene.cast[cues[at][0]];
    const live=mode==='playing',model=mode==='example',waiting=mode==='turn';
    const pending=mode==='loading',error=mode==='error';
    const different=here!==at,first=here===-1;
    if(here>=0&&different){rows[here].removeAttribute('aria-current');over=0}
    here=at;
    el.dataset.stage=mode;
    row.setAttribute('aria-current','step');
    if(part!==lastPart){
      rows.forEach((r,i)=>r.classList.toggle('mine',cues[i][0]===part));
      roleName.textContent=part<0?'Listen to everyone':'Read as '+scene.cast[part].name;
      role.value=String(part);
      lastPart=part;
    }
    const dot=swatch(cues[at][0])['--voice'];
    el.style.setProperty('--cue',dot);
    index.textContent=(at+1)+' / '+total;
    const text=finished?'All lines read':waiting?'Your turn · '+reader.name:
      pending?'Preparing audio…':model?'Listen · '+reader.name:error?'Audio unavailable. Read along or retry.':
        live?reader.name:part>=0?'Pauses for '+scene.cast[part].name:'Choose a part or listen to all';
    if(caption.textContent!==text)caption.textContent=text;
    script.hidden=finished;card.hidden=!finished;
    if(finished||waiting||!free)el.classList.remove('slim');
    if(waiting||finished)free=false;
    jump.hidden=!free;
    if(different||mode!==lastMode){
      toggle.replaceChildren(ic(finished?'replay':waiting?'check':pending?'x':error?'refresh':live||model?'pause':'play'),
        finished?'Read again':waiting?'Done reading':live?'Pause':pending?'Cancel':error?'Retry audio':model?'Pause':at||mode==='paused'?'Resume':'Begin');
      if(!finished&&(different||waiting||lastMode==='finished'))focusLine(first||lastMode==='finished');
      listen.replaceChildren(ic(model?'stop':'headphones'),h('span',model?'Stop':'Hear line'));
    }
    listen.hidden=!mine||finished;
    listen.title=model?'Stop the example':'Hear this line';
    listen.setAttribute('aria-label',listen.title);
    prev.disabled=at===0&&!finished;next.disabled=finished;
    next.setAttribute('aria-label',at===total-1?'Finish reading':'Next line');
    prev.hidden=next.hidden=finished;
    const existing=state.performances[scene.id]||{};
    if(!first||existing.at||existing.done){
      state.performances[scene.id]={key:scene.key,part,at,finished,t:Date.now(),done:finished?Date.now():existing.done||0};
      save();
    }
    if(finished&&lastMode!=='finished'){
      if(!reduced())burstFrom(card.firstChild,{count:29,power:.65});
      card.scrollTop=0;
    }
    lastMode=mode;
  }
  const engine=partReader(scene,cues,{part,start:initial,change:update,progress:f=>{
    progress.firstChild.style.transform='scaleX('+((here+f)/cues.length)+')';
    if(over>0&&!free&&(lastMode==='playing'||lastMode==='example')){
      const p=clamp((f-.12)/.74,0,1);
      script.scrollTop=origin+over*(reduced()?(p>=.58?1:0):p);
    }
  }});
  engine.refresh();
  const resized=()=>focusLine(true);
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resized);
  return {el,title:scene.title,
    mounted(){
      ready=true;art.mount();observer?.observe(panel);focusLine(true);
      document.fonts?.ready.then(()=>{if(!closed)focusLine(true)});
    },
    destroy(){closed=true;observer?.disconnect();cancelAnimationFrame(frame);art.destroy();menu.close();engine.destroy()},
    key(e){
      if(menu.isOpen||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return;
      const button=/^(BUTTON|A)$/.test(e.target?.tagName);
      if(e.key==='Escape')location.hash=target;
      else if(e.key===' '&&!button){e.preventDefault();go()}
      else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
      else if(e.key==='ArrowRight'){e.preventDefault();step(1)}
    }};
}
export default async function together(ctx){
  const scene=ensemble.find(s=>s.id===ctx.params[0]);
  if(!scene)return lobby();
  try{return perform(scene,await sceneText(scene),ctx.query)}
  catch(e){
    return {el:h('div.wrap',h('div.empty',h('h2','This scene is unavailable'),h('p','Reconnect to load the reading.'),
      h('a.btn.btn-soft',{href:classroom(ctx.query)||scenes},classroom(ctx.query)?'Return to lesson':'All scenes'))),title:'Read together'};
  }
}
