export function newMapRound(n,seed,previous=null,review=null){
  const order=review||Array.from({length:n},(_,i)=>i);
  return {order,seed,at:0,answers:[],misses:[],hint:-1,best:previous?.best??-1,t:Date.now()};
}
export function validMapRound(r,n=30){
  if(!r||!Number.isSafeInteger(r.seed)||r.seed<0||!Number.isInteger(r.at)||r.at<0||
     !Array.isArray(r.order)||!r.order.length||r.order.length>n||r.at>r.order.length||
     !Array.isArray(r.answers)||r.answers.length>r.order.length||
     r.answers.length<r.at||r.answers.length>r.at+1||
     !Array.isArray(r.misses)||r.misses.length>2||
     !Number.isInteger(r.best)||r.best< -1||r.best>n||!Number.isFinite(r.t)||r.t<0)return false;
  const choice=i=>Number.isInteger(i)&&i>=0&&i<3;
  return (r.hint===-1||choice(r.hint))&&r.misses.every(choice)&&r.answers.every(choice)
    &&new Set(r.order).size===r.order.length&&r.order.every(v=>Number.isInteger(v)&&v>=0&&v<n);
}
export function markPin(round,q,pin,hint=false){
  if(round.at>=round.order.length||round.answers.length>round.at||pin<0||pin>2||!Number.isInteger(pin))return false;
  if(hint){
    if(round.hint!==-1)return false;
    round.hint=round.misses.at(-1)??q.anchor;
  }else if(pin===q.answer){
    round.answers.push(round.misses.length?2:round.hint>=0?1:0);
  }else{
    if(round.misses.includes(pin)||round.hint===pin)return false;
    round.misses.push(pin);
  }
  round.t=Date.now();return true;
}
export const mapScore=r=>r.answers.filter(z=>!z).length;
export const tryAgain=r=>r.order.filter((_,i)=>r.answers[i]>0);
export function advanceMapRound(r,n){
  if(r.answers.length!==r.at+1)return false;
  r.at++;r.hint=-1;r.misses=[];r.t=Date.now();
  if(r.at===n&&r.order.length===n)r.best=Math.max(r.best,mapScore(r));
  return true;
}
