// The water layer is rendered independently. Recover broad reflected colour
// and local contrast once, then use the evolving surface normal to sample it.
// No original short-wave texture is composited back into open water.
const vertex=`#version 300 es
precision highp float;
out vec2 here;
void main(){
 vec2 pt=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 here=pt;
 gl_Position=vec4(pt*2.-1.,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec2 here;
uniform sampler2D original;
uniform sampler2D behind;
uniform bool separated;
uniform sampler2D zones;
uniform vec4 span;
uniform vec2 radius;
uniform bool detailed;
out vec4 layer;
const vec2 size=vec2(1942.,809.);
float coverage(vec2 at){
 vec4 s=textureLod(zones,at,0.);
 return detailed?s.r*(1.-s.g):max(s.r,s.a);
}
void main(){
 // Do not let the bank, a person or a hull leak into the reflection table.
 // Prefilter primarily across the old horizontal streaks. Preserve the
 // vertical colour of reflected pillars, lights and silhouettes.
 vec2 at=here;
 float wet=coverage(at);
 if(wet<.02){layer=vec4(0.);return;}
 float z=clamp((at.y*size.y-span.y)/max(1.,span.w-span.y),0.,1.);
 bool falling=!detailed&&textureLod(zones,at,0.).a>.16;
 vec2 stepSize=(falling?vec2(4.,7.):radius)*mix(.74,1.15,z)/size;
 vec3 sum=vec3(0.);float square=0.,weights=0.;
 for(int i=-11;i<=11;++i){
   float k=float(i);
   float centre=(i==0?0.:fract((k+11.)*.618034)-.5);
   vec2 q=at+stepSize*vec2(centre*.52,k/11.);
   float w=(1.-.89*k*k/121.)*smoothstep(.11,.94,coverage(q));
   vec3 line=textureLod(original,q,falling?.35:radius.y<10.?.64:1.2).rgb;
   if(separated){
     float occluded=smoothstep(.001,.098,textureLod(zones,q,0.).b);
     line=mix(line,textureLod(behind,q,.63).rgb,occluded);
   }
   float l=dot(line,vec3(.26,.59,.15));
   sum+=w*line;square+=l*l*w;weights+=w;
 }
 if(weights<.05){layer=vec4(0.);return;}
 vec3 mean=sum/weights;
 float gray=dot(mean,vec3(.26,.59,.15));
 float rms=sqrt(max(0.,square/max(weights,.0001)-gray*gray));
 // Empty texels are transparent. Premultiply by the stored weight
 // so bilinear filtering cannot pull black from outside the shoreline.
 // The top third of this channel carries reflected contrast.
 float weight=.70+min(.30,rms*1.1785714);
 layer=vec4(mean*weight,weight);
}`;

// Use a reduced-resolution material texture. This pass is run at load,
// never per frame, and never for a scene without water.
export function environment(painter,s){
 const {gl,scene,studio,sea}=painter;
 const has=scene<0?(s.cut?s.cut.meta.water>0:!!s.info.sea||s.falling):[1,2,3].includes(scene);
 if(!has)return null;
 const {prog,u}=studio.program(vertex,fragment);
 const w=s.preview?480:s.cut?1942:971,h=s.preview?200:s.cut?809:405;
 const out=gl.createTexture(),fb=gl.createFramebuffer();
 gl.activeTexture(gl.TEXTURE5);
 gl.bindTexture(gl.TEXTURE_2D,out);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,out,0);
 const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 if(complete){
   gl.useProgram(prog);gl.viewport(0,0,w,h);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
   gl.bindVertexArray(null);
   painter.bind(0,painter.plate,u.original);painter.bind(1,painter.map,u.zones);
   painter.bind(2,painter.planes?.under||painter.plate,u.behind);
   gl.uniform1i(u.separated,Number(!!painter.planes));
   gl.uniform4fv(u.span,sea);
   const surf=scene===3||painter.conditions[1]>=2;
   const range=s.info?.shallow?4.45:surf?7.3:Math.max(8,Math.min(27,(sea[3]-sea[1])*.105));
   gl.uniform2f(u.radius,surf?7:9,range);
   gl.uniform1i(u.detailed,s.info?0:1);
   gl.drawArrays(gl.TRIANGLES,0,3);
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.deleteFramebuffer(fb);
 if(!complete){gl.deleteTexture(out);return null}
 painter.disk.push(()=>gl.deleteTexture(out));
 return out;
}

export const waterSurface=`
uniform sampler2D reflection;
uniform bool hasReflection;
uniform vec4 wake;
uniform vec4 keel[4];
// A band of disturbed water hugs the visible chine, including curved,
// foreshortened and tilted hulls. Interpolate the eye-measured waterline
// with continuous derivatives, then advect broken crests along its length.
float hullWave(vec2 p,vec4 ends,vec4 stations,float t,float grain,float cap){
 float beam=ends.z-ends.x;
 float span=clamp(beam*.12,10.,105.);
 float x=(p.x-ends.x)/beam;
 float u=clamp(x,0.,1.);
 float outside=abs(x-u)*beam/span;
 if(outside>1.85)return 0.;
 float j=4.*u;
 vec4 q=j<1.?vec4(ends.y,ends.y,stations.x,stations.y)
       :j<2.?vec4(ends.y,stations.xyz)
       :j<3.?vec4(stations.xyz,ends.w)
       :vec4(stations.yz,ends.w,ends.w);
 float h=j-min(3.,floor(j));
 float rim=q.y+.5*h*(q.z-q.x+h*(2.*q.x-5.*q.y+4.*q.z-q.w+
                h*(3.*(q.y-q.z)+q.w-q.x)));
 float y=(p.y-rim)/span;
 if(y<-.48||y>2.6)return 0.;
 float speed=abs(stations.w);
 float longitudinal=stations.w<0.?u:1.-u;
 float current=sin(u*8.5+t*.61)+.49*sin(p.x*.047+t*1.06);
 float edge=exp(-1.86*abs(y)-4.5*outside*outside)*sm(-.46,-.095,y);
 float phase=(.19*span+4.8)*y-t*(2.42+speed*.85)+current+.81*grain+.21*cap;
 float lap=sin(phase)+.33*sin(1.53*phase+2.87*u+t*.53);
 // Short bow crests separate downstream, leaving the stern open.
 float shoulder=y-longitudinal*1.24;
 float wash=sin(shoulder*8.8-t*3.52+current+grain)
     *exp(-4.1*shoulder*shoulder-2.4*longitudinal-2.9*outside*outside);
 float broken=.7+.21*current+.31*grain;
 return (.92*lap*edge+speed*.71*wash)*broken*sm(0.,120.,beam);
}
float ripples(vec2 p,vec2 centre,float rate){
 vec2 r=(p-centre)*vec2(1.,3.94);
 float ae=length(r);
 float phase=ae*.143-time*rate;
 return sm(32.,67.,ae)*exp(-ae*.0054)*(sin(phase)+.41*sin(2.06*phase+.3))*(.61+.39*sin(phase*.233));
}

// Height derivatives of dispersive wind waves in the horizontal plane.
// Low waves carry the texture of the much shorter capillary waves along.
// Use a smooth gradient field so flecks travel instead of blinking.
vec2 facet(vec2 q,vec2 d,float t,float speed,float scale){
 float a=dot(d,q)*scale-speed*t;
 return d*(sin(a)+.17*sin(2.*a+.72));
}
vec4 reflectedLight(vec2 q){
 vec4 v=textureLod(reflection,q/size,0.);
 float contrast=.15+.84*clamp((v.a-.70)/.30,0.,1.);
 return vec4(v.rgb/max(v.a,.01),contrast*sm(.23,.69,v.a));
}
vec4 pool(vec2 q,vec4 base){
 vec4 v=reflectedLight(q);
 return mix(base,v,sm(.135,.15,v.w));
}
vec3 openWater(vec3 painted,vec2 p,float amount){
 if(amount<.002||!hasReflection)return painted;
 vec4 base=reflectedLight(p);
 if(base.w<.123)return painted;
 float storm=(scene==3||conditions.y>=1.5)?1.:0.;
 float direction=conditions.z;
 float fetch=max(64.,lake.w-lake.y);
 float depth=sat((p.y-lake.y)/fetch);
 float narrow=clamp(fetch/240.,.39,1.);
 float front=.26+.74*depth;
 float near=.54+.46*depth;
 float t=time+season;
 bool puddle=conditions.y<.75;
 float strength=clamp(.34+.66*motionScale,.48,1.38)*(puddle?.31:1.);
 float live=sm(.03,.9,amount);
 // log keeps the surface monotonic all the way to the viewer. A
 // shrinking wavelength at the far bank establishes perspective.
 float reach=(.8+.2*narrow)*(248.+.37*fetch);
 float v=reach*log(1.+depth*3.65)+(.30-.26*storm)*(p.y-lake.y)+.95*min(0.,p.y-lake.y);
 vec2 xy=vec2(p.x, v);
 if(conditions.y>2.5){
   float inward=p.x<1512.?1.:-1.;
   float lean=.22+.37*depth;
   xy=vec2(p.y*1.31,(p.x*inward-p.y*lean)*.91);
 }
 vec2 q=vec2((xy.x-lake.x)/(.78+.22*narrow),xy.y);
 // The surface is advected as a continuous flow. Capillary wakes
 // turn and stretch with the longer swells instead of sliding by
 // as a second layer of stationary horizontal streaks.
 float travel=t+(air-.6)*.39;
 q.x+=travel*direction*(4.3+3.8*storm);
 q.y+=(3.43+2.73*storm)*sin(.014*q.x+.019*q.y-t*.57)
      +(2.11+storm)*sin(q.x*.031-.016*q.y+t*.73);
 q.y+=1.34*sin(.057*q.x+.015*q.y+t*1.14)*(.53+storm);
 vec2 swell=facet(q,vec2(.18,.984),t,1.66,.046)
           +.68*facet(q,vec2(-.37,.929),t,1.93,.068)
           +.47*facet(q,vec2(.61,.79),t,-2.57,.091);
 q+=vec2(2.2,1.37)*swell;
 float breaker=ns(q*vec2(.013,.029)+vec2(7.+.13*t,-.31*t))-.5;
 q.y+=breaker*(8.8+storm*6.3);
 vec2 shortWave=facet(q,vec2(.15,.988),t,2.45,.171)
               +.74*facet(q,vec2(-.195,.981),t,2.99,.236)
               +.52*facet(q,vec2(.27,.963),t,-3.33,.294);
 q.x*=1.17+.56*storm;
 float a=ns(q*vec2(.028,.138)+vec2(.28,-.93)*t)-.5;
 float b=ns(q*vec2(.057,.248)+vec2(-.37,-1.41)*t)-.5;
 float m=ns(q*vec2(.113,.389)+vec2(.58,-1.67)*t)-.5;
 // Limit the very smallest facets to what a physical output pixel can resolve.
 float pxPerUnit=uFrame.x*uView.z/size.x;
 float fine=sm(.16,.88,pxPerUnit*(.44+1.18*depth));
 float capillary=sin(.516*q.y+.047*q.x+3.16*a+1.36*shortWave.x-3.93*t)
   +.63*sin(.874*q.y-.105*q.x+b*2.37+2.15*t);
 float textureSlope=a*1.17+b*(.49+.57*fine)+m*.68*fine+capillary*(.13+.125*fine);
 vec2 normal=.39*swell+(.44+.23*breaker)*shortWave+vec2(.50*a+.29*b,textureSlope);
 float circles=0.;
 if(wake.x>0.){
   circles=ripples(p,wake.xy,4.37)+.54*ripples(p,wake.zw,3.85);
   normal.y=normal.y*(1.-.47*abs(circles))+circles*1.49;
 }
 float wash=0.;
 if(keel[0].z>0.){
   wash=hullWave(p,keel[0],keel[1],t,a,capillary);
   if(keel[2].z>0.)wash+=hullWave(p,keel[2],keel[3],t,b,capillary);
   normal.y+=1.34*wash;
   normal.x+=.26*wash;
 }
 if(puddle){
   vec2 bed=p*vec2(.008,.026);
   vec2 cell=floor(bed);
   float seed=ns(cell*4.721);
   vec2 drop=fract(bed)-vec2(.32+.36*seed,.5+.24*sin(seed*18.));
   float age=fract(t*(.36+.28*seed)+seed*13.);
   float ring=length(drop)-age*.45;
   float dim=sm(.05,.18,age)*(1.-sm(.43,.88,age));
   normal.y+=2.3*bell(ring/.065)*dim*sin(ring*69.);
 }
 float wind=(1.+air*.12)*strength*near;
 vec2 offset=vec2(normal.x*26.+normal.y*6.7,normal.y*18.)*(wind*narrow);
 if(conditions.y>2.5)offset=vec2(offset.y,offset.x)*.27;
 offset*=mix(1.,.57,storm);
 vec4 reflected=pool(p+offset,base);
 vec4 broad=pool(p+.36*offset,base);
 vec3 col=mix(broad.rgb,reflected.rgb,.84);
 // Reconstruct the local contrast at the CURRENT wave crests, with
 // highlights strongest inside the original path of reflected light.
 float spread=clamp((base.w-.15)*.303,0.,.24);
 float lum0=lum(base.rgb);
 float sunlight=bell((p.x-source.x)/max(63.,.159*(lake.z-lake.x)));
 float slope=normal.y*.70+textureSlope*.29;
 float fresnel=clamp(1.+(.102+.077*storm)*slope*strength,.76,1.26);
 col*=fresnel;
 col+=vec3(slope*(.006+.69*spread)*(.73+.27*front)*strength);
 // Darker back faces and a short-lived lip of light at grazing incidences.
 float steep=abs(1.13*normal.y+.41*capillary);
 float lip=sm(.85,1.65,steep)*sm(-.42,.29,capillary+.65*a);
 col=col*(1.-.023*strength)+vec3(.018+.17*spread)*strength*(capillary*.42+.42*textureSlope);
 float shine=sm(.245,.935,max(max(base.r,base.g),base.b));
 float band=sm(.62,1.44,normal.y+.43*textureSlope-.36*abs(normal.x));
 float lit=sm(.15,.8,lum0);
 vec3 tint=mix(normalize(base.rgb+.0001)*1.55,mix(vec3(1.,.893,.68),silver,source.z),.39);
 float glints=band*(.006+shine*.107+.186*sunlight*lit+spread*.25)+lip*(.046+.068*shine+.084*sunlight*lit+.137*spread);
 // Narrow streaks break up the long reflection into individual facets.
 // Their tangent follows the moving surface, with the nearest facets
 // resolving into finer broken lines in the enlarged view.
 if(!puddle&&storm<.5){
   vec2 st=vec2(q.x*.041,q.y*.279+.20*normal.y+.09*capillary)+vec2(.11,-1.06)*t;
   float ridge=ns(st);
   float scuff=ns(st*vec2(.47,1.37)+vec2(.37,.79)*t);
   float fineLine=(ridge-.5)*.83+(scuff-.5)*.53+.31*m;
   float dabs=sm(.28,.52,fineLine+.18*shortWave.y+.056*capillary);
   float lobe=.38+.62*sm(-.4,.84,normal.y+.42*a);
   float grazing=(.57+.43*fine)*sm(.24,.97,amount);
   vec3 ink=mix(base.rgb,broad.rgb,.61);
   col+=grazing*strength*(ink+.12)*max(fineLine,-.27*sm(.26,.65,lum(col)))*(.085+.48*spread);
   glints+=grazing*dabs*lobe*(.042+shine*.057+.23*spread+.084*sunlight*lit);
   // The reflected horizon cuts across a tilted facet in a very narrow
   // stripe. Resolve both sides of it. Keep the light and dark edges on
   // the same travelling face, including when the viewer moves closer.
   float projected=reach*3.65/(fetch*(1.+depth*3.65))+.30;
   float aa=clamp(projected/max(.03,pxPerUnit),.38,6.);
   vec2 swash=vec2(.106*q.x,.62*q.y)+vec2(direction*.22,-1.46)*t;
   float rough=ns(swash*.61+st*.34)-.5;
   float tilt=ns(swash*vec2(1.6,.96)+vec2(.14,-.88)*t)-.5;
   float slope2=.52*normal.y+.36*shortWave.y+.82*rough+.16*capillary;
   float comb=sin(q.y*1.21+q.x*.139+3.9*rough+1.14*b-t*4.37);
   float visible=1.-sm(1.18,3.93,aa);
   float face=slope2+visible*(.69*tilt+.19*comb);
   float width=.104+aa*.089;
   float steepness=sm(.23,.93,.41+rough+abs(tilt)+.24*abs(shortWave.y));
   float stripe=bell((face-.40)/width)*steepness;
   float trough=bell((face+.05)/(.225+width*.65));
   float rim=sm(-.34,.02,face)-sm(.06,.39,face);
   float crackle=sm(.09,.71,tilt+.31*rough+.38*comb);
   float energy=grazing*(.58+.42*visible)*strength;
   float fire=sunlight*lit*sm(.18,.78,base.r);
   float glass=clamp(.19+.39*shine+1.4*spread+fire*.54,.23,1.1);
   col=mix(col,col*vec3(.67,.69,.73),energy*clamp(.55*trough+.27*rim,0.,1.));
   glints+=energy*glass*(stripe*(.45+.41*crackle)+.18*rim*crackle*visible);
   glints+=energy*fire*visible*.52*crackle*sm(.27,1.,face);
   // A shallow bed receives the moving focal lines of refracted light.
   if(spread<.105&&base.b>base.r){
     float net=abs(rough+.42*tilt+.15*swell.x+.31*shortWave.x);
     float caustic=bell(net/(.047+.017*aa))*(.43+.57*scuff);
     col+=energy*visible*caustic*vec3(.065,.10,.089)*sm(.08,.42,lum0);
   }
 }
 col=sun(col,min(tint,vec3(1.)),glints*strength);
 if(wake.x>0.)col=sun(col,vec3(.91,.98,1.),sm(.16,.73,circles)*.48);
 if(wash>.05)col=sun(col,vec3(.93,.977,1.),sm(.16,.8,wash)*(.21+.23*storm)*strength);
 if(storm>.5){
   float crestShape=sm(.59,1.65,.72*swell.y+.58*shortWave.y+breaker*.75);
   float froth=sm(.08,.81,lum0+.57*spread);
   float foam=crestShape*(.31+.68*sm(-.23,.39,a+b*.54+m*.52));
   // Small-scale entrained air follows the moving water surface.
   vec2 r=xy*vec2(.056,.118)+vec2(.81,-1.43)*t+1.8*normal;
   if(conditions.y>2.5)r.x-=t*1.77;
   float curl=ns(r*.57)-.5;
   if(conditions.y>2.5){
     vec2 spray=vec2(.07*xy.x-.93*t,.092*xy.y+1.04*t)+vec2(.52*swell.x,curl);
     float fleck=ns(spray*vec2(1.29,2.11))-.5;
     col=mix(col,broad.rgb,.28)*(1.+.29*fleck);
     col=sun(col,vec3(.75,.93,1.),sm(.37,.77,fleck+.41*curl+.36*spread)*.38);
   }
   float white=ns(r*vec2(1.61,1.94)+vec2(.51*t,.72*t)+2.76*curl);
   float lace=sm(.47,.84,white+curl*.66)*sm(.1,.68,froth+spread+crestShape*.32);
   col*=1.+(.38*curl+.25*(white-.5))*strength;
   col=sun(col,vec3(.81,.94,1.),lace*(.12+.51*spread)*strength);
   col=sun(col,mix(vec3(.72,.88,.98),vec3(1.,.96,.87),sunlight),foam*(.12+.46*froth)*strength);
 }
 return mix(painted,clamp(col,0.,1.),live*sm(.128,.15,base.w));
}
vec3 cascade(vec3 painted,vec2 p,float mask){
 if(mask<.01||!hasReflection)return painted;
 vec4 base=reflectedLight(p);
 vec2 frame=textureLod(fibers,p/size,0.).ba*255.-128.;
 // Hand-marked ribbons and shallow ledges may fall outside a large
 // downspout's guide curve. Their neighbouring streams still need
 // independent transverse coordinates.
 float directed=sm(.035,.39,length(frame));
 float across=mix(p.x-.12*p.y,frame.x*1.5,directed);
 float dx=clamp(frame.y/125.,-.983,.983);
 vec2 down=vec2(dx,sqrt(1.-dx*dx));
 vec2 side=vec2(down.y,-dx);
 float t=time+season;
 // A transverse coordinate follows the arc of the stream. The
 // longitudinal coordinate compresses so the jets accelerate in flight.
 float v=sqrt(p.y+160.)*41.;
 vec2 f=vec2(across*.123,v*.071-(4.73+.17*air)*t);
 float line=ns(f*vec2(.53,.31)+vec2(.21*sin(t*1.27),.34*t))-.5;
 f.x+=.53*line;
 float ribbon=ns(f*vec2(1.31,.61))-.5;
 float white=ns(f*vec2(2.87,1.31)+vec2(.68*line,-t*1.42))-.5;
 float foam=ns(f*vec2(4.51,2.75)+vec2(6.,-2.3*t))-.5;
 float silk=line*.59+.76*ribbon+.67*white+.42*foam;
 float power=.52+.48*motionScale;
 vec4 shade=pool(p+(side*3.9*ribbon+down*10.*silk)*power,base);
 vec3 flow=shade.rgb*(1.+silk*.69*power);
 vec3 tone=mix(vec3(.83,.93,1.),vec3(1.,.82,.54),sm(.05,.47,base.r-base.b));
 // Fine, accelerating streams divide where air enters the sheet.
 float detail=sm(.60,2.1,uFrame.x*uView.z/size.x);
 vec2 thread=vec2(6.8*f.x+.81*ribbon,1.83*f.y-5.9*t);
 float threadTone=ns(thread)-.5;
 float spray=ns(vec2(1.24*thread.x,2.08*thread.y+4.1*t))-.5;
 float foamLine=sm(.24,.65,threadTone+.51*white+.56*spray);
 flow*=1.+detail*.40*threadTone*power;
 flow=sun(flow,tone,power*(.53*sm(.09,.64,silk)+.21*sm(.25,.57,white+foam*.73)+detail*.38*foamLine));
 return mix(painted,clamp(flow,0.,1.),sm(.04,.96,mask)*sm(.13,.15,base.w));
}
`;
