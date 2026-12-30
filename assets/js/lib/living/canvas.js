// Lower-power path for webviews without WebGL 2. Relight the painting with
// a small, masked canvas. Use the same pressure field, safe sky corridors
// and timing as the 3D renderer. The full-resolution art remains untouched.
import {W,H,mw,mh,panels,materialMap,clamp,ease} from './surfaces.js';
import {stream,Weather} from './weather.js';
import {canvasPlanes} from './canvas-planes.js';
import {CanvasWater} from './water-canvas.js';
import {NightSky} from './meteors.js';

function layer(){
  const c=document.createElement('canvas');
  c.width=mw;c.height=mh;
  return c.getContext('2d');
}

function train(ctx,track,now){
  const {points:[x,y,a,b],start,glow,seconds,power,scale,warmth}=track;
  const t=(now-start)/seconds;
  if(t<0||t>1+glow*5/seconds)return;
  const at=(Math.sqrt(.916*.916+.336*t)-.916)/.168;
  const tail=Math.max(0,at-3.5*glow/seconds);
  const u=Math.min(1,at);
  if(tail>=u)return;
  const X=x+(a-x)*u,Y=y+(b-y)*u;
  const left=x+(a-x)*tail,top=y+(b-y)*tail;
  const g=ctx.createLinearGradient(left,top,X,Y);
  g.addColorStop(0,'#719dff00');
  g.addColorStop(.74,warmth>.5?'#ffe1a49c':'#cfe4ff9c');
  g.addColorStop(1,'#fffbee');
  const alpha=clamp(ease(0,.15,t)*ease(1.34,.8,t)*power);
  ctx.lineCap='round';ctx.strokeStyle=g;
  ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(X,Y);
  ctx.lineWidth=12*scale;ctx.globalAlpha=alpha*.2;ctx.stroke();
  ctx.lineWidth=4.1*scale;ctx.globalAlpha=alpha;ctx.stroke();
  ctx.fillStyle='#ffebcb';
  ctx.globalAlpha=alpha*.33;ctx.beginPath();ctx.arc(X,Y,12,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=alpha;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X,Y,4,0,Math.PI*2);ctx.fill();
}

export class CanvasPainter {
  constructor(ctx,img,info,ids,preview,planes){
    this.planes=planes;
    this.ctx=ctx;this.img=img;this.info=info;
    this.paint=layer();this.shield=null;
    this.weather=new Weather(info.id,panels(info),info);
    this.preview=preview;
    const rnd=stream(info.seed);
    let sky=info.routes?.length?new NightSky((Math.random()*4294967296)>>>0,info.routes):null;
    this.air={
      snapshot:()=>sky,
      resume:old=>{if(sky&&old)sky=old},
      watch:point=>sky?.watch(this.weather.time,point),
      aim:point=>sky?.aim(point)
    };
    this.points=[];this.fibers=[];this.water=null;this.rain=[];
    const [light]=info.light;
    if(ids){
      const surface=planes?.surface||ids;
      if(surface.includes(3)||surface.includes(4))this.water=new CanvasWater(layer(),planes?.background||img,info,surface,preview);
      const g=this.shield=layer(),mask=g.createImageData(mw,mh);
      // Slightly inset the luminous wash around faces and hands. Keep
      // the edges of the source painting at native resolution.
      for(let i=0;i<ids.length;i++){
        if(ids[i]===1||ids[i+1]===1||ids[i-1]===1||ids[i+mw]===1||ids[i-mw]===1)continue;
        mask.data[4*i+3]=255;
        const x=(i%mw+.5)*W/mw,y=((i/mw|0)+.5)*H/mh;
        if(ids[i]>=8&&rnd()<.0038)this.fibers.push([x,y,ids[i]-8,rnd()]);
      }
      g.putImageData(mask,0,0);
    }
    if(light==='r'||info.env.includes('R')){
      const [k,x,y,w,h]=info.events.find(e=>e[0]==='R')||['R',971,405,971,405];
      for(let i=0;i<(preview?62:145);i++)this.rain.push([x+(rnd()*2-1)*w,y-h,h*2,rnd(),rnd()]);
    }
    for(let i=0;i<(preview?14:36);i++)this.points.push([rnd()*W,H*rnd(),rnd(),rnd()]);
  }
  static async make(ctx,img,info,preview,key,signal,quiet){
    // Older embedded browsers may have plain canvas but no zlib streams.
    const ids=await materialMap(info).catch(()=>null);
    const planes=preview||!ids?null:await canvasPlanes(key,info,img,signal,quiet).catch(()=>null);
    if(signal.aborted){planes?.dispose();signal.throwIfAborted()}
    if(quiet&&!planes)throw Error('Missing portrait geometry');
    return new CanvasPainter(ctx,img,info,ids,preview,planes);
  }
  replaceArt(img){this.img=img}
  draw(dt){
    const {ctx:g,paint:c,weather,info,img}=this;
    const r=this.crop;
    const width=r?.full||g.canvas.width,height=r?.tall||g.canvas.height;
    g.setTransform(1,0,0,1,-(r?.x||0),-(r?.y||0));
    weather.advance(dt);
    const {time:t,pressure,gust,modes}=weather;
    const [light,u,v]=info.light;
    const sky=this.air.snapshot();
    const night=!!sky||light==='b';
    const wind=Math.sign(weather.speed);
    const air=pressure+.42*gust;
    const osc=(rate,phase=0)=>Math.sin(t*rate+phase);
    const glow=(x,y,size,color,strength)=>{
      const bg=c.createRadialGradient(x,y,0,x,y,size);
      bg.addColorStop(0,color);bg.addColorStop(1,'rgba(255,206,128,0)');
      c.globalAlpha=clamp(strength);c.fillStyle=bg;
      c.fillRect(x-size,y-size,2*size,2*size);
    };
    c.setTransform(mw/W,0,0,mh/H,0,0);c.globalCompositeOperation='source-over';
    c.clearRect(0,0,W,H);
    const pulse=.52+.26*osc(.51,weather.offset)+.14*osc(1.09)+.2*gust;
    glow(u,v,Math.max(487,278-v),night?'#b5ceff':'#fff0b8',.048+pulse*.061);
    if('sadmi'.includes(light)){
      c.fillStyle='#ffedb0';
      for(let i=0;i<4;i++){
        const a=u+(971-u)*.57+194*(i-2)+9*osc(.3,i);
        c.beginPath();c.moveTo(u,v);c.lineTo(a,H);c.lineTo(a+64+20*osc(.38,i),H);
        c.globalAlpha=.006+.018*pulse;c.fill();
      }
    }
    c.fillStyle=night?'#adc8ff':'#ffdfa0';
    for(const [x,y,j,seed]of this.fibers){
      const mode=modes[j];
      if(!mode)continue;
      const [bend,twist,flutter]=mode.force;
      const fold=mode.fabric?.position;
      const travel=(fold?.[32]??bend)*(this.motionScale??1);
      const k=.48*osc(.36+seed,seed*27)+.32*travel+.17*flutter;
      c.globalAlpha=clamp(.069+.063*k+.021*gust);
      c.beginPath();c.ellipse(x+wind*travel*8,y+twist*3,12+3*k,3.5+2*seed,seed*3+twist*.13,0,6.284);c.fill();
    }
    c.fillStyle=night?'#abc6ff':'#fff6cf';
    for(const [x,y,a,b]of this.points){
      const age=(t/(15+a*16)+b)%1;
      const k=Math.sin(Math.PI*age);
      c.globalAlpha=clamp(k*(night?.26:.49)*(.7+.3*osc(1+a,x)));
      c.fillRect(x+wind*((age-.5)*320+18*osc(.58,y)+air*17),y-age*154+17*osc(.83,b),2+3*b,2+2*b);
    }
    for(const [x,y,range,phase,speed]of this.rain){
      const z=(phase+t*(.82+speed*.47))%1;
      c.globalAlpha=.38*Math.sin(Math.PI*z);c.lineWidth=2.9;c.strokeStyle='#ccdfff';
      const a=x-z*130;
      c.beginPath();c.moveTo(a,y+range*z);c.lineTo(a-7,y+range*z+23);c.stroke();
    }
    for(const event of info.events){
      if(this.planes?.lights.has(event))continue;
      const [k,x,y,h]=event;
      if('fFhl'.includes(k)){
        const f=.74+.2*osc(7.97,x)+.14*osc(4.29,y)+.11*air;
        glow(x,y-h*.38,h*2.15,'#ff9c36',.22*f);
        glow(x+wind*air*h*.029,y-h*.45,h*.56,'#ffd051',.44*f);
        c.globalAlpha=clamp(f*.76);c.fillStyle='#fff4b9';
        c.beginPath();c.ellipse(x,y-.32*h,h*.072,h*.27,.11*osc(6,x)+air*.13,0,6.284);c.fill();
      }else if('vV'.includes(k)){
        for(let i=0;i<5;i++){
          const a=(t*.18+i*.2)%1;
          glow(x+wind*44*a+12*osc(1.1,i),y-h*a,h*(.19+.23*a),'#fff1d9',.096*Math.sin(a*3.14));
        }
      }else if(k==='g')glow(x,y,34,'#fff7d5',.15+.14*osc(2.11,x));
    }
    if(sky||info.stars?.length){
      c.fillStyle='#fffdec';
      for(const [x,y,power]of info.stars){
        const s=3+power*.019;
        c.globalAlpha=clamp(.36+(.39*osc(.86+y*.003,x)+.29*osc(2.68,y))*(this.motionScale??1));
        c.beginPath();c.arc(x,y,s*.49,0,Math.PI*2);c.fill();
        if(c.globalAlpha>.72){
          c.globalAlpha=(c.globalAlpha-.72)*2;
          c.fillRect(x-s*1.4,y-.65,s*2.8,1.3);c.fillRect(x-.65,y-s*1.65,1.3,s*3.3);
        }
      }
      for(const trail of sky?.at(t)||[])train(c,trail,t);
    }
    if(this.shield){
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';
      c.globalAlpha=1;c.drawImage(this.shield.canvas,0,0);
    }
    g.globalCompositeOperation='source-over';
    if(this.planes)this.planes.back(g,img,width,height);
    else g.drawImage(img,0,0,width,height);
    this.water?.draw(g,t,this.motionScale??1,width,height,this.planes?.shore,r);
    g.globalCompositeOperation='lighter';g.drawImage(c.canvas,0,0,width,height);
    this.planes?.draw(g,width,height,this.look,img,r);
    if(this.planes?.lights.size){
      // Only the near lamp pass follows the movable foreground plane.
      c.setTransform(mw/W,0,0,mh/H,0,0);c.globalCompositeOperation='source-over';
      c.clearRect(0,0,W,H);
      for(const [key,x,y,h]of this.planes.lights){
        if('fFhl'.includes(key)){
          const f=.74+.17*osc(7.97,x)+.14*osc(4.29,y)+.11*air;
          glow(x,y-h*.38,h*1.55,'#ffa33e',.21*f);
          glow(x+wind*air*h*.029,y-h*.42,h*.48,'#ffe09c',.46*f);
        }else if(key==='g')glow(x,y,28,'#fff7d5',.13+.1*osc(2.11,x));
        else glow(x+6*osc(.8,x),y-h*.35,h*.42,'#fff1d9',.055+.03*osc(1.23,x));
      }
      const dx=(this.look?.[0]||0)*this.planes.gain*width/W;
      const dy=(this.look?.[1]||0)*this.planes.gain*height/H;
      g.globalCompositeOperation='lighter';g.drawImage(c.canvas,dx,dy,width,height);
      g.globalCompositeOperation='source-over';
    }
  }
  dispose(){
    this.planes?.dispose();
    this.water?.dispose();
    for(const c of [this.paint,this.shield])if(c)c.canvas.width=c.canvas.height=1;
  }
}
