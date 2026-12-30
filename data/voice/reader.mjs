// One measured phrase per inference, contiguous playback through a single
// HTML audio element. A stable estimated timeline keeps verse jumps and
// bookmarks usable before the last phrase has been generated.
import {phrases,voiceScript} from './script.mjs';

function parallelism() {
  const cores=navigator.hardwareConcurrency||2;
  const memory=navigator.deviceMemory||0;
  const touchMac=navigator.maxTouchPoints>0&&/Macintosh/.test(navigator.userAgent);
  const safari=/AppleWebKit\//.test(navigator.userAgent)&&!/Chrom(e|ium)\//.test(navigator.userAgent);
  if(cores<4||memory&&memory<=2)return 1;
  // Each voice instance needs its own model and signal buffers. Keep
  // the memory footprint low on iOS, including iPad desktop mode.
  if(touchMac||/iPhone|iPad|iPod/.test(navigator.userAgent))return 1;
  if(safari||/Android/.test(navigator.userAgent))return cores>=6?2:1;
  if(memory&&memory<=4)return 2;
  return cores>=8?3:2;
}

export function timeline(script,speed) {
  const jobs=[],marks=[];
  let d=0;
  const length=(ps,pause)=>(Array.from(ps).filter(c=>!'ˌˈ'.includes(c)).length*.071+pause+.1)*.94/speed;
  const add=(ps,pause,verse,duration=length(ps,pause))=>{
    jobs.push({n:jobs.length,ps,pause,verse,speed,start:d,d:duration});
    d+=duration;
  };
  add(script.title,.68,-1);
  script.verses.forEach((line,v)=>{
    const initial=jobs.length;
    marks.push(line?d:null);
    // A seek should reach the first breath quickly. Preserve the original
    // verse timeline so bookmarks survive upgrades. Only split a long
    // opening at a genuine punctuation boundary in this edition.
    const group=phrases(line,jobs.length<7);
    if(group.length&&group[0].ps.length>107){
      const {ps,pause}=group[0],pair=phrases(ps,true);
      if(pair.length===2&&/[.?!…,;:—]$/u.test(pair[0].ps)){
        const [a,b]=pair,whole=length(ps,pause);
        const first=length(a.ps,a.pause),last=length(b.ps,pause);
        const split=whole*first/(first+last);
        add(a.ps,a.pause,v,split);
        add(b.ps,pause,v,whole-split);
        group.shift();
      }
    }
    for(const {ps,pause} of group)add(ps,pause,v);
    // Index the exact phonemes of each chunk, including a word whose
    // pronunciation continues across an internal phrase boundary.
    const ink=script.positions?.[v];
    if(!ink?.length)return;
    let offset=0,next=0;
    for(let j=initial;j<jobs.length;j++){
      const job=jobs[j],end=offset+Array.from(job.ps).length;
      const map=job.words=[];
      if(next&&(!ink[next]||ink[next][0]>offset))map.push([0,ink[next-1][1]]);
      while(next<ink.length&&ink[next][0]<end){
        const [at,index]=ink[next++];
        if(map.at(-1)?.[1]!==index)map.push([at-offset,index]);
      }
      offset=end+1;
    }
  });
  jobs.at(-1).pause=.8;
  return {jobs,marks,d};
}

class Reader extends EventTarget {
  constructor(options) {
    super();
    this.media=options.media;
    this.progress=options.progress;
    this.jobs=options.jobs;
    this.resources=options.resources;
    this.duration=options.d;
    this.first=options.first;
    this.last=options.last;
    this._rate=options.rate;
    this.i=options.at;
    this.paused=true;
    this.playing=false;
    this.fraction=0;
    this.finished=false;
    this.dead=false;
    this.workers=[];
    this.capacity=Math.min(parallelism(),this.last-this.i+1);
    this.chunk=null;
    this.ready=new Map();
    this.generation=0;
    this.seeking=false;
    this._wait=false;
    this._opened=false;
    this._selected=options.at!==options.first||options.at>0;
    this._errors=0;
    this.events=new AbortController();
    options.signal.addEventListener('abort',()=>this.dispose(),{once:true});
    const on=(ev,fn)=>this.media.addEventListener(ev,fn,{signal:this.events.signal});
    on('timeupdate',()=>{if(this.chunk!=null&&this.playing&&!this.paused)this.emit('timeupdate')});
    on('ended',()=>{
      if(this.chunk!==this.i||this.dead||this.paused||!this.media.ended)return;
      this.playing=false;
      this.unlink();
      if(this.i>=this.last){this.finished=true;this.emit('ended');return}
      this.i++;this.fraction=0;
      this.schedule();
      this.tryNext();
    });
    on('error',()=>{if(this.chunk!==null&&this.media.error)this.emit('error')});
    on('pause',()=>{
      if(this.chunk!==this.i||this.dead||this.media.ended||this.paused||!this.playing||!this.media.paused)return;
      this.paused=true;this.playing=false;this.emit('pause');
    });
  }
  emit(type){if(!this.dead)this.dispatchEvent(new Event(type))}
  get playbackRate(){return this._rate}
  set playbackRate(value){
    this._rate=value;
    this.media.defaultPlaybackRate=value;
    this.media.playbackRate=value;
  }
  get timedWord() {
    if(this.dead||this.finished||this.chunk!==this.i||!this.media.readyState)return null;
    const {verse,ticks}=this.jobs[this.i];
    if(!ticks?.length)return null;
    // The WAV clock follows actual playback through pauses, playback-rate
    // changes and seeks. The chapter clock is only a bookmark coordinate.
    const sample=Math.round(this.media.currentTime*24000)+840;
    let lo=0,hi=ticks.length;
    while(lo<hi){
      const mid=(lo+hi)>>>1;
      if(ticks[mid][0]<=sample)lo=mid+1;else hi=mid;
    }
    return {verse,word:lo?ticks[lo-1][1]:-1};
  }
  get currentTime() {
    const job=this.jobs[this.i];
    if(this.finished)return job.start+job.d;
    const t=this.media.currentTime,d=this.media.duration;
    const fraction=this.chunk===this.i&&Number.isFinite(d)&&d>0&&this.media.readyState>0?t/d:this.fraction;
    return job.start+Math.max(0,Math.min(1,fraction))*job.d;
  }
  set currentTime(value) {
    let i=this.first;
    while(i<this.last&&this.jobs[i+1].start<=value+.00001)i++;
    const j=this.jobs[i];
    const f=Math.min(.999,Math.max(0,(value-j.start)/j.d));
    if(i===this.chunk&&Number.isFinite(this.media.duration)){
      this.media.currentTime=this.media.duration*f;
      this.emit('seeked');
      return;
    }
    this.unlink();
    this._selected=true;
    this.i=i;this.fraction=f;this.finished=false;this._wait=false;
    this.schedule();
    this.tryNext();
    this.emit('seeked');
  }
  async play() {
    if(this.dead)throw new DOMException('Stopped','AbortError');
    if(this.finished){this.i=this.first;this.fraction=0;this.finished=false}
    this.paused=false;
    this.emit('play');
    this.schedule();
    this.tryNext();
  }
  pause(){
    if(this.dead||this.paused)return;
    this.paused=true;
    this.playing=false;
    this._wait=false;
    this.media.pause();
    this.emit('pause');
  }
  unlink() {
    this.playing=false;
    this.generation++;
    if(this.chunk==null)return;
    this.chunk=null;
    this.media.pause();
    this.media.removeAttribute('src');
    this.media.load();
    URL.revokeObjectURL(this.url);this.url='';
  }
  dispose(){
    if(this.dead)return;
    this.dead=true;
    this.events.abort();
    this.unlink();
    for(const w of this.workers){clearTimeout(w.watch);w.terminate()}
    if(this.workerURL){URL.revokeObjectURL(this.workerURL);this.workerURL=null}
    this.workers=[];this.ready.clear();
    this.resources=null;
  }
  addWorker(){
    const entry=new URL('./narrate.mjs',import.meta.url);
    // The signed-in reader uses the same module as GitHub Pages. Begin
    // that worker on this origin, and import the fixed public entry point.
    if(entry.origin!==location.origin)this.workerURL??=URL.createObjectURL(
      new Blob(['import '+JSON.stringify(entry.href)+';'],{type:'text/javascript'}));
    const w=new Worker(this.workerURL||entry,{type:'module',name:'Emmaus audio'});
    this.workers.push(w);
    const fail=(missingStart=false)=>{
      if(this.dead||!this.workers.includes(w))return;
      clearTimeout(w.watch);w.terminate();this.workers=this.workers.filter(x=>x!==w);
      this._errors++;
      if(!this.workers.length&&this._errors===1){
        // An unanswered launch has not yet allocated a second model.
        // Retain two inference slots on capable devices. On an actual
        // allocation or inference error, switch to a single instance.
        this.capacity=missingStart?Math.min(2,this.capacity):1;
        this.retryingStart=missingStart;
        if(!this.paused)this.progress('Restarting the reading on this device…');
        this.schedule();return;
      }
      if(!this.workers.length||this._errors>3){this.emit('error');return}
      this.schedule();
    };
    // The launch handshake is cheap. Once a worker has responded,
    // use a separate deadline that reflects measured synthesis speed.
    // Large print rendering, background tabs and low-power mobile CPUs
    // can all stretch a long phrase beyond the old fixed deadline.
    w.arm=(delay=90000)=>{
      clearTimeout(w.watch);
      w.watch=setTimeout(()=>{
        if(this.dead||!this.workers.includes(w))return;
        if(globalThis.document?.hidden||this.paused)w.arm(delay);
        else fail(delay===7500);
      },delay);
    };
    w.onerror=e=>{
      // A read error here is recoverable by other workers. When there
      // are none left, fail() redirects the player to the retry controls.
      e.preventDefault();fail();
    };
    w.onmessage=({data})=>{
      if(this.dead||!this.workers.includes(w))return;
      clearTimeout(w.watch);
      if(data.error){fail();return}
      if(data.warming){
        w.arm();
        if(!this._opened&&this.workers.length===1&&!this.paused)this.progress('Starting the voice on this device…');
        return;
      }
      if(!data.ready&&!data.wav){fail();return}
      if(data.ready&&!this._opened&&this.workers.length===1&&!this.paused)this.progress('Preparing the first lines…');
      w.busy=null;w.loaded=true;
      // Wait for the first model to load before starting another import.
      // On larger devices, prepare the opening two phrases concurrently.
      // Phones with one inference slot keep their single-instance budget.
      const warmingPair=data.ready&&this.workers.length===1&&this.i<this.last;
      const canExpand=!this._errors||this._errors===1&&this.retryingStart;
      if(canExpand&&(warmingPair||data.wav)&&this.workers.length<this.capacity&&this.workers.every(x=>x.loaded))this.addWorker();
      if(data.wav) {
        const job=this.jobs[data.n],elapsed=performance.now()-w.started;
        if(job&&elapsed>0){
          const cost=elapsed/Math.max(1.5,job.d);
          w.unit=w.unit?Math.max(.72*w.unit+.28*cost,cost):cost;
        }
        if(job)job.ticks=data.ticks;
        this.ready.set(data.n,new Blob([data.wav],{type:'audio/wav'}));
        this.tryNext();
      }
      this.schedule();
    };
    const {model,voice,vocab}=this.resources;
    w.arm(this._errors?45000:7500);
    w.postMessage({init:true,handshake:true,model,voice,vocab});
  }
  schedule(){
    if(this.dead||this.finished)return;
    if(!this.workers.length){
      this.addWorker();
    }
    // Retain the recent lines for replay. A long Psalm never needs a chapter
    // of uncompressed audio in memory.
    // Keep a small replay window across seeks. In particular, scrolling
    // back to a recently heard verse should not run the model again.
    let extra=0;
    const room=this.capacity===1?3*1024*1024:7*1024*1024;
    for(const n of [...this.ready.keys()].reverse()){
      if(n>=this.i-2&&n<=this.i+25)continue;
      extra+=this.ready.get(n).size;
      if(extra>room)this.ready.delete(n);
    }
    const end=this.jobs[this.i].start+(this.paused?15:75);
    const pending=new Set(this.workers.map(w=>w.busy));
    for(const w of this.workers){
      if(!w.loaded||w.busy!=null)continue;
      for(let j=this.i;j<=this.last&&j<=this.i+25&&this.jobs[j].start<=end;j++){
        if(this.ready.has(j)||pending.has(j))continue;
        pending.add(j);w.busy=j;
        const job=this.jobs[j];
        w.started=performance.now();
        const estimate=(w.unit||3900)*Math.max(2,job.d);
        w.arm(Math.min(150000,Math.max(75000,18000+estimate*2.5)));
        w.postMessage(job);
        break;
      }
    }
  }
  tryNext(){
    if(this.dead||this.paused||this.playing||this.finished)return;
    if(!this.ready.has(this.i)||!this._opened&&!this._selected&&this.i<this.last&&!this.ready.has(this.i+1)) {
      if(!this._wait){
        this._wait=true;
        this.progress(this._opened?'Preparing the next line…':this.workers.some(w=>w.loaded)?'Preparing the first lines…':'Starting the voice on this device…');
        this.emit('waiting');
      }
      return;
    }
    this._wait=false;
    this._opened=true;
    const version=this.generation;
    const begin=()=>{
      if(this.dead||this.paused||version!==this.generation||this.playing)return;
      if(this.fraction&&Number.isFinite(this.media.duration)){
        this.media.currentTime=this.media.duration*this.fraction;
        this.fraction=0;
      }
      this.media.playbackRate=this._rate;
      this.playing=true;
      this.media.play().then(()=>{
        if(this.dead||this.paused||version!==this.generation)return;
        this.emit('playing');
        this.emit('timeupdate');
      },err=>{
        if(this.dead||this.paused||version!==this.generation)return;
        this.playing=false;
        if(err.name==='NotAllowedError'||err.name==='AbortError'){this.paused=true;this.emit('pause');return}
        this.emit('error');
      });
    };
    if(this.chunk===this.i){begin();return}
    this.chunk=this.i;
    this.url=URL.createObjectURL(this.ready.get(this.i));
    this.media.src=this.url;
    this.media.preservesPitch=true;
    this.media.defaultPlaybackRate=this._rate;
    if(this.fraction)this.media.addEventListener('loadedmetadata',begin,{once:true,signal:this.events.signal});
    else begin();
  }
}

export function reading(options){
  const {resources:{words},item,entry,heading,speed,clip,from,startAt}=options;
  const script=voiceScript(item,entry,heading,words);
  const {jobs,marks,d}=timeline(script,speed);
  const first=clip?jobs.findIndex(j=>j.verse>=clip.first):0;
  const last=clip?jobs.findLastIndex(j=>j.verse<=clip.last):jobs.length-1;
  if(first<0||last<first)throw Error('No reading for this selection');
  let at=first;
  const wanted=startAt??marks[from]??0;
  while(at<last&&jobs[at+1].start<=wanted+.00001)at++;
  const audio=new Reader({...options,jobs,d,at,first,last});
  return {audio,info:{k:item.key,m:marks,d,voice:options.resources.id||'cedar',estimated:true}};
}
