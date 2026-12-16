// A round starts with the location used by the atlas, including the same
// uncertainty label. Additional pins are real named places, never false
// coordinates for the target. A saved seed keeps a question stable on return.
import {located,sites,nameOf,kilometers} from './geography.js';

import {yScale} from './map-projection.js';

const anchors=new Set('alexandria jerusalem rome caesarea joppa damascus ephesus cana-1 corinth bethel-1 bethlehem-1 bethany-1 jericho-1 carmel-1 athens philippi nineveh tyre antioch-1 tarsus babylon-1 samaria-1 hazor-1 beersheba-1 nazareth hebron haran tyre memphis sidon assos gadara capernaum gaza rhodes cyrene paphos syracuse'.split(' '));
const pool=located.filter(q=>q.status==='known'&&!q.area&&!['road','river'].includes(q.kind));
const neighbors=new Map();

const delta=(a,b)=>[b.point[0]-a.point[0],(b.point[1]-a.point[1])*yScale];
const length=(a,b)=>Math.hypot(...delta(a,b));
function randomFor(key){
  let x=2166136261;
  for(const ch of key)x=Math.imul(x^ch.charCodeAt(0),16777619);
  return ()=>{
    x=(x+0x6d2b79f5)|0;
    let a=Math.imul(x^x>>>15,1|x);
    a^=a+Math.imul(a^a>>>7,61|a);
    return ((a^a>>>14)>>>0)/4294967296;
  };
}
const directionNames=['east','northeast','north','northwest','west','southwest','south','southeast'];
export function directionFrom(a,b){
  const [dx,dy]=delta(a,b);
  return directionNames[(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
}
export function distanceBetween(a,b){
  const km=kilometers(a.point,b.point),unit=km>=250?10:km>=70?5:1;
  return Math.max(1,Math.round(km/unit)*unit).toLocaleString('en-US')+' km';
}
function choicesFor(p){
  if(neighbors.has(p.id))return neighbors.get(p.id);
  const choices=pool.filter(q=>q.id!==p.id&&nameOf(p)!==nameOf(q)&&length(p,q)>.11)
    .sort((a,b)=>length(p,a)-length(p,b));
  const nearby=choices.filter(q=>length(p,q)<Math.max(4,length(p,choices[5])*4));
  const list=[...new Set([...nearby.slice(0,32),...nearby.filter(q=>anchors.has(q.id))])];
  const pairs=[];
  for(let i=0;i<list.length;i++){
    const a=list[i],u=length(p,a);
    for(let j=0;j<i;j++){
      const b=list[j],v=length(p,b),w=length(a,b);
      if(nameOf(a)===nameOf(b))continue;
      const longest=Math.max(u,v,w),ratio=Math.min(u,v,w)/longest;
      if(ratio<.455||longest<.25)continue;
      // Either incorrect pin can become a reference for a direction hint.
      const legA=directionFrom(a,p)!==directionFrom(a,b),legB=directionFrom(b,p)!==directionFrom(b,a);
      const priority=(1+.78*(Number(anchors.has(a.id))+Number(anchors.has(b.id))))*(.6+ratio);
      pairs.push({a,b,weight:priority*(legA&&legB?1:(legA||legB) ? .35 : .2)});
    }
  }
  if(!pairs.length)throw Error('No distinct positions for '+p.id);
  if(neighbors.size>=24)neighbors.delete(neighbors.keys().next().value);
  neighbors.set(p.id,pairs);
  return pairs;
}
export function mapQuestion(trip,i,seed=0){
  const [id,reference,title,reading]=trip.stops[i];
  const target=sites.get(id),rng=randomFor(trip.id+'/'+i+'/'+seed);
  const options=choicesFor(target);
  let draw=rng()*options.reduce((n,x)=>n+x.weight,0);
  const picked=options.find(v=>(draw-=v.weight)<=0)||options.at(-1);
  const pins=rng()<.5?[picked.a,picked.b]:[picked.b,picked.a];
  const answer=Math.floor(rng()*3);
  pins.splice(answer,0,target);
  const best=pins.findIndex(p=>p!==target&&directionFrom(p,target)!==directionFrom(p,pins.find(k=>k!==p&&k!==target)));
  const anchor=best<0?(answer+1)%3:best;
  return {pins,target,answer,anchor,reference,title,reading};
}
export const letter=i=>String.fromCharCode(65+i);
export const mapGameHref=id=>'#/atlas?game='+(id||'all');
export function rankPin(pins,p){
  const words=[['west','','east'],['south','','north']];
  const [east,north]=words.map((axis,n)=>{
    const ranked=pins.slice().sort((a,b)=>a.point[n]-b.point[n]);
    const i=ranked.indexOf(p),span=ranked[2].point[n]-ranked[0].point[n];
    const tolerance=Math.max(.0005,span*.02);
    return span<=tolerance||ranked.some(q=>q!==p&&Math.abs(q.point[n]-p.point[n])<tolerance)?'':axis[i];
  });
  return north+east||'center';
}
export function mapHint(q,from=q.anchor){
  const point=q.pins[from],direction=directionFrom(point,q.target);
  const distance=distanceBetween(point,q.target);
  return 'From '+nameOf(point)+' ('+letter(from)+'), look '+direction+' about '+distance+'.';
}
