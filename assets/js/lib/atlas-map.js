// A north-up relief map. Coordinates stay in decimal degrees. Relative to
// the 33°N standard parallel latitude is stretched to preserve local shape.
import { h, clamp } from './dom.js';
import { reduced } from './motion.js';
import {raisedGround} from './earth.js';
import { mapLight } from './living/relief.js';
import { icon } from './icons.js';
import { located, sites, nameOf } from './geography.js';
import { RIVERS } from '../content/atlas/rivers.js';

import {pinCamera,yScale as Y} from './map-projection.js';

const RAD=Math.PI/180;
const LAYERS=[
  ['world', -13,6,73,50,40],
  ['east', 12,21,54,44,80],
  ['levant', 28,27,42,37,240],
  ['hills', 34,30,37,34,900],
  ['lake', 35,32,36,33,3600], ['judah',35,31,36,32,3600],
];
const BODIES=[
  ['Mediterranean Sea',24.2,34.1,9,65], ['Mediterranean Sea',31.9,33.7,65,150],
  ['Black Sea',34.6,43.1,10,85], ['Red Sea',37.4,20.6,16,60], ['Dead Sea',35.47,31.43,325,2600],

];
const STREAMS=RIVERS.map(([rank,name,xy])=>{
  const xs=xy.filter((_,i)=>!(i%2)),ys=xy.filter((_,i)=>i%2);
  return {rank,name,xy,w:Math.min(...xs),e:Math.max(...xs),s:Math.min(...ys),n:Math.max(...ys)};
});
const FAMILY='Inter, -apple-system, sans-serif';
const cached=new Map();
function imageAsset(key) {
  if (!cached.has(key)) {
    const i=new Image();
    i.decoding='async';
    i.src=new URL('../../art/atlas/'+key+'.webp',import.meta.url).href;
    cached.set(key,i);
  }
  return cached.get(key);
}
const inside=(a,b)=>a[0]<b[2] && b[0]<a[2] && a[1]<b[3] && b[1]<a[3];
const same=(a,b)=>a?.id===b?.id;
const mid=(a,b)=>(a+b)/2;
function segment(steps,i) {
  if (i<1 || steps[i][4]===false) return [];
  return [sites.get(steps[i-1][0]).point,...(steps[i][4]||[]),sites.get(steps[i][0]).point];
}
export function createRelief(root,{mini=false,onPick,interactive=true,inline=false,relief=false}={}) {
  const canvas=h('canvas.relief-canvas',interactive?{tabindex:0,role:'group','aria-label':'Bible places. Drag or use arrow keys to move. Plus and minus zoom. Press Home to fit. The place and journey lists provide text navigation.'}:{'aria-hidden':'true'});
  const base=h('canvas.relief-base',{'aria-hidden':'true'});
  const light=h('canvas.relief-light',{'aria-hidden':'true'});
  const terrainContext=base.getContext('2d',{alpha:false,willReadFrequently:true});
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  for(const layer of [base,canvas,light])layer.addEventListener('contextrestored',schedule);
  const weather=mapLight(root,base,light,mini);
  const ground=raisedGround(root,base,schedule,mini);
  let raised=relief;
  const tilt=h('button.relief-tilt',{type:'button',title:'View 3D terrain','aria-label':'3D terrain','aria-pressed':String(raised),
    onclick:()=>{raised=!raised;tilt.setAttribute('aria-pressed',String(raised));schedule()}},'3D');
  if(interactive&&!mini)root.append(tilt);
  const scaleLabel=h('span.relief-scale',{'aria-hidden':'true'});
  const compass=h('div.relief-north',{'aria-hidden':'true',html:'<b>N</b><svg viewBox="0 0 32 34"><path fill="#fff9e5" d="M16 1 3 31l13-6 13 6Z"/><path fill="#17303a" d="M16 4v19l10 5Z"/></svg>'});
  const btn=(ic,label,action)=>h('button',{type:'button','aria-label':label,title:label,onclick:action,html:icon(ic)});
  const buttons=h('div.relief-tools',btn('plus','Zoom in',()=>zoom(1.7)),btn('minus','Zoom out',()=>zoom(1/1.7)),btn('target','Fit places',()=>reset()));
  const credit=h('span.relief-credit','OpenBible.info · Natural Earth · NOAA');
  const legend=h('span.relief-legend',{'aria-hidden':'true'},h('i'),'Proposed or debated');
  root.classList.add('relief');
  root.append(base,light,canvas);
  if (interactive) root.append(buttons,scaleLabel,compass,credit,legend);
  else root.classList.add('relief-preview');

  let w=0,hgt=0,ratio=1,lon=35.4,lat=32,k=140,frame=0,animation=null;
  let selected=null,hover=null,marked=[],stops=[],step=0,features=[],focus=null,disposed=false;
  let filter='all',showLabels=true,showTerrain=true,revealLeg=1,inset=0;
  let manual=false,wind=null,pinSet=null,fitPins=null;
  const pinLayer=h('div.relief-pins');
  if(interactive)root.append(pinLayer);
  const images=new Map(),hits=[],pointer=new Map();
  const cancel=()=>{ animation=null; revealLeg=1; };
  const x=val=>w/2+(val-lon)*k;
  const y=val=>(hgt-inset)/2+(lat-val)*k*Y;
  const pos=([u,v])=>[x(u),ground.y(y(v),u,v)];
  const unproject=(px,py)=>[lon+(px-w/2)/k,lat-(ground.flatY(px,py)-(hgt-inset)/2)/(k*Y)];
  const level=()=> Math.min(fitPins?.k??85,85,Math.max(w/86,hgt/44/Y));
  const maxK = 4300;
  function bounds(lon,lat,k) {
    k=clamp(k,level(),maxK);
    const rx=Math.min(43,w/(2*k)),ry=Math.min(22,(hgt-inset)/(2*k*Y));
    if(fitPins){
      return {lon:clamp(lon,Math.min(-13+rx,fitPins.lon),Math.max(73-rx,fitPins.lon)),
        lat:clamp(lat,Math.min(6+ry,fitPins.lat),Math.max(50-ry,fitPins.lat)),k};
    }
    return {lon:clamp(lon,-13+rx,73-rx),lat:clamp(lat,6+ry,50-ry),k};
  }
  function apply(camera) {
    ({lon,lat,k}=bounds(camera.lon,camera.lat,camera.k));
  }
  function schedule() {
    if (!disposed && !frame && w>0 && hgt>0) frame=requestAnimationFrame(draw);
  }
  function move(to,animate=true,leg=false,duration=740) {
    cancel();
    if (!animate || reduced() || (!interactive&&!raised)) apply(to);
    else {
      const target=bounds(to.lon,to.lat,to.k);
      const travel=Math.hypot((target.lon-lon)*Math.min(k,target.k),(target.lat-lat)*Y*Math.min(k,target.k))/Math.max(w,hgt,1);
      animation={start:performance.now(),duration,origin:{lon,lat,k},target,leg,arc:Math.max(1,Math.min(10,travel*.81))};
      revealLeg=leg?0:1;
    }
    schedule();
  }
  function fit(points,{animate=true,limit,leg=false}={}) {
    points=points.filter(Boolean);
    if (!points.length) points=[[26,38.2],[44,29.4]];
    if(pinSet){
      fitPins=pinCamera(points,w,hgt);
      manual=false;
      move(fitPins,animate,false,545);
      return;
    }
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const [a,b,s,n]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
    const padX=Math.min(w*.21,mini?46:clamp(w*.105,48,140));
    const padY=Math.min((hgt-inset)*.24,mini?30:clamp(hgt*.16,68,135));
    const mult=Math.min((w-padX*2)/Math.max(.001,b-a),(hgt-inset-padY*2)/Y/Math.max(.001,n-s));
    const extent=limit || (points.length===1 ? (mini?0.8:1.42) : (mini?.2:.28));
    const cap=Math.min(maxK,Math.max(60,Math.min(w,hgt-inset)/extent));
    move({lon:mid(a,b),lat:mid(s,n),k:Math.min(mult,cap)},animate,leg,leg?1120:680);
    manual=false;
  }
  function reset(animate=true) {
    focus=null;
    const all=stops.length?stops.flatMap((st,i)=>[sites.get(st[0]).point,...segment(stops,i)]):
      [...marked.map(p=>p.point),...features.map(p=>p.point)];
    fit(all,{animate,limit:all.length===1 && marked[0]?.area ? 4 : undefined});
  }
  function zoom(factor,px=w/2,py=(hgt-inset)/2,animate=true) {
    const [u,v]=unproject(px,py);
    const z=clamp((animation && px===w/2 ? animation.target.k:k)*factor,level(),maxK);
    const a=u-(px-w/2)/z,b=v+(ground.flatY(px,py)-(hgt-inset)/2)/(z*Y);
    manual=true;
    move({lon:a,lat:b,k:z},animate,false,260);
  }
  function currentArea() {
    const cy=(hgt-inset)/2,scale=ground.stride;
    const w0=lon-w/(2*k),e=lon+w/(2*k);
    const n=lat+cy/(scale*k*Y),s=lat-(hgt-cy)/(scale*k*Y);
    return {w:w0,s,e,n};
  }
  function terrain(area,ctx) {
    let plates='';
    ctx.fillStyle=pinSet?'#202d35':'#163b51';
    ctx.fillRect(0,-hgt*2,w,hgt*5);
    if(pinSet&&(area.w< -13||area.e>73||area.n>50||area.s<6)){
      ctx.beginPath();
      for(let u=0;u<w+hgt;u+=18){ctx.moveTo(u,0);ctx.lineTo(u-hgt,hgt);}
      ctx.strokeStyle='#fff7d512';ctx.lineWidth=1;ctx.stroke();
    }
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality=animation||pointer.size?'low':'high';
    for (const [id,a,s,b,n,ppd] of LAYERS) {
      if (id!=='world' && (k*ratio<ppd*.32 || !showTerrain)) continue;
      if (b<=area.w || a>=area.e || n<=area.s || s>=area.n) continue;
      let img=images.get(id);
      if (!img) {
        img=imageAsset(id);
        images.set(id,img);
        if (!img.complete) {
          img.addEventListener('load',schedule,{once:true});
          img.addEventListener('error',()=>{cached.delete(id);if (!disposed && id==='world') root.classList.add('relief-offline')},{once:true});
        }
      }
      if (!img.complete || !img.naturalWidth) continue;
      plates+=id+' ';
      const l=Math.max(a,area.w),r=Math.min(b,area.e),top=Math.min(n,area.n),bot=Math.max(s,area.s);
      // Fade only the borders of higher resolution insets. A hard square
      // seam in the terrain can otherwise look like a road or a wall.
      const blend=id==='world'?0:Math.min(.052*(b-a),.052*(n-s),64/k);
      const edge=blend&&(l<a+blend||r>b-blend||top>n-blend||bot<s+blend);
      if(!edge){
        ctx.drawImage(img,(l-a)*ppd,(n-top)*ppd,(r-l)*ppd,(top-bot)*ppd,x(l),y(top),(r-l)*k,(top-bot)*k*Y);
        continue;
      }
      const paint=(left,right,south,north)=>{
        const lo=Math.max(l,left),hi=Math.min(r,right),low=Math.max(bot,south),high=Math.min(top,north);
        if(hi<=lo||high<=low)return;
        const x0=Math.round(x(lo)*ratio)/ratio,x1=Math.round(x(hi)*ratio)/ratio;
        const y0=Math.round(y(high)*ratio)/ratio,y1=Math.round(y(low)*ratio)/ratio;
        if(x0<x1&&y0<y1)ctx.drawImage(img,(lo-a)*ppd,(n-high)*ppd,(hi-lo)*ppd,(high-low)*ppd,x0,y0,x1-x0,y1-y0);
      };
      paint(a+blend,b-blend,s+blend,n-blend);
      const bands=animation||pointer.size?5:12;
      for(let i=0;i<bands;i++){
        const cut=blend*i/bands,inner=blend*(i+1)/bands;
        ctx.globalAlpha=(i+.5)/bands;
        paint(a+cut,b-cut,n-inner,n-cut);
        paint(a+cut,b-cut,s+cut,s+inner);
        paint(a+cut,a+inner,s+inner,n-inner);
        paint(b-inner,b-cut,s+inner,n-inner);
      }
      ctx.globalAlpha=1;
    }
    if (!showTerrain) {
      ctx.fillStyle='rgba(238,237,215,.5)';ctx.fillRect(0,0,w,hgt);
    }
    if(base.dataset.terrain!==plates.trim())base.dataset.terrain=plates.trim();
    weather.changed([lon,lat,k,inset,plates].join('/'),!!animation||pointer.size>0,showTerrain&&!!plates&&!ground.shown);
    ctx.lineJoin=ctx.lineCap='round';
    const rank=k>180?12:k>80?7:k>40?4:2;
    for (const r of STREAMS) {
      if (r.rank>rank || r.e<area.w||r.w>area.e||r.n<area.s||r.s>area.n) continue;
      ctx.lineWidth=clamp(.4+Math.log(k/10)*.38,.55,2.35)*(r.rank===1?1:.58);
      ctx.strokeStyle=r.rank===1?'rgba(27,101,140,.87)':'rgba(44,126,155,.68)';
      ctx.beginPath();
      ctx.moveTo(x(r.xy[0]),y(r.xy[1]));
      for (let i=2;i<r.xy.length-2;i+=2) {
        const u=x(r.xy[i]),v=y(r.xy[i+1]);
        ctx.quadraticCurveTo(u,v,mid(u,x(r.xy[i+2])),mid(v,y(r.xy[i+3])));
      }
      ctx.lineTo(x(r.xy.at(-2)),y(r.xy.at(-1)));
      ctx.stroke();
    }
    if (interactive) {
      const km=clamp(w*.15,52,120)*111.195*Math.cos(lat*RAD)/k;
      const scale=10**Math.floor(Math.log10(km));
      const nice=[5,2,1].find(a=>a*scale<=km)*scale;
      const kmText=(nice>=1?Math.round(nice)+' km':Math.round(nice*1000)+' m');
      if (scaleLabel.textContent!==kmText) scaleLabel.textContent=kmText;
      scaleLabel.style.width=(nice*k/(111.195*Math.cos(lat*RAD)))+'px';
    }
  }
  function circle(u,v,r,fill,edge,line=1) {
    ctx.beginPath();ctx.arc(u,v,r,0,Math.PI*2);
    if (fill) {ctx.fillStyle=fill;ctx.fill();}
    if (edge) {ctx.lineWidth=line;ctx.strokeStyle=edge;ctx.stroke();}
  }
  function path(pts,stroke,width,dash=[]) {
    ctx.beginPath();
    pts.forEach(([u,v])=>ctx.lineTo(u,v));
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function linework() {
    if (stops.length<2) return;
    for (let i=1;i<stops.length;i++) {
      const leg=segment(stops,i);
      const pts=[];
      for(let j=0;j<leg.length;j++){
        if(j&&ground.shown){
          const [a,b]=leg[j-1],[c,d]=leg[j];
          const count=Math.min(100,Math.ceil(Math.hypot(a-c,(d-b)*Y)*k/8));
          for(let n=1;n<count;n++)pts.push(pos([a+(c-a)*n/count,b+(d-b)*n/count]));
        }
        pts.push(pos(leg[j]));
      }
      if (!pts.length) continue;
      const past=i<=step;
      path(pts,past?'#193743':'#fff9ebcf',past?5:3.8);
      path(pts,past?'#f7c45d':'#5d4436',past?2.75:1.95,[6,5]);
      if (i===step && revealLeg<1) {
        const lengths=pts.slice(1).map(([u,v],j)=>Math.hypot(pts[j][0]-u,pts[j][1]-v));
        let at=lengths.reduce((a,b)=>a+b,0)*revealLeg;
        for (let j=0;j<lengths.length;j++) {
          const length=lengths[j];
          if (length>0 && at<=length) {
            const [u,v]=pts[j],[s,t]=pts[j+1];
            circle(u+(s-u)*at/length,v+(t-v)*at/length,5,'#fffce6','#102e3b',2);break;
          }
          at-=length;
        }
      }
    }
  }
  function paintPlaces() {
    hits.length=0;
    const occupied=[];
    if (interactive) occupied.push([w-(mini?66:114),0,w,57],[w-66,0,w,hgt>430?119:55],[w-67,hgt-182,w,hgt],[0,hgt-45,129,hgt],[0,0,164,48],[w-206,hgt-33,w,hgt]);
    const used=new Set(),omit=new Set();
    if(pinSet){
      // DOM buttons use the exact same projection on every frame as the
      // underlying terrain. Reserve their space before laying out place names.
      pinSet.forEach(({place,button})=>{
        const [u,v]=pos(place.point);
        used.add(place.id);omit.add(nameOf(place));
        occupied.push([u-36,v-36,u+36,v+36]);
        button.style.transform='translate3d('+u.toFixed(2)+'px,'+v.toFixed(2)+'px,0) translate(-50%,-50%)';
        button.hidden=u<0||v<0||u>w||v>hgt||!!animation;
      });
    }
    const accepted=[];
    const pins=[];
    function add(p,priority) {
      if (!p?.point || used.has(p.id)||omit.has(nameOf(p))) return;
      used.add(p.id);
      const [u,v]=pos(p.point);
      if (u<-10||u>w+10||v<-10||v>hgt+10) return;
      const hot=same(p,selected), strong=priority || hot;
      const r=hot ? (mini?7:11) : strong ? (mini?5:8) : mini?2.8:3.55;
      const near=accepted.some(a=>Math.hypot(a.u-u,a.v-v)<r+a.r+(strong?1:10));
      if (near && !hot) return;
      const uncertain=p.status==='debated'||p.status==='proposed';
      const card={p,u,v,r,hot,strong,uncertain,lit:same(p,hover)};
      accepted.push(card);
      if (strong) occupied.push([u-r-3,v-r-3,u+r+3,v+r+3]);
      pins.push(card);
    }
    if(!pinSet){
      add(selected,true);
      features.forEach(p=>add(p,true));
      marked.forEach(p=>add(p,true));
    }
    if (filter!=='focus') {
      const candidates=clamp(Math.round((mini?18:52)*(k/48)**1.1),28,located.length);
      for (let j=0;j<candidates;j++) {
        const p=located[j];
        if (filter==='known' && p.status!=='known') continue;
        if (p.area || p.kind==='road') continue;
        if (p.status!=='known' && (pinSet||k<90)) continue;
        add(p,false);
      }
    }
    // The most important name gets the first collision-free slot.
    legend.hidden=!!pinSet||!accepted.some(a=>a.uncertain);
    const maxLabels=clamp(Math.round(w*hgt/11500),mini?3:7,120);
    let labels=0;
    ctx.textBaseline='middle';
    for (const a of accepted) {
      const {p,u,v,r,strong,hot,lit}=a;
      const name=nameOf(p);
      if (!strong && !lit && occupied.some(b=>inside([u-r-2,v-r-2,u+r+2,v+r+2],b))) {a.suppressed=true;continue;}
      if (!showLabels && !hot && !lit) continue;
      if (!strong && !lit && labels>=maxLabels) {a.suppressed=true;continue;}
      const box=hot||lit, size=mini?(hot?12:10.5):hot?15:strong?14:12;
      ctx.font=(strong||lit?'690 ':'570 ')+size+'px '+FAMILY;
      const tw=ctx.measureText(name).width;
      const bw=tw+(box?20:6),bh=size+(box?13:7);
      const gap=r+(strong?7:4);
      const slots=[[u+gap,v-bh/2],[u-gap-bw,v-bh/2],[u-bw/2,v-gap-bh],[u-bw/2,v+gap],
        [u+gap,v-gap-bh],[u-gap-bw,v-gap-bh],[u+gap,v+gap],[u-gap-bw,v+gap]];
      const spot=slots.find(([l,t])=>l>3 && l+bw<w-3 && t>4 && t+bh<hgt-4 && !occupied.some(b=>inside([l-2,t-2,l+bw+2,t+bh+2],b)));
      if (!spot) { if(!strong && !lit)a.suppressed=true;continue; }
      const [l,t]=spot;const hit=[l,t,l+bw,t+bh];
      a.label=hit;occupied.push(hit,[u-r-2,v-r-2,u+r+2,v+r+2]);labels++;
      ctx.textAlign='left';ctx.lineJoin='round';
      if (box) {
        ctx.beginPath();ctx.roundRect(l,t,bw,bh,7);
        ctx.fillStyle=hot?'#0f2d3a':'#fff4d6';ctx.fill();
        ctx.lineWidth=1;ctx.strokeStyle=hot?'#fff3c6':'#284352';ctx.stroke();
      } else {
        ctx.strokeStyle=strong?'#fff8e5':'#fff8e5e6';
        ctx.lineWidth=strong?4.6:3.5;
        ctx.strokeText(name,l+3,t+bh/2+.65);
      }
      ctx.fillStyle=hot?'#ffefbf':strong?'#0f2931':'#30342e';
      ctx.fillText(name,l+(box?10:3),t+bh/2+.65);
    }
    if (!mini && showLabels) {
      for (const [name,a,b,lo,hi] of BODIES) {
        const [u,v]=pos([a,b]);
        if (accepted.some(a=>a.p.name===name)||k<lo||k>hi || u<70||u>w-70||v<20||v>hgt-20) continue;
        ctx.font='italic 500 15px Fraunces, Georgia, serif';
        const bw=ctx.measureText(name).width/2;
        if (occupied.some(r=>inside([u-bw-4,v-11,u+bw+4,v+11],r)))continue;
        ctx.textAlign='center';ctx.fillStyle='rgba(240,249,239,.89)';
        ctx.fillText(name,u,v);
      }
    }
    for (const a of pins.slice().reverse()) {
      if(a.suppressed)continue;
      const {u,v,r,hot,strong,uncertain,lit}=a;
      if (hot) {
        circle(u,v,r+8,'#ffe09c55','#fff6d5bd',1.3);
        circle(u,v,r+3,'#fff4d2','#133542',1.4);
      }
      const fill=hot?'#c6622c':strong?'#873c22':'#1e3d43';
      if (lit) circle(u,v,r+5,'#ffefc4a0');
      circle(u,v,r,uncertain?'#fff6d3':fill,uncertain?fill:'#fff8df',strong?2.2:1.36);
      if (strong) {
        const i=stops.findIndex(s=>s[0]===a.p.id);
        if (i>=0 && !mini) {
          ctx.font='730 '+(hot?12:10)+'px '+FAMILY;ctx.textAlign='center';
          ctx.fillStyle=uncertain?fill:'#fff9eb';
          ctx.fillText(String((hot && stops[step]?.[0]===a.p.id ?step:i)+1),u,v+.5);
        } else if (hot) circle(u,v,3.2,uncertain?fill:'#fff9eb');
      }
    }
    hits.push(...accepted.filter(a=>!a.suppressed));
  }
  let pendingSize=null;
  function draw(now) {
    frame=0;
    if (disposed||!w||!hgt) return;
    if(pendingSize){
      canvas.width=base.width=pendingSize.width;
      canvas.height=base.height=pendingSize.height;
      pendingSize=null;
    }
    if (animation) {
      const {start,duration,origin:a,target:b,arc,leg}=animation;
      const p=reduced()?1:clamp((now-start)/duration,0,1);
      const t=p*p*(3-2*p);
      const z=(a.k**(1-t)*b.k**t)/arc**Math.sin(Math.PI*t);
      apply({lon:a.lon+(b.lon-a.lon)*t,lat:a.lat+(b.lat-a.lat)*t,k:z});
      revealLeg=leg?t:1;
      if (p<1)schedule();else animation=null;
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w+1,hgt+1);
    const cy=(hgt-inset)/2;
    ground.prepare({k,lon,lat,w,h:hgt,cy},raised&&showTerrain&&!pinSet,now);
    const stride=ground.stride;
    terrainContext.setTransform(ratio,0,0,ratio*stride,0,cy*(1-stride)*ratio);
    terrain(currentArea(),terrainContext);
    ground.render(!!animation||pointer.size>0||ground.amount>0&&ground.amount<1);
    linework();paintPlaces();
  }
  function resize() {
    if (disposed) return;
    const r=root.getBoundingClientRect();
    const was=w;
    w=Math.round(r.width);hgt=Math.round(r.height);
    if (!w||!hgt) return;
    ratio=Math.min(window.devicePixelRatio||1,mini?2:2.3,Math.sqrt(6800000/(w*hgt)));
    const width=Math.round(w*ratio),height=Math.round(hgt*ratio);
    // Resizing clears an opaque canvas to black. Commit the new dimensions
    // and draw them in one animation frame, including after a sheet resize.
    if(canvas.width!==width||canvas.height!==height){
      pendingSize={width,height};
    }else pendingSize=null;
    weather.resize(w,hgt);
    if (!was||!manual||pinSet) {
      if (focus) fit(focus.pts,{...focus,animate:false});
      else reset(false);
    }
    apply({lon,lat,k});schedule();
  }
  const ro=new ResizeObserver(resize);
  ro.observe(root);
  document.fonts?.ready.then(schedule);
  function point(e) {const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
  function pick(u,v,slop=7) {
    if(pinSet)return null;
    const label=hits.find(a=>a.label && inside(a.label,[u-1,v-1,u+1,v+1]));
    if (label) return label.p;
    let best=null,bestD=Infinity;
    for (const a of hits) {
      const d=Math.hypot(a.u-u,a.v-v)-a.r;
      if(d<slop&&d<bestD){best=a.p;bestD=d;}
    }
    return best;
  }
  const pinch=()=>{
    const [a,b]=[...pointer.values()];
    if (!a||!b)return null;
    return {u:mid(a[0],b[0]),v:mid(a[1],b[1]),d:Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]))};
  };
  if (interactive) {
    canvas.addEventListener('pointerdown',e=>{
      if (e.button!==0)return;
      cancel();hover=null;
      pointer.set(e.pointerId,point(e));canvas.setPointerCapture(e.pointerId);
      wind=pointer.size===1?{start:point(e),moved:false}:{moved:true};
      canvas.classList.add('moving');schedule();
    });
    canvas.addEventListener('pointermove',e=>{
      const [u,v]=point(e);
      if (!pointer.has(e.pointerId)) {
        if (pointer.size||e.pointerType==='touch'||pinSet)return;
        const next=pick(u,v);
        if(next!==hover){hover=next;canvas.style.cursor=hover?'pointer':'';schedule();}
        return;
      }
      const [u0,v0]=pointer.get(e.pointerId);
      const before=pinch();
      pointer.set(e.pointerId,[u,v]);
      const after=pinch();
      if (before && after) {
        lon-=(after.u-before.u)/k;lat+=(after.v-before.v)/k/Y/ground.pitch;
        zoom(after.d/before.d,after.u,after.v,false);
      } else {
        if (!wind.moved && Math.hypot(u-wind.start[0],v-wind.start[1])>5)wind.moved=true;
        if (!wind.moved)return;
        manual=true;
        apply({lon:lon-(u-u0)/k,lat:lat+(v-v0)/k/Y/ground.pitch,k});
        schedule();
      }
    });
    const release=e=>{
      if (!pointer.has(e.pointerId))return;
      pointer.delete(e.pointerId);
      if (!pointer.size)canvas.classList.remove('moving');
      if (!wind?.moved && e.type==='pointerup') {
        const p=pick(...point(e),e.pointerType==='touch'?16:8);
        if(p)onPick?.(p);
      }
      if(!pointer.size)wind=null;
      schedule();
    };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,release);
    canvas.addEventListener('pointerleave',()=>{if(hover){hover=null;canvas.style.cursor='';schedule();}});
    canvas.addEventListener('dblclick',e=>{if(!pick(...point(e)))zoom(2,...point(e));});
    canvas.addEventListener('wheel',e=>{
      if ((inline || innerWidth<850) && !(e.ctrlKey||e.metaKey||document.activeElement===canvas))return;
      e.preventDefault();
      const mult=e.deltaMode===1?14:e.deltaMode===2?hgt:1;
      zoom(Math.exp(-clamp(mult*e.deltaY*(e.ctrlKey?.009:.003),-.55,.55)),...point(e),false);
    },{passive:false});
    canvas.addEventListener('keydown',e=>{
      if (e.ctrlKey || e.metaKey || e.altKey)return;
      const delta={ArrowDown:[0,-1],ArrowUp:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if (delta) {
        const n=(e.shiftKey?180:72)/k;manual=true;
        move({lon:lon+delta[0]*n,lat:lat+delta[1]*n/Y,k},true,false,140);
      } else if (e.key==='Home'||e.key==='0') reset();
      else if (e.key==='+'||e.key==='=') zoom(1.66);
      else if (e.key==='-') zoom(1/1.66);
      else return;
      e.preventDefault();e.stopPropagation();
    });
  }
  return {
    configure({places=[],selection=null,journey=null,index=0,alternatives=[],mode='all',view=null,animate=true,pins=null}={}) {
      pinSet=pins;fitPins=null;tilt.hidden=!!pins;
      if(pins)for(const {button} of pins)button.hidden=true;
      pinLayer.replaceChildren(...(pins||[]).map(p=>p.button));
      root.classList.toggle('quiz-in-view',!!pinSet);
      selected=selection;marked=places;features=alternatives;stops=journey?.stops||[];
      step=index;filter=mode;focus=view;manual=false;hover=null;
      if (!w)resize();
      if (view) fit(view.pts,{animate,limit:view.limit});else reset(animate);
    },
    select(p,points,limit) {
      selected=p;focus={pts:points||[p.point],limit};fit(focus.pts,{limit});
    },
    go(i,{overview=false}={}) {
      if (!stops[i])return;
      step=i;selected=sites.get(stops[i][0]);
      if (overview) {focus=null;reset();return;}
      const pts=segment(stops,i);
      if (!pts.length)pts.push(selected.point);
      if (pts.length===1 && stops[i+1] && i===0)pts.push(sites.get(stops[i+1][0]).point);
      const limit=pts.every(([x,y])=>x===pts[0][0] && y===pts[0][1]) ? (selected.area?3:1.1) : .18;
      focus={pts,limit};
      fit(pts,{leg:true,limit});
    },
    setFilter(mode){filter=mode;schedule();},
    toggleLabels(v){showLabels=v;schedule();},
    toggleTerrain(v){showTerrain=v;schedule();},
    home(){focus=null;reset();},
    zoom,resize,
    get visible(){return hits.map(h=>h.p);},
    get camera(){return {lon,lat,k};},
    destroy(){
      disposed=true;ro.disconnect();
      for(const layer of [base,canvas,light])layer.removeEventListener('contextrestored',schedule);
      weather.destroy();ground.close();cancelAnimationFrame(frame);
      for (const img of images.values()) img.removeEventListener('load',schedule);
      root.replaceChildren();pointer.clear();images.clear();
    },
  };
}
