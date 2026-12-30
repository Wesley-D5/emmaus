// One player for chapters and classes. Cues are zero-based. Only a matching
// edition can play. A browser voice is an explicit opt-in and is always labelled.
import { h, $, $$, clamp } from './dom.js';
import {endSample} from './word-sound.js';
import {deviceLine,voiceWordClock,wordAt} from './word-clock.js';
import { seekPreview } from './seek-preview.js';
import { icon } from './icons.js';
import { toast } from './ui.js';
import { settings, setSetting, POSITION_KEY, readPositions, emit } from './store.js';
import { makePopover } from './popover.js';
import { openCedar,cedarReady } from './cedar.js';
import { staticHost,recordingAddress,setRecording,clearRecording } from './distribution.js';
import {
  preferredTrack, recordingInfo, remoteRecording, trackType, validTiming, cueAt, chapterSilence,
  cueIndex, fmtTime, deviceVoices, pickVoice, voiceLabel, verseMarks,
} from './audio.js';

const RATES=[.7,.8,.9,1,1.1,1.25,1.5,1.75,2];
export const resumePosition=id=>readPositions().find(x=>x.id===id);
export const latestPosition=category=>readPositions().find(x=>x.category===category);
const storePosition=(id,data)=>{
  try {
    const entries=readPositions().filter(x=>x.id!==id);
    if(data)entries.unshift({id,...data});
    localStorage.setItem(POSITION_KEY,JSON.stringify(entries.slice(0,80)));
    emit('saved-position');
  } catch {}
};
const tail=(s,n=42)=>s.length>n?s.slice(0,n-1)+'…':s;
const button=(name,ic,click,cls='')=>h('button.sound-btn',{class:cls,title:name,'aria-label':name,html:icon(ic),onclick:click});
const rename=(bt,label)=>{bt.title=label;bt.setAttribute('aria-label',label);};
const showIcon=(bt,ic)=>{if(bt.dataset.icon!==ic){bt.innerHTML=icon(ic);bt.dataset.icon=ic;}};

export function narrationPlayer({root,lesson=false,journey=false,gallery=false,onChange=()=>{},onCue=()=>{},onEnd=()=>{}}) {
  const guide=voiceWordClock();
  const element=new Audio();
  let audio=element, pendingVoice=null, voiceMessage='', needsPack=false;
  audio.preload='metadata';
  audio.setAttribute('playsinline','');
  const followKey=gallery?'galleryFollow':'audioFollow';
  const unit=lesson?'section':'verse', itemName=gallery?'book':journey?'journey':lesson?'lesson':'chapter';
  const rateKey=lesson?'lessonSpeed':'speechRate', continueKey=gallery?'galleryContinue':journey?'journeyContinue':lesson?'lessonContinue':'audioContinue';
  const rate=()=>clamp(Number(settings[rateKey])||1,.6,2);
  const menu=makePopover('player-menu');
  let item=null, preferred=null, track=null, info=null, preflight=null, preflightDone=false;
  let active=false, paused=true, loading=false, failed=false, dragging=false, closed=false;
  let marks=[], index=-1, startAt=0, duration=0, position=0, token=0, utteranceId=0;
  let tailSilence=0;
  let lastSaved=-1, sleepUntil=0, sleepTimer=0, mediaController=null, loadedBlob=null;
  // A passage is a temporary view into an intact recording. Keep the chapter
  // bookmark independent of these short clips and keep verse numbers absolute.
  let passage=null, limitTimer=0;
  const fullTitle=()=>passage?item.title+':'+(passage.first+1)+(passage.last>passage.first?'–'+(passage.last+1):''):item?.title||'';
  let attempts=new Set(), sectionPause=-1, seekingTo=null, activityTimer=0, parked=false;
  const play=button('Play','play',toggle,'sound-play');
  const prev=button('Previous '+unit,'skip-back',()=>skip(-1),'sound-prev');
  const next=button('Next '+unit,'skip-next',()=>skip(1),'sound-next');
  const stopBtn=button('Stop listening','x',()=>stop(),'sound-stop');
  const settingsBtn=button('Playback settings','sliders',e=>options(e.currentTarget),'sound-opts');
  const followBtn=button(gallery?'Follow the paintings':'Follow the reading','target',()=>setFollow(settings[followKey]===false),'sound-follow');
  const speed=button('Playback speed','clock',e=>options(e.currentTarget),'sound-rate');
  const voiceBtn=button('Choose a voice','volume',e=>voices(e.currentTarget),'sound-voices');
  const bars=h('span.playing-bars',{'aria-hidden':'true'},[0,1,2,3].map(()=>h('span')));
  const trackName=h('span.track-name'), cueTag=h('span.track-verse');
  const trackTitle=h('b',bars,trackName,cueTag), sub=h('small');
  const compactName=h('span.track-short',{'aria-hidden':'true'});
  const focus=h('i',{html:icon('expand'),hidden:true});
  const label=h('button.sound-label',{title:'Return to the reading',onclick:()=>{
    if(item?.verseView&&!dock.closest('dialog'))return item.verseView();
    if(index>=0)onCue(index,true,true);
  }},focus,trackTitle,sub,compactName);
  const now=h('span','0:00'), end=h('span','0:00');
  const slider=h('input',{type:'range',min:'0',max:'10000',step:'1',value:'0','aria-label':'Listening position'});
  const timeline=h('div.sound-time',now,slider,end);
  const row=h('div.sound-row',prev,play,next,label,followBtn,speed,voiceBtn,settingsBtn,stopBtn);
  const embedded=h('div.sound-embed',{hidden:true});
  const retry=h('div.sound-retry',{hidden:true});
  const announcement=h('span.sr',{role:'status','aria-live':'polite'});
  const dock=h('div.sound-dock',{role:'region','aria-label':gallery?'Gallery player':journey?'Journey player':lesson?'Lesson player':'Bible player',hidden:true},row,timeline,embedded,retry,announcement);
  const peek=seekPreview(dock,slider,fraction=>{
    if(!readyToSeek()||usingDevice())return;
    const time=Math.min(duration*fraction,Math.max(0,duration-.04));
    const i=cueAt(marks,time);
    const heading=i<0?item.title:gallery||journey?item.cueLabel?.(i)||item.title:
      lesson?item.sectionLabel?.(i)||'Line '+(i+1):item.title+':'+(i+1);
    return {index:i,heading,time,line:i<0?'':item.lines?.[i]?.trim()||''};
  });
  root.append(dock);
  const mainPlay=h('button.listen-now',{onclick:()=>toggle()});
  const choose=h('button.voice-choice',{'aria-label':'Choose narrator',onclick:e=>voices(e.currentTarget)});
  const strip=h('div.sound-strip',mainPlay,choose);
  const time=()=>Math.max(0,Math.min(duration||Infinity,audio.currentTime-startAt));
  const usingDevice=()=>track?.kind==='device';
  const isEmbed=()=>track?.kind==='embed';
  const subtitle=()=>track?.kind==='device'?track.name:(info?.reader||track?.name||preferred?.name||'')+' · '+trackType(track||preferred);
  const saved=()=>item&&resumePosition(item.id);
  // While Cedar is still voicing a line we already have exact seek
  // targets. Keep controls responsive and abandon the previous request.
  const readyToSeek=()=>!!(active&&!failed&&!isEmbed()&&duration&&marks.length&&(!loading||track?.onDevice&&audio!==element));
  const status=()=>({active,paused,loading,canSeek:readyToSeek(),failed,index,track:track||preferred,position,duration,embedded:isEmbed(),passage});
  function notify(){
    if(closed)return;
    const state=status();
    root.classList.toggle('listening',active);
    dock.hidden=!active;
    dock.dataset.state=failed?'error':loading?'loading':paused?'paused':'playing';
    dock.classList.toggle('embedded',isEmbed());
    timeline.hidden=usingDevice()||isEmbed()||failed;
    retry.hidden=!failed&&!needsPack;
    embedded.hidden=!isEmbed();
    row.classList.toggle('minimal',isEmbed()||failed);
    label.disabled=failed||isEmbed();
    label.title=item?.verseView&&!dock.closest('dialog')?'Open Immerse':'Return to the reading';
    focus.hidden=!item?.verseView;
    play.disabled=loading&&(!state.canSeek||paused);
    prev.disabled=next.disabled=loading&&!state.canSeek;
    const action=active?(failed?'Retry':isEmbed()?'Close audio':paused?'Play':'Pause'):'Play';
    rename(play,action);
    showIcon(play,paused?'play':'pause');
    followBtn.setAttribute('aria-pressed',String(settings[followKey]!==false));
    speed.textContent=rate()+'×';
    trackName.textContent=fullTitle();
    label.classList.toggle('verse-link',!!item?.verseView&&!dock.closest('dialog'));
    updateCueLabel();
    const resume=!active&&saved() && item?.startAt?.()==null ? saved():null;
    const word=active?action:resume?'Resume':gallery?'Play art tour':'Narrate';
    mainPlay.replaceChildren(h('i',{html:icon(active&&isEmbed()?'x':!active||paused?'play':'pause')}),h('span',word));
    const title=(item?.title||'')+(resume?' at '+fmtTime(resume.pos):'');
    rename(mainPlay,word+' '+title);
    const current=track||preferred;
    if(current) {
      choose.replaceChildren(h('span',tail(info?.reader||current.name,30)),h('small',trackType(current)),h('i',{html:icon('chev-d')}));
      choose.title='Choose a voice for '+(item?.edition||item?.title||'this reading');
    }
    onChange(state);
    if(active&&!isEmbed()&&'mediaSession' in navigator) {
      try {navigator.mediaSession.playbackState=paused?'paused':'playing';}catch{}
    }
  }
  function updateCueLabel(){
    const cue=active&&index>=0&&!lesson&&!gallery&&!journey&&!passage&&!failed&&!isEmbed()?':'+(index+1):'';
    if(cueTag.textContent!==cue)cueTag.replaceChildren(cue?h('span',cue):'');
    const waiting=track?.onDevice&&readyToSeek()&&index>=0?'Preparing '+unit+' '+(index+1)+'…':voiceMessage;
    sub.textContent=failed?'Choose another voice or retry':loading?(waiting||'Opening recording…'):isEmbed()?'Press play in the ESV.org player':
      (parked&&paused?(gallery?'Paused for a closer look':'Your turn · Play to continue'): (item?.edition ? item.edition+' · ' : '')+
      subtitle()+(index>=0?' · '+(item?.cueLabel?.(index)||(unit+' '+(index+1))):''));
    const short=!failed&&!loading&&!isEmbed()&&!parked&&(item?.verseView||lesson);
    label.classList.toggle('short-title',!!short);
    if(short)compactName.textContent=(item?.edition?item.edition+' · ':'')+
      (lesson&&index>=0?(item?.sectionLabel?.(index)||'Line '+(index+1)):info?.reader||track?.name||preferred?.name||'Audio');
    label.setAttribute('aria-label',label.title+' · '+trackName.textContent+' · '+sub.textContent);
  }
  function paintTime(){
    if(!dragging){
      slider.value=String(duration?Math.round(10000*position/duration):0);
      now.textContent=fmtTime(position);
    }
    const complete=Number(slider.value)/100;
    slider.style.setProperty('--complete',complete+'%');
    slider.setAttribute('aria-valuetext',now.textContent+' of '+fmtTime(duration));
    end.textContent=duration?(info?.estimated?'≈ ':'')+fmtTime(duration):'–:––';
    end.title=info?.estimated?'Approximate length while preparing audio':'';
    if(active&&!usingDevice()&&duration>0&&'mediaSession' in navigator) {
      try {navigator.mediaSession.setPositionState?.({duration,position:clamp(position,0,duration),playbackRate:rate()});}catch{}
    }
  }
  function remember(force=false){
    if(passage || !item || !active || isEmbed() || failed || !track || position<1 || duration&&duration-position<.6)return;
    const rounded=Math.floor(position/5);
    if(!force && lastSaved===rounded)return;
    lastSaved=rounded;
    storePosition(item.id,{category:item.category|| (lesson?'lesson':'bible'),title:item.title,edition:item.edition,
      key:item.key,href:item.cueHref?.(index)||item.href,pos:+position.toFixed(2),duration:+duration.toFixed(2),
      cue:index,voice:track.id,t:Date.now()});
  }
  function updateCue(i,force=false){
    if(index===i && !force)return;
    index=i;
    updateCueLabel();
    onCue(i,settings[followKey]!==false,force);
  }
  function tick(){
    if(!active||failed||!duration||isEmbed()||usingDevice())return;
    if(sleepUntil&&Date.now()>=sleepUntil){pause();clearSleep();return;}
    position=time();
    if(!paused&&!audio.seeking&&(passage||startAt>0||tailSilence>0)){
      clearTimeout(limitTimer);
      const left=(duration-tailSilence-position)/Math.max(.4,audio.playbackRate);
      if(left<.035)return finish();
      if(left<1.5)limitTimer=setTimeout(tick,Math.max(8,left*1000-18));
    }
    if(position>=duration-.015 && !paused && !audio.seeking){finish();return;}
    const current=cueAt(marks,position);
    if (lesson && !journey && !paused && !dragging && !audio.seeking && index>=0 && (gallery?(settings.galleryPause||item.hold?.()):settings.lessonPause)) {
      clearTimeout(activityTimer);
      const next=index+1;
      if (item.checkpoints?.includes(next) && sectionPause!==next) {
        // Pause in the silence before a solution. Browser timeupdate events
        // alone can be a quarter-second late, especially at double speed.
        const gate=marks[next]-.175;
        const until=(gate-position)/Math.max(.4,audio.playbackRate);
        if(until<.026 && until>-.56){
          sectionPause=next;
          parked=true;
          pause();
          if (position>gate) seekTo(Math.max(0,gate));
          announcement.textContent=gallery?'Painting complete. Press play to continue.':'Your turn. Press play to continue.';
          updateCueLabel();return;
        }
        if(until>0 && until<.8)activityTimer=setTimeout(tick,Math.max(8,until*1000-14));
      }
    }
    if(current>=0 && !(paused && parked))updateCue(current);
    paintTime();
    remember();
  }
  function setFollow(on) {
    setSetting(followKey,on);
    if(on&&index>=0)onCue(index,true,true);
    notify();
  }
  function setRate(value) {
    setSetting(rateKey,clamp(value,.6,2));
    audio.playbackRate=rate();
    if(active&&usingDevice()&&!paused)deviceSpeak(index<0?0:index);
    notify();
  }
  function setMedia(){
    if(!('mediaSession' in navigator)||isEmbed())return;
    const session=navigator.mediaSession;
    const actions={
      play:()=>resume(),pause:()=>pause(),stop:()=>stop(),
      previoustrack:()=>skip(-1),nexttrack:()=>skip(1),
      seekto:e=>seekTo(e.seekTime),seekbackward:e=>seekTo(position-(e.seekOffset||15)),seekforward:e=>seekTo(position+(e.seekOffset||15))
    };
    for (const [key,fn] of Object.entries(actions))try{session.setActionHandler(key,fn);}catch{}
    try {
      session.metadata=new MediaMetadata({title:fullTitle(),artist:info?.reader||track.name,
        album:'Emmaus · '+(item.edition||'Classes'),artwork:[{src:new URL('../../icons/apple-touch-icon.png',import.meta.url).href,type:'image/png'}]});
    }catch{}
  }
  function clearMedia(){
    if(!('mediaSession'in navigator))return;
    const session=navigator.mediaSession;
    for(const name of ['play','pause','stop','previoustrack','nexttrack','seekto','seekbackward','seekforward'])try{session.setActionHandler(name,null);}catch{}
    try{session.playbackState='none';session.metadata=null;session.setPositionState?.();}catch{}
  }
  function clearSound(){
    token++;
    utteranceId++;
    clearTimeout(activityTimer);clearTimeout(limitTimer);parked=false;
    mediaController?.abort();
    mediaController=null;
    pendingVoice?.abort();
    pendingVoice=null;voiceMessage='';needsPack=false;
    audio=element;
    audio.pause();
    clearRecording(audio);
    if(usingDevice())window.speechSynthesis?.cancel();
    if(loadedBlob) URL.revokeObjectURL(loadedBlob);
    loadedBlob=null;
    embedded.replaceChildren();
    retry.replaceChildren();
    seekingTo=null; dragging=false;peek.clear();
    if(active)clearMedia();
  }
  function stop(keepTimer=false,save=true){
    if(save)remember(true);
    clearSound();
    menu.close();
    if(!keepTimer)clearSleep();
    active=false;paused=true;loading=false;failed=false;passage=null;
    index=-1;sectionPause=-1;track=null;info=null;marks=[];position=duration=startAt=0;
    onCue(-1,false);
    notify();
  }
  function finish(){
    if(!active||!item)return;
    if(passage){
      const title=fullTitle(),ended=passage;
      const advance=!!item.queue&&!!settings[continueKey]&&!(sleepUntil&&Date.now()>=sleepUntil);
      stop(advance,false);
      announcement.textContent=title+' complete';
      item.selectionEnded?.(ended,advance);
      return;
    }
    const finished=item;
    storePosition(finished.id,null);
    const advance=!!settings[continueKey] && !(sleepUntil&&Date.now()>=sleepUntil);
    stop(advance,false);
    onEnd(advance,finished);
  }
  function prepare(){
    preflight=null;preflightDone=false;
    if(!preferred?.meta)return;
    const target=preferred;
    recordingInfo(target).then(m=>{
      if(target!==preferred||closed)return;
      preflight=m;preflightDone=true;
    });
  }
  function configure(nextItem,autoplay=false){
    if(active)stop(autoplay);
    item=nextItem;
    preferred=preferredTrack(item.tracks,item.preferred);
    if(!preferred)throw new Error('No audio sources for '+item.title);
    if(saved()&&saved().key!==item.key)storePosition(item.id,null);
    prepare();notify();
    if(autoplay)start(null,{fresh:true});
  }
  function chooseTrack(next){
    if(!item||!next)return;
    menu.close();
    const currentIndex=index<0?(seekingTo??index):index, silent=paused, playing=active, mustPlay=failed||isEmbed();
    preferred=next;
    item.select?.(next);
    prepare();
    if(playing)start(Math.max(passage?.first||0,currentIndex),{fresh:true,silent:!mustPlay&&silent,clip:passage});
    else notify();
  }
  function setTicks(total,at){
    duration=total;
    position=clamp(at,0,Math.max(0,duration-.05));
    if(position>0&&marks.length)updateCue(cueAt(marks,position));
    paintTime();
  }
  function requestPlay(version){
    if(version!==token||!active)return;
    endSample();
    paused=false;
    audio.playbackRate=rate();
    audio.play().catch(e=>{
      if(version!==token||!active||e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){
        paused=true;loading=false;
        announcement.textContent='Press play to continue';
        notify();return;
      }
      fallback(version);
    });
    notify();
  }
  function connect(src,version,from,point,silent){
    if(version!==token||!active)return;
    mediaController=new AbortController();
    const listen=(name,fn)=>audio.addEventListener(name,()=>{if(version===token&&active)fn();},{signal:mediaController.signal});
    const begin=()=>{
      if(!Number.isFinite(audio.duration)||audio.duration<=0)return;
      if(info && (audio.duration+.7<startAt+info.d || (!startAt && !track.remote && Math.abs(audio.duration-info.d)>1.5))) {
        fallback(version);return;
      }
      duration=info?.d||audio.duration;
      marks=info?.m||verseMarks(item.lines,duration);
      const quiet=track.kind==='human'?chapterSilence(info):[0,0];
      tailSilence=quiet[1];
      if(passage){
        const {first,last}=passage;
        const start=cueIndex(marks,first),after=cueIndex(marks,last+1);
        if(start<0||start>last){
          stop(false,false);
          toast('This edition has no recorded words in that selection.','info');
          return;
        }
        if(after>=0)tailSilence=0;
        const offset=marks[start];
        const limit=after<0?duration:Math.max(offset+.1,marks[after]-.04);
        startAt+=offset;
        duration=limit-offset;
        marks=marks.map((v,i)=>v==null||i<first||i>last?null:Math.max(0,v-offset));
        from=clamp(from??start,start,last);
      }
      const wanted=from!=null?cueIndex(marks,from):0;
      if(from!=null&&wanted<0&&!lesson){
        stop(false,false);
        toast('No recorded verse remains in this chapter.','info');
        return;
      }
      if(from!=null&&wanted>from&&!lesson)toast('This edition continues at verse '+(wanted+1)+'.','info');
      const seek=point!=null?point:(from!=null&&wanted>=0?marks[wanted]:quiet[0]);
      setTicks(duration,seek);
      if(position+startAt>0)audio.currentTime=startAt+position;
      if(from!=null && wanted>=0)updateCue(wanted,true);
      else if(point==null)updateCue(-1);
      loading=false;
      audio.playbackRate=rate();
      if(!silent&&audio.paused&&!paused)requestPlay(version);
      else notify();
    };
    listen('loadedmetadata',begin);
    listen('play',()=>{paused=false;parked=false;notify();});
    listen('playing',()=>{voiceMessage='';loading=false;paused=false;notify();});
    listen('pause',()=>{if(track.onDevice&&loading&&!paused){voiceMessage='Press play to continue';announcement.textContent=voiceMessage}paused=true;loading=false;remember(true);notify();});
    listen('timeupdate',tick);
    listen('seeked',()=>{if(!loading)tick();});
    listen('ratechange',()=>{if(!loading)tick();});
    listen('ended',finish);
    listen('error',()=>fallback(version));
    if(track.onDevice){
      listen('waiting',()=>{loading=true;notify()});
      paused=!!silent;
      audio.playbackRate=rate();
      setMedia();
      begin();
      return;
    }
    setRecording(audio,src,track.release);
    audio.preservesPitch=true;
    audio.defaultPlaybackRate=rate();
    audio.playbackRate=rate();
    paused=!!silent;
    setMedia();
    if(!silent)requestPlay(version);
    else{audio.load();notify();}
  }
  function embed(version,from) {
    if(version!==token||!active)return;
    const v=passage?.first??from;
    const last=passage?.last!=null?passage.last+1:item.lines.length;
    const url=passage||v!=null&&v>0?track.embed.slice(0,-1)+'%3A'+(v+1)+(last>v+1?'-'+last:'')+'/':track.embed;
    const frame=h('iframe',{src:url,title:'ESV Audio Player by Crossway',allow:'autoplay',referrerpolicy:'no-referrer',loading:'eager'});
    const ai=item.tracks.find(v=>v.kind==='ai');
    embedded.replaceChildren(frame,h('div.publisher-details',
      h('span','Online · Crossway controls playback'),
      ai?h('button',{onclick:()=>chooseTrack(ai)},'Use '+ai.name+' instead'):null));
    loading=false;paused=true;notify();
  }
  // Start this exact media element on the reader's tap. Synthesizing
  // the opening lines can take longer than Safari keeps the gesture live.
  // The local 40 ms of silence has no timeline or cue of its own.
  function openListeningSession(){
    element.src='data:audio/wav;base64,UklGRmQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
    element.play().catch(()=>{});
  }
  function prepareDeviceReader(version,from,point,silent){
    if(!silent)openListeningSession();
    const controller=new AbortController();
    const {signal}=controller;
    pendingVoice=controller;
    const live=()=>!signal.aborted&&version===token&&active;
    const progress=s=>{
      if(!live())return;
      voiceMessage=s;
      updateCueLabel();
    };
    const render=async()=>{
      if(!live())return;
      needsPack=false;
      retry.hidden=true;
      retry.replaceChildren();
      try {
        const result=await openCedar({track,item,signal,progress,media:element,clip:passage,from,startAt:point,rate:rate()});
        if(!live())return;
        info=result.info;
        audio=result.audio;
        connect(null,version,from,point,silent);
      }catch(err){if(live())fallback(version)}
    };
    cedarReady().then(ok=>{
      if(!live())return;
      if(ok)return render();
      needsPack=true;
      voiceMessage='Get '+track.name+' for this device';
      retry.replaceChildren(h('span',track.name+' can read all 11 translations on this device. The voice pack is about 110 MB. Your text stays on this device.'),
        h('button',{onclick:()=>{if(!silent)openListeningSession();render()}},'Download & play'),
        h('button',{onclick:()=>stop(false,false)},'Cancel'));
      notify();
    });
  }
  async function fallback(version){
    if(version!==token||!active)return;
    const previous=track;
    const current=index>=0?index:seekingTo;
    const previousPoint=position;
    const availableInfo=info;
    clearSound();
    const currentToken=token;
    loading=true;paused=true;notify();
    if(previous.kind==='human' && !previous.catalog && !previous.remote && !previous.edited && !attempts.has(previous.id+':stream')) {
      attempts.add(previous.id+':stream');
      const remote=availableInfo?.source && !availableInfo.restores && !availableInfo.ranges ? availableInfo : await remoteRecording(previous,item.key);
      if(currentToken!==token||!active)return;
      const valid=remote&&validTiming(remote,item.lines.length,item.key,previous.id);
      const link=valid?remote.source:previous.alternative;
      if (navigator.onLine!==false && link && /^https:\/\/(?:www\.)?(?:archive\.org|openbible\.com)\//.test(link)) {
        info=valid?remote:null;
        track={...previous,remote:true};
        startAt=valid?(+remote.start||0):0;
        connect(link,currentToken,current,previousPoint||null,false);
        return;
      }
    }
    const other=item.tracks.find(t=>!attempts.has(t.id)&&!t.embed&&(!t.remote||t.release)&&t.kind!=='device');
    if(other) {
      toast(previous.name+' is unavailable. Trying '+other.name+' for this '+itemName+'.','volume');
      start(current,{fresh:true,alternative:other,clip:passage});
      return;
    }
    failed=true;loading=false;paused=true;
    const speak=!gallery&&item.lines?.some(Boolean)&&window.speechSynthesis;
    retry.replaceChildren(h('span',gallery?'Connect to play this art tour.':item.edition?'No matching '+item.edition+' recording could load.':'The recording could not load.'),
      h('button',{onclick:()=>start(gallery?item?.startAt?.():null,{fresh:true})},'Retry'),
      speak?h('button',{onclick:()=>chooseTrack(deviceTrack())},'Use device voice'):null);
    notify();
  }
  function start(from=null,{fresh=false,alternative=null,silent=false,clip=null,positionAt=null}={}){
    if(!item||closed)return;
    endSample();
    const bookmark=!fresh&&from==null&&!clip?saved():null;
    if(active&&!passage&&clip)remember(true);
    clearSound();
    passage=clip;
    if(!alternative)attempts=new Set();
    track=alternative||preferred;
    attempts.add(track.id);
    info=null;active=true;paused=true;loading=true;failed=false;
    lastSaved=-1;startAt=0;duration=0;tailSilence=0;position=0;marks=[];index=-1;
    sectionPause=-1;
    let point=null;
    if(bookmark?.key===item.key){
      if(bookmark.voice===track.id)point=bookmark.pos;
      else from=Math.max(0,bookmark.cue);
    }
    if(Number.isFinite(positionAt)&&positionAt>=0)point=positionAt;
    if(from!=null)from=clamp(from,0,item.lines.length-1);
    seekingTo=from;
    const version=token;
    paintTime();notify();
    if(isEmbed())return embed(version,from);
    if(track.onDevice)return prepareDeviceReader(version,from,point,silent);
    if(usingDevice()){
      loading=false;
      if(!window.speechSynthesis||!item.lines.some(Boolean))return fallback(version);
      marks=item.lines.map((s,i)=>s?i:null);
      duration=item.lines.length;
      setMedia();
      if(silent){updateCue(from||0);notify();return;}
      return deviceSpeak(from??bookmark?.cue??0);
    }
    const ready=m=>{
      if(version!==token||!active)return;
      if(track.meta&&!validTiming(m,item.lines.length,item.key,track.id))return fallback(version);
      info=m;
      if(track.catalog||track.release) {
        if(!m||m.k!==item.key||!(track.release?recordingAddress(m):m.source))return fallback(version);
        startAt=+m.start||0;
      }
      connect(track.release?recordingAddress(m):track.catalog?m.source:track.src,version,from,point,silent);
    };
    if(track.blob){
      track.blob().then(b=>{
        if(version!==token||!active)return;
        if(!b)return fallback(version);
        loadedBlob=URL.createObjectURL(b);
        connect(loadedBlob,version,from,point,silent);
      }).catch(()=>fallback(version));
    }else if(!track.meta)ready(null);
    else if(track===preferred&&preflightDone&&preflight)ready(preflight);
    else recordingInfo(track).then(ready);
  }
  function deviceTrack(v=pickVoice(settings.voice)){
    return {kind:'device',id:'device',tr:item.edition,voice:v,name:v?voiceLabel(v):'System voice',note:'Speech on this device'};
  }
  function deviceSpeak(i){
    endSample();
    const synth=window.speechSynthesis;
    const id=++utteranceId;
    synth.cancel();
    let at=Math.max(i,0);
    paused=false;
    const run=()=>{
      if(id!==utteranceId||!active||paused)return;
      while(at<item.lines.length && !item.lines[at])at++;
      if(at>=item.lines.length||passage&&at>passage.last)return finish();
      updateCue(at);
      position=at;
      const source=deviceLine(item.lines[at]);
      const u=new SpeechSynthesisUtterance(source.speech);
      if(track.voice)u.voice=track.voice;
      u.lang=track.voice?.lang||'en-US';
      u.rate=rate()*.96;
      guide.start(u,at,item.lines[at],source);
      u.onend=()=>{at++;run();};
      u.onerror=e=>{if(id===utteranceId&&active&&!['interrupted','canceled'].includes(e.error))fallback(token);};
      synth.speak(u);
      notify();
    };
    run();
  }
  function pause(){
    if(!active||isEmbed())return;
    paused=true;
    if(usingDevice()){utteranceId++;window.speechSynthesis?.cancel();}
    else audio.pause();
    remember(true);
    notify();
  }
  function resume(){
    if(!active||failed)return start();
    if(isEmbed()||loading)return;
    parked=false;
    if(usingDevice())deviceSpeak(Math.max(0,index));
    else requestPlay(token);
  }
  function toggle(){
    if(!active||failed){
      if(item?.queue){item.queue.complete=false;item.queue.record();return start(item.queue.clip?.first??null,{fresh:true,clip:item.queue.clip});}
      return start(item?.startAt?.()??null);
    }
    if(isEmbed())return stop();
    if(loading&&!readyToSeek())return;
    paused?resume():pause();
  }
  function seekTo(value){
    if(!active||!Number.isFinite(value)||!duration||isEmbed())return;
    const at=clamp(value,0,Math.max(0,duration-.04));
    const i=cueAt(marks,at);
    if(usingDevice()){if(paused)updateCue(i,true);else deviceSpeak(i);}
    else {
      audio.currentTime=startAt+at;
      position=at;updateCue(i,true);
    }
    paintTime();
    remember(true);
  }
  function jump(i,playNow=true){
    if(!active||failed||isEmbed()||passage&&(i<passage.first||i>passage.last))return start(i,{fresh:true});
    const next=cueIndex(marks,clamp(i,0,marks.length-1));
    if(next<0)return;
    sectionPause=-1;parked=false;
    seekTo(marks[next]);
    if(paused&&playNow)resume();
  }
  function skip(direction){
    if(!readyToSeek())return;
    const n=cueIndex(marks,index+direction,direction);
    if(n>=0)jump(n,false);
    else if(direction<0)seekTo(0);
    else if(index>=0)seekTo(marks[index]);
  }
  function clearSleep(){clearTimeout(sleepTimer);sleepTimer=0;sleepUntil=0;}
  function timer(minutes){
    clearSleep();
    if(minutes){
      sleepUntil=Date.now()+minutes*60000;
      sleepTimer=setTimeout(()=>{if(active)pause();clearSleep();},minutes*60000);
      toast('Playback will pause in '+minutes+' minutes.','clock');
    }
  }
  const option=(symbol,title,note,action,on=false)=>h('button.menu-item',{class:on?'on':'','aria-pressed':String(on),onclick:()=>{menu.close();action();}},
    h('b',{html:icon(on?'check':symbol)}),h('span',h('strong',title),h('small',note)));
  function options(anchor){
    const picks=(list,format,action,on)=>h('div.sound-picks',list.map(value=>h('button',{'aria-pressed':String(on(value)),onclick:()=>{action(value);menu.close();}},format(value))));
    const following=settings[followKey]!==false;
    const playOn=!!settings[continueKey];
    menu.open(anchor,[
      h('div.menu-title','Speed'),
      picks(RATES,v=>v+'×',setRate,v=>rate()===v),
      item?.verseView&&!dock.closest('dialog')?option('expand','Immerse','Full screen with optional word highlighting',item.verseView):null,
      option('target',gallery?'Follow the paintings':'Follow the reading',following?(gallery?'Show the painting as it plays':'Scroll with the narration'):'Keep my place on screen',()=>setFollow(!following),following),
      item?.queue?option('skip-next','Continue to next reading',playOn?'Play automatically':'Stop after this reading',()=>setSetting(continueKey,!playOn),playOn):
      passage?option('book','Hear the whole chapter','Keep listening from this verse',()=>start(Math.max(passage.first,index),{fresh:true})):
      option('skip-next','Continue to next '+itemName,playOn?'Play automatically':'Stop after this '+itemName,()=>setSetting(continueKey,!playOn),playOn),
      gallery?option('pause','Pause after each painting','Give me time to explore the picture',()=>setSetting('galleryPause',!settings.galleryPause),settings.galleryPause):
      lesson&&!journey?option('pause','Pause for activities','Wait for me before explanations and answers',()=>setSetting('lessonPause',!settings.lessonPause),settings.lessonPause):null,
      option('refresh','Start over','Return to the beginning',()=>start(passage?.first??null,{fresh:true,clip:passage})),
      dock.closest('dialog.verse-view')?option('x','Stop listening','Keep this page open',()=>stop()):null,
      h('div.menu-title',sleepUntil?'Sleep timer · '+Math.ceil((sleepUntil-Date.now())/60000)+' min left':'Sleep timer'),
      picks([0,10,20,30,45,60],v=>v?v+' min':'Off',timer,v=>!v&&!sleepUntil)
    ]);
  }
  function voices(anchor){
    if(!item)return;
    const rows=[h('div.menu-title',gallery?'Gallery voices':journey?'Journey voices':lesson?'Lesson voices':'Voices for '+item.edition)];
    for(const t of item.tracks){
      const current=(track||preferred)?.id===t.id;
      rows.push(option('volume',t.name,trackType(t)+' · '+t.note,()=>chooseTrack(t),current));
    }
    if(item.edition==='KJV'&&!staticHost)rows.push(h('a.menu-item',{href:'#/about?kjv=1',onclick:()=>{menu.close();pause();}},
      h('b',{html:icon('headphones')}),h('span',h('strong','Original KJV album'),h('small','All chapters and the ASI recording notice'))));
    if(item.links?.length){
      rows.push(h('div.menu-title','Listen on another site'));
      for (const link of item.links)rows.push(h('a.menu-item',{href:link.href,target:'_blank',rel:'noopener noreferrer',onclick:()=>{menu.close();if(isEmbed())stop();else pause();}},
        h('b',{html:icon('external')}),h('span',h('strong',link.site+(link.by?' · '+link.by:'')),h('small',link.note||'Open '+item.title+' in the publisher’s player'))));
    }
    if(item.importAudio)rows.push(option('plus','Add my own recording','Choose audio files on this device',item.importAudio));
    const voices=gallery?[]:deviceVoices().filter(v=>v.localService).slice(0,4);
    if(voices.length&&item.lines?.some(Boolean)){
      const body=h('details.device-voices',h('summary','Device voices'));
      for(const v of voices)body.append(option('volume',voiceLabel(v),v.lang+' · Device speech',()=>{setSetting('voice',v.voiceURI);chooseTrack(deviceTrack(v));},usingDevice()&&track?.voice?.voiceURI===v.voiceURI));
      rows.push(body);
    }
    menu.open(anchor,rows);
  }
  slider.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!readyToSeek())return;
    const step=e.shiftKey?15:5;
    const delta={ArrowRight:step,ArrowLeft:-step,ArrowUp:step,ArrowDown:-step,PageUp:30,PageDown:-30}[e.key];
    if(typeof delta!=='number')return;
    e.preventDefault();e.stopPropagation();
    dragging=false;sectionPause=-1;parked=false;
    seekTo(position+delta);
  });
  slider.setAttribute('aria-description','Use the arrow keys to move 5 seconds, or hold Shift to move 15 seconds.');
  slider.addEventListener('input',()=>{
    dragging=true;peek.update();
    now.textContent=fmtTime(+slider.value*duration/10000);
    paintTime();
  });
  const commitSeek=()=>{peek.clear();if(dragging){dragging=false;sectionPause=-1;parked=false;seekTo(+slider.value*duration/10000);}};
  slider.addEventListener('change',commitSeek);
  slider.addEventListener('pointercancel',()=>{dragging=false;paintTime();});
  const save=()=>remember(true);
  const sample=event=>{
    if(!active||closed||failed)return;
    if(isEmbed()||loading){event.preventDefault();return}
    if(!paused)pause();
  };
  window.addEventListener('emmaus:sample',sample);
  window.addEventListener('pagehide',save);
  function excerpt(first,last){
    if(!item||lesson||!Number.isInteger(first)||!Number.isInteger(last)||first<0||last<first||last>=item.lines.length)return;
    start(first,{fresh:true,clip:{first,last}});
  }
  // Compute from the actual playback clock. Media timeupdate events may be
  // hundreds of milliseconds apart. A passage uses offsets into the same file.
  function sync(){
    if(!active||failed||loading||isEmbed()||!duration)return {verse:index,word:-1};
    if(usingDevice())return {verse:index,word:guide.device(index,paused)};
    const timed=audio.timedWord;
    if(timed)return timed;
    const clock=time(),verse=cueAt(marks,clock);
    const words=info?.w?.[verse];
    let word=-1;
    if(words?.length){
      const point=(clock+info.m[verse]-marks[verse])*100+4;
      word=wordAt(words,point);
      // Some recorded psalms omit a printed heading or acrostic letter.
      if(word>=0)word+=info.wordBase?.[verse]||0;
    }else if(verse>=0&&marks[verse]!=null){
      const after=cueIndex(marks,verse+1);
      const end=after<0?duration-tailSilence:marks[after];
      const limit=verse===item.lines.length-1?info?.postscript:0;
      word=guide.estimate(item.lines[verse],clock-marks[verse],end-marks[verse],limit);
    }
    return {verse,word};
  }
  function fromVerse(first,voice){
    if(!item||closed||!Number.isInteger(first)||first<0||first>=item.lines.length)return;
    if(voice){
      const match=item.tracks.find(t=>t.id===voice.id);
      if(!match)return;
      preferred=match;item.select?.(match);prepare();
    }
    start(first,{fresh:true});
  }
  return {dock,strip,excerpt,fromVerse,configure,refresh:notify,toggle,stop,start,jump,skip,pause,voices,chooseTrack,
    cueProgress(i){
      if(!active||!duration||!info||i<0||marks[i]==null)return null;
      const seconds=time(),span=(marks[i+1]??duration)-marks[i];
      return {seconds,span,elapsed:seconds-marks[i],hash:info.sha256,fraction:clamp((seconds-marks[i])/Math.max(.04,span),0,1)};
    },
    get sync(){return sync();},closeMenu:()=>menu.close(),
    get wordTiming(){return isEmbed()?'external':info?.w?'recorded':usingDevice()?'device':audio.timedWord?'synthesized':'estimated';},get postscript(){return info?.postscript;},
    get state(){return status();},get menuOpen(){return menu.isOpen;},
    destroy(){closed=true;stop();window.removeEventListener('pagehide',save);window.removeEventListener('emmaus:sample',sample);}
  };
}
