// Keep a short per-tab history of where a person left a shelf, class,
// or results page. Reading passages have a separate verse-aware anchor.
// Store data, never DOM nodes. A new visit at the same depth starts fresh.
const historyPlaces=new Map();
let lifetime=null,clicked=null;
const excluded=path=>/^\/(read|atlas|explore|practice|cards|gallery)(?:\/|$)/.test(path);
export function setupReturnPlaces(){
  try{history.scrollRestoration='manual'}catch{}
  // Mobile WebKit does not focus tapped anchors.
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('#view a[href^="#/"]');
    clicked=link?{link,at:performance.now()}:null;
    if(link)setTimeout(()=>{if(clicked?.link===link)clicked=null},900);
  },{capture:true,passive:true});
}
export function saveReturn(view,visit,depth){
  lifetime?.abort();lifetime=null;
  if(!visit||excluded(visit.path))return;
  const at={path:visit.path,y:Math.max(0,scrollY),height:innerHeight};
  const active=clicked&&performance.now()-clicked.at<900?clicked.link:document.activeElement?.closest?.('a[href]');
  clicked=null;
  if(active&&view.contains(active)&&active.hash&&at.y>40){
    const r=active.getBoundingClientRect();
    if(r.top<innerHeight&&r.bottom>0){
      at.href=active.getAttribute('href');
      at.offset=r.top;
      at.key=active.matches(':focus-visible');
    }
  }
  historyPlaces.set(depth,at);
  if(historyPlaces.size>36)historyPlaces.delete(historyPlaces.keys().next().value);
}
export function getReturn(ctx,depth,historyVisit){
  const at=historyPlaces.get(depth);
  if(!historyVisit){
    for(const key of historyPlaces.keys())if(key>=depth)historyPlaces.delete(key);
    return null;
  }
  if(!at||at.path!==ctx.path||excluded(ctx.path)||ctx.query.has('listen'))return null;
  return at;
}
export function resumeReturn(view,at){
  if(!at||at.y<2)return false;
  lifetime?.abort();
  const controller=lifetime=new AbortController();
  const {signal}=controller;
  const cancel=()=>controller.abort();
  for(const event of ['pointerdown','wheel','touchmove','keydown','hashchange']){
    window.addEventListener(event,cancel,{signal,passive:true,capture:true});
  }
  let anchor;
  const correct=()=>{
    if(signal.aborted)return;
    if(at.href&&!anchor?.isConnected){
      const matches=[...view.querySelectorAll('a[href]')].filter(node=>node.getAttribute('href')===at.href&&node.getClientRects().length);
      if(matches.length===1)anchor=matches[0];
    }
    const y=anchor?.isConnected?scrollY+anchor.getBoundingClientRect().top-
      Math.max(-anchor.offsetHeight*.55,Math.min(at.offset*innerHeight/at.height,innerHeight*.82)):at.y;
    if(Math.abs(y-scrollY)>1)window.scrollTo({top:Math.max(0,y),left:0,behavior:'instant'});
    if(at.key&&anchor?.isConnected&&document.activeElement===document.body)anchor.focus({preventScroll:true});
  };
  correct();
  requestAnimationFrame(()=>requestAnimationFrame(correct));
  document.fonts?.ready.then(correct);
  const timer=setTimeout(()=>{correct();cancel()},370);
  signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
  return true;
}
