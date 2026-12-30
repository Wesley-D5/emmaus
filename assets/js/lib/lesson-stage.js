// Immersive teaching shares the lesson's audio element and activity state.
// A change of scene never invokes an answer, marks work or starts a second voice.
import {h,clamp} from './dom.js';
import {icon} from './icons.js';
import {settings} from './store.js';
import {applyReading,readingControls} from './reading.js';
import {makePopover} from './popover.js';
import {artOf,painting} from './painting.js';
import {holdScene,revealScene} from './scene-turn.js';
import {peek} from './living/peek.js';
import {reduced} from './motion.js';
import {verseScroll} from './verse-scroll.js';
import {stageInputs,jumpButton,jumpPosition,textSwitch} from './immersive-controls.js';
import {framesFor} from './lesson-frames.js';
import {lessonVisual} from './lesson-visual.js';
const glyph=code=>h('i',{'aria-hidden':'true',html:icon(code)});
const button=(key,title,code,fn)=>h('button.vv-tool.le-'+key,{type:'button',title,'aria-label':title,onclick:fn},glyph(code));

export function lessonStage({course,lesson,player,script,titles,types,first=0,done,finished,refresh}){
  const ctl=new AbortController(),{signal}=ctl,menu=makePopover();
  const {dock}=player,home=dock.parentElement;
  const frames=framesFor({lesson,script,titles,types,cover:artOf(course,lesson)});
  const dlg=h('dialog.verse-view.le-stage',{'aria-label':'Immerse · '+lesson.title,dataset:{scene:'cinema'}});
  const artBox=h('div.vv-art'),cover=h('div.vv-cover',artBox);
  const returnBtn=button('close','Back to the lesson','chev-l',()=>close());
  const prev=button('before','Previous section','chev-l',()=>section(-1));
  const next=button('after','Next section','chev-r',()=>section(1));
  const name=h('span.vv-reference',course.title);
  const caption=h('div.vv-caption',name,h('h1',lesson.title));
  const controls=h('div.vv-actions',returnBtn,caption,h('div.vv-step',prev,next));
  const tilt=button('tilt','Tilt to explore','tilt',null);tilt.hidden=true;
  const moving=h('span.vv-moving',{hidden:true,role:'status'});
  const voice=button('voice','Choose a voice','volume',e=>player.voices(e.currentTarget));
  const type=button('type','Reading comfort','type',e=>{
    menu.open(e.currentTarget,readingControls(()=>{style();refresh();sync(true)},true,'immersiveLesson'));
  });
  const visual=lessonVisual({seek:i=>go(i),practice:()=>{player.pause();close(true,true)}});
  const tabs=h('div.vv-tools',voice,tilt,type);
  const slider=h('div.le-meter',{'aria-hidden':'true'},h('i'));
  const lines=h('div.vv-copy',{tabindex:0});
  const describe=()=>lines.setAttribute('aria-label',(pictureOnly()?'Picture only. ':'Spoken lesson. ')+'Swipe sideways between sections and up or down for lines.');
  const notice=h('button.vv-reset',{hidden:true,onclick:()=>{scroll.stop();away=false;center(true)}},glyph('target'),'Return to voice');
  const hint=h('span.vv-seek-hint',{role:'status',hidden:true});
  const canvas=h('div.vv-canvas',lines,notice,hint,moving);
  const jump=jumpButton('Choose a lesson line',e=>pick(e.currentTarget));
  const wake=h('button.vv-listen',{onclick:()=>go(wake.dataset.replay?0:current,true)},glyph('play'),'Listen from here');
  const idle=h('div.vv-idle',wake,h('button.le-done',{onclick:()=>close(true,true)},'View lesson'));
  const bottom=h('div.vv-bottom',idle);
  const rows=script.lines.map((text,i)=>{
    const frame=frames[i];
    const answer=frame.k==='answer';
    return h('button.vv-line.le-line',{dataset:{cue:i,answer:String(answer)},onclick:()=>go(i,true)},
      h('span.vv-no',String(i+1)),h('span.le-speaking',answer?'Explanation · Tap to hear it':text));
  });
  lines.replaceChildren(...rows);
  const pictureOnly=()=>dlg.classList.contains('vv-picture-only');
  const textControl=textSwitch(dlg,lines,hidden=>{
    scroll.stop();away=false;notice.hidden=true;
    dlg.dataset.seek=String(hidden||settings.verseSeek!==false);describe();
    if(!hidden)requestAnimationFrame(()=>{if(!closed){center(true);sync(true)}});
  });
  tabs.insertBefore(textControl,type);
  dlg.append(cover,controls,tabs,slider,canvas,visual.el,bottom);
  let closed=false,pending=null,current=-1,art=null,stopLooking=null;
  let away=false,tick=0,resizing=0,seen=-1,lastProgress=-1,previewIndex=-1;
  const scroll=verseScroll(lines,{
    signal,rows:()=>rows,picture:pictureOnly,canSeek:()=>!dlg.classList.contains('choosing-text')&&(pictureOnly()||settings.verseSeek!==false),
    position:()=>pending?.i??current,swipe:(dir,from)=>go(from+dir,true),
    read:i=>go(i,true),
    bars:value=>dlg.classList.toggle('vv-compact',value&&!!settings.compactBars),
    browse:seek=>{away=true;notice.hidden=seek},
    preview:i=>{
      rows[previewIndex]?.removeAttribute('data-preview');previewIndex=i;
      if(i>=0)rows[i].setAttribute('data-preview','');
      hint.hidden=i<0;
      if(i>=0)hint.textContent=frames[i].tag+' · '+(i+1)+' / '+rows.length;
    }
  });
  function style(){
    applyReading(dlg);
    dlg.dataset.seek=String(pictureOnly()||settings.verseSeek!==false);describe();
    dlg.dataset.align=settings.verseAlign==='center'?'center':'start';
    dlg.dataset.tone=['pearl','mint'].includes(settings.verseTone)?settings.verseTone:'gold';
    dlg.style.setProperty('--vv-shade',clamp((+settings.verseShade||53)/100,.20,.90));
    if(!settings.compactBars)dlg.classList.remove('vv-compact');
  }
  function pick(anchor){
    const list=h('div.le-picker',frames.map((f,i)=>h('button',{
      'aria-label':'Line '+(i+1)+' · '+f.tag,'aria-current':current===i?'true':null,
      onclick:()=>{menu.close(true);go(i)}
    },h('b',i+1),h('span',f.k==='answer'?'Explanation':script.map[i]?.l||f.heading))));
    menu.open(anchor,[h('div.menu-title','Jump to a line'),h('p.step-help','Swipe sideways for sections and up or down for individual lines.'),list]);
    requestAnimationFrame(()=>list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',behavior:'instant'}));
  }
  function section(dir){
    const block=(frames[current]?.b??-1)+dir;
    if(block===-1)go(0);
    else if(block>=0&&Number.isInteger(script.starts[block]))go(script.starts[block]);
  }
  function go(i,play=!player.state.paused){
    if(!rows[i]||closed)return;
    scroll.stop();away=false;pending=null;
    const s=player.state;
    mark(i,true);
    if(!s.active){
      if(play)player.start(i,{fresh:true});
      return;
    }
    if(s.loading&&!s.canSeek){pending={i,play};return}
    player.jump(i,play);
  }
  function center(immediate=false,follow=false){
    if(dlg.classList.contains('choosing-text')||!dlg.open||away||scroll.active||!rows[current])return;
    notice.hidden=true;
    const rect=rows[current].getBoundingClientRect(),box=lines.getBoundingClientRect();
    const long=rect.height>box.height*.8;
    if(follow&&!long)return;
    const fraction=long?player.cueProgress(current)?.fraction||0:0;
    const offset=long?clamp((fraction-.06)*1.17,0,1)*Math.max(0,rect.height-box.height*.85)-box.height*.06:
      -(box.height-rect.height)*.43;
    const delta=rect.top-box.top+offset;
    if(follow&&reduced()&&delta<box.height*.55)return;
    if(Math.abs(delta)>1)lines.scrollTo({top:lines.scrollTop+delta,behavior:immediate||reduced()?'instant':'smooth'});
  }
  function mark(i,force=false){
    const f=frames[i];
    if(!f||closed)return;
    if(i===current&&!force)return;
    const dir=i-current;
    rows[current]?.removeAttribute('aria-current');
    rows[i].setAttribute('aria-current','true');
    current=i;
    if(i>seen){
      for(let j=seen+1;j<=i;j++)if(frames[j].k==='answer'){
        rows[j].lastElementChild.textContent=script.lines[j];rows[j].dataset.answer='false';
      }
      seen=i;
    }
    jumpPosition(jump,i,frames.length,'line');
    prev.disabled=f.b<0;next.disabled=f.b>=lesson.blocks.length-1;
    if(art?.el.dataset.art!==f.picture){
      const held=holdScene(art);
      art?.destroy();
      art=painting(f.picture,{seed:lesson.id});
      artBox.replaceChildren(art.el);
      art.mount();revealScene(art,held,dir);
      if(stopLooking)stopLooking.reframe(art);
      else stopLooking=peek(dlg,art,tilt,moving);
    }
    visual.update(f);
    if(away)notice.hidden=false;
    else if(!dock.dataset.clock||!player.state.active)center(force);
    progress();
  }
  function progress(){
    const fraction=player.cueProgress(current)?.fraction||0;
    const value=(current+fraction)/rows.length;
    if(Math.abs(value-lastProgress)>.00005){
      slider.firstChild.style.transform='scaleX('+value+')';lastProgress=value;
    }
  }
  function sync(immediate=false){
    clearTimeout(tick);
    if(closed||document.hidden)return;
    const s=player.state;
    if(!scroll.active&&!pending&&s.active&&!s.loading&&!s.failed){
      if(!away&&s.index>=0&&current!==s.index)mark(s.index,immediate);
      else if(immediate)center(true);
      progress();
    }
    if(!s.paused&&s.active&&!s.failed)tick=setTimeout(sync,140);
  }
  function cue(i,follow,force){
    if(i<0||closed||pending||scroll.moving)return;
    if(force&&follow)away=false;
    mark(i,force);sync();
  }
  function change(){
    if(closed)return;
    const s=player.state;
    idle.hidden=s.active;
    if(s.active&&wake.dataset.replay){delete wake.dataset.replay;wake.replaceChildren(glyph('play'),'Listen from here');idle.replaceChildren(wake)}
    const who=s.track?.name||'Voice';
    voice.title='Choose voice · '+who;
    voice.setAttribute('aria-label',voice.title);
    voice.replaceChildren(glyph('volume'),h('span',who));
    if(pending&&(!s.loading||s.canSeek)){
      const saved=pending;pending=null;
      if(s.active&&!s.failed)queueMicrotask(()=>go(saved.i,saved.play));
    }
    sync();
  }
  function end(){
    if(closed)return;
    slider.firstChild.style.transform='scaleX(1)';
    wake.replaceChildren(glyph('play'),'Play again');
    wake.dataset.replay='true';
    if(finished)idle.replaceChildren(wake,h('a.le-done',{href:finished},'Next lesson',glyph('arrow-r')));
    else idle.replaceChildren(wake,h('button.le-done',{onclick:()=>close(true,true)},'Review lesson'));
  }
  function snapshot(){
    if(closed)return null;
    const s=player.state;
    return {type:'lesson',id:script.key,at:current,voice:s.track?.id,active:s.active,seconds:player.cueProgress(current)?.seconds};
  }
  function close(restore=true,practice=false){
    if(closed)return;
    closed=true;
    clearTimeout(tick);cancelAnimationFrame(resizing);
    menu.close();player.closeMenu();ctl.abort();observer.disconnect();
    visual.destroy();stopLooking?.();art?.destroy();jump.remove();
    home.append(dock);dlg.close();dlg.remove();
    done(restore,frames[current]?.b??-1,practice);
  }
  stageInputs({dialog:dlg,surface:lines,signal,step:d=>go((pending?.i??current)+d),turn:section,move:section,play:()=>player.toggle(),close:()=>close()});
  const observer=new ResizeObserver(()=>{
    cancelAnimationFrame(resizing);
    resizing=requestAnimationFrame(()=>{if(!closed&&!dock.dataset.clock)center(true)});
  });
  dlg.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.target.closest('input,textarea,select,.menu')||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key.toLowerCase()==='t'){textControl.click();e.preventDefault();return}
    if(e.key===' '&&!e.target.closest('button:not(.le-line),a')){player.toggle();e.preventDefault()}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){go((pending?.i??current)+(e.key==='ArrowUp'?-1:1),true);e.preventDefault();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      const d=e.key==='ArrowLeft'?-1:1;
      if(e.shiftKey)go(current+d);else section(d);
      e.preventDefault();
    }
  });
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  document.addEventListener('visibilitychange',()=>sync(true),{signal});
  document.body.append(dlg);style();dlg.showModal();bottom.append(dock);
  dock.querySelector('.sound-row').prepend(jump);
  dlg.focus({preventScroll:true});
  observer.observe(lines);mark(clamp(first,0,rows.length-1),true);change();
  function wordView(i){
    if(closed||current!==i||pending)return;
    return {root:rows[i]?.lastElementChild,port:lines,literal:true,speaking:visual.speaking,
      follow:!away&&!scroll.active&&!dlg.classList.contains('choosing-text')};
  }
  return {close,change,cue,end,snapshot,wordView};
}
