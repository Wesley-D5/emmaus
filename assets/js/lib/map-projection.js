// Maximum atlas extent is 86° by 44°. At the edge or on a very narrow
// display, leave a margin outside that extent in preference to losing a pin.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const yScale=1/Math.cos(33*Math.PI/180);
export function pinCamera(pts,w,h){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const [a,b,s,n]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
  const padX=Math.min(w*.278,clamp(w*.117,79,157));
  const padY=Math.min(Math.max(28,(h-115)/2),h*.215,clamp(h*.17,57,135));
  const k=Math.min(4300,Math.max(60,Math.min(w,h)/.16),
    (w-2*padX)/Math.max(.001,b-a),(h-2*padY)/yScale/Math.max(.001,n-s));
  const rx=Math.min(43,w/(2*k)),ry=Math.min(22,h/(2*k*yScale));
  const lon=clamp((a+b)/2,-13+rx,73-rx),lat=clamp((s+n)/2,6+ry,50-ry);
  const dx=(w/2-padX)/k,dy=(h/2-padY)/(k*yScale);
  return {lon:clamp(lon,b-dx,a+dx),lat:clamp(lat,n-dy,s+dy),k};
}
