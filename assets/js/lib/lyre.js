// A short refrain is easy to hear but hard to see on a long page. Let the
// reader echo a pattern or put a response of their own between the lines.
import {h,clamp} from './dom.js';
import {reduced,burstFrom} from './motion.js';
import {icon} from './icons.js';
import {instrument,recording,strings} from './strings.js';
import {state,save} from './store.js';

const glyph=name=>h('i',{html:icon(name),'aria-hidden':'true'});
const line=(label,name,onclick)=>h('button.str-action',{type:'button',onclick},glyph(name),label);
const ns='http://www.w3.org/2000/svg';
const svg=(name,props)=>{
  const node=document.createElementNS(ns,name);
  for(const [key,v] of Object.entries(props))node.setAttribute(key,v);
  return node;
};

let serial=0;
// Dusk over the rooftops. The pegs, soundboard and animated strings all
// use the same view box. The hit areas remain full height on a small screen.
function carving(){
  const id='wood'+(++serial),wood='url(#'+id+')',gold='url(#'+id+'g)';
  const pic=svg('svg',{viewBox:'0 0 600 318',preserveAspectRatio:'none','aria-hidden':'true'});
  pic.innerHTML='<defs><linearGradient id="'+id+'" x2="0" y2="1" gradientUnits="objectBoundingBox">'+
    '<stop stop-color="#d9833b"/><stop offset=".18" stop-color="#88432b"/><stop offset=".6" stop-color="#462237"/><stop offset="1" stop-color="#241320"/>'+
    '</linearGradient><linearGradient id="'+id+'g" x2="0" y2="1"><stop stop-color="#fff2ac"/><stop offset=".3" stop-color="#f7bf63"/><stop offset=".8" stop-color="#a45c32"/><stop offset="1" stop-color="#f3bf5c"/></linearGradient></defs>';
  const draw=(tag,attrs)=>{const el=svg(tag,attrs);pic.append(el);return el;};
  let seed=4;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<86;i++){
    const u=rand()*600,v=rand()*167,s=.36+rand()*1.2;
    if(i%8)draw('circle',{cx:u,cy:v,r:s,fill:'#fff9d8',opacity:.27+.64*rand()});
    else draw('path',{d:'M0 -7 Q.6 -.6 5 0 Q.5 .5 0 7 Q-.6 .6 -5 0 Q-.7 -.8 0 -7Z',transform:'translate('+u+' '+v+') scale('+s*.67+')',fill:'#fff2bf'});
  }
  draw('path',{d:'M0 138L42 155 80 148 121 150 180 163 203 160 235 170 297 161 348 173 423 128 456 134 520 93 547 89 600 109V318H0Z',fill:'#684265',opacity:'.74'});
  draw('path',{d:'M0 182L142 154 184 162 235 186 267 175 324 188 402 157 435 166 501 134 546 130 600 118V318H0Z',fill:'#473558'});
  for(let i=0;i<32;i++){
    const x=i*20-5,y=148+43*Math.sin(x/157)+32*rand();
    draw('rect',{x,y,width:26,height:160,fill:rand()<.5?'#271f3c':'#312641'});
    if(i%6===0)draw('path',{d:'M'+x+' '+y+'q13-29 26 0Z',fill:'#271f3c'});
    for(let j=0;j<3;j++)if(rand()<.65)draw('rect',{x:x+6*j+5,y:y+7,width:2.6,height:6,rx:1,fill:'#ffca80',opacity:.4+.58*rand()});
  }
  for(const t of ['', 'translate(600 0) scale(-1 1)']){
    const g=draw('g',{transform:t});
    g.append(svg('path',{d:'M66 21 C63 5 37 5 37 24 C37 36 49 38 54 29 C44 31 46 20 52 21 C64 26 13 93 13 170 C13 252 63 275 124 277 L119 247 C31 224 36 134 62 65 Q71 38 66 21Z',
      fill:wood,stroke:'#eeac5a','stroke-width':2}));
    g.append(svg('path',{d:'M27 189 Q20 115 55 44 M27 159 Q16 139 27 130 M30 141 Q42 131 41 115 M32 119 Q23 102 37 95 M38 99 Q49 93 50 76',
      stroke:'#eac269',fill:'none','stroke-width':3,'stroke-linecap':'round'}));
  }
  draw('rect',{x:59,y:24,width:482,height:15,rx:7,fill:wood,stroke:'#e5ac59','stroke-width':1.45});
  draw('path',{d:'M16 216 Q300 235 584 216 Q576 315 300 310 Q23 315 16 216Z',fill:wood,stroke:'#df9f54','stroke-width':2});
  draw('path',{d:'M21 229Q300 252 579 229 M39 258Q300 343 562 258 M50 265Q300 353 552 265',fill:'none',stroke:'#d99a60','stroke-width':1.4,opacity:.75});
  const moving=[];
  for(let n=0;n<6;n++){
    const x=100+n*80;
    draw('rect',{x:x-6,y:20,width:12,height:22,rx:4,fill:gold});
    draw('circle',{cx:x,cy:254,r:10,fill:'#372737',stroke:'#e5b467','stroke-width':2});
    draw('circle',{cx:x,cy:254,r:5,fill:gold});
    const wire=draw('path',{d:'M'+x+' 40V252',fill:'none',stroke:'#ffe8aa','stroke-width':2.12-n*.2,'vector-effect':'non-scaling-stroke'});
    moving.push({x,wire,birth:-1e4});
  }
  for(let n=-4;n<=4;n++)draw('path',{transform:'translate('+(300+n*25)+' '+(285-Math.abs(n)*1.5)+')',d:n===0?'M-11 0L0 -10 11 0 0 10Z':'M-8 0L0 -4 8 0 0 4Z',fill:gold});
  return {pic,moving};
}

export function lyre({pattern='1346-5431',key,tempo=420}) {
  const demo=Array.from(pattern,(n,i)=>[Number(n),tempo*i]).filter(([n])=>n>0);
  const {pic,moving}=carving(),sound=instrument();
  const saved=state.melodies[key]?.notes;
  let phrase=Array.isArray(saved)?saved.slice(0,16):[],undoClear=null;
  let mode='echo',position=0,playing=null,anim=0,tick=0,lastPluck=0,downloadUrl='';
  const echo=h('button',{onclick:()=>switchTo('echo')},'Echo');
  const compose=h('button',{onclick:()=>switchTo('write')},'Compose');
  const title=h('div.str-switch',{role:'group','aria-label':'Play mode'},echo,compose);
  const status=h('div.str-status',{role:'status'});
  const score=h('div.str-score');
  const example=line('Hear it','play',()=>sequence(demo,'echo'));
  const replay=line('Listen','play',()=>sequence(phrase,'write'));
  const again=line('Restart','refresh',()=>{stop();position=0;update()});
  const undo=line('Undo','arrow-l',()=>{
    stop();
    if(undoClear){phrase=undoClear;undoClear=null}
    else phrase.pop();
    commit();
  });
  const clear=line('Clear','x',()=>{stop();undoClear=phrase;phrase=[];commit()});
  const download=line('Save audio','download',()=>{
    if(!phrase.length)return;
    if(downloadUrl)URL.revokeObjectURL(downloadUrl);
    downloadUrl=URL.createObjectURL(recording(phrase));
    const link=h('a',{download:'Emmaus · My refrain.wav',href:downloadUrl});
    document.body.append(link);link.click();link.remove();
  });
  const pad=h('div.str-pad',{role:'group','aria-label':'Six strings, low to high. Tap or sweep, or use the number keys one to six.'});
  const buttons=strings.map((name,i)=>h('button.str-key',{type:'button','aria-label':'String '+(i+1)+', '+name,'aria-keyshortcuts':String(i+1),
    onclick:event=>{if(!event.detail)hit(i+1);buttons[i].focus({preventScroll:true});}},h('b',String(i+1))));
  pad.append(...buttons);
  const face=h('div.str-art',pic,pad);
  const controls=h('div.str-controls',example,again,replay,undo,clear,download);
  const el=h('div.strings',h('div.str-top',title,score),face,status,controls);
  let audioFailed=false;
  function message(s){
    status.textContent=audioFailed?'Sound unavailable here. Try a browser with Web Audio.':s;
  }
  function update(){
    const playingNow=!!playing,learn=mode==='echo',win=position===demo.length;
    echo.setAttribute('aria-pressed',String(learn));compose.setAttribute('aria-pressed',String(!learn));
    const list=learn?demo:phrase;
    score.replaceChildren(...list.map(([v,t],i)=>h('span',{class:learn&&i<position?'done':learn&&i===position&&!playingNow?'goal':'',
      style:{'--pause':+(i>0&&t-list[i-1][1]>tempo*1.4)}},String(v))));
    if(!list.length)score.append(h('small','Up to 16 notes'));
    buttons.forEach((b,i)=>b.classList.toggle('next',learn&&!playingNow&&demo[position]?.[0]===i+1));
    example.hidden=again.hidden=!learn;
    replay.hidden=undo.hidden=clear.hidden=download.hidden=learn;
    replay.disabled=clear.disabled=download.disabled=!phrase.length;undo.disabled=!phrase.length&&!undoClear;
    if(playingNow)message(learn?'Listen, then echo the pattern.':'Playing your refrain.');
    else if(learn)message(win?'You played it. Try singing a line over the pattern.':
      position?'Next, pluck string '+demo[position][0]+'.':'Play the lit string or use keys 1 to 6.');
    else message(!phrase.length?'Pluck the strings to write your own response.':
      phrase.length===16?'All 16 notes saved. Listen, undo or save your audio.':phrase.length+' of 16 notes · Saved on this device');
    example.replaceChildren(glyph(playingNow?'stop':'play'),playingNow?'Stop':'Hear it');
    replay.replaceChildren(glyph(playingNow?'stop':'play'),playingNow?'Stop':'Listen');
    undo.replaceChildren(glyph('arrow-l'),undoClear?'Restore':'Undo');
  }
  function switchTo(next){stop();mode=next;position=0;lastPluck=0;update();}
  function commit(){
    if(phrase.length)state.melodies[key]={notes:phrase.slice(),t:Date.now()};
    else delete state.melodies[key];
    save();update();
  }
  function step(now) {
    anim=0;
    for(const {x,wire,birth} of moving){
      const t=(now-birth)/1000;
      if(t>1.2||reduced()){
        if(wire.dataset.live){wire.setAttribute('d','M'+x+' 40V252');delete wire.dataset.live}
        continue;
      }
      const a=14*Math.exp(-5.7*t)*Math.sin(t*59-.6);
      const b=7*Math.exp(-9*t)*Math.cos(t*101);
      wire.setAttribute('d','M'+x+' 40 C'+(x+a-b)+' 105 '+(x+a+b)+' 189 '+x+' 252');
      wire.dataset.live='1';
      if(!anim)anim=requestAnimationFrame(step);
    }
  }
  function light(n){
    moving[n-1].birth=performance.now();
    if(!anim&&!reduced())anim=requestAnimationFrame(step);
    const button=buttons[n-1];
    button.classList.add('struck');
    clearTimeout(button.hit);
    button.hit=setTimeout(()=>button.classList.remove('struck'),310);
  }
  function play(notes){
    el.dispatchEvent(new CustomEvent('emmaus:instrument',{bubbles:true}));
    try{audioFailed=false;return sound.play(notes)}
    catch{audioFailed=true;message('');return null}
  }
  function stop(){
    sound.hush();
    if(playing){
      cancelAnimationFrame(tick);playing=null;update();
    }
  }
  function hit(n){
    if(playing)stop();
    light(n);
    play([[n,0]]);
    if(mode==='echo'){
      if(position===demo.length)position=0;
      if(n===demo[position][0]){
        position++;update();
        if(position===demo.length&&!reduced())burstFrom(buttons[n-1],{count:12,power:.6});
      }else {update();message('Try string '+demo[position][0]+' next.')}
    }else if(phrase.length<16){
      const time=performance.now(),gap=lastPluck?clamp(Math.round(time-lastPluck),40,1600):tempo;
      lastPluck=time;undoClear=null;
      phrase.push([n,phrase.length?phrase.at(-1)[1]+gap:0]);commit();
    }
  }
  function sequence(list,name){
    if(playing)return stop();
    if(!list.length)return;
    if(name==='echo')position=0;
    const elapsed=play(list);
    if(!elapsed)return;
    playing=name;update();
    let i=0,previous=null;
    const timeout=performance.now()+list.at(-1)[1]+4000;
    function show(){
      const ms=elapsed();
      if(performance.now()>timeout){stop();message('Try again with audio enabled.');return}
      while(i<list.length&&ms>=list[i][1]){
        previous?.classList.remove('now');
        light(list[i][0]);previous=score.children[i];previous?.classList.add('now');
        i++;
      }
      if(ms>list.at(-1)[1]+700){playing=null;update();return}
      tick=requestAnimationFrame(show);
    }
    tick=requestAnimationFrame(show);
  }
  const pressed=new Map();
  function pick(e){
    const r=pad.getBoundingClientRect();
    return clamp(1+Math.floor(6*(e.clientX-r.left)/r.width),1,6);
  }
  pad.addEventListener('pointerdown',e=>{
    if(e.button>0)return;
    if(e.pointerType==='mouse')e.preventDefault();
    const n=pick(e);
    pressed.set(e.pointerId,n);pad.setPointerCapture?.(e.pointerId);
    buttons[n-1].focus({preventScroll:true});hit(n);
  });
  pad.addEventListener('pointermove',e=>{
    const start=pressed.get(e.pointerId);
    if(!start)return;
    const end=pick(e),d=Math.sign(end-start);
    for(let i=start;i!==end;i+=d)hit(i+d);
    pressed.set(e.pointerId,end);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>pressed.delete(e.pointerId));
  el.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(/^[1-6]$/.test(e.key)){
      e.preventDefault();e.stopPropagation();
      if(!e.repeat)hit(Number(e.key));
    }else if(e.key==='Escape'&&playing){e.preventDefault();e.stopPropagation();stop()}
    else if(e.key===' ')e.stopPropagation();
  });
  el.addEventListener('emmaus:hush',stop);
  const hidden=()=>{if(document.hidden)stop()};
  document.addEventListener('visibilitychange',hidden);
  update();
  return {el,stop,destroy(){
    stop();document.removeEventListener('visibilitychange',hidden);
    cancelAnimationFrame(anim);sound.destroy();
    if(downloadUrl)URL.revokeObjectURL(downloadUrl);
    for(const button of buttons)clearTimeout(button.hit);
  }};
}
