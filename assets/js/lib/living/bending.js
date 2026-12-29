import {ease,clamp,mw,mh,W,H} from './surfaces.js';

// Rest position, pin, three twig weights and a normalised local distance.
// A secondary joint only affects the tapered region beyond its socket.
export function tessellate(part,fiber=null,preview=false){
 const {box,material,twigs=[],pins=[],axis}=part;
 const [x,y,w,h]=box;
 const typical=material==='bee'||material==='bird'?1.35:material==='sail'||material==='cloth'?3.25:material==='flower'?3.65:5;
 const step=fiber?Math.max(preview?16:Math.max(typical,5.6),Math.sqrt(w*h/(preview?5800:45200))):typical;
 const nx=Math.ceil(w/step),ny=Math.ceil(h/step);
 const v=new Float32Array((nx+1)*(ny+1)*8);
 const tri=new Uint16Array(nx*ny*6);
 if((nx+1)*(ny+1)>65535)throw new Error('Mesh exceeds index width');
 const spans=twigs.map(([u,v,a,b,r])=>[u,v,a-u,b-v,r,Math.hypot(a-u,b-v)]);
 let i=0,j=0;
 for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++){
  const xx=x+col*w/nx,yy=y+row*h/ny;
  let free=1;
  if(fiber){
    const rx=clamp(xx*mw/W-.5,0,mw-1.001),ry=clamp(yy*mh/H-.5,0,mh-1.001);
    const ix=Math.floor(rx),iy=Math.floor(ry),k=4*(ix+iy*mw)+1;
    const a=rx-ix,b=ry-iy,down=k+mw*4;
    free=((fiber[k]*(1-a)+fiber[k+4]*a)*(1-b)+(fiber[down]*(1-a)+fiber[down+4]*a)*b)/255;
  }
  for(const [ax,ay,d1,d2] of pins)free*=ease(d1,d2,Math.hypot(xx-ax,yy-ay));
  let tx=0,ty=0,sw=0,f=0;
  for(const [ax,ay,bx,by,r,len] of spans){
   const along=((xx-ax)*bx+(yy-ay)*by)/(len*len);
   const cross=((xx-ax)*by-(yy-ay)*bx)/len;
   const s=ease(.06,1.16,along)*(1-ease(len*.19,len*.69+5,Math.abs(cross)));
   const q=s*r/(1+sw*.32);
   tx+=q*(.77+.16*Math.abs(by)/len);
   ty+=q*bx/len*.79;
   sw+=s; f+=s*(1.1+len*.026);
  }
  v[i++]=xx;v[i++]=yy;v[i++]=free;v[i++]=clamp(sw);
  v[i++]=tx;v[i++]=ty;v[i++]=f;v[i++]=0;
  if(col<nx&&row<ny){
   const l=col+(nx+1)*row,b=l+nx+1;
   tri[j++]=l;tri[j++]=l+1;tri[j++]=b;
   tri[j++]=l+1;tri[j++]=b+1;tri[j++]=b;
  }
 }
 return {v,tri};
}
export const cameras=`
precision highp int;
uniform vec3 uView; // centre in rest coordinates, enlargement
uniform vec2 uFrame;
uniform vec2 uLook;
uniform float time;
uniform float air;
uniform float gust;
uniform int scene;
const vec2 size=vec2(1942.,809.);
const float PI=3.14159265;
float sceneDepth(float y){
 return .12+.3*smoothstep(.06,.42,y)+.58*smoothstep(.67,1.,y);
}
vec4 project(vec3 p){
 float w=1.-p.z/3700.;
 // The distant sky moves least. Keep the middle plane nearly rigid.
 float z=sceneDepth(p.y/size.y);
 vec2 s=(p.xy-size*.5+uLook*z-(uView.xy-size*.5)*w)*uView.z;
 return vec4(s*vec2(2.,-2.)/size,0.,w);
}
float sat(float x){return clamp(x,0.,1.);}
float sm(float a,float b,float x){float h=sat((x-a)/(b-a));return h*h*(3.-2.*h);}
float bell(float d){return exp(-d*d);}
`;
export const clothVertex=`#version 300 es
precision highp float;
${cameras}
layout(location=0) in vec4 point;
layout(location=1) in vec4 local;
uniform vec4 axis;
uniform vec4 dynamics;
uniform vec4 params; // amplitude, flutter seed, fringe, wind direction
uniform int kind;
uniform vec4 tile;
out vec2 uv;
out vec3 world;
out float detail;
out float freedom;
out vec2 rest;
out float depth;
void main(){
 vec2 p=point.xy,r=p-axis.xy;
 vec2 d=axis.zw-axis.xy;
 float len=max(1.,length(d));
 d/=len;
 vec2 n=vec2(-d.y,d.x);
 float along=dot(r,d);
 float u=clamp(along/len,0.,1.42);
 float v=dot(r,n);
 float s=sm(.035,1.23,u);
 float free=point.z;
 float b=dynamics.x,tw=dynamics.y,f=dynamics.z,vel=dynamics.w;
 float amp=params.x,phase=params.y,wind=params.w;
 float t=time;
 float ripple=t*3.68+phase;
 vec3 delta=vec3(0.);
 float gloss=0.;
 if(kind==0||kind==1||kind==2||kind==5){
   float across=p.x*.039+p.y*.021;
   float nozzle=t*1.65+phase*.72;
   float gustLocal=b-.26*vel*(u-.35);
   float sw=0.;
   if(kind==5){
     float g=sm(.06,.95,u);
     sw=g*amp*(gustLocal*.85+.41*sin(nozzle-p.x*.021*wind+1.3*u)+.21*f*sin(p.x*.075+nozzle*1.6));
     delta=vec3(sw*wind,-abs(sw)*.14+g*tw,sw*.6+g*f*1.9);
     gloss=.042*g*sin(p.x*.068-nozzle);
   }else{
     // Cantilever bending. The end tangent rotates farther than the base.
     // A flower head turns as a group beyond its flexible stem.
     bool bloom=kind==2;
     bool limb=kind==0;
     float l=min(u,1.);
     float theta=(l*(2.-l))*(amp/len)*(gustLocal+.15*tw);
     theta*=(d.y<0.?1.:-1.)*wind;
     if(abs(d.y)<.4)theta*=.78*wind;
     float c=cos(theta),a=sin(theta);
     float impulse=(l*l*(1.56-.56*l)+max(0.,u-1.)*.92);
     float lean=amp*impulse*(gustLocal*.84+tw*.16);
     vec2 axisBend=vec2(v*(c-1.),-v*a);
     delta.xy=(d*axisBend.y+n*axisBend.x)*.73;
     delta.x+=lean*wind*(limb?.79:1.);
     delta.y+=lean*(limb?.57*d.x:.155*d.x)-along*(1.-c)*d.y*.84;
     float flutter=sin(ripple-across)+.56*sin(t*6.39+phase+p.y*.072);
     float tiny=limb?.62:(bloom?.19:.45);
     delta.z=impulse*amp*(.44*tw+.22*b)+s*flutter*tiny*2.;
     if(bloom){
       float radius=length(p-axis.zw);
       float nod=.047*tw+.019*sin(t*2.46+phase);
       vec2 edge=(p-axis.zw);
       float head=sm(.61,.94,u);
       delta.xy+=vec2(-edge.y,edge.x)*head*nod*.64;
       delta.z+=edge.x*nod*head;
       float petal=sm(22.,84.,radius)*head;
       delta.y+=petal*(.76*f+.64*sin(t*4.+phase+v*.06));
       delta.z+=petal*(1.3*f+sin(t*3.46+v*.05));
       gloss=.017*petal*flutter;
     }else{
       float scale=s*tiny*(.36+abs(b)*.7+abs(f)*.19);
       delta.xy+=vec2(flutter,cos(nozzle*1.77+p.x*.075-p.y*.039))*scale;
       gloss=.052*scale*sin(nozzle*1.81-across*1.3);
     }
   }
 }else if(kind==3||kind==4){
   // Pinned cloth. Transverse and longitudinal travelling modes have
   // separate responses to pressure, inertia, torsion and local flutter.
   bool cape=kind==4;
   float freq=cape?3.32:2.48;
   // A gust takes time to reach the hem. Neighboring folds share its phase.
   float delay=u*(.83+.28*abs(b));
   t-=delay;
   float swell=sin(t*1.27+phase+.31*sin(.74*t))*.45+.55;

   float phi=t*freq-3.82*u+phase+.009*v;
   float strand=sin(v*.072+.78*sin(.017*along)+freq*t*.52-u*3.2+phase);
   float sec=sin(phi*1.441-v*.024+.71*tw);
   float run=sm(.03,1.11,u);
   float release=run*min(1.18,.60+u*.56);
   float load=.61*b+.24*tw-.23*vel*u;
   float flap=.53*sin(phi)+.17*sec+.16*strand+.14*tw;
   float pull=amp*release*(1.12+.56*swell);
   float loose=sm(.69,1.13,u)*params.z;
   vec2 tangent=vec2(1.,.02);
   if(cape){
    delta.x=pull*(.47*b+.21*tw-.12*vel+.11*sec);
    delta.y=pull*(flap*.96+.46*load+.13*f);
    delta.z=pull*(.44*strand+.53*cos(phi)+.38*tw+.10*sec);
   }else{
    delta.x=pull*(wind*(load+.13*strand)+.24*flap);
    delta.y=pull*(.42*flap-.14*abs(b)+.15*tw-.115*strand);
    delta.z=pull*(.64*strand+.49*cos(phi)+.35*tw);
   }
   // Billow normal to the hanging edge, drawing the free end in.
   float bow=sin(phi+.54*strand)*(.26+.27*swell);
   delta.xy+=pull*(n*bow-d*bow*bow*.48);
   delta.z+=pull*bow;
   float fringe=sin(v*.145+t*5.2+phase);
   delta.xy+=loose*vec2(fringe*.62+f,sec*.85+f*.7);
   delta.z+=loose*fringe*.57;
   gloss=.028*release*(flap+.53*strand);
 }else if(kind==6){
   // The body hovers about its original spot. Wings pivot at the thorax.
   float hover=sin(t*2.12+phase)+.36*sin(t*3.73+phase*1.91);
   float roll=.065*sin(t*2.4+phase)+.033*tw;
   vec2 z=p-axis.xy;
   delta.xy=vec2(amp*(.63*b+.49*sin(t*1.75+phase)),amp*(.84*hover+.21*tw))+
            vec2(-z.y,z.x)*roll;
   float wing=sm(2.,10.,-z.y+min(0.,z.x)*.139)*sm(3.,18.,-z.x);
   float beat=sin(t*32.57+phase);
   delta.y+=wing*beat*(-z.x)*.097;
   delta.z+=wing*abs(z.x)*beat*.35;
   gloss=wing*.088*beat;
 }else{
   float a=sin(t*3.01+phase)+.29*sin(t*5.62);
   float wing=sm(4.,19.,abs(r.x)+abs(r.y));
   delta.xy=vec2((sin(t*.362+phase)+.53*b)*amp,amp*.47*sin(t*.74+phase)+wing*amp*.72*a);
   delta.z=wing*4.*cos(t*3.01+phase);
 }
 float twig=sin(phase+t*2.4+.58*local.z)*.27+tw*.61+f*.27;
 delta.xy+=local.xy*twig;
 delta.z+=point.w*1.78*(tw+.46*sin(phase+t*3.3));
 // Large sections have a bounded tip speed even as pressure peaks.
 if(scene<0){
   float lengthXY=length(delta.xy);
   float maxStep=kind==3?7.8:9.5;
   delta.xy*=maxStep/max(maxStep,lengthXY);
   delta.z=clamp(delta.z,-7.,7.);
 }
 // Pin every outer frame edge, including high-resolution cutouts.
 float border=min(min(p.x,size.x-p.x),min(p.y,size.y-p.y));
 free*=sm(2.,38.,border);
 if(kind<=2||kind==5)delta*=1.24;
 delta*=free;
 world=vec3(p,0.)+delta;
 rest=p;
 gl_Position=project(world);
 uv=(p+tile.xy)*tile.zw;
 freedom=free;
 detail=gloss*free;
 depth=delta.z;
}`;
export const clothFragment=`#version 300 es
precision highp float;
${cameras}
in vec2 uv;
in vec3 world;
in float detail;
in float freedom;
in vec2 rest;
in float depth;
uniform sampler2D surface;
uniform sampler2D fibers;
uniform sampler2D mask;
uniform int group;
uniform int kind;
uniform vec3 source;
float cut(ivec2 where){
  ivec2 i=clamp(where,ivec2(0),textureSize(fibers,0)-1);
  return abs(texelFetch(fibers,i,0).r*255.-float(group))<.4?1.:0.;
}
float coverage(vec2 q){
  vec2 sampleAt=q*vec2(textureSize(fibers,0))-.5;
  ivec2 c=ivec2(floor(sampleAt));
  vec2 f=fract(sampleAt);
  float a=mix(cut(c),cut(c+ivec2(1,0)),f.x);
  float b=mix(cut(c+ivec2(0,1)),cut(c+ivec2(1)),f.x);
  return sm(.04,.96,mix(a,b,f.y));
}
out vec4 frag;
void main(){
 vec4 layer=texture(surface,uv);
 if(scene<0){
   // The original pigment is sampled in material, not screen, coordinates.
   // Separate panel ids prevent a sleeve from picking up a nearby hand.
   float material=coverage(uv);
   vec2 projected=(world.xy-size*.5)/(1.-world.z/3700.)/size+.5;
   float stationary=texture(mask,projected).b;
   layer*=material*(1.-sm(.01,.78,stationary));
   if(layer.a<.002)discard;
 }
 vec3 N=normalize(cross(dFdy(world),dFdx(world)));
 vec3 L=scene==4?vec3(.50,-.79,.35):vec3(.67,-.58,.40);
 if(scene<0){
   vec2 direction=(source.xy-rest)/720.;
   L=normalize(vec3(direction.x,min(-.32,direction.y),.68));
 }
 float relight=dot(N,L)-L.z;
 float k=kind==3||kind==4?.33:(kind==6?.09:.47);
 float lit=freedom*clamp(relight*k,-.18,.19)+detail;
 if(scene<0){
   lit*=kind==3?.72:.78;
   // Narrow glints follow the changing leaf normal, never a screen pan.
   float windlet=sin(rest.x*.103+rest.y*.068+time*1.65+air*.32);
   if(kind<=2||kind==5)lit+=.022*windlet*freedom;
 }
 float rim=max(0.,lit)*max(0.,1.-layer.g)*.19;
 vec3 color=layer.rgb*(1.+lit)+layer.a*rim*((scene==4||source.z>.5)?vec3(.46,.71,1.):vec3(1.,.84,.41));
 frag=vec4(min(vec3(layer.a),max(vec3(0),color)),layer.a);
}`;
