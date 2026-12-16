import {cameras} from './bending.js';
import {stream} from './weather.js';

// One one-way traversal and the lifetime of its ionized wake. The next
// interval is sampled after ignition, never from a repeating timeline.
const lifetime=e=>e.seconds+e.glow*6.7;
export class NightSky {
 constructor(seed=82799,paths=null){
  this.paths=paths;
  this.bag=[];
  this.window=null;this.lastWatch=-Infinity;
  this.rand=stream(seed);
  this.tracks=[];
  this.next=1.77;
  this.count=0;
  this.lastDir=0;
  this.lastStart=0;
  this.lastWait=0;
  this.first=true;
 }
 aim(point){
  if(!point){this.window=null;return}
  if(!this.paths?.length)return;
  const [x,y]=point;
  if(this.window?.x===x&&this.window.y===y)return;
  // A zoomed frame can be only 42% of the width of the painting. Keep
  // the bright part of each trail within the close-up. Keep a separate
  // shuffle bag so looking closer doesn't reset the full sky.
  const near=([a,b,c,d])=>Math.hypot(((a+c)*.5-x)/372,((b+d)*.5-y)/148);
  const candidates=this.paths.filter(p=>near(p)<=1);
  if(!candidates.length)candidates.push(this.paths.slice().sort((a,b)=>near(a)-near(b))[0]);
  this.window={x,y,candidates,bag:[],near};
 }
 track(start,hero=false,companion=false){
  const rnd=this.rand;
  let direction=rnd()<.68?-1:1;
  if(this.lastDir===direction&&rnd()<.57)direction*=-1;
  const length=215+273*rnd();
  let high=22+123*rnd();
  let from=direction===1?590+rnd()*(889-length):1476-rnd()*(865-length);
  if(Math.abs(this.lastStart-from)<118){
    from=direction===1?601+rnd()*110:1358+rnd()*102;
    high=rnd()*37+38;
  }
  const down=Math.min(358-high,83+rnd()*168);
  let track={
   start,points:[from,high,from+length*direction,high+down],
   seconds:.69+rnd()*.6,glow:.109+.125*rnd(),power:.7+.48*rnd(),
   warmth:rnd(),kick:.32+.47*rnd(),scale:.84+.34*rnd()
  };
  if(hero){
   track={start,points:[1268,52,775,226],seconds:1.09,glow:.207,power:1.12,warmth:.68,kick:.63,scale:1.12};
  }else if(companion&&!this.paths){
   const prev=this.tracks.at(-1),[x,y,xx,yy]=prev.points;
   const k=.51+rnd()*.28;
   const offsetX=xx>x?62:-62;
   track.points=[x+offsetX,y+33,x+offsetX+(xx-x)*k,y+33+(yy-y)*k];
   track.scale*=.78;track.power*=.71;track.seconds*=.81;
  }
  if(this.paths?.length){
   // Draw without replacement from paths measured in the unobstructed sky.
   // Vary ignition, burnout and speed continuously along the safe segment.
   const shelf=this.window||this;
   if(!shelf.bag.length)shelf.bag=(shelf.candidates||this.paths).slice();
   let i=0,rank=-1;
   for(let j=0;j<shelf.bag.length;j++){
    const [x,y,a,b]=shelf.bag[j];
    const direction=Math.sign(a-x);
    const dir=direction===this.lastDir?(companion?1.7:.47):1;
    const separation=Math.min(1,Math.abs(x-this.lastStart)/260);
    const travel=Math.hypot(a-x,b-y);
    const score=(.65+.35*separation)*(.31+.69*rnd())*dir*(hero?travel:1);
    if(score>rank){i=j;rank=score}
   }
   const [x,y,a,b]=shelf.bag.splice(i,1)[0];
   const u=rnd()*(companion?.25:.118),v=1.-rnd()*(companion?.4:.142);
   track.points=[x+u*(a-x),y+u*(b-y),x+v*(a-x),y+v*(b-y)];
   const len=(v-u)*Math.hypot(a-x,b-y);
   track.seconds=Math.min(1.32,.36+len/(425+rnd()*275));
   track.glow=.106+rnd()*.14;
   track.power=(hero?1.1:.76+.29*rnd())*(companion?.72:1);
   track.scale=(.71+.31*rnd())*(companion?.78:1);
   track.warmth=rnd();
   track.kick=.33+.43*rnd();
  }
  this.lastDir=Math.sign(track.points[2]-track.points[0]);
  this.lastStart=track.points[0];this.count++;
  this.tracks.push(track);
 }
 watch(t,point=null){
  this.aim(point);
  // Keep any visible trail in flight. When zooming into another part of
  // the sky, schedule a fresh one for after the camera settles.
  if(this.next<t+1.65){
   if(point&&this.next-t<.49)this.next=t+.59;
   return;
  }
  if(t-this.lastWatch<1.4||this.tracks.some(e=>t-e.start<e.seconds+.18&&(!this.window||this.window.near(e.points)<=1)))return;
  this.lastWatch=t;
  this.next=t+1.16;
 }
 at(t){
  if(t>=this.next){
   do{
    this.track(this.next,this.first);
    if(!this.first&&this.rand()<.137)this.track(this.next+1.84+1.71*this.rand(),false,true);
    this.first=false;
    let wait=12.8+20.7*this.rand();
    if(Math.abs(wait-this.lastWait)<4.3)wait=12.8+(wait-12.8+9.87)%20.7;
    this.lastWait=wait;
    this.next+=wait;
   }while(t>=this.next);
  }
  while(this.tracks.length&&this.tracks[0].start+lifetime(this.tracks[0])<t)this.tracks.shift();
  return this.tracks;
 }
}
const vertex=`#version 300 es
precision highp float;
${cameras}
uniform vec4 route;
out vec2 track;
out vec2 pos;
void main(){
 vec2 a=route.xy;
 vec2 d=route.zw-a;
 float len=length(d);
 d/=len;
 vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
 track=vec2(-56.+q.x*(len+112.),-54.+q.y*108.);
 pos=a+track.x*d+track.y*vec2(-d.y,d.x);
 gl_Position=project(vec3(pos,0.));
}`;
const fragment=`#version 300 es
precision highp float;
${cameras}
uniform vec4 route;
uniform vec4 event;
uniform vec4 fire;
uniform sampler2D lockMap;
in vec2 track;
in vec2 pos;
out vec4 frag;
void main(){
 float len=length(route.zw-route.xy);
 float age=time-event.x,duration=event.y,life=event.z;
 float t=age/duration;
 float peak=fire.y;
 float u=track.x/len;
 // Slight atmospheric deceleration. Invert the monotone arrival function
 // to keep the luminous point exactly at the front of the train.
 float travel=duration*u*(.916+.084*u);
 float at=(sqrt(max(0.,.916*.916+4.*.084*t))-.916)/.168;
 float x=(u-at)*len;
 float delta=age-travel;
 float past=max(0.,delta)/life;
 float pixel=max(.7,size.x/(uFrame.x*uView.z));
 float halo=sm(.0,.16,u)*sm(1.,.73,u);
 float end=sm(0.,.11,at)*sm(.991,.74,at);
 float burn=.53+.63*bell((u-peak)/.086)+.19*bell((u-peak+.092)/.038);
 float shine=.74+.68*bell((at-peak)/.072);
 float y=track.y;
 float radius=event.w*(.94+.17*burn);
 float w=sqrt(radius*radius+pixel*pixel*.24);
 float attenuation=pow(radius/w,.62);
 float trace=sm(-.013,.005,delta)*halo;
 float steam=y-past*(.051*sin(u*11.)+.21*sin(1.7+u*4.6));
 float core=bell(y/w)*attenuation*exp(-past*1.22);
 float cloud=bell(steam/(3.*w+past*.71))*.24*exp(-past*.72);
 float haze=bell(steam/(9.*w+past*.3))*.043*exp(-past*.97);
 float plasma=trace*burn*(core+cloud+haze);
 float bead=bell(x/(3.66+w))*bell(y/(w*1.64));
 float bloom=bell(x/(11.+w))*bell(y/(7.+w))*.55+bell(x/27.)*bell(y/21.)*.098;
 float head=end*shine*(bead+bloom);
 vec3 gas=mix(vec3(.35,.69,1.),vec3(1.,.77,.43),fire.x);
 vec3 dust=mix(vec3(.29,.58,.95),vec3(.90,.56,.28),fire.x);
 vec3 warm=mix(vec3(.79,.94,1.),vec3(1.,.979,.83),fire.x);
 vec3 color=mix(warm,gas,sm(.0,1.34,past))*plasma+warm*head;
 float faint=sm(.043,.21,delta)*exp(-past*.72)*halo;
 color+=faint*dust*bell(steam/(7.+1.8*past))*.075;
 float limited=1.-texture(lockMap,pos/size).g;
 // A trajectory is dark a long way before the end of its allocated life.
 frag=vec4(color*limited*fire.z*sm(6.62,4.26,(age-duration)/life),0.);
}`;
export function shootingStars(painter){
 const gl=painter.gl;
 let sky=null,shader=null;
 const vao=gl.createVertexArray();
 let visit=0;
 return {
  set(isNight,paths=null){
   if(!isNight){sky=null;return}
   if(!shader)shader=painter.program(vertex,fragment);
   sky=new NightSky(painter.skySeed+12491*visit++,paths);
   if(visit>1)sky.first=false;
  },
  watch(point){sky?.watch(painter.weather.time,point)},
  aim(point){sky?.aim(point)},
  snapshot(){return sky},
  resume(saved){if(sky&&saved)sky=saved},
  draw(){
   if(!sky)return;
   const t=painter.weather.time;
   for(const e of sky.at(t)){
    if(t<e.start)continue;
    const u=painter.common(shader);
    painter.bind(1,painter.map,u.lockMap);
    gl.uniform4fv(u.route,e.points);
    gl.uniform4f(u.event,e.start,e.seconds,e.glow,e.scale);
    gl.uniform4f(u.fire,e.warmth,e.kick,e.power,0);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   }
  },
  destroy(){gl.deleteVertexArray(vao);sky=null}
 };
}
