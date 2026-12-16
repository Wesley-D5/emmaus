// Water is identified on the actual visible terrain after projection,
// including every zoom level and the blended edges of regional insets.
// The interactive layer above remains still, pixel for pixel.
import {reduced} from '../motion.js';
import {subscribe} from '../store.js';
import {stream} from './weather.js';

export function mapLight(root,base,light,mini){
  const ctx=light.getContext('2d');
  const sample=document.createElement('canvas');
  const test=sample.getContext('2d',{willReadFrequently:true});
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,ratio=1,version='',ready=false,timer=0,raf=0,last=0;
  let visible=false,dead=false,interacting=false,phase=0;
  let ripples=[],shadows=[];
  const allowed=()=>!dead&&visible&&ready&&!interacting&&!reduced()&&!document.hidden;
  function sampleSea(){
    timer=0;
    if(!allowed())return;
    try{
      const sw=sample.width=Math.ceil(w*.42);
      const sh=sample.height=Math.ceil(h*.42);
      test.drawImage(base,0,0,sw,sh);
      const colors=test.getImageData(0,0,sw,sh).data;
      function sea(x,y){
        const i=4*(y*sw+x),r=colors[i],g=colors[i+1],b=colors[i+2];
        return g>r+29&&b>r+38&&b>g-6&&g>58;
      }
      const rand=stream(24681357);
      ripples=[];shadows=[];
      const n=Math.min(1620,Math.ceil(w*h/497));
      for(let j=0;j<n;j++){
        const x=rand()*w,y=rand()*h;
        const col=Math.floor(x*sw/w),row=Math.floor(y*sh/h);
        if(col<5||col>=sw-5||row<2||row>=sh-2||!sea(col,row))continue;
        if(!sea(col-4,row)||!sea(col+4,row)||!sea(col,row-1)||!sea(col,row+1))continue;
        const length=1.7+rand()*4.6;
        ripples.push([x,y,length,rand()*6.28,1.71+rand()*1.51,.84+rand()*.97]);
      }
      for(let j=0;j<(mini?5:12);j++){
        const r=(.123+rand()*.286)*Math.min(w,h);
        shadows.push([rand(),rand(),r,55+rand()*91,rand()*6.28]);
      }
      // Only the compact sources are retained while the view is still.
      sample.width=sample.height=1;
      light.dataset.water=String(ripples.length);
      light.dataset.motion='playing';
      last=0;
      raf=requestAnimationFrame(draw);
    }catch{stop()}
  }
  function draw(now){
    raf=0;
    if(!allowed()){stop();return}
    if(!last||now-last>=(mini?98:57)){
      phase+=last?Math.min(.149,(now-last)/1000):0;
      const t=phase;
      last=now;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,w+1,h+1);
      for(const [u,v,r,period,a]of shadows){
        // A moving cloud casts a softly varying shadow on hills and sea.
        const x=((u+t/period)%1)*(w+r*2)-r;
        const y=h*v+Math.sin(a+t*.123)*r*.31;
        const shade=ctx.createRadialGradient(x,y,0,x,y,r);
        shade.addColorStop(0,'rgba(25,43,66,.082)');
        shade.addColorStop(.46,'rgba(25,43,66,.049)');
        shade.addColorStop(1,'rgba(25,43,66,0)');
        ctx.fillStyle=shade;
        ctx.fillRect(x-r,y-r,2*r,2*r);
      }
      ctx.lineCap='round';ctx.strokeStyle='#ebf5da';
      for(const [x,y,width,a,f,s]of ripples){
        const front=Math.sin(x*.047+y*.084-1.66*t+Math.sin(y*.03+t*.67));
        const glint=.5+.31*Math.sin(t*f+a)+.19*front;
        if(glint<.43)continue;
        const u=x+2.43*Math.sin(t*s+a),v=y+.82*Math.sin(t*1.9+a);
        const span=width*(.45+.55*glint);
        ctx.lineWidth=1.06;
        ctx.globalAlpha=glint**3*.43;
        ctx.beginPath();
        ctx.moveTo(u-span,v);
        ctx.quadraticCurveTo(u,v+.85*front,u+span,v-.33);
        ctx.stroke();
        if(glint>.71){
          ctx.globalAlpha*=.47;
          ctx.beginPath();ctx.moveTo(u-span*.36,v+2.42);ctx.lineTo(u+span*.6,v+2.6);ctx.stroke();
        }
      }
      ctx.globalAlpha=1;
    }
    raf=requestAnimationFrame(draw);
  }
  function stop(){
    cancelAnimationFrame(raf);raf=0;
    clearTimeout(timer);timer=0;
    if(light.dataset.motion==='playing'){
      ctx.resetTransform();ctx.clearRect(0,0,light.width,light.height);
    }
    light.dataset.motion='still';
  }
  function refresh(){
    stop();
    if(allowed())timer=setTimeout(sampleSea,105);
  }
  const io=new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    refresh();
  });
  io.observe(root);
  const unsubscribe=subscribe('settings',k=>{if(k==='reduceMotion')refresh()});
  document.addEventListener('visibilitychange',refresh);
  mq.addEventListener?.('change',refresh);
  return {
    resize(width,height){
      w=width;h=height;
      ratio=Math.min(devicePixelRatio||1,1.66,Math.sqrt((mini?280000:1350000)/(w*h)));
      light.width=Math.ceil(w*ratio);light.height=Math.ceil(h*ratio);
      version='';ready=false;stop();
    },
    changed(key,moving,terrain){
      if(key===version&&moving===interacting&&ready===terrain)return;
      version=key;interacting=moving;ready=terrain;refresh();
    },
    destroy(){
      dead=true;stop();io.disconnect();unsubscribe();
      mq.removeEventListener?.('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
      light.width=light.height=1;
    }
  };
}
