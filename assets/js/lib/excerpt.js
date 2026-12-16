// Play one timed piece without changing the user's listening position.
// Playback stops at the end of the excerpt, including on backgrounded tabs.
import {clamp} from './dom.js';
import {setRecording,clearRecording} from './distribution.js';

export function playExcerpt({src,release,from,until,rate=1,onStop,onError}) {
  const audio=new Audio();
  let timer=0,done=false;
  function stop(){
    if(done)return;
    done=true;
    clearTimeout(timer);
    audio.onended=audio.onerror=audio.onpause=audio.onplaying=audio.ontimeupdate=null;
    audio.pause();
    clearRecording(audio);
    onStop?.();
  }
  function unavailable(){
    if(done)return;
    stop();
    onError?.();
  }
  function boundary(){if(audio.currentTime>=until-.095)stop();}
  function watch(){
    if(done)return;
    if(audio.currentTime>=until-.055)return stop();
    clearTimeout(timer);
    timer=setTimeout(watch,clamp((until-audio.currentTime-.04)*920/rate,18,260));
  }
  try{
    if(!src||!Number.isFinite(from)||from<0||!Number.isFinite(until)||until<=from)throw Error('Invalid excerpt');
    audio.setAttribute('playsinline','');
    audio.onerror=unavailable;
    audio.onended=stop;
    audio.onplaying=watch;
    audio.ontimeupdate=audio.onpause=boundary;
    setRecording(audio,src+'#t='+from.toFixed(3)+','+Math.max(0,until-.055).toFixed(3),release);
    if(from)audio.currentTime=from;
    audio.defaultPlaybackRate=rate;
    audio.playbackRate=rate;
    audio.play().catch(unavailable);
  }catch{unavailable()}
  return stop;
}
