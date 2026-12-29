import {cameras} from './bending.js';

// Waves live in the horizontal plane. Foreshortening increases toward
// the horizon. A fixed shore boundary stops wave energy from moving a
// rock, a sandal or the gunwale of the boat.
export const groundVertex=`#version 300 es
precision highp float;
${cameras}
layout(location=0) in vec2 point;
uniform sampler2D map;
uniform vec4 lake;
uniform vec4 conditions;
uniform vec3 source;
uniform float season;
out vec2 uv;
out vec3 world;
out float wet;
out vec3 crest;
out float sparkle;
vec3 wave(vec2 p,vec2 d,float k,float w,float a,float steep){
 float phase=dot(p,d)*k+w*time;
 float s=sin(phase),c=cos(phase);
 return a*vec3(steep*d.x*c,-s+steep*d.y*c*.26,c*.88);
}
void main(){
 uv=point/size;
 vec2 p=point;
 vec2 mask=textureLod(map,uv,0.).rg;
 wet=mask.r*(scene<0?1.:1.-mask.g);
 vec3 disp=vec3(0.);
 crest=vec3(0.);
 sparkle=0.;
 if(scene==3&&wet>.001){
   float distanceToEye=sm(334.,825.,p.y);
   float a=.38+distanceToEye*.77;
   vec2 local=vec2(p.x-1380.,396.*log(max(.8,(p.y-247.)/120.)));
   float peak=bell((p.y-472.)/59.)*bell((p.x-968.)/144.)+
              .81*bell((p.y-511.)/68.)*bell((p.x-1835.)/134.)+
              .87*bell((p.y-711.)/65.)*bell((p.x-805.)/188.);
   vec3 primary=wave(local,vec2(.78,.63),.018,1.71,6.,.72)
              +wave(local,vec2(-.64,.77),.026,1.18,4.3,.57)
              +wave(local,vec2(.24,-.97),.043,2.38,2.4,.66);
   vec3 cap=wave(local,vec2(.39,.92),.084,3.46,1.21,.69)
            +wave(local,vec2(.75,-.67),.12,3.55,.69,.35);
   float height=a*(1.+.62*peak)*sm(.05,.97,wet);
   disp=(primary+cap)*height;
   disp.z*=.96;
   crest=vec3(.13*primary.x,.12*primary.y,.32*cap.y)*height;
   sparkle=(cap.x+cap.z)*a;
 }else if(scene==2&&wet>.001){
   vec2 local=vec2(p.x-1310.,(p.y-618.)*4.4);
   float near=sm(431.,805.,p.y);
   vec3 beam=wave(local,vec2(.16,.985),.049,-2.82,1.16,.74)
          +wave(local,vec2(-.49,.87),.08,-2.09,.69,.63)
          +wave(local,vec2(.36,.93),.099,-3.45,.55,.77);
   float radius=length(local*vec2(1.,1.86));
   float ring=sin(radius*.243-time*5.36)*exp(-radius*.0078);
   float beak=sm(4.,28.,radius);
   float a=sm(.06,.99,wet)*(.35+.84*near)*beak;
   disp=beam*vec3(1.24,.54,.76)*a;
   disp.y+=.96*a*ring;
   crest=vec3(beam.x,beam.y,ring)*a;
   sparkle=(beam.z+beam.y)*.47*a;
 }else if(scene==1&&wet>.001){
   disp=wet*wave(p*vec2(1.,4.),vec2(.21,.98),.132,2.1,.44,.36);
   sparkle=sin(p.x*.13+p.y*.78-time*3.7)*wet;
 }
else if(scene<0&&wet>.001){
   // Perspective waves on a shared horizontal plane. The local waterline
   // is different for a small well, a distant river and an open sea.
   float fetchDepth=max(54.,lake.w-lake.y);
   float distanceToEye=sm(lake.y,lake.y+fetchDepth,p.y);
   float distanceFromShore=sat((p.y-lake.y)/fetchDepth);
   float scale=clamp(fetchDepth/220.,.32,1.23);
   vec2 local=vec2(p.x-lake.x,(255.*scale)*log(1.+distanceFromShore*2.91));
   bool standing=conditions.y>2.5;
   if(standing)local=vec2(p.y*1.16,p.x*.72);
   float turbulent=sm(1.,2.,conditions.y);
   float high=.33+.67*distanceToEye;
   float direction=conditions.z;
   vec3 primary=wave(local,vec2(.39*direction,.92),.037,2.03,1.65,.60)
          +wave(local,vec2(-.43*direction,.903),.073,-2.57,.75,.55)
          +wave(local,vec2(.12*direction,.99),.125,3.47,.48,.45);
   float swell=1.+.28*air;
   vec3 caps=wave(local,vec2(.72*direction,.69),.022,1.89,4.9,.67)
          +wave(local,vec2(-.61*direction,.79),.033,1.53,3.37,.52)
          +wave(local,vec2(.29*direction,-.96),.046,2.33,1.71,.58);
   float matte=sm(.03,.96,wet)*sm(.0,16.,min(min(p.x,p.y),min(size.x-p.x,size.y-p.y)));
   float height=matte*high*scale;
   disp=(primary*vec3(1.18,.50,.95)+caps*turbulent*vec3(.94,.83,.87))*height*swell;
   if(standing)disp.xy=vec2(disp.y,disp.x)*.83;
   disp.xy=clamp(disp.xy,vec2(-6.8),vec2(6.8));
   disp.z=clamp(disp.z,-5.,5.);
   crest=vec3(primary.x+.23*caps.x*turbulent,primary.y+.27*caps.y*turbulent,caps.z*.24)*height;
   sparkle=(primary.z+.31*primary.x)*.63*high;
 }
 float rim=min(min(p.x,p.y),min(size.x-p.x,size.y-p.y));
 disp*=sm(2.,25.,rim)*min(1.44,1.18*motionScale);
 vec3 q=vec3(p,0.)+disp;
 world=q;
 gl_Position=project(q);
}`;
// Band-limited optical noise. It is sampled in the plane of a cloud, in
// the cone of a shaft, or in water coordinates, never as a moving overlay.
export const groundFragment=`#version 300 es
precision highp float;
${cameras}
in vec2 uv;
in vec3 world;
in float wet;
in vec3 crest;
in float sparkle;
uniform sampler2D paint;
uniform sampler2D fibers;
uniform sampler2D map;
uniform vec4 lake;
uniform vec4 conditions;
uniform vec3 source;
uniform float season;
uniform sampler2D grain;
out vec4 frag;
const vec3 warm=vec3(1.,.813,.48);
const vec3 silver=vec3(.6,.803,1.);
float lum(vec3 c){return dot(c,vec3(.261,.589,.15));}
float ns(vec2 p){return textureLod(grain,(p+.5)/256.,0.).r;}
float veil(vec2 p){
 return ns(p)*.56+ns(p*2.36+81.2)*.30+ns(p*5.28-14.)*.14;
}
// Thin and broad openings in the canopy. Their projected width grows
// with distance from the source. Optical thickness follows the moving air.
float shafts(vec2 p,vec2 source,float tilt,float spread,float strength){
 vec2 r=p-source;
 float l=max(2.,length(r));
 float phi=atan(-r.x,r.y)-tilt;
 float normalized=phi/spread;
 float front=r.y/max(l,1.);
 float env=exp(-2.34*normalized*normalized)*sm(.05,.34,front);
 float drift=sin(time*.43)*.022+air*.038+.016*sin(.82*time);
 float u=(normalized+drift);
 float broad=ns(vec2(u*6.6+11.,time*.17));
 float fine=ns(vec2(u*20.45-15.+.36*sin(time*.33),8.+time*.185));
 float leaf=ns(vec2((u+drift*.44)*82.,23.+time*.11));
 float paths=.28*broad+.36*fine+.13*leaf+.24*bell((u-.24)*13.)+.13*bell((u+.38)*24.);
 float opening=sm(.17,.81,paths);
 float mist=veil(p*.0037+vec2(.088*time,-.056*time));
 float distance=sm(8.,108.,l)*(1.-sm(240.,1280.,l));
 return strength*opening*env*distance*(.66+.51*mist+.17*sin(time*.67)+.18*air)*(.70+.52*motionScale);
}
// Rays through a narrow gap. Vary transmittance at the source, leaving
// the vanishing point fixed instead of panning a sheet over the painting.
float opening(vec2 p,vec2 origin,float bearing,float width){
 vec2 r=p-origin;
 vec2 d=vec2(-sin(bearing),cos(bearing));
 float path=dot(r,d);
 float slope=dot(r,vec2(d.y,-d.x))/max(path,20.);
 float u=(slope+.0041*sin(time*.51+origin.y)+.003*air)/width;
 float a=bell(u)*(.71+.18*sin(.67*time+origin.x)+.13*air);
 float b=.51*bell((u-1.2-.04*sin(.43*time))*4.4);
 float c=.28*bell((u+1.46+.11*air)*7.6);
 float shade=.66+.34*ns(vec2(u*2.4+.28*sin(time*.6),time*.18+origin.x*.08));
 return (a+b+c)*shade*sm(91.,222.,path)*sm(1075.,480.,path);
}
vec3 sun(vec3 c,vec3 tint,float amount){
 // Bounded scattering keeps whites and the grain of the acrylic intact.
 return c+(1.-c)*tint*amount;
}
vec3 road(vec3 c,vec2 p){
 float a=shafts(p,vec2(1904.,-98.),.83,.52,.189);
 float far=shafts(p,vec2(1760.,-300.),1.12,.31,.094);
 float gap=opening(p,vec2(1710.,-63.),.942,.056)*.18
          +opening(p,vec2(1710.,-63.),.733,.026)*.115;
 float glow=bell((p.x-1835.)/349.)*bell((p.y-57.)/297.);
 float dapple=0.;
 if(p.x<1000.&&p.y>456.){
  vec2 q=vec2(p.x*.019,p.y*.036);
  vec2 breeze=vec2(.34*sin(.83*time+p.y*.023)+air*.32,.16*cos(1.71*time+p.x*.011));
  float holes=sm(.40,.69,veil(q+breeze));
  dapple=(holes-.42)*sm(482.,674.,p.y)*sm(897.,80.,p.x)*.212;
 }
 c*=1.+dapple;
 float sunbeam=a+far+gap+.085*glow*(.89+air*.32)+max(0.,dapple)*.38;
 return sun(c,warm,sunbeam);
}
vec3 meadow(vec3 c,vec2 p){
 float a=shafts(p,vec2(1803.,-252.),.9,.43,.158);
 a+=opening(p,vec2(1671.,-114.),.994,.079)*.125;
 float meadowArea=sm(224.,394.,p.y)*sm(721.,455.,p.y)*sm(1800.,1204.,p.x)*sm(190.,668.,p.x);
 float wave=sin(p.x*.017+p.y*.040+time*1.42+sin(time*.93+p.y*.019));
 float shimmer=(.83*wave+.38*sin(p.x*.033+p.y*.022+time*2.3));
 float shadow=sm(546.,92.,p.x)*sm(388.,120.,p.y);
 c*=1.+.047*shimmer*meadowArea+.13*shadow*(veil(p*.017+vec2(air*.44,time*.086))-.52);
 if(wet>.001){
   float n=ns(vec2(p.x*.07,p.y*.65-time*1.3));
   float intensity=sm(.67,.96,n)*(.71+.29*sparkle)*wet*bell((p.x-1401.)/137.);
   c=sun(c,vec3(1.,.958,.80),intensity*.63);
 }
 return sun(c,warm,a+(.022+.021*wave)*meadowArea);
}
// Moving filaments on the several lips of the fall. The phase is
// proportional to sqrt(distance), giving gravitational acceleration.
vec2 fall(vec2 p,float x,float y,float width,float len,float sweep,float phase){
 float v=(p.y-y)/len;
 float g=sm(-.04,.085,v)*sm(1.09,.83,v);
 float elapsed=sqrt(max(.00001,v+.035));
 float x1=(p.x-x+sweep*elapsed)/width;
 float envelope=exp(-x1*x1*1.75)*g;
 vec2 q=vec2(x1*width*.21+phase+.16*sin(x1*5.+time*1.7+v*2.2),elapsed*5.4-time*4.15+phase);
 float filament=.4*ns(q)+.29*ns(q*vec2(1.7,1.49)+45.)+.31*ns(q*vec2(.48,.62)-14.);
 return vec2((filament-.46)*envelope,envelope);
}
vec3 eden(vec3 c,vec2 p){
 float a=shafts(p,vec2(1944.,-26.),1.002,.456,.325);
 a+=opening(p,vec2(1909.,16.),1.035,.049)*.245;
 float haze=sm(151.,363.,p.y)*sm(488.,382.,p.y)*bell((p.x-1240.)/449.);
 float mist=veil(vec2(p.x*.006+time*.215,p.y*.005-time*.043));
 a+=haze*(.044+.092*mist)+bell((p.x-1878.)/207.)*bell(p.y/166.)*(.093+.028*sin(time*.51));
 if(p.x>851.&&p.x<1325.&&p.y>470.&&p.y<616.){
  vec2 jets=fall(p,950.,491.,39.,93.,58.,.5)
           +fall(p,1081.,497.,41.,93.,76.,3.6)
           +fall(p,1161.,488.,47.,106.,76.,17.)
           +fall(p,1291.,487.,32.,111.,41.,9.3);
  float water=sm(-.085,.102,c.b-c.r);
  float f=jets.x*(.56+water*.46);
  c*=1.+f*.48;
  c=sun(c,vec3(.88,.96,1.),max(0.,f*1.21));
  float foam=bell((p.y-589.)/18.)*bell((p.x-1024.)/173.);
  float flicker=ns(p*vec2(.088,.22)-vec2(1.1,3.3)*time);
  c=sun(c,vec3(.905,.975,1.),foam*.38*sm(.31,.9,flicker));
 }
 if(wet>.001){
   vec2 r=p-vec2(1309.,618.);
   float rr=length(r*vec2(1.,7.65));
   float n=ns(vec2(p.x*.094+time*.39,p.y*.52-time*1.19));
   float sunpath=bell((p.x-1151.)/293.)+.56*bell((p.x-1647.)/198.);
   float glint=sm(.6,.96,n+.17*sparkle)*wet*sunpath*(.29+.36*sm(.18,.71,lum(c)));
   float caustic=bell((p.x-1003.)/410.)*sm(640.,823.,p.y)*wet;
   vec2 bottom=p*vec2(.029,.058);
   float line=ns(bottom+time*.27+crest.xy*.072)+ns(bottom*1.32+vec2(-.26,.33)*time);
   float web=bell((line-.98)*10.)*.18*caustic;
   c*=1.+wet*(.064*crest.y+.035*sparkle);
   float wave=cos(rr*.27-time*5.1+sin(rr*.072-time*.9)*.39);
   float arc=sm(.72,.998,wave)*sm(4.,19.,rr)*exp(-rr*.009)*sm(235.,142.,rr);
   c=sun(c,vec3(.77,.915,1.),arc*.54*wet);
   c=sun(c,vec3(1.,.918,.64),glint+web);
 }
 return sun(c,vec3(1.,.92,.7),a);
}
vec3 storm(vec3 c,vec2 p){
 float sky=sm(348.,221.,p.y);
 if(sky>.0){
  vec2 cloud=vec2(p.x*.0046-time*.105,p.y*.007-time*.038);
  float mist=veil(cloud);
  float ray=shafts(p,vec2(1810.,-41.),.73,.39,.178);
  c*=1.+sky*(.18*(mist-.53)+.036*sin(time*.5+p.x*.004));
  c=sun(c,vec3(1.,.84,.68),ray*sky*(.72+.42*mist));
 }
 if(wet>.001){
  float near=sm(341.,810.,p.y);
  float foam=sm(.16,.65,lum(c));
  vec2 q=vec2(p.x*.054,p.y*.32+sin(p.x*.022));
  float textureLight=ns(q+vec2(-1.7,1.4)*time);
  float flick=sm(.64,.984,textureLight+.13*sparkle);
  float slope=(crest.x+.61*crest.y+.38*crest.z)*.13;
  c*=1.+wet*(slope+.069*(textureLight-.5));
  float line=sm(.08,.41,lum(c))*sm(-.32,.18,sparkle);
  float gold=sm(971.,1639.,p.x);
  float light=flick*(.047+.22*foam+.21*line+.038*near)+.016*max(0.,sparkle);
  c=sun(c,mix(vec3(.32,.71,.97),vec3(.98,.91,.68),gold),light*wet);
 }
 return c;
}
// Only points brighter than the surrounding painted sky scintillate.
// A smooth phase field leaves the Milky Way, clouds and moon unbroken.
float scintillation(vec3 c,vec2 p){
 float around=lum(textureLod(paint,uv,2.85).rgb);
 float peak=sm(.087,.31,lum(c)-around)*sm(.23,.65,lum(c));
 float phase=ns(p*.021)*16.34+p.x*.048;
 float shimmer=.23*sin(2.16*time+phase)+.16*cos(3.53*time+phase*1.62)
              +.104*sin(1.14*time-phase*1.85);
 return peak*shimmer*motionScale*1.16;
}
vec3 nightfall(vec3 c,vec2 p){
 float sky=sm(468.,290.,p.y);
 c*=1.+sky*scintillation(c,p);
 float dusklight=sm(311.,541.,p.y)*sm(602.,534.,p.y)*sm(679.,1566.,p.x);
 c*=1.+(.022*sin(time*.57+.006*p.x)+.09*(veil(p*.007+vec2(-time*.085,.05*time))-.5))*dusklight;
 float halo=bell(length((p-vec2(1667.,85.))/168.));
 return sun(c,vec3(.41,.72,.99),halo*(.023+.008*sin(.53*time)));
}
// Sample a thin strip of adjacent background where lifting a flap or
// stem uncovers the painted surface beneath it. This never projects
// through a stationary hand or another piece of fabric.
vec3 revealed(vec2 p,vec3 base){
 ivec2 dim=textureSize(fibers,0);
 ivec2 i=clamp(ivec2(uv*vec2(dim)),ivec2(0),dim-1);
 vec4 f=texelFetch(fibers,i,0);
 vec2 off=f.ba*255.-128.;
 if(f.r<.005||dot(off,off)<.2)return base;
 vec2 q=(vec2(i)+off+.5)/vec2(dim);
 vec2 direction=normalize(off);
 vec2 perpendicular=vec2(-direction.y,direction.x)/size;
 vec3 under=textureLod(paint,q,1.).rgb*.5;
 under+=.25*(textureLod(paint,q+perpendicular,1.).rgb+textureLod(paint,q-perpendicular,1.).rgb);
 float coverage=texture(fibers,uv).r*255.;
 // Feather the narrow repair along subpixel silhouettes, especially the
 // bright sunlit edges of a robe. Avoid a square stamp at each texel.
 float full=sm(.32,1.,coverage/(f.r*255.));
 float open=sm(.0,.62,f.g)*sm(3.63,1.18,length(off))*full*.87;
 return mix(base,under,open);
}
vec3 waterLight(vec3 c,vec2 p){
 float alive=sm(.02,.97,wet);
 float near=sm(lake.y,lake.w,p.y);
 float wave=sm(1.,2.,conditions.y);
 float width=max(24.,(lake.z-lake.x)*.13);
 vec2 q=vec2(p.x*.057,p.y*(.44-.17*near));
 q.y+=sin(q.x*.49)*.42;
 if(conditions.y>2.5)q=vec2(-p.y*.051,p.x*.13+sin(p.y*.047)*.7);
 float n=ns(q+vec2(-1.47*conditions.z,1.76)*time);
 float n2=ns(q*vec2(.54,1.45)+vec2(1.37,-1.19)*time);
 float sunPath=bell((p.x-source.x)/width);
 float glitter=sm(.66,.974,.64*n+.36*n2+.115*sparkle);
 float hue=lum(c);
 float skim=sm(.13,.72,hue);
 float slope=(.056*crest.x+.046*crest.y+.014*crest.z*wave);
 c*=1.+alive*(clamp(slope,-.12,.14)+.104*(n-.5));
 vec3 tone=mix(mix(vec3(.66,.92,1.),vec3(1.,.89,.59),sunPath),silver,source.z);
 float amount=(glitter*(.14+.24*sunPath+.28*skim+.11*wave)+.022*max(0.,sparkle));
 return sun(c,tone,amount*alive*1.17*motionScale);
}
// Solar elevation, openings in the canopy and the color of the ambient
// sky belong to the painting. The camera and the land stay registered.
vec3 daylight(vec3 c,vec2 p,vec4 mask){
 float kind=conditions.x;
 float day=1.-step(3.5,kind);
 bool night=kind==4.;
 bool dusk=kind==5.;
 bool clouds=kind==6.||kind==7.;
 bool inner=kind==3.;
 bool flame=kind>8.5;
 bool divine=kind==8.;
 bool tree=kind==1.;
 bool sunset=kind==2.;
 float sky=1.-mask.g;
 float cool=source.z;
 float bearing=clamp((source.x-910.)/1250.,-.93,.98);
 float dist=length(source.xy-p);
 vec3 tone=mix(warm,silver,cool);
 float dt=time+season;
 float breathing=.58*sin(dt*.558)+.27*sin(dt*.99+2.4)+.15*cos(dt*.328);
 float travel=conditions.z;
 float light=0.;
 if(wet>.001)c=waterLight(c,p);
 if(mask.a>.005){
    // Filaments follow gravity. The vertical pull is proportional to
    // sqrt(distance) instead of translating the entire waterfall.
    float q=sqrt(max(0.,(p.y+1.)/809.));
    vec2 flow=vec2(p.x*.086+air*.12,q*28.2-time*4.37);
    float a=ns(flow),b=ns(flow*vec2(2.3,.79)+31.3);
    float silk=(.63*a+.37*b-.5)*mask.a;
    c*=1.+.23*silk;
    c=sun(c,vec3(.72,.90,1.),.31*max(0.,silk));
 }
 if(conditions.w>.5){
   // Two refracting wave fronts, with a caustic tracing the bright ridges.
   vec2 q=p*.017;
   float one=sin(q.x+sin(q.y*.8+dt*.85)+.7*dt);
   float two=sin(1.27*q.y+sin(q.x*.85-dt*.76)-dt*.92);
   float d=bell(3.2*(one+two+.19*sin(2.44*q.x+.7*dt)));
   c*=1.+(.15*d-.046)*motionScale;
   light+=.091*d*motionScale*sm(17.,560.,p.y);
   tone=vec3(.6,.98,.92);
 }
 if(night||dusk){
   if(night)c*=1.+sky*scintillation(c,p);
   float color=veil(p*.0054+vec2(-.095*travel*dt,.046*dt));
   c*=1.+sky*(color-.48)*(night?.112:.164)*motionScale;
   light+=(night?.048:.072)*bell(dist/242.)*(.95+.39*breathing);
   // A moving cloud bank briefly lets light onto an otherwise still
   // hill, parapet or rooftop. Protect faces in the final pass.
   float bank=sm(.28,.69,color);
   c*=1.+(bank-.52)*.144*(1.-sky)*bell(dist/887.)*motionScale;
   light+=.062*bank*sky*bell(dist/568.)*motionScale;
   if(dusk)light+=shafts(p,source.xy,bearing,.44,.104);
 }else if(flame){
   float flicker=sin(dt*9.81)*.11+sin(dt*5.77+1.)*.12+air*.23-.096;
   float bank=bell(dist/459.);
   c*=1.+bank*flicker*.15;
   light+=bank*(.037+.11*flicker);
 }else{
   float width=inner?.414:(tree?.54:(sunset?.76:.50));
   float strength=inner?.181:(tree?.183:(divine?.231:.137));
   if(clouds)strength=.086;
   float rays=shafts(p,source.xy,bearing,width,strength);
   float bright=(sunset?.090:(divine?.138:(inner?.064:.055)))*bell(dist/(sunset?232.:379.));
   light+=rays+bright*(.85+.24*breathing+.32*air);
   if(tree||inner||divine){
     float gap=opening(p,source.xy,bearing+.116,.064);
     float slit=opening(p,source.xy,bearing-.173,.029);
     light+=(gap*.153+slit*.084)*(divine?1.39:1.);
   }
   if(tree||inner){
     vec2 q=vec2(p.x*.019,p.y*.032);
     vec2 ripple=vec2(.31*sin(dt*.89+p.y*.024)+air*.35,.17*cos(dt*1.16+p.x*.01));
     float dapple=sm(.39,.74,veil(q+ripple))-.42;
     float leafShadow=sm(401.,801.,p.y)*(1.-sky)*(1.-wet);
     c*=1.+dapple*leafShadow*(inner?.096:.182)*motionScale;
     light+=max(0.,dapple)*leafShadow*(inner?.024:.063);
   }
   if(!inner&&!tree){
     vec2 ground=vec2(p.x*.0038,p.y*.0062);
     float cloud=veil(ground+vec2(-.193*travel,.062)*dt);
     float passing=sm(.29,.68,cloud)-.5;
     float horizon=sm(58.,533.,p.y)*(1.-wet)*(1.-sky);
     c*=1.+passing*horizon*(sunset?.139:.112)*motionScale;
   }
   if(sky>.01||clouds){
    float vapor=veil(p*vec2(.0035,.007)+vec2(-dt*travel*(clouds?.206:.083),.029*dt));
    float broad=clouds?.252:(sunset?.169:.134);
    c*=1.+(vapor-.512)*broad*(clouds?.36+.64*sky:sky);
    if(clouds)light+=.025*sm(.45,.89,vapor)*sky;
   }
 }
 return sun(c,tone,light);
}
void main(){
 vec3 c=texture(paint,uv).rgb;
 vec2 p=uv*size;
 vec3 before=c;
 vec4 properties=texture(map,uv);
 if(scene<0){
   // Test the *destination* of every fragment as well. A choppy wave
   // must never carry a pixel onto a foot, even on the coarsest mesh.
   vec2 screen=gl_FragCoord.xy/uFrame;
   screen.y=1.-screen.y;
   // The protection map travels with the camera, including foreground faces.
   vec2 fixedUV=(screen-.5)/uView.z+(uView.xy-uLook*sceneDepth(uv))/size;
   float lock=textureLod(map,fixedUV,0.).b;
   vec2 factor=vec2(textureSize(paint,0))/(uFrame*uView.z);
   float lod=max(0.,log2(max(factor.x,factor.y)));
   vec3 still=textureLod(paint,fixedUV,lod).rgb;
   vec3 ground=revealed(p,c);
   vec3 result=daylight(ground,p,properties);
   frag=vec4(mix(result,still,sm(.0,.42,lock)),1.);
   return;
 }
 float shield=properties.g;
 if(scene==0)c=road(c,p);
 else if(scene==1)c=meadow(c,p);
 else if(scene==2)c=eden(c,p);
 else if(scene==3)c=storm(c,p);
 else c=nightfall(c,p);
 frag=vec4(mix(c,before,shield),1.);
}`;
