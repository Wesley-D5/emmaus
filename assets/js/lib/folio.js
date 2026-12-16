import {PAINTINGS} from '../content/paintings.js';

export const illustrated=Object.entries(PAINTINGS).map(([ref,row])=>{
  const [hash,size,small,tiny,motif,x,y,fallback,alt,start,end]=row;
  const key='folio/'+ref+'-'+hash;
  return {key,ref,hash,size,small,tiny,motif,center:[x/100,y/100],fallback,alt,start,end};
});
export const byChapter=Object.fromEntries(illustrated.map(e=>[e.ref,e]));
export const byImage=Object.fromEntries(illustrated.map(e=>[e.key,e]));
export const previewKey=key=>key.startsWith('folio/')?key.replace('folio/','folio/small/'):key;
export const chapterFiles=ref=>{
  const p=byChapter[ref];
  return p?[[p.key,p.size,p.hash],[previewKey(p.key),p.small,p.tiny]].map(([key,size,hash])=>['../assets/art/'+key+'.webp',size,hash]):[];
};
