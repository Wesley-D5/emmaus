import {primeGeometry,opening,transferSky} from './editions.js';
import {decodeDepth} from './depth.js';
import {hasHull} from './waterlines.js';
import {getRig} from '../art-motion.js';

// Material slots for the renderer. One original painting, one set of
// joints and silhouettes. No frame sequences, video decoders, or time resets.
export const W=1942,H=809;
const clampByte=x=>Math.min(255,Math.max(0,x));
export const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
export const ease=(a,b,v)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x)};

export const materials=['branch','stem','flower','cloth','sail','meadow','bee','bird'];
export const mw=480,mh=208;

async function inflate(encoded) {
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Response(stream).arrayBuffer();
}

async function openShape({id,detail},signal){
  const bytes=await inflate(detail);
  signal?.throwIfAborted();
  const header=new DataView(bytes).getUint32(0,true);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,header)));
  if(meta.width!==W||meta.height!==H||id!==meta.id)throw new Error('The motion map belongs to another scene.');
  let ptr=4+header;
  function take(n,T=Uint8Array){const a=new T(bytes,ptr,n);ptr+=n;return a}
  meta.controls=take(W*H*2);
  meta.rays=take(W*H*2,Int8Array);
  meta.under=take(W*H);
  for(const p of meta.pieces)p.shape=take(p.box[2]*p.box[3]);
  if(ptr!==bytes.byteLength)throw new Error('Invalid motion map');
  return meta;
}

async function detailed(info,img,signal){
  const m=await openShape(info,signal);
  const id=m.id;
  if(img.naturalWidth!==W||img.naturalHeight!==H)throw Error('Original not available');
  signal?.throwIfAborted();
  const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
  const g=sheet.getContext('2d',{willReadFrequently:true,alpha:false});
  g.drawImage(img,0,0);
  const original=g.getImageData(0,0,W,H).data;
  sheet.width=sheet.height=1;
  const plate=new Uint8Array(original);
  const cover=m.under;
  // Only the surfaces that can uncover a strip behind them have projection
  // coordinates. The rest of the scene remains registered to the original.
  const rays=m.rays;
  for(let k=0;k<cover.length;k++){
    if(!cover[k])continue;
    const dx=rays[k*2],dy=rays[k*2+1];
    if(!dx&&!dy)continue;
    const j=k+dx+dy*W;
    const u=k*4;
    const z=j*4;
    const nearX=j%W<W-2&&!cover[j+1]?z+4:z;
    const nearY=j<W*(H-2)&&!cover[j+W]?z+4*W:z;
    const prevX=j%W>1&&!cover[j-1]?z-4:z;
    const prevY=j>W&&!cover[j-W]?z-4*W:z;
    for(let c=0;c<3;c++){
      const sample=(original[z+c]*4+original[nearX+c]+original[nearY+c]+original[prevX+c]+original[prevY+c])*.125;
      plate[u+c]=Math.round(original[u+c]+(sample-original[u+c])*(cover[k]/255));
    }
  }
  m.rays=null;
  // Reconstruct only newly visible background inside gaps. Small diffusion
  // steps remove seams where two sides of an occlusion meet.
  const repair=new Uint32Array(W*H);let count=0;
  for(let i=W+1;i<cover.length-W-1;i++){
    if(cover[i]&&i%W>0&&i%W<W-1)repair[count++]=i*4;
  }
  for(let pass=0;pass<4;pass++)for(let n=0;n<count;n++){
    const k=repair[(pass%2)?count-n-1:n];
    for(let c=k;c<k+3;c++)plate[c]=(4+4*plate[c]+plate[c-4]+plate[c+4]+plate[c-W*4]+plate[c+W*4])>>3;
  }
  m.under=null;
  const atlas=new Uint8Array(4*m.aw*m.ah);
  for(const p of m.pieces){
    const [x,y,w,h,tx,ty]=p.box;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const a=p.shape[j*w+i];if(!a)continue;
      const k=((j+y)*W+x+i)*4,z=((j+ty)*m.aw+tx+i)*4;
      // Premultiplied, background-corrected fringe color. Linear filtering
      // must never pull in a second copy of a bright sky or a dark outline.
      const remaining=1-a/255;
      for(let c=0;c<3;c++){
        const value=original[k+c]-plate[k+c]*remaining;
        atlas[z+c]=Math.min(a,Math.round(clampByte(value)));
      }
      atlas[z+3]=a;
    }
    p.shape=null;
  }
  return {id,art:img,plate,atlas,controls:m.controls,pieces:m.pieces,aw:m.aw,ah:m.ah};
}

// Two chamfer sweeps. Distances are thirds of a mask cell and remain
// bounded so even a large uninterrupted silhouette stays inexpensive.
function distances(labels,mode,rays){
  const n=mw*mh,d=new Uint8Array(n);
  for(let k=0;k<n;k++){
    const a=labels[k];
    const start=mode===0?a===1||a===5:mode===1?a!==3&&a!==4:a<8&&a!==1&&a!==5;
    d[k]=start?0:220;
    if(rays)rays[k]=k;
  }
  function nearer(k,q,step){
    if(d[q]+step>=d[k])return;
    d[k]=d[q]+step;
    if(rays)rays[k]=rays[q];
  }
  for(let i=0;i<n;i++){
    if(!d[i])continue;
    const x=i%mw;
    if(x)nearer(i,i-1,3);
    if(i<mw)continue;
    nearer(i,i-mw,3);
    if(x)nearer(i,i-mw-1,4);
    if(x!==mw-1)nearer(i,i-mw+1,4);
  }
  for(let i=n-1;i>=0;i--){
    if(!d[i])continue;
    const x=i%mw;
    if(x!==mw-1)nearer(i,i+1,3);
    if(i>=n-mw)continue;
    nearer(i,i+mw,3);
    if(x)nearer(i,i+mw-1,4);
    if(x!==mw-1)nearer(i,i+mw+1,4);
  }
  return d;
}
export async function materialMap(info){
  const {mask,v,parts}=info;
  const ids=new Uint8Array(await inflate(mask));
  if(v!==1||ids.length!==mw*mh||parts.length>64)throw Error('Unknown motion format');
  return ids;
}
// Wakes are lighting and displacement inside the water surface.
// Locate each source on the wet side of a shore or point of impact.
export function surfaceWakes(info){
  if(hasHull(info?.id))return [0,0,0,0];
  const specified={
    'psa-36':[1253,605,1212,602], 'pro-20':[1381,569,1363,567],
    'pro-4':[1027,525,1034,531], 'psa-42':[1033,605,1017,608],
    'zec-13':[1368,518,1336,518], 'jos-3':[1498,647,1579,641],
    'base-thirst':[1161,626,1139,624],
    '1ch-11':[1313,736,1350,729],'2sa-23':[1464,697,1467,694]
  }[info?.id];
  if(specified)return specified;
  const list=[];
  for(const a of info?.streams||[]){
    if(a.at(-2)>150)list.push([a.at(-3)*W/648,a.at(-2)*H/270]);
  }
  for(const [id,x,y,h] of info?.events||[]){
    if(id==='p'||id==='D')list.push([x,id==='p'?y:y+h]);
  }
  if(!list.length)return [0,0,0,0];
  list.sort((a,b)=>b[1]-a[1]);
  return [...list[0],...(list[1]||list[0])];
}

export function panels(info){
  return info.parts.map(([kind,x,y,w,h,a,b,c,d,amplitude,fringe,twigs])=>({
    material:materials[kind],box:[x,y,w,h,x,y],axis:[a,b,c,d],amplitude,fringe,twigs
  }));
}
// The two channels reserved for a lifting leaf's reveal coordinates
// are free inside a cascade. Encode distance across the jet and the
// direction downstream. The same guides drive the 2D renderer.
export function flowFrame(streams,i){
  const x=(i%mw+.5)*648/mw,y=((i/mw|0)+.5)*270/mh;
  let best=Infinity,across=0,tangent=0;
  for(const line of streams||[]){
    for(let j=0;j+5<line.length;j+=3){
      const v=line[j+4]-line[j+1],t=(y-line[j+1])/v;
      if(t<0||t>=1)continue;
      const dx=line[j+3]-line[j];
      const d=x-line[j]-dx*t;
      const w=line[j+2]+(line[j+5]-line[j+2])*t;
      if(Math.abs(d)/w>=best)continue;
      across=d;best=Math.abs(d)/w;tangent=dx/v;
    }
  }
  return [across,tangent/Math.hypot(1,tangent)];
}
export function surfacesFromMap(info,img,ids,preview=false){
  const n=mw*mh;
  const controls=new Uint8Array(n*4),fiber=new Uint8Array(n*4);
  const bones=distances(ids,0),shore=info.sea?distances(ids,1):null;
  const rays=new Uint32Array(n),edge=distances(ids,2,rays);
  for(let i=0;i<n;i++){
    const k=i*4,id=ids[i];
    const free=ease(1.2,17,bones[i]);
    controls[k]=id===3?Math.round(255*free*ease(1,11,shore?.[i]||0)):0;
    controls[k+1]=id===2?0:255;
    controls[k+2]=id===1?255:0;
    controls[k+3]=id===4?Math.round(255*free):0;
    fiber[k]=id>=8?id:0;
    const x=i%mw,y=Math.floor(i/mw);
    const frame=ease(0,5,Math.min(x,mw-1-x,y,mh-1-y));
    // A painted panel can end in the middle of a continuous fold or
    // leaf. Relax the last few pixels into the adjacent surface. Retain
    // some travel on fine stems, which may be only two cells across.
    const tip=id>=8?(.31+.69*ease(1,12,edge[i])):.28;
    fiber[k+1]=Math.round(255*free*frame*tip);
    let dx=0,dy=0;
    if(id>=8&&edge[i]<=12&&free>.05){
      const q=rays[i];
      dx=q%mw-x;dy=Math.floor(q/mw)-y;
    }
    if(id===4){
      const [d,t]=flowFrame(info.streams,i);
      dx=Math.round(clamp(d*2,-126,126));dy=Math.round(t*125);
    }
    fiber[k+2]=128+dx;
    fiber[k+3]=128+dy;
  }
  return {id:info.id,info,preview,falling:ids.includes(4),art:img,controls,fiber,pieces:panels(info),aw:W,ah:H};
}
async function distancesForCamera(info,preview){
  if(preview||!info.camera)return null;
  try{return decodeDepth(new Uint8Array(await inflate(info.camera)))}
  catch{return null}
}
// The portrait edition owns its coverage and its lamps. A former lantern
// in a traveller's hand must not keep burning in an empty landscape.
export function quietRig(info,quiet){
  if(!quiet)return info;
  return {...info,events:info.events.filter((_,i)=>!quiet.skip?.includes(i)),
    camera:null,detail:null,streams:quiet.noWater?[]:info.streams,
    sea:quiet.noWater?null:info.sea};
}
export async function surfaces(key,img,signal,preview=false,quiet){
  const enhanced=!preview&&(quiet||primeGeometry(key));
  const detail=!enhanced&&!preview&&img.naturalWidth===W;
  let info;
  try{info=await getRig(key,detail,preview)}
  catch(e){
    signal?.throwIfAborted();
    if(!detail)throw e;
    info=await getRig(key);
  }
  signal?.throwIfAborted();
  info=quietRig(info,quiet);
  if(info.detail){
    try{
      const [shape,camera]=await Promise.all([detailed(info,img,signal),distancesForCamera(info,preview)]);
      signal?.throwIfAborted();
      shape.camera=camera;
      return shape;
    }catch(e){signal?.throwIfAborted();info=await getRig(key)}
  }
  const [ids,camera]=await Promise.all([materialMap(info),distancesForCamera(info,preview)]);
  signal?.throwIfAborted();
  const shape=surfacesFromMap(info,img,ids,preview);
  if(enhanced){
    const cut=await opening(key,info,signal,quiet).catch(()=>null);
    signal?.throwIfAborted();
    if(cut){transferSky(cut,shape.controls);shape.cut=cut}
    else if(quiet)throw Error('Missing portrait geometry');
  }
  shape.camera=camera;
  return shape;
}

// A flame’s tip often lies on sky. Sample across the wick and its seat
// once when the chapter loads. Only select whole planes, no depth warp.
export function emitterPlane(cut,x,y){
 if(!cut)return 0;
 let mass=0;
 for(const dy of [0,3,6,10,14])for(const dx of [-6,-3,0,3,6]){
   const i=Math.max(0,Math.min(1941,Math.round(x+dx)));
   const j=Math.max(0,Math.min(808,Math.round(y+dy)));
   mass+=cut.field[4*(j*1942+i)+2];
 }
 return mass>=255*10?Math.max(.08,Math.min(.39,cut.meta.gain)):0;
}
