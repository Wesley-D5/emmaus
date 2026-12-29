import {shootingStars} from './meteors.js';
import {cameras} from './bending.js';
import {stream} from './weather.js';
import {W,H} from './surfaces.js';

// Each point is an independent emitter, not a particle film. Airborne seed
// down drifts in a current. Droplets launch from the lip or base of a wave
// under gravity. Night lights use measured star positions in the painting.
const vertex=`#version 300 es
precision highp float;
${cameras}
layout(location=0) in vec4 emit; // origin, width, population
layout(location=1) in vec4 seed;
out vec2 corner;
out vec2 rest;
out vec3 color;
flat out float kind;
float random(float x){return fract(52.9829*fract(x*.06711056+x*x*.000193));}
float power2(float x){return x*x;}
void main(){
 vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
 corner=c;
 float px=max(.01,uFrame.x/size.x*uView.z);
 vec2 p=emit.xy;
 vec2 basis=vec2(1.,0.);
 vec2 radii=vec2(1.);
 vec3 tint=vec3(1.,.821,.456);
 float lum=0.;
 float k=seed.w*6.283185;
 float zz=0.;
 kind=emit.w;
 if(kind<.5){
   float per=6.+4.89*seed.x;
   float age=time/per+seed.y;
   float life=fract(age);
   float first=random(floor(age)+seed.z*557.);
   float h=random(floor(age)+seed.x*257.);
   float velocity=11.+15.*seed.w;
   float drift=seed.z*4.51+.46*time;
   float sz=.73+power2(seed.w)*1.39;
   p+=vec2((first-.5)*emit.z+((.5-life)*velocity*per)+7.*sin(drift)+3.3*cos(drift*2.19)-air*6.,
           (h-.5)*193.+(life-.5)*(17.-52.*first)+11.*cos(drift*1.6+k)+6.*sin(time*.72+first*23.));
   zz=50.*(seed.w-.5);
   float sun=.18+.77*power2(.53+.47*cos(time*(.76+.52*first)+p.y*.07+k));
   lum=sm(0.,.23,life)*sm(.97,.68,life)*sun*mix(.27,.76,seed.z);
   radii=vec2(2.83,2.61)*sz;
   basis=normalize(vec2(1.,sin(k+time*.46)*.52));
   if(scene==2)tint=vec3(1.,.97,.72);
 }else if(kind<1.5){
   bool wave=scene==3;
   float per=(.64+.58*seed.w)*(wave?1.:.56);
   float age=time/per+seed.x;
   float life=fract(age);
   float cycle=floor(age);
   float release=time-life*per;
   float aa=random(cycle+seed.w*431.);
   float bb=random(cycle+seed.y*573.);
   float cc=random(cycle+seed.z*941.);
   float a=wave?1.:.51;
   float lengthOfArc=(wave?53.:26.)*(.18+.82*aa);
   float v0=wave?(3.72+seed.w*1.06):(2.8+seed.z*.7);
   float s=sin(release*v0+p.x*.018)+.45*sin(release*2.59+p.y*.049);
   float lift=(wave?(.36+.61*sm(-.3,1.3,s)):.73);
   float r=power2(cc)*a+.23;
   float peak=lengthOfArc*(.25+seed.w*.62)*lift;
   float lateral=(wave?(22.+55.*bb+21.*air):(-39.+63.*bb))*per;
   p+=vec2(emit.z*(aa-.5)+lateral*life,
           (bb-.5)*12.*a-peak*(4.*life*(1.-life))+life*3.);
   if(wave){
    // Keep the root in phase with the painted whitecap.
    vec2 q=vec2(emit.x-1380.,396.*log(max(.8,(emit.y-247.)/120.)));
    p.y-=3.8*sin(dot(q,vec2(.78,.63))*.018+release*1.71)+2.74*sin(dot(q,vec2(-.64,.77))*.026+release*1.18);
   }
   vec2 velocity=vec2(lateral,-4.*peak*(1.-2.*life)+3.)/per;
   basis=normalize(velocity+vec2(.001));
   radii=2.4*vec2(r+.0078*length(velocity),r);
   tint=wave?mix(vec3(.53,.81,1.),vec3(.993,.884,.676),sm(1120.,1690.,emit.x)):vec3(.77,.94,1.);
   lum=sm(.0,.15,life)*sm(.9,.48,life)*lift*(.28+.54*seed.y)*(.31+.65*cc);
 }else{
   float q=seed.z;
   float f=.5+.22*sin(k+time*(1.59+q*1.5))+.22*sin(seed.y*14.+time*(1.32+q*3.35))+.06*sin(seed.x*24.+time*.69);
   float bright=power2(power2(f));
   tint=mix(vec3(.58,.79,1.),vec3(1.,.845,.589),sm(.61,1.,q));
   lum=.06+bright*1.39*motionScale;
   radii=vec2(1.07,.88)*(4.+10.*bright)*emit.z;
   basis=vec2(.989,.148);
 }
 float pixel=min(.90,px);
 float scale=1.+max(0.,.94-px)*.64;
 radii=max(radii*scale,vec2(1.22/px));
 color=tint*lum*(.67+.34*pixel);
 vec2 v=p+basis*c.x*radii.x+vec2(-basis.y,basis.x)*c.y*radii.y;
 vec4 position=project(vec3(v,zz));
 gl_Position=position;
 rest=(v-size*.5)/position.w+size*.5;
}`;
const fragment=`#version 300 es
precision highp float;
uniform sampler2D mask;
in vec2 corner;
in vec2 rest;
in vec3 color;
flat in float kind;
out vec4 frag;
void main(){
 float t=dot(corner,corner);
 float protectedPixel=texture(mask,rest/vec2(1942.,809.)).g;
 float halo=exp(-t*4.9);
 float value=exp(-t*18.)*.76+halo*.19;
 if(kind>1.5){
  vec2 q=abs(corner);
  float spoke=exp(-min(q.x,q.y)*34.)*exp(-t*6.);
  value=exp(-t*61.)*.7+halo*.16+spoke*.59;
 }
 frag=vec4(color*value*(1.-protectedPixel),0.);
}`;

// Pick isolated light sources rather than scintillating the sky as a whole.
function starPositions(s){
 const a=s.plate, candidates=[];
 for(let y=8;y<323;y+=1)for(let x=439;x<W-4;x++){
  if((x>1542&&y>216)||Math.hypot(x-1665,y-86)<99||(x<550&&y<211))continue;
  const i=4*(y*W+x);
  if(a[i]<127||a[i+1]<163||a[i+2]<150)continue;
  const lum=a[i]+a[i+1]+a[i+2];
  let ring=0;
  for(const j of [i-W*16,i+W*16,i-16,i+16])ring+=a[j]+a[j+1]+a[j+2];
  const gain=lum-ring*.25;
  if(gain>286)candidates.push([x+.5,y+.5,gain]);
 }
 const out=[];
 for(const [x,y,contrast] of candidates.sort((a,b)=>b[2]-a[2])){
  if(out.some(([X,Y])=>Math.hypot(X-x,Y-y)<51))continue;
  out.push([x,y,Math.min(1.35,contrast/521)]);
  if(out.length>=57)break;
 }
 return out;
}
export function atmosphere(painter){
 const gl=painter.gl,shader=painter.program(vertex,fragment),stars=shootingStars(painter);
 const vao=gl.createVertexArray(),buffer=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
  gl.vertexAttribDivisor(i,1);
 }
 gl.bindVertexArray(null);
 let count=0;
 return {
  watch(point){stars.watch(point)},
  aim(point){stars.aim(point)},
  snapshot(){return stars.snapshot()},
  resume(sky){stars.resume(sky)},
  set(s){
   stars.set(s.id==='psa-8');
   const random=stream(7931+painter.scene);
   const data=[];
   function plume(n,x,y,w,k=0){
    for(let i=0;i<n;i++)data.push(x,y,w,k,random(),random(),random(),random());
   }
   if(s.id==='mat-14'){
    plume(72,977,463,99,1);plume(44,963,364,96,1);plume(64,1830,508,124,1);
    plume(35,1225,398,69,1);plume(33,1834,684,94,1);plume(61,779,696,126,1);
    plume(14,671,716,53,1);
   }else if(s.id==='gen-2'){
    plume(52,893,584,63,1);plume(58,1007,587,51,1);plume(50,1088,593,83,1);
    plume(32,1250,596,42,1);
    plume(29,1316,307,626);plume(18,787,401,436);plume(8,1673,432,312);
   }else if(s.id==='mat-6'){
    plume(14,1232,438,671);plume(12,743,458,414);plume(12,1714,366,314);
   }else if(s.id==='gen-33'){
    plume(16,566,285,352);plume(18,495,526,463);
    plume(14,1212,474,384);plume(9,1830,361,204);
   }else{
    for(const [x,y,r] of starPositions(s))plume(1,x,y,r,2);
   }
   count=data.length/8;
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  },
  draw(){
   const u=painter.common(shader);
   painter.bind(1,painter.map,u.mask);
   gl.blendFunc(gl.ONE,gl.ONE);
   gl.bindVertexArray(vao);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
   stars.draw();
  },
  destroy(){stars.destroy();gl.deleteVertexArray(vao);gl.deleteBuffer(buffer)}
 };
}
