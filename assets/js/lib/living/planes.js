// Static silhouettes move rigidly in camera space. A separate four-link
// armature carries each articulated cluster in its own local coordinates.
// Every link has constant length. Breeze affects joint angles only.
const W=1942,H=809;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
export function linkPose(branch,time,pressure,impulse,scale,sign){
  const {rest,next,phase,cloth,chain,travel}=branch;
  const t=time-.0017*sign*rest[0]+.22*Math.sin(phase);
  const strength=clamp(pressure*.78+.42,.41,1.41)*scale;
  const amplitude=Math.min(.107,travel/Math.max(1,chain)*1.12);
  let x=rest[0],y=rest[1];
  next[0]=x;next[1]=y;
  const wind=(1.03*Math.sin(.731*t+.4)+.32*Math.sin(1.317*t+.2*phase)+.17*Math.sin(.389*t+.43))*.69;
  const base=sign*amplitude*scale*Math.tanh((.18+wind+.58*impulse)*strength/scale);
  next[2]=0;
  for(let k=0;k<4;k++){
    const p=2*k,j=3*k+3;
    const u=(k+.5)*.25;
    const beat=.26*Math.sin((cloth?1.74:1.28)*t+phase-.98*u)+.12*Math.cos(2.08*t-1.61*u);
    // A slowly travelling bend. An elastic hem has more drag than a tip.
    const a=base*(.37+u*1.16)+amplitude*strength*beat*u*(cloth?.63:.76);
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
void main(){
 float alpha=texture(matte,uv).b;
 vec3 original=texture(photo,uv).rgb;
 if(alpha<.002){result=vec4(0.);return;}
 if(mobile){
   float flex=texture(freedom,uv).r;
   if(flex>.002)original=mix(original,texture(repair,uv).rgb,smoothstep(.001,.155,flex));
 }
 // Recover the colour of a partially translucent contour before it
 // moves onto another background. The runtime blend is premultiplied.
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
 float y=(p.y-rest[0].y)/(rest[4].y-rest[0].y);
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
