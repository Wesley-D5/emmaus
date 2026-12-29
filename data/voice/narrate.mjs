// The worker knows only pronunciation codes. No verse text or browsing data
// is sent to a server. One inference at a time keeps allocations bounded.
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.numThreads=1;
ort.env.wasm.proxy=false;
let synth,voice,vocab;
const SR=24000;
function recording(y,gap) {
  let start=0,stop=y.length;
  while(start<stop&&Math.abs(y[start])<.0028)start++;
  while(stop>start&&Math.abs(y[stop-1])<.0028)stop--;
  if(start===stop)throw Error('Silent result');
  start=Math.max(0,start-2160);
  stop=Math.min(y.length,stop+2880);
  const n=stop-start;
  const size=n+Math.max(0,Math.round(SR*gap)-4200);
  let rms=0;
  for(let i=start;i<stop;i++)rms+=y[i]*y[i];
  rms=Math.sqrt(rms/n);
  if(!Number.isFinite(rms)||rms<.004||rms>.35)throw Error('Incorrect level');
  const gain=Math.min(2.2,.082/rms);
  const wav=new ArrayBuffer(44+size*2);
  const view=new DataView(wav);
  const tag=(p,text)=>Array.from(text,(c,i)=>view.setUint8(p+i,c.charCodeAt(0)));
  const int=(p,val)=>view.setUint32(p,val,true),small=(p,val)=>view.setUint16(p,val,true);
  tag(0,'RIFF');int(4,36+size*2);tag(8,'WAVEfmt ');int(16,16);small(20,1);small(22,1);
  int(24,SR);int(28,SR*2);small(32,2);small(34,16);tag(36,'data');int(40,size*2);
  for(let i=0;i<n;i++) {
    let val=y[start+i]*gain*Math.min(1,i/192,(n-1-i)/192);
    if(Math.abs(val)>.78)val=Math.sign(val)*(.78+.135*Math.tanh((Math.abs(val)-.78)/.135));
    view.setInt16(44+i*2,Math.round(val*32767),true);
  }
  return wav;
}
self.onmessage=async ({data})=>{
  const {n,ps,pause,speed}=data;
  try{
    if(data.init) {
      // Only newer readers understand a two-stage start. Acknowledge the
      // request before allocating model buffers on a busy device.
      if(data.handshake)postMessage({warming:true});
      voice=new Float32Array(data.voice);
      vocab=data.vocab;
      synth=await ort.InferenceSession.create(await data.model.arrayBuffer(),{
        executionProviders:['wasm'],logSeverityLevel:3,enableCpuMemArena:false,
      });
      postMessage({ready:true});
      return;
    }
    if(!synth||typeof ps!=='string'||!ps||ps.length>215)throw Error('Invalid phrase');
    const ids=BigInt64Array.from([0,...Array.from(ps,c=>vocab[c]),0],BigInt);
    const inputs={
      input_ids:new ort.Tensor('int64',ids,[1,ids.length]),
      style:new ort.Tensor('float32',voice.slice(256*(ps.length-1),256*ps.length),[1,256]),
      speed:new ort.Tensor('float32',Float32Array.of(speed),[1]),
    };
    let output;
    try{
      output=await synth.run(inputs);
      const wav=recording(output.waveform.data,pause);
      postMessage({n,wav},[wav]);
    }finally{
      for(const v of [...Object.values(inputs),...Object.values(output||{})])v.dispose();
    }
  }catch(e){postMessage({n,error:String(e.message||e).slice(0,150)})}
};
