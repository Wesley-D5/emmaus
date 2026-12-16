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

function timeline(script,speed) {
  const jobs=[],marks=[];
  let d=0;
  const add=(ps,pause,verse)=>{
    const duration=(Array.from(ps).filter(c=>!'ˌˈ'.includes(c)).length*.071+pause+.1)*.94/speed;
    jobs.push({n:jobs.length,ps,pause,verse,speed,start:d,d:duration});
    d+=duration;
  };
  add(script.title,.68,-1);
  script.verses.forEach((line,v)=>{
    marks.push(line?d:null);
    for(const {ps,pause} of phrases(line,jobs.length<7))add(ps,pause,v);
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
    this.i=i;this.fraction=f;this.finished=false;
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
    this.workers=[];this.ready.clear();
    this.resources=null;
  }
  addWorker(){
    const w=new Worker(new URL('./narrate.mjs',import.meta.url),{type:'module',name:'Emmaus audio'});
    this.workers.push(w);
    const fail=()=>{
      if(this.dead||!this.workers.includes(w))return;
      clearTimeout(w.watch);w.terminate();this.workers=this.workers.filter(x=>x!==w);
      this._errors++;
      if(!this.workers.length&&this._errors===1){this.capacity=1;this.schedule();return}
      if(!this.workers.length||this._errors>3){this.emit('error');return}
      this.schedule();
    };
    // Recover if a browser silently reclaims a busy worker under pressure.
    w.arm=()=>{
      clearTimeout(w.watch);
      w.watch=setTimeout(()=>{
        if(this.dead||!this.workers.includes(w))return;
        if(globalThis.document?.hidden||this.paused)w.arm();
        else fail();
      },35000);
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
      w.busy=null;w.loaded=true;
      // Finish at least one inference before loading another copy of
      // the voice. Serializing startup avoids competing WebKit imports.
      if(data.wav&&!this._errors&&this.workers.length<this.capacity&&this.workers.every(x=>x.loaded))this.addWorker();
      if(data.wav) {
        this.ready.set(data.n,new Blob([data.wav],{type:'audio/wav'}));
        this.tryNext();
      }
      this.schedule();
    };
    const {model,voice,vocab}=this.resources;
    w.arm();
    w.postMessage({init:true,model,voice,vocab});
  }
  schedule(){
    if(this.dead||this.finished)return;
    if(!this.workers.length){
      this.addWorker();
    }
    // Retain the recent lines for replay. A long Psalm never needs a chapter
    // of uncompressed audio in memory.
    for(const n of this.ready.keys())if(n<this.i-4||n>this.i+25)this.ready.delete(n);
    const end=this.jobs[this.i].start+75;
    const pending=new Set(this.workers.map(w=>w.busy));
    for(const w of this.workers){
      if(!w.loaded||w.busy!=null)continue;
      for(let j=this.i;j<=this.last&&j<=this.i+25&&this.jobs[j].start<=end;j++){
        if(this.ready.has(j)||pending.has(j))continue;
        pending.add(j);w.busy=j;
        w.arm();w.postMessage(this.jobs[j]);
        break;
      }
    }
  }
  tryNext(){
    if(this.dead||this.paused||this.playing||this.finished)return;
    if(!this.ready.has(this.i)||!this._opened&&this.i<this.last&&!this.ready.has(this.i+1)) {
      if(!this._wait){
        this._wait=true;
        this.progress(this._opened?'Preparing the next line…':'Preparing the first lines…');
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
  return {audio,info:{k:item.key,m:marks,d,voice:'cedar',estimated:true}};
}
