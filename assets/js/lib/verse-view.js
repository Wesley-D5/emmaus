// Verse view shares a single media element, transport, bookmarks and passage
// limits with the reader. It can be opened or closed without a seek or a restart.
import {h} from './dom.js';
import {verseId} from './passage-text.js';
import {holdScene,revealScene} from './scene-turn.js';
import {stageInputs,jumpButton,jumpPosition,textSwitch} from './immersive-controls.js';
import {peek} from './living/peek.js';
import {immersiveStudy} from './immersive-study.js';
import {verseScroll} from './verse-scroll.js';
import {icon} from './icons.js';
import {settings,state,toggleBookmark} from './store.js';
import {prevChapter,nextChapter,gv,BOOKS} from './ref.js';
import {applyReading,readingControls} from './reading.js';
import {makePopover} from './popover.js';
import {painting} from './painting.js';
import {storyArt,storyTitle} from './story-art.js';
import {reduced} from './motion.js';
import {trackType} from './audio.js';

const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
const tool=(cls,label,symbol,handler,caption)=>h('button.vv-tool',{class:'vv-'+cls,'aria-label':label,title:label,onclick:handler},
    glyph(symbol),caption&&h('span',caption));

export function verseView({player,onClose,onType,onStudy,onStep}){
  const {dock}=player,home=dock.parentElement,oldLabel=dock.querySelector('.sound-label');
  const menu=makePopover();
  const ctl=new AbortController(),{signal}=ctl;
  const dlg=h('dialog.verse-view',{'aria-label':'Immerse'});
  let unit,art,rows=[],words=[],current=-1,lit=null,frame=0,last=0,closed=false,asleep=false;
  let away=settings.audioFollow===false,queued=null,pointed=-1;
  let observing=0,stopLooking;
  const prev=tool('prev','Previous chapter','chev-l',()=>onStep(-1));
  const next=tool('next','Next chapter','chev-r',()=>onStep(1));
  const back=tool('close','Return to reader','shrink',()=>close(),'Reader');
  const chapterLabel=h('span.vv-reference');
  const title=h('h1');
  const artBox=h('div.vv-art');
  const caption=h('div.vv-caption',chapterLabel,title);
  const save=tool('save','Bookmark verse','bookmark',()=>{
    if(current<0)return;
    toggleBookmark(gv(unit.b,unit.c,current+1));
    updateBookmark();
  });
  const study=tool('study','Study verse','book',()=>lexicon.open(),'Study');
  const list=h('a.vv-queue',{hidden:true},glyph('list'));
  const jump=jumpButton('Choose a verse',e=>pickVerse(e.currentTarget));
  const actions=h('div.vv-actions',back,list,h('div.vv-step',prev,next));
  const artwork=h('div.vv-cover',artBox,actions,caption);
  const tilt=tool('tilt','Tilt your phone to look around','tilt',null);
  tilt.hidden=true;
  const moving=h('span.vv-moving',{hidden:true,role:'status'});
  const lines=h('div.vv-copy',{tabindex:'0','aria-label':'Verses. Select a verse to hear it.'});
  const hint=h('span.vv-seek-hint',{role:'status',hidden:true});
  const reset=h('button.vv-reset',{onclick:()=>follow(true),hidden:true});
  const voice=h('button.vv-narrator',{onclick:e=>player.voices(e.currentTarget),'aria-label':'Choose narrator'});
  const pictureOnly=()=>dlg.classList.contains('vv-picture-only');
  const textControl=textSwitch(dlg,lines,hidden=>{
    travel.stop();preview(-1);applyStyle();
    if(!hidden){follow();update(true);requestAnimationFrame(()=>center(true))}
  });
  const font=tool('font','Reading comfort','type',e=>{
    menu.open(e.currentTarget,readingControls(()=>{
      travel.stop();applyStyle();update(true);
      applyReading(dlg);onType();
      if(!settings.compactBars)dlg.classList.remove('vv-compact');
      if(!away)requestAnimationFrame(()=>center(true));
    },true,'verse'));
  });
  const buttons=h('div.vv-tools',voice,tilt,textControl,font,save,study);
  const canvas=h('div.vv-canvas',lines,reset,hint,moving);
  const wake=h('button.vv-listen',{onclick:()=>current>=0&&!unit?.queue?hear(current):player.toggle()},glyph('play'),'Narrate');
  const standBy=h('div.vv-idle',wake);
  const bottom=h('div.vv-bottom',standBy);
  const unitButtons=h('div.vv-picker');
  function pickVerse(target){
    unitButtons.replaceChildren(...rows.map((row,i)=>row?h('button',{
      type:'button','aria-label':'Verse '+(i+1),'aria-current':i===current?'true':null,
      onclick:()=>{menu.close(true);hear(i,player.state.active&&!player.state.paused)}
    },String(i+1)):null).filter(Boolean));
    menu.open(target,[h('div.menu-title',unit.ref),h('p.step-help','Swipe sideways for chapters and up or down for verses. Scroll slowly to choose where narration starts. Hold a word or tap Study to explore its meaning.'),unitButtons]);
    requestAnimationFrame(()=>unitButtons.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',behavior:'instant'}));
  }
  function stepVerse(dir,play=true,origin=current){
    if(!unit||player.state.embedded)return;
    let i=(queued?.index??origin)+dir;
    while(i>=0&&i<rows.length&&!rows[i])i+=dir;
    if(!rows[i]){follow(true);return}
    hear(i,play);
  }
  function turnChapter(direction){
    if((direction<0?prev:next).disabled)return;
    travel.stop();queued=null;preview(-1);
    onStep(direction);
  }
  stageInputs({dialog:dlg,surface:lines,signal,step:stepVerse,turn:turnChapter,play:()=>player.toggle(),move:turnChapter,close:()=>close()});
  dlg.append(artwork,buttons,canvas,bottom);

  function applyStyle(){
    dlg.dataset.scene=!pictureOnly()&&settings.verseScene==='split'?'split':'cinema';
    if(dlg.dataset.scene==='cinema')back.after(caption);
    else artwork.append(caption);
    dlg.dataset.align=settings.verseAlign==='center'?'center':'start';
    dlg.dataset.tone=['pearl','mint'].includes(settings.verseTone)?settings.verseTone:'gold';
    dlg.style.setProperty('--vv-shade',Math.min(.90,Math.max(.20,(Number(settings.verseShade)||53)/100)));
    dlg.dataset.seek=String(pictureOnly()||settings.verseSeek!==false);
    if(dlg.open)art?.resize();
    lines.setAttribute('aria-label',pictureOnly()?'Picture only. Swipe sideways for chapters and vertically for verses.':settings.verseSeek===false?'Verses. Choose a verse to hear it.':'Verses. Scroll or choose a verse to move the narration.');
  }
  function preview(i){
    if(pointed>=0)rows[pointed]?.removeAttribute('data-preview');
    pointed=i;
    hint.hidden=i<0;
    dlg.classList.toggle('vv-selecting',i>=0);
    if(i>=0){
      rows[i]?.setAttribute('data-preview','');
      hint.textContent=unit.ref+' · Verse '+(i+1);
    }
  }
  const travel=verseScroll(lines,{
    signal,rows:()=>rows,
    picture:pictureOnly,canSeek:()=>!dlg.classList.contains('choosing-text')&&(pictureOnly()||settings.verseSeek!==false)&&!player.state.embedded&&!!unit,
    browse:enabled=>{away=true;queued=null;if(enabled)reset.hidden=true;else returnButton()},
    preview,
    read:i=>hear(i,true),
    swipe:(dir,origin)=>stepVerse(dir,true,origin),position:()=>queued?.index??current,
    bars:compact=>dlg.classList.toggle('vv-compact',!!settings.compactBars&&compact),
  });
  const lexicon=immersiveStudy({dialog:dlg,port:lines,signal,player,
    getUnit:()=>unit,selected:()=>({node:lit,index:current}),
    freeze:()=>{travel.stop();queued=null;preview(-1);menu.close();player.closeMenu()},
    read:v=>{
      if(player.state.embedded)player.stop();else player.pause();
      close(false);onStudy(v);
    }
  });
  function updateBookmark(){
    if(current<0||!unit)return;
    const saved=!!state.bookmarks[gv(unit.b,unit.c,current+1)];
    save.setAttribute('aria-pressed',String(saved));
    save.title=(saved?'Remove bookmark from verse ':'Bookmark verse ')+(current+1);
    save.setAttribute('aria-label',save.title);
    study.setAttribute('aria-label','Study verse '+(current+1));
    study.title='Study '+unit.ref+' · Verse '+(current+1);
  }
  function controls(){
    const s=player.state;
    const label=s.track?.name||'Choose narrator';
    voice.replaceChildren(glyph('volume'),h('span',label),h('small',trackType(s.track)),glyph('chev-d'));
    voice.title=label+' · '+trackType(s.track)+' · Choose narrator';
    voice.setAttribute('aria-description',label+' · '+trackType(s.track));
    dlg.dataset.wordClock=player.wordTiming;
    standBy.hidden=s.active;
    oldLabel.title='Return to current verse';
    const queue=unit?.queue;
    if(queue){
      list.href=queue.url;list.title=queue.title;
      list.setAttribute('aria-label','Return to '+queue.title);
      list.replaceChildren(glyph(queue.complete?'check':'list'),h('span',queue.complete?'Finished':(queue.at+1)+' / '+queue.items.length));
    }
    if(!s.active){
      standBy.replaceChildren(wake);
      wake.replaceChildren(glyph('play'),(queue?.complete?'Replay ':'Narrate ')+(unit?.ref||'chapter'));
      if(queue)standBy.append(h('a',{href:queue.url},queue.id.startsWith('day-')?'View plan':'View playlist'));
    }
    if(s.embedded)away=true;
    dlg.classList.toggle('vv-embedded',s.embedded);
    returnButton();
  }
  function returnButton(){
    reset.hidden=travel.moving&&settings.verseSeek!==false||!away||current<0||!player.state.active||player.state.embedded;
    if(!reset.hidden)reset.replaceChildren(glyph('target'),'Return to verse '+(current+1));
  }
  function center(immediate=false,onlyIfNeeded=false){
    if(dlg.classList.contains('choosing-text')||!rows[current]||!dlg.open||away||travel.active||queued)return;
    const bounds=lines.getBoundingClientRect();
    const r=rows[current].getBoundingClientRect();
    const long=r.height>bounds.height*.78;
    const point=long?(lit||words[current][0]||rows[current]).getBoundingClientRect():r;
    if(onlyIfNeeded&&point.top>bounds.top+bounds.height*.08&&point.bottom<bounds.bottom-bounds.height*.10)return;
    const offset=point.top+point.height*.5-bounds.top-bounds.height*.43;
    if(Math.abs(offset)<3)return;
    lines.scrollTo({top:Math.max(0,lines.scrollTop+offset),behavior:immediate||reduced()?'instant':'smooth'});
  }
  function follow(now=false){
    away=false;
    if(now)travel.stop();
    returnButton();
    if(now)center();
  }
  function mark(verse,word,immediate=false){
    if(!rows[verse])return;
    const moved=verse!==current;
    const target=settings.guideWords!==false?words[verse][word]:null;
    if(moved){
      rows[current]?.removeAttribute('aria-current');
      current=verse;
      jumpPosition(jump,verse,rows.length);
      rows[verse].setAttribute('aria-current','true');
      updateBookmark();returnButton();
    }
    if(target!==lit){
      lit?.classList.remove('is-word');
      lit=target||null;
      lit?.classList.add('is-word');
      if(!moved&&lit&&!away)center(immediate,true);
    }
    if(moved)center(immediate);
  }
  function update(force=false){
    if(!unit||closed)return;
    const s=player.state;
    const {verse,word}=player.sync;
    if(dlg.dataset.wordClock!==player.wordTiming)dlg.dataset.wordClock=player.wordTiming;
    if(!travel.moving&&!queued){
      if(verse>=0&&s.active&&!s.embedded&&!s.failed)mark(verse,word,force);
      else if(current>=0)mark(current,-1);
    }
    asleep=s.paused||s.embedded||s.failed||s.loading||!s.active||document.hidden;
    if(!asleep&&!frame)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(closed||asleep)return;
    if(now-last<32){frame=requestAnimationFrame(tick);return;}
    last=now;update();
  }
  function cue(i,scroll,force){
    if(!unit||closed)return;
    if(travel.moving||queued)return;
    if(!scroll&&i>=0)away=true;
    if(force&&scroll)follow();
    update();
    if(force)center();
  }
  function change(){
    if(!unit||closed)return;
    controls();
    if(queued&&(!player.state.loading||player.state.canSeek)){
      const pending=queued;queued=null;
      if(player.state.active&&!player.state.failed&&!player.state.embedded){
        queueMicrotask(()=>{if(!closed&&unit===pending.unit&&!travel.moving)hear(pending.index,pending.play)});
      }
    }
    dlg.classList.toggle('vv-segment',!!unit.queue?.clip&&(!player.state.active||
      player.state.passage?.first===unit.queue.clip.first&&player.state.passage?.last===unit.queue.clip.last));
    const note=player.postscript;
    const tail=rows.at(-1);
    if(tail&&Number(tail.dataset.note||0)!==(note||0)){
      tail.dataset.note=note||0;
      words.at(-1).forEach((el,i)=>el.classList.toggle('vv-note',!!note&&i>=note));
      tail.querySelector('.vv-aside')?.remove();
      if(note)words.at(-1)[note]?.before(h('small.vv-aside','Printed note · silent'));
    }
    update();
  }
  function hear(i,play=true){
    if(!rows[i]||closed)return;
    travel.stop();
    const s=player.state;
    if(s.embedded){
      hint.hidden=false;hint.textContent='Choose Cedar or Olive to start at a verse';
      player.voices(voice);return;
    }
    if(s.loading&&!s.canSeek){
      queued={unit,index:i,play};
      preview(i);
      return;
    }
    queued=null;preview(-1);
    follow();
    const same=player.sync.verse===i;
    if(!s.active&&!play){
      mark(i,-1);center();
      return;
    }
    mark(i,-1);
    if(play||!same)player.jump(i,play);
    center();
  }
  function chapter(data){
    lexicon.dismiss(false);
    if(closed)return;
    menu.close();player.closeMenu();travel.stop();preview(-1);queued=null;
    const dir=unit?data.b-unit.b||data.c-unit.c:0;
    unit=data;applyStyle();
    const {b,c,ref,edition,verses,first,queue}=unit;
    list.hidden=!queue;
    dlg.classList.toggle('vv-playlist',!!queue);
    for(const [button,dir] of [[prev,'Previous'],[next,'Next']]){
      button.title=dir+(queue?' reading':' chapter');
      button.setAttribute('aria-label',button.title);
    }
    const key=unit.picture||storyArt(b,c);
    if(key!==art?.el.dataset.art){
      const held=holdScene(art);
      stopLooking?.();stopLooking=null;art?.destroy();
      art=painting(key,{seed:BOOKS[b].id+c});
      artBox.replaceChildren(art.el);revealScene(art,held,dir);
    }
    chapterLabel.textContent=ref+'  ·  '+edition;
    title.textContent=storyTitle(b,c)||BOOKS[b].name;
    title.classList.toggle('vv-long',title.textContent.length>35);
    prev.disabled=queue?!queue.at:!prevChapter(b,c);
    next.disabled=queue?!queue.items[queue.at+1]:!nextChapter(b,c);
    dlg.setAttribute('aria-label',ref+' · '+edition+' · Immerse');
    dlg.classList.remove('vv-compact');
    words=[];lit=null;current=-1;
    away=settings.audioFollow===false;
    rows=verses.map((text,i)=>{
      if(!text?.trim())return null;
      const parts=[];
      const content=text.trim().split(/(\s+)/u).map((part,n)=>{
        if(n%2)return part;
        const word=h('span',part);
        parts.push(word);
        return word;
      });
      words[i]=parts;
      return h('button.vv-line',{onclick:()=>hear(i),dataset:{verse:i+1},title:'Play verse '+(i+1)},
        h('span.vv-no',i+1),h('span.vv-verse',{'data-scripture':verseId({b,c,v:i+1},edition)},content));
    });
    lines.replaceChildren(...rows.filter(Boolean));
    if(pictureOnly())for(const row of lines.children)row.inert=true;
    const range=queue?.clip;
    if(range){
      rows.forEach((row,i)=>{if(row)row.classList.toggle('vv-outside',i<range.first||i>range.last);});
    }
    lines.scrollTop=0;
    if(!dlg.open){
      applyReading(dlg);
      document.body.append(dlg);
      dlg.showModal();
      // Moving a playing media iframe would reload its document. Audio files
      // themselves live outside the dock and are never reparented.
      bottom.append(dock);
      dock.querySelector('.sound-row').prepend(jump);
      dlg.focus({preventScroll:true});
    }
    art.mount();
    stopLooking??=peek(dlg,art,tilt,moving);
    const start=player.sync.verse;
    const initial=rows[start]?start:rows[first]?first:rows.findIndex(Boolean);
    mark(initial,-1,true);
    change();
    requestAnimationFrame(()=>center(true));
  }

  dlg.addEventListener('keydown',e=>{
    if(e.defaultPrevented||dlg.classList.contains('choosing-text')||e.target.closest('input,textarea,select,.menu')||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key===' '&&(!e.target.closest('button')||e.target.closest('.vv-line'))){
      e.preventDefault();player.toggle();return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      const direction=e.key==='ArrowLeft'?-1:1;
      if(e.shiftKey)stepVerse(direction);else turnChapter(direction);
      return;
    }
    if(e.key.toLowerCase()==='w'){e.preventDefault();lexicon.open();return}
    if(e.key.toLowerCase()==='t'){e.preventDefault();textControl.click();return}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();stepVerse(e.key==='ArrowUp'?-1:1);return;
    }
    if(e.key.toLowerCase()==='f'){e.preventDefault();close();return;}
    if(['PageUp','PageDown','Home','End'].includes(e.key)){
      e.preventDefault();travel.begin();
      const step=['PageUp','PageDown'].includes(e.key)? .76*lines.clientHeight:60;
      const top=e.key==='Home'?0:e.key==='End'?lines.scrollHeight:lines.scrollTop+(e.key.endsWith('Up')?-step:step);
      lines.scrollTo({top,behavior:reduced()?'instant':'smooth'});
    }
  });
  dlg.addEventListener('cancel',e=>{e.preventDefault();close();});
  document.addEventListener('visibilitychange',()=>{update(true);if(!document.hidden)center(true);},{signal});
  const observer=new ResizeObserver(()=>{
    cancelAnimationFrame(observing);
    observing=requestAnimationFrame(()=>{if(!closed)center(true);});
  });
  observer.observe(lines);
  function close(restore=true){
    if(closed)return;
    closed=true;
    travel.stop();queued=null;
    cancelAnimationFrame(frame);cancelAnimationFrame(observing);
    ctl.abort();
    observer.disconnect();
    menu.close();player.closeMenu();
    stopLooking?.();art?.destroy();
    jump.remove();
    home.append(dock);
    oldLabel.title='Open Immerse';
    dlg.close();
    dlg.remove();
    onClose(restore,current);
  }
  return {chapter,change,cue,close};
}
