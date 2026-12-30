// A turn around one geographic coordinate. All ridgelines are sampled from
// the Atlas height fields. Only the lighting and the sky are illustrative.
import {h,clamp} from './dom.js';
import {iconEl} from './icons.js';
import {reduced} from './motion.js';
import {highlands} from './earth.js';

const mix=(a,b,t)=>a+(b-a)*t;
const norm=a=>clamp(a,0,1);
const dirs=['north','east','south','west'];
const tau=2*Math.PI;
// Sample columns in the camera plane from the far ridge toward the observer.
// The forward projection fills the vertical faces even on very steep slopes.
export function drawRidge(canvas,data,angle=0,quick=false){
  const {at,base,width,exaggeration,point}=data;
  const W=quick?320:960,H=Math.round(W*.435),s=Math.sin(angle),c=Math.cos(angle);
  if(canvas.width!==W){canvas.width=W;canvas.height=H}
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const raster=ctx.createImageData(W,H),px=raster.data;
  const sun=.5+.60*Math.cos(angle)-.17*Math.sin(angle),sky=.17;
  const dawn=norm(.45+.67*Math.sin(angle));
  let seed=(Math.round(10000*point[0])+3*Math.round(10000*point[1]))|0;
  const noise=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed&65535)/65535-.5};
  const flare=new Float32Array(W);
  for(let x=0;x<W;x++)flare[x]=Math.exp(-17*(x/W-sun)**2);
  for(let y=0;y<H;y++){
    const v=y/H,t=norm(v/.37),rim=Math.exp(-29*(v-.185)**2);
    for(let x=0;x<W;x++){
      const i=(x+y*W)*4;
      const dist=(x/W-sun)**2+(.435*(v-sky))**2;
      const a=flare[x]*rim,k=dawn*(dist<.00014?154:75*Math.exp(-625*dist));
      const grain=quick?0:noise()*3;
      px[i]=124+t*123+a*70+k+grain;
      px[i+1]=167+t*47+a*21+k+grain;
      px[i+2]=193-t*16-a*27+k+grain;
      px[i+3]=255;
    }
  }
  const last=new Int32Array(W).fill(H);
  const heights=new Float32Array(W+1);
  const forward=new Float32Array(W);
  const distance=quick?171:440;
  const lightX=-.81*Math.cos(angle),lightY=-.68*Math.sin(angle);
  const zScale=exaggeration/(width*1000);
  for(let j=0;j<distance;j++){
    const fraction=1-j/(distance-1);
    const r=.128+2.04*fraction*fraction;
    const d=(r-.88)*width,step=r*width/(W*.88);
    const ox=d*s-W*.5*step*c,oy=d*c+W*.5*step*s;
    const slope=Math.max(.00001,2.04*(2*fraction+1/(distance-1))/(distance-1)*width);
    const density=norm((r-.28)/2.08);
    const haze=1-Math.exp(-1.35*density*density);
    const camera=r*.435/.88;
    for(let x=0;x<=W;x++)heights[x]=at(ox+x*step*c,oy-x*step*s);
    for(let x=0;x<W;x++){
      const z=heights[x],back=forward[x];
      forward[x]=z;
      const rise=(z-base)*zScale;
      const y=Math.round((.188+(.155-rise)/camera)*H);
      const end=y+1,start=last[x];
      last[x]=y;
      if(start>=end||end<0||start>=H)continue;
      const u=heights[x+1]-z;
      const v=j?back-z:0;
      const dx=u/(1000*step)*exaggeration,dy=v/(1000*slope)*exaggeration-dx*(x/W-.5)/.88;
      const steep=1/Math.sqrt(.64+dx*dx+dy*dy);
      const light=norm((.285+lightX*dx+lightY*dy)*steep);
      const ground=norm(.56+rise*4.8);
      const nearest=norm(.9-r);
      const tint=flare[x],warm=tint*.5+.35;
      const hill=light*(1-.38*nearest);
      const altitude=norm(z/2800);
      const gold=ground*(.73+.27*warm);
      const water=(Math.abs(z)<.2||Math.abs(z+434)<.2||Math.abs(z+212)<.3)&&Math.abs(u)<.12&&Math.abs(v)<.12;
      const red=water?37+tint*75:25+gold*30+hill*(132+gold*87)+altitude*14;
      const green=water?100+tint*57:53+gold*18+hill*(119+gold*31)+altitude*17;
      const blue=water?123+tint*21:66+hill*(55+gold*22)+altitude*28;
      const rr=mix(red-30*nearest,219+27*tint,haze);
      const gg=mix(green-33*nearest,181+18*tint,haze);
      const bb=mix(blue-25*nearest,165+10*tint,haze);
      for(let a=Math.max(0,start);a<Math.min(H,end);a++){
        const key=4*(x+a*W);
        const dusk=norm(a/H-.77)*.95;
        const grain=quick?0:noise()*(water?10:8);
        const flash=water?Math.max(0,Math.cos(.425*a+noise()*2))**5*tint**8*71:0;
        px[key]=rr*(1-dusk)+grain+flash;
        px[key+1]=gg*(1-dusk)+grain+flash*.82;
        px[key+2]=bb*(1-dusk)+grain+flash*.59;
        px[key+3]=255;
      }
    }
  }
  ctx.putImageData(raster,0,0);
}

export function vista(p){
  const face=h('canvas',{'aria-hidden':'true'});
  const bearing=h('span'),note=h('p.geo-measure');
  const title=h('span.geo-vista-title',iconEl('mountain'),bearing);
  const rotate=h('button',{type:'button','aria-label':'Turn the terrain view clockwise',title:'Turn the terrain view clockwise'},iconEl('refresh'));
  const card=h('figure.geo-vista',{hidden:true},h('div.geo-window',face,title,rotate),note);
  let turns=0,rot=0,frame=0;
  highlands(p.point,p.area&&p.kind!=='settlement').then(data=>{
    if(!data||!card.isConnected)return;
    function update(){
      bearing.textContent='Facing '+dirs[turns%4];
      const km=data.width.toFixed(0);
      face.setAttribute('role','img');
      face.removeAttribute('aria-hidden');
      face.setAttribute('aria-label','Terrain around '+p.name+', looking '+dirs[turns%4]);
      note.textContent='Modern relief · '+km+' km across at center · heights ×'+data.exaggeration.toFixed(1);
    }
    function turn(){
      cancelAnimationFrame(frame);
      const from=rot,to=++turns*tau/4,start=performance.now();
      update();
      function render(now){
        if(!card.isConnected)return;
        const t=reduced()?1:norm((now-start)/780);
        rot=mix(from,to,t*t*(3-2*t));
        drawRidge(face,data,rot,t<1);
        if(t<1)frame=requestAnimationFrame(render);
        else card.removeAttribute('data-moving');
      }
      card.dataset.moving='';
      frame=requestAnimationFrame(render);
    }
    rotate.onclick=turn;
    face.addEventListener('contextrestored',()=>drawRidge(face,data,rot));
    update();drawRidge(face,data);card.hidden=false;
  }).catch(()=>{card.hidden=true});
  return card;
}
