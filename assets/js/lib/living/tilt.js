// DeviceOrientation uses intrinsic Z, X′, Y″ rotations. Project the
// screen normal onto its initial right and up vectors. This keeps the
// axes continuous at the ±180° seam and when held upright.
const rad=Math.PI/180;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function pose(event){
  if(!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return null;
  const a=(event.alpha||0)*rad,b=event.beta*rad,g=event.gamma*rad;
  const A=Math.cos(a),B=Math.cos(b),C=Math.cos(g);
  const x=Math.sin(a),y=Math.sin(b),z=Math.sin(g);
  return {right:[A*C-x*y*z,x*C+A*y*z,-B*z],
    up:[-x*B,A*B,y],normal:[A*z+x*y*C,x*z-A*y*C,B*C]};
}
export function parallax(home,current,angle){
  const a=angle*rad,c=Math.cos(a),s=Math.sin(a);
  const x=dot(home.right,current.normal),y=dot(home.up,current.normal);
  const settle=value=>Math.tanh(Math.sign(value)*Math.max(0,Math.abs(value)-.009)*3.37);
  return [settle(x*c+y*s),settle(x*s-y*c)];
}
let approved=false;
export function orientation(onMove,onFailure){
  let home,heading,listener,timer;
  const reset=()=>{home=null;onMove(0,0)};
  const stop=()=>{
    clearTimeout(timer);
    listener?.abort();listener=null;
    reset();
  };
  async function start(prompt=true){
    stop();
    const request=listener=new AbortController();
    try{
      const api=window.DeviceOrientationEvent;
      if(!api)throw Error();
      if(api.requestPermission&&!approved){
        if(!prompt||(await api.requestPermission())!=='granted')throw Error();
        approved=true;
      }
      if(request.signal.aborted)return false;
      // Desktops and some embedded browsers expose the interface but
      // never send readings. Keep drag and keyboard controls available.
      timer=setTimeout(()=>{if(!home){stop();onFailure()}},3300);
      addEventListener('deviceorientation',e=>{
        const now=pose(e);
        if(!now)return;
        clearTimeout(timer);
        const angle=screen.orientation?.angle??window.orientation??0;
        if(!home||angle!==heading){home=now;heading=angle}
        onMove(...parallax(home,now,angle));
      },{signal:request.signal,passive:true});
      return true;
    }catch{
      if(!request.signal.aborted){stop();onFailure()}
      return false;
    }
  }
  return {reset,stop,start};
}
