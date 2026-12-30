// Static silhouettes move rigidly in camera space. A separate four-link
// armature carries each articulated cluster in its own local coordinates.
// Every link has constant length. Breeze affects joint angles only.
const W=1942,H=809;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
// A wind front crosses the image before it reaches the next tree.
// Smoothly sampled gusts avoid a repeating sine loop. Shared forces move
// neighbouring leaves together, with only a small local variation.
function windAt(t){
  const n=Math.floor(t),u=t-n;
  const sample=i=>{let h=Math.imul(i^0x35b4329,0x9e3779b1);h=Math.imul(h^(h>>>16),0x21f0aaad);return ((h^(h>>>15))>>>0)/2147483648-1};
  const v=sample(n);
  return v+(sample(n+1)-v)*u*u*u*(10+u*(6*u-15));
}
export function linkPose(branch,time,pressure,impulse,scale,sign){
  const {rest,next,phase,cloth,chain,travel,theta,velocity}=branch;
  const t=time-.00174*sign*rest[0]+.00048*rest[1];
  const dt=time-branch.last;
  const settle=!(dt>=0&&dt<=.38);
  const breeze=windAt(t*.324)*.57+windAt(t*.617+8.7)*.32+windAt(t*.181-14.)*.23;
  const drag=clamp(pressure,.14,1.62);
  const small=clamp(chain/117,.24,1);
  // A downward branch and an upright reed bend with the same current.
  const direction=rest[9]>rest[1]?-sign:sign;
  const limit=Math.min(cloth?.076:.112,travel/Math.max(1,chain)*1.21);
  const load=direction*limit*clamp(scale,0,1.45)*Math.tanh(
    (.20+1.92*breeze)*(.56+.7*drag)+impulse*.88+.06*windAt(phase+.47*t));
  const steps=settle?1:Math.ceil(dt*96),h=settle?0:dt/Math.max(1,steps);
  const speed=(cloth?5.35:6.45)*(1.24-.31*small);
  const resistance=cloth?.87:.76;
  // Damped rotational springs pass a flexing wave from the fixed root to
  // the free end. The tip follows its neighbour rather than a separate
  // clock, and the weight of cloth slows its return after a gust.
  for(let j=0;j<steps;j++){
    const loadNow=settle?load:branch.load+(load-branch.load)*(j+1)/steps;
    for(let k=0;k<4;k++){
      const u=(k+.5)/4;
      const parent=k?theta[k-1]:0;
      const band=cloth?.29:.43;
      const force=loadNow*(band+u*(cloth?1.40:1.07));
      const goal=k?parent*.53+force*.47+loadNow*.116:force;
      if(settle){theta[k]=goal;velocity[k]=0;continue}
      const w=speed*(1.14-.28*u);
      velocity[k]+=h*(w*w*(goal-theta[k])-2*w*resistance*velocity[k]);
      theta[k]=clamp(theta[k]+velocity[k]*h,-.16,.16);
    }
  }
  branch.last=time;branch.load=load;
  let x=rest[0],y=rest[1];
  next[0]=x;next[1]=y;next[2]=0;
  for(let k=0;k<4;k++){
    const p=2*k,j=3*k+3,a=theta[k];
    const c=Math.cos(a),s=Math.sin(a);
    const dx=rest[p+2]-rest[p],dy=rest[p+3]-rest[p+1];
    x+=dx*c-dy*s;y+=dx*s+dy*c;
    next[j]=x;next[j+1]=y;next[j+2]=a;
  }
  return next;
}
export function armature(row,index){
  const [kind,,x,y,w,h]=row;
  const rest=Float32Array.from(row.slice(6,16));
  let chain=0;
  for(let j=0;j<8;j+=2)chain+=Math.hypot(rest[j+2]-rest[j],rest[j+3]-rest[j+1]);
  return {kind,cloth:kind===2,rest,next:new Float32Array(15),chain,travel:row[16],
    theta:new Float64Array(4),velocity:new Float64Array(4),last:NaN,load:0,
    box:new Float32Array([x-2,y-2,w+4,h+4]),phase:index*2.399963+.011*x+.0042*y};
}
const common=`
precision highp float;
precision highp int;
uniform vec3 uView;
uniform vec2 delta;
const vec2 frame=vec2(1942.,809.);
vec4 project(vec2 p){
 return vec4((p-uView.xy)*uView.z*vec2(2.,-2.)/frame,0.,1.);
}
`;
const frontVertex=`#version 300 es
${common}
out vec2 uv;
void main(){
 vec2 corner=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 vec2 p=corner*frame;
 uv=(p-delta)/frame;
 gl_Position=project(p);
}
`;
// Raking light changes the illumination on a surface in its own
// coordinates. It never displaces a person's features or stonework.
const bounce=`
uniform float time;
uniform float motionScale;
uniform vec3 source;
uniform vec4 conditions;
uniform float season;
uniform float air;
vec3 bounce(vec3 paint,vec2 at){
  float t=time+season;
  bool interior=conditions.x==3.;
  bool lamp=conditions.x>8.5;
  if(!interior&&!lamp)return paint;
  vec2 d=at*vec2(1942.,809.)-source.xy;
  float value;
  if(interior){
    float beam=(d.x+.88*d.y)*.003;
    float slit=.22+.78*exp(-beam*beam*1.84);
    float cover=sin(t*.53+beam*.94)+.61*sin(t*.882-d.y*.0017)+.37*cos(.230*t);
    value=slit*cover*.073;
  }else{
    float reach=exp(-dot(d,d)/245000.);
    float pulse=.18*sin(t*7.14)+.29*sin(5.45*t+1.72)+.43*cos(t*3.63)+.51*air-.23;
    value=.156*reach*pulse;
  }
  vec3 diffuse=vec3(1.,.79,.57)*min(1.,motionScale)*value;
  return max(vec3(0.),paint+diffuse*(paint*.85+.112));
}
`;
const frontFragment=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D photo;
uniform sampler2D matte;
uniform sampler2D hidden;
uniform sampler2D freedom;
uniform sampler2D repair;
uniform bool mobile;
uniform int jetKind;
${bounce}
const vec2 frameSize=vec2(1942.,809.);
// A falling bead grows farther from the last as gravity accelerates it.
// Invert its height-time equation to find the nearest bead to this pixel.
// The refracted image samples a reconstructed, dry stone wall.
vec3 beadTrack(vec3 base, vec2 p, float second, inout float coverage){
 float y0=35.+8.*second;
 float h=max(0.,p.y-y0);
 float age=(sqrt(14400.+1112.*h)-120.)/556.;
 float phase=age*8.2-time*8.2+second*1.51;
 float seed=floor(phase+.5);
 float offset=sin(seed*5.7193+1.75*second);
 float nearAge=max(0.,age+(seed-phase+.11*offset)/8.2);
 float y=y0+nearAge*(120.+278.*nearAge);
 float x=46.+41.*second+(97.-21.*second)*exp((y0-y)*(.00755+.00205*second));
 float u=46.+41.*second+(97.-21.*second)*exp(-h*(.00755+.00205*second));
 float r=(4.7-.93*second)*(.96+.18*offset);
 vec2 q=vec2((p.x-x-.94*offset)/r,(p.y-y)/(r*(1.21+.48*age)));
 q.x+=.14*q.y;
 float dist=length(q);
 float string=(1.-smoothstep(39.,122.,h))*(1.-smoothstep(.8,4.7,abs(p.x-u)));
 float alpha=max(string,1.-smoothstep(.72,1.11,dist));
 float side=1.-smoothstep(.0,.27,abs(dist-.83));
 float glint=exp(-18.*dot(q+vec2(.34,.41),q+vec2(.34,.41)));
 float lens=exp(-7.*dot(q-vec2(.03,.52),q-vec2(.03,.52)));
 vec2 at=(p+vec2(1260.,330.)-clamp(q,vec2(-1.),vec2(1.))*vec2(4.,7.))/frameSize;
 vec3 sampleColor=textureLod(hidden,at,.2).rgb;
 vec3 sun=vec3(1.,.87,.58);
 vec3 light=mix(vec3(.75,.93,1.),sun,smoothstep(-.38,.49,q.y));
 vec3 drop=sampleColor*.69+light*(.12+.53*side+.97*glint+1.17*lens);
 drop+=sun*string*(.15+.28*sin(p.y*.19-time*21.));
 alpha*=smoothstep(y0-4.,y0+5.,p.y);
 coverage=max(coverage,alpha);
 return mix(base,drop,alpha);
}
vec3 waterThread(vec3 original,vec2 xy,float fraction,inout float opacity){
 vec2 p=xy*frameSize-vec2(1260.,330.);
 vec3 rock=textureLod(hidden,xy,.0).rgb;
 float cover=0.;
 vec3 stream=beadTrack(rock,p,0.,cover);
 stream=beadTrack(stream,p,1.,cover);
 opacity*=cover;
 return mix(original,stream,smoothstep(.02,.74,fraction));
}
// Short, reflected waves in the mouths of the six stone jars, or a
// spreading ripple where the poured water strikes a shallow surface.
vec3 contained(vec3 original,vec2 xy,float fraction,bool pool){
 vec2 p=xy*frameSize;
 vec2 d=(p-vec2(1464.,697.))*vec2(1.,4.05);
 float r=length(d);
 vec2 uvStep=1./frameSize;
 float a=.72*sin(p.x*.105+p.y*.217+time*2.79)+.28*sin(.37*p.x-time*1.23);
 float b=sin(p.y*.88+time*2.68+1.31*a);
 float front=sin(r*.36-7.41*time+a*.26);
 float f=pool?front*.74+.26*b:b*.8+.2*a;
 vec3 sum=vec3(0.);float w=0.;
 for(int i=-4;i<=4;i++){
  vec2 q=xy+uvStep*vec2(2.4*a+float(i)*.61,1.46*f+float(i)*1.23);
  float v=pool?textureLod(matte,q,0.).r:textureLod(matte,q,0.).a;
  sum+=v*textureLod(photo,q,.24).rgb;
  w+=v;
 }
 vec3 surface=mix(original,sum/max(w,.02),.93*smoothstep(.1,.95,w));
 vec3 shine=vec3(1.,.92,.78)*(.15+.16*a)*smoothstep(.38,1.,f);
 if(pool)shine+=vec3(.59,.65,.66)*exp(-r*.022)*(.63+.28*front);
 return mix(original,surface*(1.+.139*f)+shine,fraction);
}
// A stream leaving a jug belongs to the moving foreground plane. Keep
// its outline registered to the lip and move the highlights down the fall.
vec3 running(vec3 original,vec2 xy,float coverage){
 vec2 stepUV=1./vec2(1942.,809.);
 vec2 p=xy/stepUV;
 float across=p.x+.20*p.y;
 float lengthwise=29.*sqrt(31.+p.y);
 float f=lengthwise-27.*time+.84*sin(across*.16+time*.69);
 float v=sin(f*.276+.36*sin(f*.71)+.8*sin(p.x*.426+p.y*.095));
 float w=sin(f*.512+1.62*sin(across*.42)+.85*cos(.33*f));
 float bead=sin(lengthwise*.85-time*24.1+.56*sin(across*1.7)+v);
 vec3 sum=vec3(0.);
 float mass=0.;
 for(int n=-3;n<=3;n++){
   vec2 q=xy+stepUV*vec2(-.39,1.9)*(float(n)+w);
   float water=textureLod(matte,q,0.).a;
   sum+=textureLod(photo,q,0.).rgb*water;
   mass+=water;
 }
 vec3 base=mix(original,sum/max(mass,.01),.78*smoothstep(.15,1.,mass));
 float lit=.47*v+.31*w+.21*bead;
 vec3 tint=mix(vec3(.75,.88,1.),vec3(1.,.88,.65),smoothstep(.10,.61,base.r-base.b));
 vec3 liquid=base*(1.+.38*lit)+tint*.32*smoothstep(.26,.96,lit);
 return mix(original,liquid,smoothstep(.07,.91,coverage)*min(1.,.45+motionScale*.58));
}
void main(){
 vec4 zone=texture(matte,uv);
 float alpha=zone.b;
 vec3 original=texture(photo,uv).rgb;
 if(alpha<.002){result=vec4(0.);return;}
 if(jetKind>0&&zone.a>.002){
   if(jetKind==2){
     original=waterThread(original,uv,zone.a,alpha);
     result=vec4(original*alpha,alpha);return;
   }
   else if(jetKind==3)original=contained(original,uv,zone.a,false);
   else original=running(original,uv,zone.a);
 }else if(jetKind==4&&zone.r>.002)original=contained(original,uv,zone.r,true);
 if(mobile){
   float flex=texture(freedom,uv).r;
   if(flex>.002)original=mix(original,texture(repair,uv).rgb,smoothstep(.001,.155,flex));
 }
 // Recover the colour of a partially translucent contour before it
 // moves onto another background. The runtime blend is premultiplied.
 original=bounce(original,uv);
 vec3 color=original*alpha;
 if(alpha<.999){
   vec3 backdrop=texture(hidden,uv).rgb;
   vec3 clean=clamp(original-backdrop*(1.-alpha),vec3(0.),vec3(alpha));
   color=mix(color,clean,.77);
 }
 result=vec4(color,alpha);
}`;
const limbVertex=`#version 300 es
${common}
layout(location=0) in vec2 position;
uniform vec2 rest[5];
uniform vec3 framePose[5];
uniform vec4 region;
out vec2 uv;
void main(){
 vec2 p=region.xy+position*region.zw;
 uv=p/frame;
 vec2 axis=rest[4]-rest[0];
 // Drapery may trail sideways. Use its actual long axis so all
 // vertices of a cross-section follow the same joint.
 float y=abs(axis.x)>abs(axis.y)*1.75?(p.x-rest[0].x)/axis.x:(p.y-rest[0].y)/axis.y;
 float u=4.*clamp(y,0.,.999999);
 int low=int(floor(u));
 vec2 anchor=mix(rest[low],rest[low+1],fract(u));
 vec3 posed=mix(framePose[low],framePose[low+1],fract(u));
 vec2 rel=p-anchor;
 float a=posed.z;
 vec2 q=posed.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*rel;
 float edge=min(min(p.x,frame.x-p.x),min(p.y,frame.y-p.y));
 // Adjacent artwork at the extreme frame never retracts past the edge.
 q=mix(p,q,smoothstep(.0,.17,y)*smoothstep(.7,21.,edge));
 gl_Position=project(q+delta);
}
`;
const limbFragment=`#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
uniform sampler2D photo;
uniform sampler2D freedom;
uniform sampler2D repair;
uniform sampler2D matte;
uniform int number;
${bounce}
out vec4 result;
float coverage(ivec2 p){
 vec2 s=texelFetch(freedom,clamp(p,ivec2(0),ivec2(1941,808)),0).rg;
 return int(floor(s.g*255.+.5))==number?s.r:0.;
}
void main(){
 vec2 at=uv*vec2(1942.,809.)-.5;
 ivec2 i=ivec2(floor(at));
 vec2 z=fract(at);
 float a=mix(mix(coverage(i),coverage(i+ivec2(1,0)),z.x),
             mix(coverage(i+ivec2(0,1)),coverage(i+ivec2(1,1)),z.x),z.y);
 vec3 original=texture(photo,uv).rgb;
 vec3 bg=texture(repair,uv).rgb;
 a*=texture(matte,uv).b;
 original=bounce(original,uv);
 bg=bounce(bg,uv);
 vec3 clean=clamp(original-bg*(1.-a),vec3(0.),vec3(a));
 result=vec4(mix(original*a,clean,.68),a);
}
`;
function unitPanel(){
 const w=10,h=28,v=new Float32Array((w+1)*(h+1)*2),e=new Uint16Array(w*h*6);
 for(let i=0,j=0,y=0;y<=h;y++)for(let x=0;x<=w;x++){
   const k=x+y*(w+1),b=k+w+1;
   v[i++]=x/w;v[i++]=y/h;
   if(x<w&&y<h){e[j++]=k;e[j++]=k+1;e[j++]=b;e[j++]=b;e[j++]=k+1;e[j++]=b+1}
 }
 return [v,e,2];
}
export function makePlanes(painter,cut){
 const {gl}=painter;
 const {meta,hidden,flex,rest}=cut;
 const under=painter.texture(hidden,hidden.width,hidden.height);
 const veins=flex?painter.texture(flex,W,H,2,false):painter.map;
 const revealed=rest?painter.texture(rest,rest.width,rest.height):under;
 const rigid=painter.program(frontVertex,frontFragment);
 const branch=meta.bones.length?painter.program(limbVertex,limbFragment):null;
 const geometry=branch?painter.geometry(...unitPanel()):null;
 const pieces=meta.bones.map(armature);
 function use(program,x,y){
   const u=painter.common(program);
   gl.uniform2f(u.delta,x,y);
   painter.bind(0,painter.plate,u.photo);
   painter.bind(1,painter.map,u.matte);
   painter.bind(2,under,u.hidden);
   painter.bind(3,veins,u.freedom);
   painter.bind(4,revealed,u.repair);
   return u;
 }
 return {under,draw(){
   const {weather,look,motionScale}=painter;
   const gain=clamp(meta.gain,.08,.39);
   const x=(look?.[0]||0)*gain,y=(look?.[1]||0)*gain;
   let u=use(rigid,x,y);
   gl.uniform1i(u.mobile,pieces.length>0?1:0);
   gl.uniform1i(u.jetKind,meta.jet==='well'?2:meta.jet==='vats'?3:meta.jet==='libation'?4:meta.jet?1:0);
   gl.bindVertexArray(null);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(!branch)return;
   u=use(branch,x,y);
   gl.bindVertexArray(geometry.vao);
   for(let i=0;i<pieces.length;i++){
     const p=pieces[i];
     const chain=linkPose(p,weather.time+weather.offset,weather.pressure,weather.gust,
       motionScale||1,Math.sign(weather.speed)||1);
     gl.uniform4fv(u.region,p.box);
     gl.uniform1i(u.number,i+1);
     gl.uniform2fv(u['rest[0]'],p.rest);
     gl.uniform3fv(u['framePose[0]'],chain);
     gl.drawElements(gl.TRIANGLES,geometry.n,gl.UNSIGNED_SHORT,0);
   }
 }};
}
