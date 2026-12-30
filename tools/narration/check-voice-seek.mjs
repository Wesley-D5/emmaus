// Exercise one-worker speech delivery independently of GPU/CPU speed.
// A busy model delivers an abandoned sentence after a seek, followed
// by the selected phrase. A simulated minute must not drop the voice.
import {strict as assert} from 'node:assert';
import {reading} from '../../data/voice/reader.mjs';
import {deviceLine,voiceWordClock} from '../../assets/js/lib/word-clock.js';
// Printed and spoken text use different punctuation and sometimes different
// word boundaries. A false index here shifts the rest of the verse.
const line='“Listen—hear the Lord’s word.”';
const mapped=deviceLine(line);
assert.equal(mapped.speech,"Listen, hear the Lord's word.");
assert.deepEqual(mapped.indexes,[0,0,1,2,3]);
const device=voiceWordClock(),speech={text:mapped.speech,rate:1};
device.start(speech,1,line,mapped);
speech.onstart();
for(const [i,charIndex] of mapped.starts.entries()){
  speech.onboundary({charIndex,name:'word'});
  assert.equal(device.device(1,false),mapped.indexes[i]);
}
assert.equal(device.device(0,false),-1);
const jobs=[],clock=new Map();
let tick=0;
globalThis.location=new URL(import.meta.url);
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
  readyState=4;
  currentTime=0;
  played=0;
  play(){this.played++;this.paused=false;return Promise.resolve()}
  load(){}
  removeAttribute(){}
  pause(){this.paused=true}
}
const media=new Media(),controller=new AbortController();
const {audio,info}=reading({
  media,signal:controller.signal,rate:1,speed:.94,progress:()=>{},
  heading:'title',entry:['example',{}],item:{key:'example',lines:['A','B','C A']},
  resources:{words:{A:'a',B:'b',C:'c'}}
});
function heard(){
  const {worker,job}=jobs.shift();
  assert(!worker.done);
  const ticks=job.words?.map(([,index],pos)=>[pos*12000,index]);
  worker.onmessage({data:{n:job.n,ticks,wav:new ArrayBuffer(64)}});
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
assert.deepEqual(audio.timedWord,{verse:2,word:0});
media.currentTime=.48;
assert.deepEqual(audio.timedWord,{verse:2,word:1});
audio.playbackRate=1.5;
assert.deepEqual(audio.timedWord,{verse:2,word:1});
media.currentTime=.23;
assert.deepEqual(audio.timedWord,{verse:2,word:0});
audio.currentTime=info.m[0];
assert.equal(jobs[0].job.verse,0);
assert.equal(audio.timedWord,null);
audio.currentTime=info.m[2];
assert.equal(media.played,2);
controller.abort();
assert.equal(clock.size,0);
assert.equal(audio.ready.size,0);
console.log('PASS · slow synthesis, changing verse, paused seek, word timing, instant replay, cleanup');
