// Only printed words, in the same verse. Positions are offsets in this edition.
// Cross-edition evidence can help a reader choose a source occurrence. It is
// always a comparison, never a new interlinear or a definition.
import {plain} from './spelling.js';

export const englishTokens=text=>Array.from((text||'').matchAll(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu),
 m=>({key:plain(m[0]),start:m.index,end:m.index+m[0].length}));

export function taggedOrder(encoded,text,words){
  if(!text||!encoded||!words?.length)return null;
  const tokens=englishTokens(text);
  if(tokens.length!==encoded.length)return null;
  for(const [j,t] of tokens.entries()){
    const i=encoded.charCodeAt(j)-49;
    t.index=i>=0&&words[i]?.[3]?i:-1;
  }
  return tokens;
}
function byKey(list){
  const map=new Map();
  for(let j=0;j<list.length;j++){
    const key=list[j].key;
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(j);
  }
  return map;
}
function compareOne(base,printed,places){
  const indices=byKey(base);
  const equal=printed.length===base.length&&base.every((w,i)=>w.key===printed[i].key);
  return printed.map(({key},j)=>{
    if(equal)return base[j].index;
    const hits=indices.get(key);
    if(!hits?.length)return -1;
    const unique=hits.length===1&&places.get(key).length===1;
    let best=-1,next=-1,index=-1;
    for(const n of hits){
      let left=0,right=0;
      while(n>left&&j>left&&base[n-left-1].key===printed[j-left-1].key)left++;
      while(n+right+1<base.length&&j+right+1<printed.length&&base[n+right+1].key===printed[j+right+1].key)right++;
      const score=left+right+Number(left>0&&right>0);
      if(score>best){next=best;best=score;index=base[n].index}
      else if(score>next)next=score;
    }
    // Include even untagged positions as competitors. A repeated article
    // cannot inherit another article's tag because its own tag is absent.
    const anchored=best>=3||unique&&(best>0&&key.length>2||key.length>=6);
    return anchored&&(next<0||best-next>=2)?index:-1;
  });
}
export function parallelWording(guides,printed,words){
  const places=byKey(printed);
  const matches=guides.map(({tr,order})=>({tr,indices:compareOne(order,printed,places)}));
  return printed.map((part,j)=>{
    const positions=new Map();
    for(const {tr,indices} of matches){
      const i=indices[j];
      if(i<0||words?.[i]?.[5])continue;
      if(!positions.has(i))positions.set(i,[]);
      positions.get(i).push(tr);
    }
    const picks=[...positions.entries()].sort((a,b)=>b[1].length-a[1].length);
    const [index,sources]=picks[0]||[-1,[]];
    // Never break a tie by edition preference. For a disagreement show
    // the choices instead of silently voting away a word in the original.
    if(picks.length>1)return {...part,index:-1,comparison:true,alternatives:picks};
    return {...part,index,comparison:true,sources};
  });
}
export function compareWording(base,printed){
  return parallelWording([{tr:'BSB',order:base}],printed);
}
