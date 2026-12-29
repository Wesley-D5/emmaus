// The user owns the scroll until the finger, key or wheel has come to rest.
// A change of verse made by the player must never send a seek back to it.
export function verseScroll(container,{signal,rows,canSeek,read,browse,preview,bars}){
  let armed=false,moved=false,start=0,lastTop=0,travel=0,timer=0,frame=0;
  let candidate=-1,held=false,suppress=0,lockedUntil=0;
  const stop=()=>{
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer=frame=0;
    if(candidate!==-1)preview(-1);
    candidate=-1;armed=moved=held=false;
  };
  function locate(){
    frame=0;
    if(!moved||!canSeek())return;
    const {top,height}=container.getBoundingClientRect();
    const at=top+height*.43;
    let best=-1,distance=Infinity;
    const items=rows();
    for(let i=0;i<items.length;i++){
      const row=items[i];
      if(!row)continue;
      const box=row.getBoundingClientRect();
      if(box.height<1||box.bottom<top)continue;
      if(box.top>top+height)break;
      // A verse taller than the viewport remains selected anywhere in it.
      const delta=at<box.top?box.top-at:at>box.bottom?at-box.bottom:0;
      if(delta<distance){best=i;distance=delta}
      if(distance===0)break;
    }
    if(best<0)return;
    if(container.scrollTop<1)best=items.findIndex(Boolean);
    if(container.scrollHeight-container.clientHeight-container.scrollTop<1)best=items.findLastIndex(Boolean);
    if(best!==candidate)preview(candidate=best);
  }
  function end(){
    if(!armed||held)return;
    if(moved)locate();
    const i=candidate,go=moved&&canSeek()&&i>=0;
    stop();
    if(go)read(i);
  }
  function settle(ms=220){
    clearTimeout(timer);
    if(!held)timer=setTimeout(end,ms);
  }
  function begin(){
    if(!armed){
      // Interrupt a smooth follow animation before accepting wheel input.
      container.scrollTo({top:container.scrollTop,behavior:'instant'});
      lastTop=start=container.scrollTop;travel=0;armed=true;
    }
    settle();
  }
  function released(){
    if(!held)return;
    held=false;
    settle(175);
  }
  const passive={signal,passive:true};
  container.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<.15)return;
    begin();
  },passive);
  container.addEventListener('touchstart',()=>{held=true;begin();},passive);
  container.addEventListener('touchend',released,passive);
  container.addEventListener('touchcancel',released,passive);
  container.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'&&e.button===0){held=true;begin()}
  },passive);
  addEventListener('pointerup',e=>{if(e.pointerType!=='touch')released()},passive);
  addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')released()},passive);
  container.addEventListener('scroll',()=>{
    if(!armed)return;
    const top=container.scrollTop,dy=top-lastTop;
    lastTop=top;
    if(!moved&&Math.abs(top-start)<5){settle();return}
    if(!moved){moved=true;browse(canSeek())}
    if(held)suppress=performance.now()+230;
    travel=Math.sign(travel)===Math.sign(dy)?travel+dy:dy;
    if(performance.now()>lockedUntil&&(travel>26||travel< -12||top<5)){
      bars(top>50&&travel>0);
      travel=0;lockedUntil=performance.now()+110;
    }
    if(!frame)frame=requestAnimationFrame(locate);
    settle(210);
  },passive);
  container.addEventListener('click',e=>{
    if(e.detail&&performance.now()<suppress){e.stopPropagation();e.preventDefault()}
  },{capture:true,signal});
  signal.addEventListener('abort',stop,{once:true});
  return {begin,stop,get active(){return armed},get moving(){return moved}};
}
