import {emitterPlane} from './surfaces.js';
import {cameras} from './bending.js';
import {stream} from './weather.js';
import {shootingStars} from './meteors.js';

const vertex=`#version 300 es
precision highp float;
${cameras}
layout(location=0) in vec4 origin;
layout(location=1) in vec4 variation;
layout(location=2) in vec4 design;
uniform vec4 conditions;
uniform vec3 source;
uniform float season;
out vec2 local;
out vec2 pos;
out vec4 factors;
out vec3 hue;
flat out int kind;
flat out float attached;
void main(){
 vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
 kind=int(design.x+.1);
 float seed=variation.x*6.283185;
 float a=variation.y,b=variation.z,c=variation.w;
 vec2 center=origin.xy,extent=origin.zw;
 float t=time;
 float wind=conditions.z;
 float pixel=clamp(size.x/(uFrame.x*uView.z),.75,12.);
 float angle=0.;
 vec2 dims=extent;
 float k=1.,phase=seed,life=0.;
 vec3 gold=vec3(1.,.787,.425),ice=vec3(.65,.84,1.);
 hue=mix(gold,ice,source.z);
 if(kind==0){
   // Floating particles move at different depths on the same wind field.
   float span=17.+a*16.;
   life=fract(t/span+b);
   float sweep=life-.5;
   float u=sin(t*(.36+.23*c)+seed);
   float v=cos(t*(.29+.11*b)+seed*1.87);
   center+=vec2(wind*(extent.x*sweep*.89+u*22.+gust*12.),-sweep*extent.y+v*14.);
   float reach=.58+1.08*c;
   float px=max(pixel*.56,reach);
   dims=vec2(px*4.2);
   k=.42*sm(.0,.18,life)*sm(1.,.79,life)*(.56+.44*abs(u))*reach/px;
   k*=design.y*(1.+gust*.66);
 }else if(kind==1){
   // Each painted star has its own slow cycle. The bright spikes are
   // brief coincidences of two different periods, never a whole-sky flash.
   float flash=.58*sin(t*(.74+1.05*a)+seed)+.29*sin(t*(2.61+1.71*c)+7.3*b)+.13*sin(.5*t+9.7*a);
   float peak=sm(.58,.96,flash);
   life=sm(-.63,.96,flash);
   float rad=extent.x*(.75+.62*life+.59*peak);
   dims=vec2(6.4*max(rad,pixel*.53));
   k=(.075+(.74*life+.53*peak)*motionScale)*min(1.,rad/pixel*1.64);
   angle=.16*sin(seed*.39);
   hue=mix(ice,vec3(1.,.906,.64),a*.76);
 }else if(kind==2){
   float dirty=.61*sin(t*7.34+seed)+.36*sin(4.62*t+7.*a)+.23*sin(t*12.16+seed);
   k=design.y*(.73+.17*dirty+.17*air);
   hue=vec3(1.,.458,.129);
   dims=vec2(extent.x*3.6,extent.x*3.31);
   center.y-=extent.x*.28;
 }else if(kind==3){
   life=.57*sin(t*5.96+seed)+.36*cos(t*8.47+a*5.47);
   float height=extent.y*(1.+.093*life);
   dims=vec2(extent.x,height*.69);
   center.y-=height*.52;
   k=design.y;
   hue=vec3(1.,.6,.15);
 }else if(kind==4){
   float lengthOfLife=.96+1.83*a;
   life=fract(t/lengthOfLife+c);
   float cycle=floor(t/lengthOfLife+c);
   float spin=sin(seed+cycle*13.433);
   float buoyancy=(1.61*life-.61*life*life)*(.5+abs(spin)*.59);
   center.y-=extent.y*buoyancy;
   center.x+=extent.x*((b-.5)*.54+buoyancy*(wind*.4+spin*.53))+
             sin(t*3.1+phase+life*6.)*3.4;
   dims=vec2(max(.78,pixel*.52),max(2.+3.*b,pixel*.94))*2.5;
   angle=spin*.21+wind*.13;
   k=sm(.0,.065,life)*sm(1.,.49,life)*min(1.,1.64/pixel)*(.47+.47*a);
   hue=mix(vec3(1.,.87,.37),vec3(1.,.23,.024),life);
 }else if(kind==5){
   // An advected, expanding plume. Vortices are evaluated in the rising air.
   dims=vec2(extent.x,extent.y*.59);
   center.y-=extent.y*.49;
   k=design.y;
   hue=mix(vec3(.85,.82,.75),vec3(.72,.82,.91),source.z);
 }else if(kind==6){
   float speed=468.+a*236.;
   float scale=extent.y*2.+40.;
   float seq=t*speed/scale+b;
   life=fract(seq);
   float lateral=fract(c+floor(seq)*.61803399+sin(floor(seq)*.13+seed)*.094)-.5;
   vec2 offset=vec2(extent.x*1.9*lateral,scale*(life-.5));
   offset.x+=(life-.5)*wind*min(extent.x*.42,scale*.22);
   center+=offset;
   float shade=1.-sm(.57,1.,length(offset/extent));
   angle=-wind*(.17+air*.04);
   dims=vec2(max(.7,pixel*.65),7.+a*14.+c*10.);
   k=design.y*min(1.,1.94/pixel)*shade;
   hue=vec3(.69,.84,.99);
 }else if(kind==7){
   float duration=3.85+2.9*a;
   life=fract(t/duration+design.z);
   float radius=extent.x*(.04+life*(1.42-.46*life));
   dims=vec2(radius,radius*extent.y)+vec2(5.);
   k=sm(.0,.14,life)*sm(.99,.34,life)*design.y;
   hue=mix(ice,vec3(1.,.91,.627),c);
   phase=radius;
 }else if(kind==8){
   float duration=.84+a*1.6;
   life=fract(t/duration+seed);
   float progress=min(1.,life*1.54);
   center.y+=extent.y*progress*progress;
   dims=vec2(max(.97,pixel*.44),2.6+4.6*progress)*2.;
   k=sm(.0,.11,life)*sm(.684,.61,life)*min(1.,1.92/pixel)*.66;
   hue=vec3(1.,.90,.65);
 }else if(kind==9){
   float interval=6.31+6.21*a;
   float elapsed=mod(t+interval-(1.7+b*3.28),interval);
   life=bell((elapsed-.52)/.298)+.21*bell((elapsed-.97)/.151);
   dims=vec2(17.+16.*c)*(1.+.15*life);
   angle=seed+life*.11;
   k=.43*life+.052*(.8+.2*sin(t*3.48+seed));
   hue=vec3(1.,.913,.64);
 }else if(kind==10){
   float duration=.72+.63*a;
   life=fract(t/duration+b);
   float cycle=floor(t/duration+b);
   float jitter=sin(seed+cycle*13.224);
   center.x+=extent.x*(.75*jitter+(a-.5)*.81*life);
   center.y-=extent.y*life*(1.-life)*(.67+1.45*c);
   dims=vec2(max(.95,pixel*.59),max(1.23,pixel*.61))*2.2;
   k=.44*sm(0.,.115,life)*sm(.96,.43,life)*min(1.,1.64/pixel);
   hue=vec3(.78,.91,1.);
 }else{
   float span=4.8+5.2*a;
   life=fract(t/span+b);
   float cycle=floor(t/span+b);
   center.y-=extent.y*life;
   center.x+=sin(cycle*20.57+seed)*extent.x+7.*sin(t*(1.76+c)+seed);
   dims=vec2(max(1.51+c*2.52,pixel*.8))*(.88+life*.46);
   k=sm(.0,.13,life)*sm(.98,.71,life)*.36;
   hue=vec3(.65,.89,1.);
 }
 vec2 v=q*dims;
 vec2 offset=vec2(v.x*cos(angle)-v.y*sin(angle),v.x*sin(angle)+v.y*cos(angle));
 pos=center+offset;
 local=q;
 factors=vec4(k,life,phase,design.w);
 // Place the whole flame, its glow and its embers on the lamp’s rigid
 // layer. The world-space centre never deforms with the viewer.
 attached=kind==7?0.:design.z;
 gl_Position=project(vec3(pos+uLook*attached,0.));
}`;
const fragment=`#version 300 es
precision highp float;
${cameras}
uniform vec4 conditions;
uniform sampler2D mask;
uniform sampler2D noiseMap;
in vec2 local;
in vec2 pos;
in vec4 factors;
in vec3 hue;
flat in int kind;
flat in float attached;
uniform float nearGain;
out vec4 frag;
float ns(vec2 p){return textureLod(noiseMap,(p+.5)/256.,0.).r;}
void main(){
 float k=factors.x;
 if(k<.00018)discard;
 float life=factors.y,seed=factors.z;
 // A moving foreground occludes distant light in its current position.
 vec4 limits=texture(mask,(pos-uLook*(nearGain-attached))/size);
 if(attached<=0.)k*=1.-sm(.01,.54,limits.b);
 else if(kind==2)k*=.74;
 else if(kind==3)k*=.85;
 vec2 q=local;
 float dist=length(q);
 float shape=1.;
 vec3 tone=hue;
 if(kind==0){
  shape=bell(dist*4.2)*.87+bell(dist*1.72)*.18;
 }else if(kind==1){
  float glimmer=sm(.76,1.,life)*(bell(q.x*23.)*bell(q.y*1.99)+bell(q.y*26.)*bell(q.x*2.59));
  shape=(bell(dist*5.99)+.32*bell(dist*2.34)+.67*glimmer)*(1.-limits.g);
 }else if(kind==2){
  shape=bell(dist*2.13)*.53+bell(dist*4.7)*.57;
 }else if(kind==3){
  float height=.52-q.y*.69;
  float wind=conditions.z;
  float lively=.68*sin(7.61*time+seed-height*4.83)+.32*cos(10.41*time+seed*1.73-height*7.);
  float width=.28+.18*sin(height*4.81)+.034*life;
  float lean=wind*(.31*air+.35*gust)*height*height;
  float x=q.x-lean-height*.29*lively;
  float profile=sm(-.04,.111,height)*sm(1.058,.21,height);
  float field=ns(vec2(q.x*3.+seed,height*3.-time*3.85));
  shape=bell(x/max(.081,width))*(.72+.38*field)*profile*sm(1.,.67,abs(q.x));
  float core=bell(x/max(.062,width*.51))*sm(.62,.14,height);
  tone=mix(tone,vec3(1.,.942,.65),core)*(.94+core*.49);
 }else if(kind==5){
  float v=.49-.59*q.y;
  float rise=sqrt(max(0.,v));
  float drift=(.086+.14*air+.11*gust)*conditions.z;
  float sway=.16*sin(rise*7.9-time*1.13+seed)+.10*cos(v*11.6-time*1.55);
  float x=q.x-rise*(drift+sway);
  float width=.083+.37*v;
  vec2 p=vec2(x*4.+seed,rise*8.-time*1.26);
  float vorticity=ns(p*.71+vec2(.67,.31)*time);
  p+=vec2(.77,-.46)*vorticity;
  float dust=.51*ns(p)+.3*ns(p*2.25+3.)+.19*ns(p*5.13);
  float w=bell((x+(dust-.5)*.31)/width);
  shape=w*sm(.218,.82,dust)*sm(-.024,.12,v)*sm(1.05,.29,v)*sm(1.,.67,abs(q.x));
 }else if(kind==6){
  shape=bell(q.x*1.74)*sm(1.,.05,abs(q.y))*(.59+.41*q.y);
 }else if(kind==7){
  float radius=seed;
  vec2 v=q*(radius*vec2(1.,factors.w)+5.)/vec2(1.,factors.w);
  float r=length(v);
  float absolute=clamp(size.x/(uFrame.x*uView.z),.7,5.);
  float ring=bell((r-radius)/(.9+absolute*.68));
  float wake=bell((r-radius+6.4)/(1.55+absolute))*.37;
  float flicker=ns(vec2(v.x*.11+life,v.y*.09+time*.22));
  shape=(ring+wake)*(.34+.66*flicker)*sm(1.,.89,dist);
 }else if(kind==9){
  float crossGlow=bell(q.x*2.82)*bell(q.y*32.)+.68*bell(q.y*2.43)*bell(q.x*32.);
  shape=bell(dist*10.)+.26*bell(dist*3.65)+.53*crossGlow;
 }else if(kind==11){
  shape=(bell((dist-.69)*6.)*.49+bell(length(q+vec2(.32,.41))*4.9));
 }else{
  shape=bell(dist*2.52);
 }
 frag=vec4(tone*k*shape,0.);
}`;

// A material's emitters are generated once on entry. Each vertex shader
// instance evolves independently, with no frame textures or scene resets.
export function sources(info,preview=false,cut=null){
 const random=stream(info.seed^0x17ba31);
 const data=[];
 let plane=0;
 const add=(type,x,y,w,h,power=1,param=plane,extra=0)=>{
   data.push(x,y,w,h,random(),random(),random(),random(),type,power,param,extra);
 };
 const many=(n,draw)=>{
   const count=preview?Math.ceil(n*.34):n;
   for(let i=0;i<count;i++)draw(i);
 };
 const [mode,a,b]=info.light;
 const {env,events}=info;
 // Local sources are anchored on the painting, in the same coordinates
 // as the other emitters. The light in the city stays below the moon.
 if(info.id==='psa-102')add(2,756,506,16,0,.63);
 if(info.id==='rev-5'){
   for(const [x,y] of [[664,339],[1143,356],[1667,330],[1448,47],[617,344],[903,318]])add(9,x,y,1,1);
 }
 if(info.id==='isa-6'){
    add(5,1413,383,187,348,.28);
    many(12,()=>add(4,1400,391,38,186));
 }
 if(info.id==='oba-1'||info.id==='jer-49'||info.id==='psa-59'){
    many(57,()=>add(0,552+random()*1390,409+random()*390,331,248,.91));
 }
 if(info.id==='base-dreamer'||info.id==='jdg-6'){
    const threshing=info.id==='jdg-6';
    many(36,()=>add(0,(threshing?1516:593)+random()*(threshing?385:727),303+random()*331,216,193,1.44));
 }
 if(!'nrc'.includes(mode)&&!env.includes('U')){
   const indoor='ihl'.includes(mode);
   many(indoor?23:42,()=>add(0,random()*1942,random()*809,97+147*random(),95+157*random(),indoor?.87:.93));
   many(13,()=>add(0,a+(random()-.5)*649-151,b+random()*543,242,185,.83));
 }
 for(const [x,y,k]of info.stars||[])add(1,x,y,.62+.76*Math.min(k/140,1),0);
 if(env.includes('U')){
   many(103,()=>add(11,206+random()*1711,729+random()*336,145,634+random()*469));
 }
 const rain=(x,y,w,h,all)=>many((all?531:Math.max(65,Math.min(400,w*h/1340))),()=>add(6,x,y,w,h,all?.229:.22));
 if(mode==='r'&&!env.includes('R'))rain(971,398,1424,634,true);
 const rings=(x,y,w,h,power=1)=>{
   for(let j=0;j<3;j++)add(7,x,y,w,h,.29*power,j*.29,h);
 };
 for(const [key,x,y,h,d]of events){
   if(key==='D'&&(cut?.meta.jet==='well'||cut?.meta.jet==='libation'))continue;
   plane='lFfhgvVDo'.includes(key)?emitterPlane(cut,x,y):0;
   if('lFfh'.includes(key)){
     const flame=key==='F'||key==='h',rise=Math.max(12,h);
     add(2,x,y,Math.min(rise,133),0,flame?.21:.26);
     const count=flame?Math.min(10,Math.max(3,Math.round(rise/26))):1;
     for(let i=0;i<count;i++){
       const p=i===0?0:(random()-.5)*.71;
       add(3,x+rise*p,y-rise*Math.abs(p)*.29,rise*(flame?.25:.35),
         i?rise*(.35+.4*random()):rise,flame?.33:.61);
     }
     if(flame&&rise>29)many(env.includes('A')?27:9,()=>add(4,x,y-rise*.29,Math.min(142,rise*.87),Math.min(481,57+rise*1.74)));
   }else if(key==='v'||key==='V'){
     add(5,x,y,Math.max(18,h*(key==='V'?.63:.38)),h,key==='V'?.249:.205);
   }else if(key==='g')add(9,x,y,1,1);
   else if(key==='R')rain(x,y,h,d,false);
   // Surface wakes are rendered by the water material.
   else if(key==='D'){
     add(8,x,y,3,h);
     if(!info.sea)rings(x,y+h,52,.215,.71);
   }else if(key==='o'){
     many(52,()=>add(10,x,y+d,h,Math.min(95,d*.68)));
     add(5,x,y+d,h*1.72,Math.min(112,d*.53),.15);
   }
 }
 return new Float32Array(data);
}

export function elements(painter){
 const gl=painter.gl,shader=painter.program(vertex,fragment),stars=shootingStars(painter);
 const vao=gl.createVertexArray(),buffer=gl.createBuffer();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);
  gl.vertexAttribDivisor(i,1);
 }
 gl.bindVertexArray(null);
 let count=0,nearGain=0;
 return {
  watch(point){stars.watch(point)},
  aim(point){stars.aim(point)},
  snapshot(){return stars.snapshot()},
  resume(sky){stars.resume(sky)},
  set(s){
    const {info}=s;
    stars.set(!!info.routes?.length,info.routes);
    nearGain=s.cut?Math.max(.08,Math.min(.39,s.cut.meta.gain)):0;
    const data=sources(info,s.preview,s.cut);
    count=data.length/12;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  },
  draw(){
    const u=painter.common(shader);
    gl.uniform1f(u.nearGain,nearGain);
    painter.bind(1,painter.map,u.mask);
    painter.bind(2,painter.noise,u.noiseMap);
    // Scattered light can only replace the unlit fraction of the pigment.
    gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE);
    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
    gl.blendFunc(gl.ONE,gl.ONE);
    stars.draw();
  },
  destroy(){stars.destroy();gl.deleteBuffer(buffer);gl.deleteVertexArray(vao)}
 };
}
