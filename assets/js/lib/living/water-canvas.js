// Software water for browsers without WebGL 2. Cache columns of reflected
// colour once. Every frame replaces the short waves inside each shoreline.
import {hulls,contactField} from './waterlines.js';
import {W,H,mw,mh,clamp,ease,flowFrame,surfaceWakes} from './surfaces.js';

export class CanvasWater {
  constructor(context,art,info,ids,preview){
    this.context=context;
    if(!preview){
      const layer=document.createElement('canvas');
      this.tile=layer.getContext('2d');
    }
    context.drawImage(art,0,0,mw,mh);
    const pixels=context.getImageData(0,0,mw,mh).data;
    // Thin, horizontal streaks benefit most from vertical resolution.
    // Keep the simulation sparse even on a large phone in landscape.
    const scaleY=preview?1:3;
    context.canvas.height=mh*scaleY;
    this.frame=context.createImageData(mw,mh*scaleY);
    this.shallow=info.shallow;
    const cols=this.light=new Float32Array(mw*mh*4);
    const [left=0,top=0,,end=H]=info.sea||[];
    this.surf=info.env.includes('W');
    this.wall=info.env.includes('B');
    const span=Math.max((end-top)*mh/H,15);
    const reach=Math.max(2,Math.min(7,span*.12));
    const points=[];
    const [ax,ay]=surfaceWakes(info);
    const lines=hulls(info.id);
    for(let i=0;i<ids.length;i++){
      const id=ids[i];if(id!==3&&id!==4)continue;
      const x=i%mw,y=i/mw|0,at=i*4;
      const fall=id===4;
      const [across,slope]=fall?flowFrame(info.streams,i):[0,0];
      const depth=clamp((y-top*mh/H)/span);
      const radius=fall||this.surf?2:Math.round(reach*(.81+.29*depth));
      let a=0,b=0,c=0,e=0,total=0;
      for(let v=-radius;v<=radius;v++){
        const j=i+v*mw;
        if(ids[j]!==id)continue;
        const z=j*4;
        const weight=1-.72*v*v/(radius*radius);
        a+=pixels[z]*weight;b+=pixels[z+1]*weight;c+=pixels[z+2]*weight;
        const gray=(pixels[z]+2*pixels[z+1]+pixels[z+2])*.25;
        e+=gray*gray*weight;total+=weight;
      }
      cols[at]=a/total;cols[at+1]=b/total;cols[at+2]=c/total;
      const level=(a+2*b+c)*.25/total;
      cols[at+3]=Math.sqrt(Math.max(0,e/total-level*level))+1;
      const border=ids[i-1]!==id||ids[i+1]!==id||ids[i+mw]!==id||ids[i-mw]!==id;
      const protectedEdge=ids[i-1]===1||ids[i+1]===1||ids[i+mw]===1||ids[i-mw]===1;
      for(let r=0;r<scaleY;r++){
        const sy=y+(r+.5)/scaleY-.5;
        const out=((y*scaleY+r)*mw+x)*4;
        this.frame.data[out+3]=protectedEdge?0:border?101:255;
        if(this.tile)this.frame.data[out+3]=border?215:255;
        const z=clamp((sy-top*mh/H)/span);
        const u=fall?across*.82:this.wall?sy:x-left*mw/W;
        const v=fall?Math.sqrt(sy+40)*22:this.wall?x*(x<373?1:-1)-sy*(.14+depth*.4):(.58*span+56)*Math.log1p(z*3.65)+.42*sy;
        const distance=ax&&!fall?Math.hypot(x*W/mw-ax,(sy*H/mh-ay)*3.94):0;
        const contact=lines[2]&&!fall?contactField(lines,x*W/mw,sy*H/mh):null;
        points.push(at,u,v,.38+.62*z,fall?2+slope:0,out,
          contact?contact[0]/.143:distance,
          contact?contact[1]:distance>0?ease(30,64,distance)*Math.exp(-distance*.0061):0);
      }
    }
    this.cells=Float32Array.from(points);
  }
  draw(g,t,power,width=g.canvas.width,height=g.canvas.height,shore,crop){
    const {cells,frame,context,light,wall,surf}=this;
    const data=frame.data,scale=power*(this.shallow ? .31 : surf?1.18:1);
    for(let j=0;j<cells.length;j+=8){
      const at=cells[j],u=cells[j+1],v=cells[j+2],depth=cells[j+3],jet=cells[j+4];
      const first=Math.sin(.16*u+.29*v-1.74*t);
      const second=Math.sin(.67*v-.15*u+3.7*first-2.7*t);
      const edge=Math.sin(1.16*v+.206*u+1.26*second+2.85*t);
      const wake=cells[j+7]>.05?Math.sin(cells[j+6]*.143-4.37*t)*cells[j+7]:0;
      const normal=.47*first+.44*second+.27*edge+1.31*wake;
      const fall=jet?Math.sin(1.27*u+.44*v-5.74*t+.71*second)+.67*Math.sin(2.53*u+.86*v-9.52*t):0;
      const dx=jet?fall*(jet-2):normal*depth*scale*(surf?2.5:4.7);
      const dy=jet?1.39*fall:(second*.67+first*.33)*scale*(surf?1.37:2.79);
      const difference=wall?dx:dy;
      const horizontal=wall?dy:dx;
      const row=Math.round(difference)*mw;
      const off=Math.floor(horizontal),fraction=horizontal-off;
      const l=at+(row+off)*4,r=l+4;
      const from=light[l+3]&&Math.abs(l/4%mw-at/4%mw)<8?l:at;
      const to=light[r+3]&&Math.abs(r/4%mw-at/4%mw)<8?r:at;
      const glint=Math.sin(2.49*v+.12*u+2.73*edge-4.41*t);
      const slope=jet?fall*.86:normal+.27*glint;
      const lip=ease(.66,1.24,slope+.22*edge+.21*glint);
      const gain=1+slope*(jet?.19:.135)*scale;
      const shine=scale*((jet?38:31)*lip+slope*light[at+3]*.73+glint*2.2);
      for(let c=0;c<3;c++){
        const reflected=light[from+c]+(light[to+c]-light[from+c])*fraction;
        data[cells[j+5]+c]=(.19*light[at+c]+.81*reflected)*gain+shine;
      }
    }
    context.putImageData(frame,0,0);
    const tile=this.tile;
    if(!tile||!shore){
      g.drawImage(context.canvas,0,0,width,height);return;
    }
    const x=crop?.x||0,y=crop?.y||0;
    if(tile.canvas.width!==g.canvas.width)tile.canvas.width=g.canvas.width;
    if(tile.canvas.height!==g.canvas.height)tile.canvas.height=g.canvas.height;
    tile.globalCompositeOperation='copy';
    tile.drawImage(context.canvas,-x,-y,width,height);
    tile.globalCompositeOperation='destination-in';
    tile.drawImage(shore,-x,-y,width,height);
    g.drawImage(tile.canvas,x,y);
  }
  dispose(){
    for(const g of [this.context,this.tile])if(g)g.canvas.width=g.canvas.height=1;
  }
}
