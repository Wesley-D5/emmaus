// Use the narrator's marks first. Where only verse boundaries exist, divide
// that verse's real time between words. Never carry timing into the next verse.
const ends=/[!?….,;:—–](?:[)"'’”\]]+)?$/u;
export function paceLine(line,limit){
  const tokens=String(line||'').trim().split(/\s+/u).filter(Boolean);
  if(limit>0&&limit<tokens.length)tokens.length=limit;
  let span=0;
  const marks=tokens.map((t,i)=>{
    const start=span;
    const key=t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    const groups=key.replace(/e$/,'').match(/[aeiouy]+/g)?.length||1;
    const brief=/^(the|and|in|at|a|an|i|to|or|of|on|as|it|is|his|he|be|for|by|but|my|we|so)$/.test(key);
    const base=brief?.62:Math.min(3.7,.47+.31*groups+.088*key.length);
    const number=/\d/.test(key)?Math.min(2,key.length*.38):0;
    const stop=ends.test(t)?(/[.!?…]/.test(t)?.94:.56):0;
    span+=(key?base:.04)+number+stop+(i===tokens.length-1?.43:0);
    return start;
  });
  return {marks:marks.map(t=>t/(span||1)),span};
}
export function wordAt(marks,time){
  let low=0,high=marks.length;
  while(low<high){
    const middle=(low+high)>>1;
    if(marks[middle]<=time)low=middle+1;else high=middle;
  }
  return low-1;
}
export function voiceWordClock(){
  let last,plan,limit,device;
  function forLine(line,n){
    if(line!==last||!plan||n!==limit){last=line;limit=n;plan=paceLine(line,n)}
    return plan;
  }
  return {
    estimate(line,elapsed,duration,n){
      if(!line||!(duration>0))return -1;
      return wordAt(forLine(line,n).marks,(elapsed+.035)/duration);
    },
    // SpeechSynthesis marks follow character positions in the *spoken* line.
    start(voice,i,text){
      const origin=performance.now(),{marks,span}=forLine(text);
      const offsets=[...voice.text.matchAll(/\S+/gu)].map(t=>t.index);
      const d=device={i,origin,marks,seconds:span*.283/Math.max(.2,voice.rate),word:-1};
      voice.onstart=()=>{d.origin=performance.now()};
      voice.onboundary=e=>{
        if(device!==d||e.name==='sentence'||!Number.isFinite(e.charIndex))return;
        d.word=wordAt(offsets,e.charIndex);
      };
    },
    device(i,paused){
      if(!device||device.i!==i)return -1;
      const {marks,origin,seconds,word}=device;
      if(word>=0)return Math.min(word,marks.length-1);
      return paused?-1:wordAt(marks,(performance.now()-origin)/1000/seconds);
    }
  };
}
