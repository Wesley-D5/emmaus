// The user owns the scroll until the finger, key or wheel has come to rest.
// A change of verse made by the player must never send a seek back to it.
export function verseScroll(container,{signal,rows,canSeek,read,browse,preview,bars,swipe,position,picture=()=>false}){
  let armed=false,moved=false,start=0,lastTop=0,travel=0,timer=0,frame=0;
  let candidate=-1,held=false,suppress=0,lockedUntil=0,drag=null;
  const stop=()=>{
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer=frame=0;
    if(candidate!==-1)preview(-1);
    candidate=-1;armed=moved=held=false;drag=null;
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
  function settle(ms=155){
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
  let wheelAt=-Infinity,wheelDistance=0,wheelStep=false;
  container.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||Math.abs(e.deltaY)<.15||Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.6)return;
    if(picture()&&swipe){
      if(e.cancelable)e.preventDefault();
      if(!canSeek())return;
      if(e.timeStamp-wheelAt>185){wheelDistance=0;wheelStep=false}
      wheelAt=e.timeStamp;
      if(wheelStep)return;
      wheelDistance+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?container.clientHeight:1);
      if(Math.abs(wheelDistance)>=34){wheelStep=true;stop();swipe(Math.sign(wheelDistance),position())}
      return;
    }
    begin();
  },{signal,passive:false});
  // Map a short upward flick to exactly one next verse. A longer drag tracks
  // the finger one-to-one and settles on the line at the reading position.
  // Commit in the touchend gesture so Safari can resume a paused player.
  container.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||window.visualViewport?.scale>1.03||container.closest('.choosing-text,.excerpt-focus')){stop();return}
    held=true;begin();
    const t=e.touches[0];
    if(swipe&&canSeek())drag={id:t.identifier,x:t.clientX,y:t.clientY,when:e.timeStamp,from:position(),top:container.scrollTop,hidden:picture()};
  },passive);
  container.addEventListener('touchmove',e=>{
    if(!drag)return;
    const t=e.touches[0];
    if(e.touches.length!==1||!t||t.identifier!==drag.id||!canSeek()){stop();return}
    const dx=t.clientX-drag.x,dy=t.clientY-drag.y;
    if(!drag.axis&&Math.abs(dx)+Math.abs(dy)>=8)drag.axis=Math.abs(dy)>Math.abs(dx)*.8?'y':'x';
    if(drag.axis!=='y')return;
    if(e.cancelable)e.preventDefault();
    if(drag.hidden){suppress=performance.now()+325;return}
    if(!moved){moved=true;browse(true)}
    suppress=performance.now()+320;
    container.scrollTop=drag.top-dy;
    if(!frame)frame=requestAnimationFrame(locate);
  },{signal,passive:false});
  container.addEventListener('touchend',e=>{
    const a=drag,t=e.changedTouches[0];
    drag=null;
    if(!a||!t||a.id!==t.identifier||!canSeek()||e.touches.length)return released();
    const dy=t.clientY-a.y,dx=t.clientX-a.x,travel=Math.abs(dy);
    if(a.axis==='x'||travel<9||travel<Math.abs(dx)*.8)return released();
    if(e.cancelable)e.preventDefault();
    suppress=performance.now()+330;
    const short=travel<Math.max(165,container.clientHeight*.70)&&e.timeStamp-a.when<430;
    held=false;
    // With the words hidden there is no line to aim at. A vertical stroke
    // always advances one unit, including slow or full-screen swipes.
    if(a.hidden&&travel<29){stop();return}
    if(travel>=29&&(short||a.hidden)&&a.from>=0){
      const direction=dy<0?1:-1;
      stop();swipe(direction,a.from);
    }else{
      container.scrollTop=a.top-dy;
      if(!moved){moved=true;browse(true)}
      end();
    }
  },{signal,passive:false});
  container.addEventListener('touchcancel',()=>{if(drag)stop();else released()},passive);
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
    settle(135);
  },passive);
  container.addEventListener('scrollend',()=>{if(armed&&moved&&!held)settle(68)},passive);
  container.addEventListener('click',e=>{
    if(e.detail&&performance.now()<suppress){e.stopPropagation();e.preventDefault()}
  },{capture:true,signal});
  signal.addEventListener('abort',stop,{once:true});
  return {begin,stop,get active(){return armed},get moving(){return moved}};
}
