// The same choices, order and explanations are used by the reader and narrator.
import {BOOKS} from './ref.js';
import {editionKey} from './edition-text.js';
import {panorama,storyArt} from './story-art.js';

const memo=new Map();
export async function discover(b,c){
  if(!panorama(b,c))return null;
  const id=BOOKS[b].id;
  if(!memo.has(id))memo.set(id,import('../content/chapters/'+id+'.js').then(m=>m.default).catch(()=>{memo.delete(id);return null}));
  const row=(await memo.get(id))?.[c-1];
  if(!row)return null;
  const [v,ve,,title,question,answer,x,y,note]=row;
  const order=[[0,1,2],[1,0,2],[1,2,0],[2,0,1],[2,1,0],[0,2,1]];
  let seed=5381;
  for(const ch of id+c+question)seed=((seed*33)^ch.charCodeAt(0))>>>0;
  const choices=order[seed%6].map(i=>[answer,x,y][i]);
  const correct=choices.indexOf(answer);
  const lines=[question+'\n'+choices.map((s,i)=>['One','Two','Three'][i]+'. '+s+'.').join('\n'),answer+'.\n'+note];
  return {id,b,c,art:storyArt(b,c),title,question,choices,correct,note,ref:{b,c,v,ce:c,ve},lines,key:editionKey(lines)};
}
