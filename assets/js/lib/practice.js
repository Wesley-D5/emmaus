// Chapter rounds keep their own positions. Following a passage to the reader
// and returning to practice does not reshuffle the choices or lose an answer.
import {BOOKS,CHAPTERS,SECTIONS,formatRef} from './ref.js';
import {panorama,storyArt} from './story-art.js';
import {TRAILS} from '../content/trails.js';
import {state,save,localDate} from './store.js';

const key=({b,c})=>b+'.'+c;
const refId=({b,c})=>BOOKS[b].id+c;
const available=CHAPTERS.filter(({b,c})=>panorama(b,c));
const code=new Map(available.map(r=>[refId(r),r]));
const map=new Map(available.map(r=>[key(r),r]));
const parsed=TRAILS.map(t=>({...t,items:t.chapters.map(s=>code.get(s))})).filter(d=>d.items.every(Boolean));
const hasDone=x=>!!state.discoveries[key(x)];
const seen=x=>state.discoveries[key(x)]||0;
const fresh=(x,y)=>seen(x)-seen(y);
const reduce=(set,n=5)=>Array.from(new Set(set)).slice(0,n);
const mix=items=>{
  const shuffled=items.slice();
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled;
};
const dayIndex=s=>Date.parse(s+'T00:00:00Z')/864e5;
function daily(day=localDate()){
  const n=dayIndex(day);
  // A coprime stride through an evenly dispersed deck, no repeated questions
  // in the same set or on adjacent days.
  const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x);
  const count=available.length;
  if(!count)return [];
  let step=239;
  while(gcd(count,step)!==1)step++;
  return Array.from({length:Math.min(5,count)},(_,i)=>available[(((n*5+i)*step)%count+count)%count]);
}
export const solvedCount=list=>list.filter(hasDone).length;
const go=id=>'#/practice/'+id;
export function topics(){
  return parsed.map(t=>({...t,href:go(t.id),done:solvedCount(t.items),best:state.practice.best[t.id]}));
}
export function progress(){
  const current='day-'+localDate();
  const review=Object.keys(state.practice.review).filter(s=>map.has(s)).length;
  const days=Object.keys(state.practice.best).filter(k=>k.startsWith('day-')&&state.practice.best[k]?.length);
  const today=state.practice.best[current];
  const sessions=Object.entries(state.practice.rounds).filter(([id,r])=>{
    if(!r?.items?.length||!r.items.every(k=>map.has(k)))return false;
    return !id.startsWith('day-')||id===current;
  }).sort((a,b)=>b[1].updated-a[1].updated);
  const last=sessions[0];
  const latest=last?{...last[1],href:go(last[0]),id:last[0]}:null;
  const all=available.length;
  const done=solvedCount(available);
  const books=BOOKS.map((book,b)=>{
    const items=available.filter(r=>r.b===b);
    return {name:book.name,b,items,href:go('book-'+book.id),done:solvedCount(items),sec:book.sec};
  }).filter(book=>book.items.length);
  const sections=Object.entries(SECTIONS).map(([sec,definition])=>{
    const rows=books.filter(b=>b.sec===sec);
    return {...definition,sec,all:rows.reduce((x,r)=>x+r.items.length,0),done:rows.reduce((x,r)=>x+r.done,0)};
  }).filter(x=>x.all);
  return {current,href:go(current),today,days:days.length,review,latest,books,sections,all,done};
}
export function saveRound(id,r){
  r.updated=Date.now();
  state.practice.rounds[id]=r;
  const sorted=Object.keys(state.practice.rounds).sort((a,b)=>state.practice.rounds[b].updated-state.practice.rounds[a].updated);
  for(const k of sorted.slice(36))delete state.practice.rounds[k];
  save();
}
export function openRound(id,restart=false){
  const old=Object.hasOwn(state.practice.rounds,id)?state.practice.rounds[id]:null;
  if(!restart&&old?.items?.length&&old.items.every(k=>map.has(k))&&old.at<old.items.length)return old;
  let items=[],title='',art='',intro='';
  const story=parsed.find(t=>t.id===id);
  if(story)({items,title,art,intro}=story);
  else if(/^day-\d{4}-\d\d-\d\d$/.test(id)&&Number.isFinite(dayIndex(id.slice(4)))){
    items=daily(id.slice(4));
    title='Daily five';art='first-light';
  }else if(id==='mix'){
    items=reduce(mix(available).sort(fresh));title='Surprise me';
  }else if(id==='again'){
    items=reduce(Object.keys(state.practice.review).sort((a,b)=>state.practice.review[a]-state.practice.review[b]).map(k=>map.get(k)).filter(Boolean));
    title='Another look';
  }else if(id==='recent'){
    items=reduce(state.history.map(x=>map.get(key(x))).filter(Boolean));
    title='Recent reading';
  }else if(id.startsWith('book-')){
    const b=BOOKS.findIndex(b=>b.id===id.slice(5));
    if(b<0)return null;
    items=reduce(available.filter(r=>r.b===b).sort(fresh)).sort((a,b)=>a.c-b.c);
    title=BOOKS[b].name;
  }else if(id.startsWith('part-')){
    const sec=id.slice(5);
    if(!Object.hasOwn(SECTIONS,sec))return null;
    items=reduce(mix(available.filter(x=>BOOKS[x.b].sec===sec)).sort(fresh));
    title=SECTIONS[sec].name;
  }
  if(!items.length)return null;
  art=art||storyArt(items[0].b,items[0].c);
  const r={title,art,intro,items:items.map(key),at:0,results:{},missed:{},keys:{}};
  saveRound(id,r);
  return r;
}
export function answerRound(id,r,d,correct){
  const k=key(d);
  if(Object.hasOwn(r.results,k))return;
  r.results[k]=correct;
  if(correct)delete state.practice.review[k];
  else state.practice.review[k]=Date.now();
  saveRound(id,r);
}
export function roundItems(r){return r.items.map(k=>({...map.get(k),k,label:formatRef({...map.get(k),ce:map.get(k).c})}));}
export function score(r){
  return {right:Object.values(r.results).filter(Boolean).length,answered:Object.keys(r.results).length,length:r.items.length};
}
export function finishRound(id,r){
  const value=score(r),previous=state.practice.best[id];
  if(value.answered!==value.length)return false;
  if(!previous||previous.right/previous.length<value.right/value.length)state.practice.best[id]={...value,t:Date.now()};
  delete state.practice.rounds[id];
  save();
  return true;
}
