import {Fabric} from './fabric.js';
import {clamp,ease} from './surfaces.js';

// Wind speed, bearing, natural frequency, damping ratio. The pressure at
// one edge of a picture arrives at the other edge a few seconds later.
const climate={
 'gen-33':[-510,.88,8.6],'mat-6':[-465,.95,11.3],'gen-2':[-448,.83,4.9],
 'mat-14':[795,1.04,44.1],'psa-8':[425,.86,18.7]
};
const tuning={
  cloth:[4.6,.65],sail:[5.5,.58],branch:[4.2,.54],stem:[6.1,.49],
  flower:[4.9,.47],meadow:[5.7,.63],bee:[8.8,.67],bird:[4.4,.74]
};
const hash=i=>{
 let x=(i*1597334677)|0;
 x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);
 return ((x^(x>>>16))>>>0)/2147483648-1;
};
function noise(n){
 const i=Math.floor(n),t=n-i;
 return hash(i)+(hash(i+1)-hash(i))*t*t*(3-2*t);
}
export function stream(seed){
 let state=seed||43;
 return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
const h=1/120;
function spring(w,z){
 return {x:0,v:0,w,z};
}
function step(s,pressure){
 // Semi-implicit integration of one damped bending mode.
 s.v+=(s.w*s.w*(pressure-s.x)-2*s.w*s.z*s.v)*h;
 s.x+=s.v*h;
}
const gustWindow=t=>ease(-.22,.79,t)*(1-ease(.76,2.11,t))-.15*ease(1.96,2.4,t)*(1-ease(2.4,3.02,t));
export class Weather{
 constructor(id,parts,info=null){
  const [speed,power,offset]=info?.wind||climate[id];
  this.speed=speed;this.power=power;this.offset=offset;
  this.time=-4;this.remainder=0;this.impulse=-60;this.origin=0;
  this.storm=info?('cr'.includes(info.light[0])||info.env.includes('W')):id==='mat-14';this.pressure=1;this.gust=0;
  this.modes=parts.map((p,i)=>{
   const [f,z]=tuning[p.material],seed=hash(859+i*4),w=f*(1+.17*seed);
   return {delay:(p.axis[2]-971)/speed+p.axis[3]*.00024,x:p.axis[2],y:p.axis[3],seed,
    fabric:['cloth','sail'].includes(p.material)?new Fabric(p,seed):null,
    bend:spring(w,z),twist:spring(w*1.82,z*.79),flutter:spring(w*3.75,.43),force:new Float32Array(4)};
  });
  for(let i=0;i<480;i++)this.tick();
 }
 breeze(x=971){
  this.impulse=this.time;
  this.origin=x;
 }
 advance(dt){
  this.remainder+=Math.max(0,dt);
  while(this.remainder>=h-1e-10){this.remainder-=h;this.tick()}
 }
 tick(){
  this.time+=h;
  const t=this.time+this.offset;
  const speed=this.storm?1.22:1;
  this.gust=gustWindow(this.time-this.impulse);
  this.pressure=this.power*(.58+.35*noise(t*.44)+.22*noise(8+t*1.2))+.62*this.gust;
  for(const s of this.modes){
   const u=(t-s.delay)*speed;
   const k=s.seed*5.98;
   const front=gustWindow(this.time-this.impulse-Math.abs(s.x-this.origin)/780);
   const lift=.46+.32*noise(u*.41)+.14*noise(u*1.23-19);
   const base=.56*Math.sin(u*1.657+.8)+.33*Math.sin(u*2.529+1.9)
     +.16*Math.sin(u*3.729+.61*k)+.29*noise(1.41*u+7);
   const flow=this.power*(.14+base*(.72+lift*.66))+.87*front;
   const buffet=noise(u*2.79+k)+.46*Math.sin(4.03*u+1.82*k);
   step(s.bend,flow);
   step(s.twist,.78*buffet+.33*flow+.17*Math.sin(3.51*u+2*k));
   step(s.flutter,noise(u*4.73+83+k)*(.54+.43*Math.abs(flow))+.42*Math.sin(8.53*u+k));
   s.force[0]=clamp(s.bend.x,-1.21,1.6);
   s.force[1]=clamp(s.twist.x,-1.43,1.43);
   s.force[2]=clamp(s.flutter.x,-1.45,1.45);
   s.force[3]=clamp(s.bend.v/2.38,-1.28,1.28);
   s.fabric?.step(h,u,s.force[0],s.force[1],s.force[2],front);
  }
 }
}
