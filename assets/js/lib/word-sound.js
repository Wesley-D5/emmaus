// Optional, user-initiated pronunciation from a matching local voice.
// A sample never replaces the narrator or changes a saved playback position.
import {h} from './dom.js';
import {icon} from './icons.js';
let active;
export function endSample(){
  if(!active)return;
  const {synth,finish}=active;
  finish();
  synth.cancel();
}
export function localReader(voices,lang){
  return voices.filter(v=>v.localService&&v.lang?.toLowerCase().split(/[-_]/)[0]===lang)
    .sort((a,b)=>score(b)-score(a))[0];
}
const score=v=>/premium|natural|neural/i.test(v.name)?4:/enhanced/i.test(v.name)?3:v.default?2:1;
export function readSample(text,lang){
  const synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance||!text||!['ar','he'].includes(lang))return;
  const label=lang==='ar'?'Arabic':'Modern Hebrew';
  const status=h('span',{'aria-live':'polite'});
  const play=h('button.wi-sample',{type:'button'});
  const box=h('div.wi-say',{hidden:true},play,status);
  function install(){
    const reader=localReader(synth.getVoices(),lang);
    if(!reader)return;
    box.hidden=false;
    const caption=on=>{
      play.setAttribute('aria-pressed',String(on));
      play.replaceChildren(h('i',{'aria-hidden':'true',html:icon(on?'stop':'volume')}),on?'Stop':'Hear '+label);
    };
    caption(false);
    play.title=reader.name+' · '+reader.lang;
    play.onclick=()=>{
      const same=active?.play===play;
      endSample();
      status.textContent='';
      if(same)return;
      if(!window.dispatchEvent(new Event('emmaus:sample',{cancelable:true}))){
        status.textContent='Pause the chapter first.';
        return;
      }
      const utterance=new SpeechSynthesisUtterance(text);
      utterance.voice=reader;
      utterance.lang=reader.lang;
      utterance.rate=.85;
      const monitor=new MutationObserver(()=>{if(!play.isConnected&&active?.play===play)endSample()});
      function finish(){
        if(active?.play!==play)return;
        active=null;
        monitor.disconnect();
        window.removeEventListener('pagehide',endSample);
        clearTimeout(timer);
        utterance.onend=utterance.onerror=null;
        caption(false);
      }
      const timer=setTimeout(()=>{if(active?.play===play)endSample()},20000);
      active={play,finish,synth,utterance};
      window.addEventListener('pagehide',endSample,{once:true});
      monitor.observe(document.body,{subtree:true,childList:true});
      utterance.onend=finish;
      utterance.onerror=()=>{finish();status.textContent='Voice unavailable.'};
      caption(true);
      try{synth.speak(utterance)}catch{finish();status.textContent='Voice unavailable.'}
    };
  }
  install();
  if(box.hidden&&synth.addEventListener){
    const available=()=>{if(box.hidden)install()};
    synth.addEventListener('voiceschanged',available);
    setTimeout(()=>synth.removeEventListener('voiceschanged',available),3500);
  }
  box.append(h('small','Device voice'));
  return box;
}
