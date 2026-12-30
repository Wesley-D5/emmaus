// Software camera for devices without WebGL. All material boundaries stay
// registered to the source. Colour comes directly from the sharpest print
// available. The mask is never used as a low-resolution replacement photo.
import {opening} from './editions.js';
import {W,H,mw,mh,clamp,emitterPlane} from './surfaces.js';

function sheet(w=W,h=H,read=false){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:read});
  if(!g)throw Error('No compositing surface');
  return g;
}
export async function canvasPlanes(key,info,img,signal,quiet){
  const cut=await opening(key,info,signal,quiet);
  if(!cut)return;
  const {field,meta,hidden}=cut;
  try{
    const base=sheet(W,H,true),cover=sheet(W,H,true),front=sheet(1,1);
    const surface=new Uint8Array(mw*mh);
    const alpha=cover.createImageData(W,H),a=alpha.data;
    base.drawImage(img,0,0,W,H);
    // Keep the filled plate only where a moving silhouette can reveal it.
    cover.drawImage(hidden,0,0,W,H);
    const hiddenData=cover.getImageData(0,0,W,H);
    const matte=sheet();
    let hasWater=false;
    for(let i=0;i<a.length;i+=4){
      const opacity=field[i+2];
      a[i+3]=opacity;
      hiddenData.data[i+3]=Math.min(255,opacity*7);
      hasWater||=!!(field[i]+field[i+3]);
    }
    matte.putImageData(alpha,0,0);
    cover.putImageData(hiddenData,0,0);
    base.drawImage(cover.canvas,0,0);
    let shoreline=null;
    if(hasWater){
      shoreline=sheet();
      for(let i=0;i<a.length;i+=4)a[i+3]=Math.max(field[i],field[i+3]);
      shoreline.putImageData(alpha,0,0);
      for(let y=0,j=0;y<mh;y++)for(let x=0;x<mw;x++,j++){
        let lake=0,jet=0;
        for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++){
          const k=4*(Math.floor((y+(dy+.5)/4)*H/mh)*W+Math.floor((x+(dx+.5)/4)*W/mw));
          lake+=field[k];jet+=field[k+3];
        }
        if(lake+jet>=470)surface[j]=jet>lake?4:3;
      }
    }
    const gain=clamp(meta.gain,.08,.39);
    let prior='',photo=null;
    return {
      background:base.canvas,surface,shore:shoreline?.canvas,
      lights:new Set(info.events.filter(([k,x,y])=>'fFhlgVv'.includes(k)&&emitterPlane(cut,x,y))),
      gain,
      back(g,art,w,h){
        g.drawImage(art,0,0,w,h);
        g.drawImage(cover.canvas,0,0,w,h);
      },
      draw(g,w,h,look,art,crop){
        const x=(look?.[0]||0)*gain*w/W,y=(look?.[1]||0)*gain*h/H;
        const ix=crop?.x||0,iy=crop?.y||0;
        const padX=Math.ceil(w*.024),padY=Math.ceil(h*.025);
        const left=Math.max(0,ix-padX),top=Math.max(0,iy-padY);
        const width=Math.min(w,ix+g.canvas.width+padX)-left;
        const height=Math.min(h,iy+g.canvas.height+padY)-top;
        // Keep only the visible crop plus a little camera travel. A phone
        // never needs two additional 11-megapixel colour buffers for a pinch.
        const at=[left,top,width,height,w,h].join('/');
        if(prior!==at||photo!==art){
          if(width!==front.canvas.width)front.canvas.width=width;
          if(height!==front.canvas.height)front.canvas.height=height;
          front.globalCompositeOperation='copy';
          front.drawImage(art,-left,-top,w,h);
          front.globalCompositeOperation='destination-in';
          front.drawImage(matte.canvas,-left,-top,w,h);
          photo=art;prior=at;
        }
        g.globalCompositeOperation='source-over';
        g.drawImage(front.canvas,left+x,top+y);
      },
      dispose(){
        photo=null;
        for(const g of [front,base,cover,matte,shoreline])if(g)g.canvas.width=g.canvas.height=1;
      }
    };
  }finally{cut.release()}
}
