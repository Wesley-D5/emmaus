// One painting, one pixel grid. Zooming only increases the density up to
// that of the decoded print. Keep a small apron outside the visible frame
// so that camera panning never reveals a blank strip at a tile boundary.
const bound=(n,a,b)=>Math.max(a,Math.min(n,b));
const bucket=n=>Math.ceil(n/128)*128;
function clip(length,start,visible,margin){
  const a=bound(Math.floor(start),0,length),b=bound(Math.ceil(start+visible),0,length);
  const span=Math.min(length,bucket(b-a+2*margin));
  const off=bound(Math.round(((a+b-span)*.5)/32)*32,0,length-span);
  return [off,span];
}
export function raster(width,ratio,source,dpr,focus,limit=8192){
  const {x=0,y=0,w=0,h=0,zoom=1}=focus||{};
  const z=width*zoom;
  // At fit, measure the screen. On first enlargement reserve detail in
  // stable steps so a pinch does not reallocate the GPU on every event.
  const full=Math.max(1,Math.min(limit,source,bucket(z*bound(dpr,1,3.5))));
  const tall=Math.max(1,Math.round(full/ratio));
  const entire={x:0,y:0,w:full,h:tall,full,tall,cut:false};
  if(!focus||zoom<=1.12||!w||!h||!z)return entire;
  const sx=full/z,sy=tall/(focus.height*zoom);
  const mx=Math.min(380,Math.ceil(Math.max(67,w*.15)*sx));
  const my=Math.min(294,Math.ceil(Math.max(47,h*.13)*sy));
  const [left,cw]=clip(full,-x*sx,w*sx,mx);
  const [top,ch]=clip(tall,-y*sy,h*sy,my);
  if(cw===full&&ch===tall)return entire;
  return {x:left,y:top,w:cw,h:ch,full,tall,cut:true};
}
export function alignCrop(canvas,tile){
  if(!tile.cut)return;
  const style=canvas.style;
  style.left=(tile.x/tile.full*100)+'%';
  style.top=(tile.y/tile.tall*100)+'%';
  style.width=(tile.w/tile.full*100)+'%';
  style.height=(tile.h/tile.tall*100)+'%';
  style.objectFit='fill';
}
export const sameCrop=(a,b)=>a&&b&&a.full===b.full&&a.tall===b.tall&&a.w===b.w&&a.h===b.h&&a.x===b.x&&a.y===b.y;
