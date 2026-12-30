// Water contact contours measured on a 310 × 129 proof of the full plate.
// [left, right, y0, y25, y50, y75, y100, signed travel]. Sign selects the bow.
// A moored or drifting boat has no trailing bow wave. Never translate the hull.
const waterlines={
  '1ch-3':[[106,120,52,53,53,53,52,.2]],
  '1co-16':[[264,280,47,48,48,47,46,-.35]],
  '1th-1':[[194,212,69,70,69,67,66,-.5],[262,269,54,55,55,54,54,.17]],
  '2ch-2':[[265,297,71,74,75,74,72,.49],[196,253,63,66,69,70,71,.12]],
  '2ti-4':[[266,286,40,41,41,41,41,.3]],
  'act-25':[[250,278,46,48,47,46,45,0]],
  'exo-7':[[194,225,39,40,40,39,37,0]],
  'ezk-28':[[158,201,80,82,83,82,79,.79],[115,127,73,74,74,74,73,.48]],
  'ezk-30':[[203,224,98,99,99,98,98,-.24],[255,287,95,99,101,102,103,0]],
  'gen-10':[[218,224,79,80,80,80,80,.32]],
  'jas-4':[[215,255,51,53,54,54,53,-.08]],
  'jer-44':[[244,264,51,52,52,52,50,.3]],
  'mat-8':[[187,200,41,42,42,42,41,0],[286,305,42,44,44,44,43,0]],
  'php-4':[[241,292,43,46,47,47,43,0]],
  'psa-104':[[280,302,68,69,69,69,68,.31]],
  'psa-117':[[140,153,62,62,62,62,61,.25],[182,191,47,48,48,48,47,.24]],
  'rev-18':[[103,136,59,62,63,63,59,0],[152,171,58,60,60,60,58,0]],
  'rom-1':[[143,180,55,58,59,59,57,-.7]],
  'base-harbor':[[193,276,82,83,84,83,80,0]],
  'base-scribe':[[251,267,56,57,57,56,56,.26]],
  '1ki-5':[[151,269,66,75,84,90,84,.14],[273,285,46,47,47,47,46,.34]],
  '2ch-8':[[155,269,82,85,85,81,85,.93],[102,114,76,76,76,76,76,.32]],
  '2ki-6':[[46,132,68,74,81,86,88,0],[162,234,85,85,83,81,83,0]],
  '2pe-2':[[113,278,82,81,81,74,81,.26]],
  'act-13':[[144,261,89,96,98,95,99,.96]],
  'ezk-27':[[134,281,82,85,85,83,82,.79]],
  'isa-18':[[159,267,88,91,93,94,93,.34]],
  'isa-23':[[241,297,61,61,63,62,59,-.46]],
  'jer-46':[[197,227,64,65,65,63,63,-.4]],
  'jhn-21':[[252,273,53,54,54,54,53,0]],
  'luk-5':[[98,162,54,55,53,51,47,-.15],[141,309,105,120,118,110,130,0]],
  'mat-14':[[76,107,135,133,126,112,98,0]],
  'mrk-4':[[55,275,106,109,104,95,94,.4]],
  'psa-107':[[146,207,89,87,89,89,85,-.64]],
  'rom-15':[[224,248,36,37,40,41,42,0],[198,211,29,29,30,29,29,0]],
  'rom-16':[[245,288,63,63,62,62,60,0],[292,305,58,58,58,58,58,0]],
  'base-breakfast':[[260,304,52,54,53,55,53,0]],
  'base-galilee':[[215,286,82,85,85,82,80,0]],
  'base-nets':[[267,310,79,81,84,82,84,0],[32,58,87,87,86,84,79,0]],
  'base-reach':[[105,142,65,65,66,67,67,.33]],
  'base-seafarer':[[126,275,92,95,97,93,91,.82]],
  'base-storm':[[143,273,95,102,94,81,79,.54]]
};
export function hulls(id){
  const result=new Float32Array(16);
  waterlines[id]?.forEach(([a,b,l,u,y,v,r,travel],i)=>{
    const w=1942/310,h=809/129;
    result.set([a*w,l*h,b*w,r*h,u*h,y*h,v*h,travel],8*i);
  });
  return result;
}
export const hasHull=id=>Object.hasOwn(waterlines,id);

// Precompute the phase origin and decay once for the 2D canvas fallback.
// This uses the same five stations and projection as the GPU renderer.
export function contactField(lines,x,y){
  let phase=0,weight=0;
  for(let i=0;i<16&&lines[i+2];i+=8){
    const width=lines[i+2]-lines[i];
    const u=(x-lines[i])/width;
    const j=Math.max(0,Math.min(4,u*4)),k=Math.min(3,Math.floor(j));
    const first=k?lines[i+3+k]:lines[i+1],last=k===3?lines[i+3]:lines[i+4+k];
    const dy=y-first-(last-first)*(j-k),dx=(4*u-j)*width*.25;
    const span=Math.min(105,Math.max(10,width*.12));
    if(dy<-span*.4||dy>span*2.2)continue;
    const scale=Math.exp(-Math.abs(dy)*1.79/span-4.5*dx*dx/(span*span));
    if(scale<=weight)continue;
    weight=scale;
    phase=dy*(.19+4.8/span)+Math.sin(u*8.5)+1.6*u*lines[i+7];
  }
  return [phase,weight];
}
