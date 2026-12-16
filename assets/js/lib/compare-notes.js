// Find exact spelling shared by two excerpts. These are reading aids, never
// votes for an interpretation. Preserve the original words and punctuation.
const words=/\p{L}[\p{L}\p{M}]*/gu;
const common=new Set(('about above according accordingly account added after again against all already also although always among and another answer answered any appears applied are around author because been before behold being below between both but called came cannot certain chapter clear come common could course does done doth down each either else ending enough even every example except first following for former from further general generally given gives giving goeth good great had has hast hath have having her here herself him himself his implied implies indeed into its itself just know known laid language last less like made make many matter may meaning means might more most much must name neither next not nothing often once one only other others otherwise ought our out over part passage people perhaps place plain point possible preferred present rather read reader refers rendered said saith sake same says second see seem sense several shall she should since some something sometimes speak speaks spoken still such take tell text than that the thee their them themselves then there therefore these they thing things this those thou though thus time together translation true under understand unto upon used using usual verse verses very want was well were what when where whether which while whole whom whose will with without word words would written years you your yourselves').split(' '));
function indexOfWords(text){
  const terms=new Map();
  for(const m of text.matchAll(words)){
    const k=m[0].toLowerCase();
    if(k.length<3||common.has(k)||k.length>23||!/[a-z]/i.test(k))continue;
    const item=terms.get(k);
    if(item)item.count++;
    else terms.set(k,{at:m.index,count:1,label:m[0]});
  }
  return terms;
}
export function sharedWords(a,b,limit=4){
  const x=indexOfWords(a),y=indexOfWords(b);
  const score=({at,count})=>Math.min(3,count)*.52+1/(1+at/160);
  const labels=[];
  for(const [key,one] of x){
    const two=y.get(key);
    if(!two)continue;
    const name=one.label.toLowerCase()===one.label||two.label.toLowerCase()===two.label?key:
      one.label===one.label.toUpperCase()?two.label:one.label;
    labels.push({key,name,score:score(one)+score(two)+Math.min(.85,key.length*.1)});
  }
  return labels.sort((a,b)=>b.score-a.score).slice(0,limit).map(({key,name})=>({key,name}));
}
export function firstWindow(raw,key,limit=350){
  const text=raw.replace(/\s+/gu,' ').trim();
  const m=Array.from(text.matchAll(words)).find(w=>w[0].toLowerCase()===key);
  if(!m||text.length<=limit)return text;
  // Give both sides enough room to see what the term is doing in its sentence.
  const end=Math.min(text.length,m.index<limit*.77?limit:m.index+Math.ceil(limit*.6));
  let start=end-limit;
  if(start>0)start=Math.min(m.index,start+text.slice(start).search(/\s|$/));
  let part=text.slice(start,end).trim();
  if(end<text.length&&/\S/.test(text[end]))part=part.replace(/\s+\S*$/u,'');
  return (start?'…':'')+part+(end<text.length?'…':'');
}
export function partsOfNote(s,key,mark){
  if(!key)return [s];
  const parts=[];
  let start=0;
  for(const m of s.matchAll(words))if(m[0].toLowerCase()===key){
    parts.push(s.slice(start,m.index),mark(m[0]));
    start=m.index+m[0].length;
  }
  parts.push(s.slice(start));
  return parts;
}
