import {h,clamp} from '../dom.js';
import {getRig} from '../art-motion.js';
import {detailsFor} from './details.js';

// Sample the very frame on display, before the graphics buffer is released.
// One painting supplies the close-ups. They have no separate clocks or GPU
// contexts, and remain in sync when a reader pauses or compares the original.
export function magnifier(art,key,move){
  const root=h('nav.lens-details',{'aria-label':'Look closer',hidden:true});
  const live=art.living,img=live.img,buttons=[];
  let dead=false,selected=-1,last=0,visible=false;
  const measured=matchMedia('(max-aspect-ratio: 6/5) and (min-height: 545px)');
  function draw(src=img,now=0){
    if(dead||!buttons.length||!measured.matches||!visible||now&&now-last<100)return;
    if(src===img&&!img.naturalWidth||img.dataset.substitute)return;
    if(now&&art.el.hasAttribute('data-original'))src=img;
    last=now;
    const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
    if(!w||!h)return;
    for(const item of buttons){
      const {ctx,point:[,u,v,,crop]}=item;
      if(!ctx)continue;
      // The crop and the zoom target can differ. A small card needs a
      // little more room to show faces near the edge of the frame.
      const a=w*(crop?.[2]??26)/100,b=a*2/3;
      const x=clamp((crop?crop[0]/100:u/1942)*w-a/2,0,w-a);
      const y=clamp((crop?crop[1]/100:v/809)*h-b/2,0,h-b);
      ctx.drawImage(src,x,y,a,b,0,0,216,144);
    }
  }
  function fit(){
    visible=root.offsetWidth>0;
    if(live.paused&&live.artist)live.draw(performance.now(),true);
    else draw();
  }
  const refresh=()=>{if(live.state==='still'||live.state==='fallback')draw()};
  function select(i){
    selected=i;
    if(buttons[i]?.point[0]!=='Shooting stars')live.clearSky();
    buttons.forEach(({btn},j)=>btn.setAttribute('aria-pressed',String(j===i)));
  }
  function choose(i){
    const target=buttons[i];
    if(!target)return;
    const go=selected!==i;
    select(go?i:-1);
    move(go?target.point:null);
    if(go){
      if(target.point[0]==='Shooting stars')live.artist?.air.aim(target.point.slice(1,3));
      else live.breeze(target.point[1]/1942);
    }
  }
  getRig(key).then(data=>{
    if(dead||img.dataset.substitute)return;
    const views=detailsFor(data);
    for(const [i,point]of views.entries()){
      const name=point[0]==='Shooting stars'?'Starlight':point[0];
      const tile=h('canvas',{width:216,height:144,'aria-hidden':'true'});
      const btn=h('button',{type:'button','aria-label':'Look closer at '+name,'aria-pressed':'false',
        'aria-keyshortcuts':String(i+1),onclick:()=>choose(i)},tile,h('span',name));
      buttons.push({btn,ctx:tile.getContext('2d',{alpha:false}),point});
      root.append(btn);
    }
    if(!buttons.length)return;
    root.hidden=false;
    live.onPaint=draw;
    img.addEventListener('load',fit);
    art.el.addEventListener('paintingstate',refresh);
    measured.addEventListener?.('change',fit);
    fit();
  }).catch(()=>{/* A saved still can always be explored with pan and zoom. */});
  return {
    root,choose,
    clear:()=>select(-1),
    sky(){
      const i=buttons.findIndex(b=>b.point[0]==='Shooting stars');
      if(i<0){select(-1);move(null);return}
      select(i);move(buttons[i].point);
      return buttons[i].point.slice(1,3);
    },
    destroy(){
      dead=true;
      live.onPaint=null;
      measured.removeEventListener?.('change',fit);
      img.removeEventListener('load',fit);
      art.el.removeEventListener('paintingstate',refresh);
      for(const {ctx}of buttons)if(ctx)ctx.canvas.width=ctx.canvas.height=1;
    }
  };
}
