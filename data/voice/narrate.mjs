// The worker knows only pronunciation codes. No verse text or browsing data
// is sent to a server. One inference at a time keeps allocations bounded.
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.numThreads=1;
ort.env.wasm.proxy=false;
let synth,voice,vocab;
const SR=24000;
// This exact Kokoro model already computes a cumulative frame count for
// every input token. Make that existing value an additional ONNX output in
// this worker's copy. All operators, weights and the cached model stay intact.
// A different export must continue to play, even without word timings.
const timingName='/encoder/CumSum_output_0';
async function openModel(model) {
  const bytes=new Uint8Array(await model.arrayBuffer());
  const options={executionProviders:['wasm'],logSeverityLevel:3,enableCpuMemArena:false};
  // GraphProto.value_info (field 13) and GraphProto.output (field 12)
  // are both ValueInfoProto. Check the whole descriptor after the SHA
  // validation in cedar.js, before changing its field tag.
  const offset=92211521;
  const descriptor='\x6a\x2e\x0a\x18'+timingName+'\x12\x12\x0a\x10\x08\x07\x12\x0c\x0a\x0a\x12\x08unk__358';
  if(bytes.length===92361116&&descriptor===String.fromCharCode(...bytes.subarray(offset,offset+descriptor.length))){
    bytes[offset]=0x62;
    try{return await ort.InferenceSession.create(bytes,options)}
    catch{
      // An older runtime may only accept the original output signature.
      bytes[offset]=0x6a;
    }
  }
  return ort.InferenceSession.create(bytes,options);
}

function timing(data,counts,length,trim,size) {
  if(!data.words?.length||!counts||counts.length!==Array.from(data.ps).length+2)return;
  // One duration frame covers 600 samples. counts[0] ends the leading
  // boundary token. The trim is different for every rendered phrase.
  if(Number(counts.at(-1))*600!==length)return;
  const ticks=[];
  let previous=-1;
  for(const [i,index] of data.words){
    if(i<0||i>=counts.length-2)return;
    const sample=Math.max(0,Number(counts[i])*600-trim);
    if(sample<previous||sample>=size||!Number.isSafeInteger(sample))return;
    ticks.push([sample,index]);
    previous=sample;
  }
  return ticks;
}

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
  return {wav,start,size};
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
      synth=await openModel(data.model);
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
      const samples=output.waveform.data;
      const {wav,start,size}=recording(samples,pause);
      const ticks=timing(data,output[timingName]?.data,samples.length,start,size);
      postMessage({n,wav,ticks},[wav]);
    }finally{
      for(const v of [...Object.values(inputs),...Object.values(output||{})])v.dispose();
    }
  }catch(e){postMessage({n,error:String(e.message||e).slice(0,150)})}
};
