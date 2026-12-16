// An entire reading is scheduled on the audio clock up to the learner's
// next turn. No timer, scroll position or requestAnimationFrame can allow a
// word of their line to slip through. The microphone is never opened.
import {AUDIO_BASE,validTiming} from './audio.js';
import {editionKey} from './edition-text.js';
import {clamp} from './dom.js';

export async function sceneText(scene){
  const res=await fetch(new URL('../content/parts/'+scene.id+'.json',import.meta.url));
  if(!res.ok)throw new Error('The script is unavailable.');
  const cues=await res.json();
  const lines=cues.map(([,row])=>row.map(p=>p[1]).join(' '));
  const voices=cues.map(([role])=>scene.cast[role].voice);
  if(cues.length!==scene.n||editionKey([lines,voices])!==scene.key)throw new Error('Please update this reading.');
  return cues;
}

export function partReader(scene,cues,{part=-1,start=0,change,progress}) {
  const total=cues.length;
  const mine=line=>part>=0&&cues[line]?.[0]===part;
  let at=clamp(start,0,total-1),mode=mine(at)?'turn':at?'paused':'ready';
  let track,info,player,ctx,base,limit,wall,offset=0,serial=0,closed=false;
  let animation=0,request,attempt,slow=0;
  const snapshot=()=>({at,mode,part,mine:mine(at),total});
  function refresh(){
    if(closed)return;
    change(snapshot());
    progress?.(total&&mode==='finished'?1:0);
  }
  function tick(){
    if(!player||closed)return;
    const when=Math.max(base,ctx.currentTime-wall+base);
    let line=at;
    while(line+1<limit&&info.m[line+1]<=when)line++;
    if(at!==line){
      at=line;refresh();
    }
    const next=info.m[at+1]??info.d;
    progress?.(clamp((when-info.m[at])/(next-info.m[at]),0,1));
    animation=requestAnimationFrame(tick);
  }
  function silence(){
    serial++;
    if(player){
      player.onended=null;
      player.stop();player.disconnect();player=null;
    }
    cancelAnimationFrame(animation);
    clearTimeout(slow);
  }
  function wake(){
    if(!ctx){
      const C=window.AudioContext||window.webkitAudioContext;
      try{ctx=new C({sampleRate:24000})}catch{ctx=new C()}
      ctx.onstatechange=()=>{
        if((ctx.state==='suspended'||ctx.state==='interrupted')&&player)pause();
      };
    }
    if(ctx.state!=='running')return ctx.resume();
    return Promise.resolve();
  }
  async function fetchTrack(){
    if(track)return;
    if(!attempt){
      request=new AbortController();
      const path=new URL('studio/ensemble/play-'+scene.id,AUDIO_BASE).href;
      const get=async ext=>{
        const response=await fetch(path+ext,{signal:request.signal});
        if(!response.ok)throw Error('Recording unavailable');
        return response;
      };
      attempt=(async()=>{
        const [metadata,buffer]=await Promise.all([get('.json').then(r=>r.json()),get('.m4a').then(r=>r.arrayBuffer())]);
        if(!validTiming(metadata,total,scene.key,'ensemble')||metadata.m.some(t=>t==null)||
            metadata.bytes!==buffer.byteLength||closed)throw Error('Incomplete reading');
        const decoded=await ctx.decodeAudioData(buffer);
        if(closed||Math.abs(decoded.duration-metadata.d)>.23)throw Error('Wrong duration');
        info=metadata;track=decoded;
      })().finally(()=>{attempt=null});
    }
    return attempt;
  }
  function hold(line,force=false){
    silence();offset=0;
    at=clamp(line,0,total-1);
    mode=line>=total?'finished':mine(at)&&!force?'turn':'paused';
    refresh();
  }
  async function enter(line,solo=false,from=0){
    if(closed)return;
    if(line>=total||(!solo&&mine(line)))return hold(line);
    silence();
    at=clamp(line,0,total-1);
    offset=from;
    const token=serial;
    mode='loading';refresh();
    slow=setTimeout(()=>{
      if(closed||token!==serial||mode!=='loading')return;
      silence();mode='error';refresh();
      request?.abort();
    },20000);
    try {
      await Promise.all([wake(),fetchTrack()]);
      if(closed||token!==serial)return;
      clearTimeout(slow);
      limit=at+1;
      if(!solo)while(limit<total&&!mine(limit))limit++;
      const end=Math.min(info.m[limit]??info.d,track.duration);
      base=clamp(info.m[at]+from,info.m[at],end-.001);
      player=ctx.createBufferSource();player.buffer=track;player.connect(ctx.destination);
      player.onended=()=>{
        if(closed||token!==serial)return;
        player.disconnect();player=null;
        cancelAnimationFrame(animation);
        if(solo)hold(at);
        else hold(limit);
      };
      wall=ctx.currentTime+.012;
      mode=solo?'example':'playing';refresh();
      player.start(wall,base,end-base);
      tick();
    }catch(error){
      if(closed||token!==serial)return;
      silence();mode='error';refresh();
    }
  }
  function pause(){
    const sample=mode==='example';
    if(mode!=='loading'&&!player)return;
    if(player){
      const now=base+Math.max(0,ctx.currentTime-wall);
      while(at+1<limit&&info.m[at+1]<=now)at++;
      // Back up slightly to preserve a consonant on resume.
      offset=sample?0:Math.max(0,now-info.m[at]-.07);
    }
    silence();
    mode=mine(at)?'turn':'paused';refresh();
  }
  function toggle(){
    if(mode==='finished')return enter(0);
    if(mode==='turn'){
      // Consecutive lines in this part stay with the learner.
      if(mine(at+1))return hold(at+1);
      return enter(at+1);
    }
    if(player||mode==='loading')return pause();
    return enter(at,mode==='error'&&mine(at),offset);
  }
  function take(next){
    if(!Number.isInteger(next)||next< -1||next>=scene.cast.length)return;
    part=next;hold(mode==='finished'?0:at);
  }
  function seek(line){
    if(line<0||line>=total)return;
    if(mine(line))hold(line);else enter(line);
  }
  function move(delta){
    if(mode==='playing')return enter(clamp(at+delta,0,total));
    hold(clamp(at+delta,0,total));
  }
  function example(){
    if(mode==='example')return pause();
    enter(at,true);
  }
  const blocked=()=>{if(document.hidden)pause()};
  document.addEventListener('visibilitychange',blocked);
  return {snapshot,take,seek,move,example,toggle,pause,reset:()=>hold(0),refresh,
    destroy(){
      closed=true;
      document.removeEventListener('visibilitychange',blocked);
      silence();request?.abort();
      if(ctx){ctx.onstatechange=null;ctx.close().catch(()=>{})}
      track=null;
    }};
}
