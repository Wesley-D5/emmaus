// A low-power camera for browsers without WebGL. Use the same registered
// contours and completed river as the main renderer. Every silhouette
// moves in one rigid exposure, leaving fine articulation to the GPU.
import {opening} from './editions.js';
import {W,H,mw,mh,clamp} from './surfaces.js';

function sheet(){
  const c=document.createElement('canvas');
  c.width=W;c.height=H;
  const g=c.getContext('2d',{willReadFrequently:true});
  if(!g)throw Error('No compositing surface');
  return g;
}
export async function canvasPlanes(key,info,img,signal){
  const cut=await opening(key,info,signal);
  if(!cut)return;
  const {field,meta,hidden}=cut;
  try{
    const front=sheet(),base=sheet();
    front.drawImage(img,0,0,W,H);
    base.drawImage(hidden,0,0,W,H);
    const foreground=front.getImageData(0,0,W,H),background=base.getImageData(0,0,W,H);
    const f=foreground.data,b=background.data;
    const surface=new Uint8Array(mw*mh);
    for(let i=0;i<f.length;i+=4){
      const a=field[i+2];
      f[i+3]=a;
      if(!a){
        b[i]=f[i];b[i+1]=f[i+1];b[i+2]=f[i+2];
      }else if(a<255){
        // Remove the colour of the original sky or bank from edge pixels.
        const ratio=(255-a)/a*.76;
        for(let c=0;c<3;c++)f[i+c]+=(f[i+c]-b[i+c])*ratio;
      }
    }
    // Downsample only the flow simulation. The camera cut is full size.
    for(let y=0,j=0;y<mh;y++)for(let x=0;x<mw;x++,j++){
      let lake=0,jet=0;
      for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++){
        const k=4*(Math.floor((y+(dy+.5)/4)*H/mh)*W+Math.floor((x+(dx+.5)/4)*W/mw));
        lake+=field[k];jet+=field[k+3];
      }
      if(lake+jet>=1490)surface[j]=jet>lake?4:3;
    }
    front.putImageData(foreground,0,0);
    base.putImageData(background,0,0);
    const gain=clamp(meta.gain,.08,.39);
    return {
      background:base.canvas,surface,
      draw(g,w,h,look){
        const x=(look?.[0]||0)*gain*w/W,y=(look?.[1]||0)*gain*h/H;
        g.globalCompositeOperation='source-over';
        g.drawImage(front.canvas,x,y,w,h);
      },
      dispose(){
        for(const g of [front,base])g.canvas.width=g.canvas.height=1;
      }
    };
  }finally{cut.release()}
}
