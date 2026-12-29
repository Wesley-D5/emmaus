// Exercise one-worker speech delivery independently of GPU/CPU speed.
// A busy model delivers an abandoned sentence after a seek, followed
// by the selected phrase. A simulated minute must not drop the voice.
import {strict as assert} from 'node:assert';
import {reading} from '../../data/voice/reader.mjs';
const jobs=[],clock=new Map();
let tick=0;
Object.defineProperty(globalThis,'navigator',{value:{hardwareConcurrency:2}});
globalThis.setTimeout=(fn,ms)=>{clock.set(++tick,{fn,ms});return tick};
globalThis.clearTimeout=n=>clock.delete(n);
globalThis.Worker=class{
  postMessage(data){
    if(data.init){
      this.onmessage({data:{warming:true}});
      this.onmessage({data:{ready:true}});
    }else jobs.push({worker:this,job:data});
  }
  terminate(){this.done=true}
};
class Media extends EventTarget{
  played=0;
  play(){this.played++;this.paused=false;return Promise.resolve()}
  load(){}
  removeAttribute(){}
  pause(){this.paused=true}
}
const media=new Media(),controller=new AbortController();
const {audio,info}=reading({
  media,signal:controller.signal,rate:1,speed:.94,progress:()=>{},
  heading:'title',entry:['example',{}],item:{key:'example',lines:['A','B','C']},
  resources:{words:{A:'a',B:'b',C:'c'}}
});
function heard(){
  const {worker,job}=jobs.shift();
  assert(!worker.done);
  worker.onmessage({data:{n:job.n,wav:new ArrayBuffer(64)}});
}
await audio.play();
assert.equal(jobs[0].job.verse,-1);
audio.currentTime=info.m[1];
audio.pause();
audio.currentTime=info.m[2];
assert.equal(clock.size,1);
assert([...clock.values()][0].ms>60000);
heard();
assert.equal(media.played,0);
assert.equal(jobs[0].job.verse,2);
heard();
assert.equal(media.played,0);
await audio.play();
assert.equal(media.played,1);
assert.equal(audio.currentTime,info.m[2]);
audio.currentTime=info.m[0];
assert.equal(jobs[0].job.verse,0);
audio.currentTime=info.m[2];
assert.equal(media.played,2);
controller.abort();
assert.equal(clock.size,0);
assert.equal(audio.ready.size,0);
console.log('PASS · slow synthesis, changing verse, paused seek, instant replay, cleanup');
