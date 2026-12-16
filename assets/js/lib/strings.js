// Six plucked strings in G major pentatonic. The tuning and melodies are
// contemporary teaching examples. No audio samples, device microphone or API.
export const strings=['G3','A3','B3','D4','E4','G4'];
const keys=[55,57,59,62,64,67];
const rate=32000,duration=2.8,frames=rate*duration;
const cache=new Map();

export function pluck(number) {
  if(cache.has(number))return cache.get(number);
  const f=440*2**((keys[number-1]-69)/12);
  let seed=61+number*7363;
  function noise(){seed=Math.imul(1664525,seed)+1013904223|0;return seed/2147483648;}
  const mono=new Float32Array(frames);
  // A string released away from the centre. The delay line includes the
  // half-sample phase shift of the two-tap damping filter. Fractional delay
  // keeps all six strings in tune. Body resonances die away before the string.
  const length=rate/f-.5,period=Math.floor(length),fraction=length-period;
  const delay=new Float32Array(period+1);
  const contact=.19+number*.012;
  for(let n=0;n<delay.length;n++){
    const x=n/delay.length;
    const shape=Math.min(x/contact,(1-x)/(1-contact));
    delay[n]=.74*(shape-.5)+noise()*.082;
  }
  const mean=delay.reduce((a,b)=>a+b)/delay.length;
  for(let n=0;n<delay.length;n++)delay[n]-=mean;
  const loss=Math.exp(-1.52/f);
  let previous=delay.at(-1),last=0,dc=0,tap=0;
  for(let i=0,j=0;i<frames;i++){
    let next=j+1===delay.length?0:j+1;
    const input=delay[j]*fraction+delay[next]*(1-fraction);
    const y=(input+previous)*.5*loss;
    previous=input;delay[j]=y;j=next;
    // Warm the initial attack and reject the tiny DC bias of random excitation.
    const t=i/rate;
    dc+=.01*(y-dc);last+=.59*(y-dc-last);
    const hit=i<1300?(.09*noise()+.064*Math.sin(2*Math.PI*t*281))*Math.exp(-135*t):0;
    tap+=.25*((last+hit)-tap);
    // Slight tension relaxation and a faint resonance above the octave.
    const body=i<17000?
      Math.exp(-t*11)*(.052*Math.sin(2*Math.PI*(2.005*f*t-.36))
      +.078*Math.sin(2*Math.PI*(t*f-.21-.011*Math.exp(-t*32)))
      +.038*Math.sin(2*Math.PI*(t*f*3.012-.29))*Math.exp(-12*t)):0;
    mono[i]=(.58*last+.5*tap+hit+body)*Math.min(i/85,1,(frames-i)/2300);
  }
  // Different early reflections in each ear, followed by a diffuse, short tail.
  const pair=[0,1].map(channel=>{
    const out=mono.slice(),side=channel?1:-1;
    const level=.78+(number-3.5)*side*.046;
    for(let i=0;i<frames;i++)out[i]*=level;
    for(let n=0;n<19;n++){
      const time=.017+.015*n+.01*noise();
      const offset=Math.round(rate*time);
      const gain=.14*Math.exp(-time*7)*(noise()<0?1:-1);
      const drop=n>5?2:1;
      for(let i=offset;i<frames;i++)out[i]+=gain*(mono[i-offset]+(drop===2?mono[i-offset+1]:0))/drop;
    }
    // Subtle room resonance with staggered, damped feedback delays.
    for(const d of [.061,.074,.087,.093]){
      const offset=Math.round(rate*(d+.004*noise()));
      let lp=0;
      const delay=new Float32Array(offset);
      for(let i=0,j=0;i<frames;i++){
        lp+=.63*(delay[j]-lp);
        delay[j]=mono[i]+.46*lp;
        out[i]+=.087*lp;
        if(++j===offset)j=0;
      }
    }
    return out;
  });
  cache.set(number,pair);
  return pair;
}

// Each event is [string, offset in ms]. Demo playback is scheduled on the
// hardware clock, so layout and animation never pull the rhythm out of time.
export function instrument() {
  let ctx,bus;
  const voices=new Set(),buffers=new Map();
  function wake(){
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
      const limit=ctx.createDynamicsCompressor();
      limit.threshold.value=-10;limit.knee.value=8;limit.ratio.value=8;
      limit.attack.value=.003;limit.release.value=.22;
      bus=ctx.createGain();bus.gain.value=.82;
      bus.connect(limit);limit.connect(ctx.destination);
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function play(notes){
    wake();
    const base=ctx.currentTime+.009;
    for(const [n,time] of notes){
      if(!buffers.has(n)){
        const b=ctx.createBuffer(2,frames,rate);
        pluck(n).forEach((data,i)=>b.copyToChannel(data,i));
        buffers.set(n,b);
      }
      const node=ctx.createBufferSource();
      node.buffer=buffers.get(n);
      const gain=ctx.createGain();
      node.connect(gain);gain.connect(bus);
      const v={node,gain};voices.add(v);
      node.onended=()=>{voices.delete(v);node.disconnect();gain.disconnect()};
      node.start(base+time/1000);
    }
    return ()=>1000*(ctx.currentTime-base);
  }
  function hush(){
    if(!ctx)return;
    for(const {node,gain} of voices){
      gain.gain.setTargetAtTime(0,ctx.currentTime,.013);
      node.stop(ctx.currentTime+.095);
    }
    voices.clear();
  }
  return {play,hush,destroy(){hush();ctx?.close().catch(()=>{});ctx=null;buffers.clear()}};
}

// Export the learner's own phrase, using the same plucks as the instrument.
export function recording(notes) {
  const n=Math.round(rate*notes.at(-1)[1]/1000)+frames;
  const data=new ArrayBuffer(n*4+44),view=new DataView(data);
  const put=(at,v)=>view.setUint32(at,v,true);
  const string=(at,s)=>[...s].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)));
  string(0,'RIFF');put(4,data.byteLength-8);string(8,'WAVEfmt ');put(16,16);
  view.setUint16(20,1,true);view.setUint16(22,2,true);put(24,rate);put(28,rate*4);
  view.setUint16(32,4,true);view.setUint16(34,16,true);string(36,'data');put(40,data.byteLength-44);
  const mix=[new Float32Array(n),new Float32Array(n)];
  let peak=.35;
  for(const [number,ms] of notes){
    const offset=Math.round(ms*rate/1000);
    pluck(number).forEach((src,ch)=>{
      const dst=mix[ch];
      for(let i=0;i<frames;i++)dst[i+offset]+=src[i];
    });
  }
  for(const row of mix)for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(row[i]));
  for(let i=0;i<n;i++)for(let ch=0;ch<2;ch++)view.setInt16(44+i*4+ch*2,Math.round(mix[ch][i]*29100/peak),true);
  return new Blob([data],{type:'audio/wav'});
}
