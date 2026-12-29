// A backup may be older than the copy on the device. Build a complete merged
// value before updating persistent storage. Keep both sides of a writing conflict.
import {validMapRound} from './map-progress.js';
import {BOOKS,TOTAL_VERSES,fromGv,formatRef} from './ref.js';

const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const text=v=>typeof v==='string';
const stamp=v=>Number.isFinite(v)&&v>=0;
const safeId=v=>text(v)&&/^[a-z0-9._:-]+$/i.test(v)&&!(v in Object.prototype);
const chapter=r=>r&&Number.isInteger(r.b)&&Number.isInteger(r.c)&&!!BOOKS[r.b]?.v[r.c-1];
const verse=n=>Number.isInteger(n)&&n>=0&&n<TOTAL_VERSES;
const byTime=(a,b)=>b.t-a.t;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ensure=ok=>{if(!ok)throw new Error('The backup contains unreadable study data. Nothing has changed.')};
const position=item=>item&&text(item.id)&&text(item.key)&&text(item.title)&&stamp(item.pos)&&stamp(item.t)&&stamp(item.duration)
  &&Number.isInteger(item.cue)&&text(item.voice)&&text(item.href)&&/^#\/(read|learn|atlas|gallery)(?:[/?]|$)/.test(item.href);
const recent=(entries,id,limit)=>{
  const byId=new Map();
  for(const item of entries.sort(byTime))if(!byId.has(id(item)))byId.set(id(item),item);
  return [...byId.values()].slice(0,limit);
};
function copyId(group,value){
  let hash=0;
  for(const ch of group+JSON.stringify(value))hash=(Math.imul(hash,31)+ch.charCodeAt(0))|0;
  return 'ncopy'+(hash>>>0).toString(36);
}

export function combineBackup(raw,current,positions,refKey){
  let parsed;
  try{
    parsed=JSON.parse(raw,(key,value)=>{
      ensure(!['__proto__','prototype','constructor'].includes(key));return value;
    });
  }catch{throw new Error('This file could not be read as an Emmaus backup.')}
  if(parsed?.app!=='emmaus'||!record(parsed.data))throw new Error('Choose a backup exported from Emmaus.');
  if(parsed.version>2)throw new Error('Update Emmaus to open this newer backup.');
  const input=parsed.data;
  const out=structuredClone(current);
  for(const key of Object.keys(out)){
    if(key==='settings'||input[key]==null)continue;
    ensure(Array.isArray(out[key])?Array.isArray(input[key]):record(input[key]));
  }
  if(input.guide){
    const {topics,t}=input.guide;
    ensure(Array.isArray(topics)&&topics.length<=3&&topics.every(safeId)&&stamp(t));
    if(t>(out.guide?.t||0))out.guide={topics,t};
  }
  let copies=0;
  function keep(group,value,title,body,verses){
    const id=copyId(group,value);
    if(out.docs[id])return;
    const t=stamp(value.t)?value.t:Date.now();
    out.docs[id]={title:'From backup · '+title,body,verses,t,created:t};
    copies++;
  }
  for(const field of ['bookmarks','read','discoveries']){
    for(const [key,n] of Object.entries(input[field]||{})){
      ensure(stamp(n)&&safeId(key));
      if(field==='bookmarks')ensure(verse(+key));
      out[field][key]=Math.max(n,out[field][key]||0);
    }
  }
  for(const [id,item] of Object.entries(input.vocabulary||{})){
    ensure(/^[HG]\d{4,5}[A-Za-z]?$/.test(id)&&record(item)&&stamp(item.t)&&stamp(item.due)&&stamp(item.reps)
      &&Number.isInteger(item.box)&&item.box>=0&&item.box<=5&&Number.isInteger(item.reps));
    if(!out.vocabulary[id]||out.vocabulary[id].t<item.t)out.vocabulary[id]={t:item.t,due:item.due,reps:item.reps,box:item.box};
  }
  for(const [key,color] of Object.entries(input.highlights||{})){
    ensure(verse(+key)&&['gold','rose','teal','lapis','violet'].includes(color));
    out.highlights[key]??=color;
  }
  for(const [id,x] of Object.entries(input.excerpts||{})){
    ensure(safeId(id)&&record(x)&&stamp(x.t)&&text(x.label)&&text(x.href)&&/^#\//.test(x.href)
      &&['gold','rose','teal','lapis','violet'].includes(x.color)&&Array.isArray(x.parts)&&x.parts.length>0);
    for(const p of x.parts)ensure(record(p)&&text(p.key)&&text(p.text)&&Number.isSafeInteger(p.a)&&p.a>=0
      &&Number.isSafeInteger(p.z)&&p.z>p.a&&p.z-p.a===p.text.length);
    out.excerpts??={};
    if(!out.excerpts[id]||out.excerpts[id].t<x.t)out.excerpts[id]=x;
  }
  for(const [key,d] of Object.entries(input.docs||{})){
    ensure(safeId(key)&&record(d)&&text(d.title)&&text(d.body)&&Array.isArray(d.verses)&&d.verses.every(verse));
    const local=out.docs[key];
    if(!local)out.docs[key]=d;
    else if(local.title===d.title&&local.body===d.body)local.verses=[...new Set([...local.verses,...d.verses])];
    else keep(key,d,d.title||'Untitled',d.body,d.verses);
  }
  for(const [key,note] of Object.entries(input.notes||{})){
    ensure(verse(+key)&&record(note)&&text(note.text));
    const local=out.notes[key];
    if(!local)out.notes[key]=note;
    else if(local.text!==note.text)keep('v'+key,note,formatRef(fromGv(+key)),note.text,[+key]);
  }
  for(const [key,body] of Object.entries(input.reflections||{})){
    ensure(key.split('/').every(safeId)&&text(body));
    const local=out.reflections[key];
    if(!local)out.reflections[key]=body;
    else if(local!==body)keep(key,body,'Reflection · '+key,body,[]);
  }
  for(const [key,scene] of Object.entries(input.performances||{})){
    ensure(safeId(key)&&record(scene)&&text(scene.key)&&stamp(scene.t)&&stamp(scene.done)&&typeof scene.finished==='boolean'
      &&Number.isInteger(scene.at)&&scene.at>=0&&Number.isInteger(scene.part)&&scene.part>=-1);
    const prev=out.performances[key];
    out.performances[key]={...(!prev||prev.t<scene.t?scene:prev),done:Math.max(scene.done,prev?.done||0)};
  }
  for(const [key,song] of Object.entries(input.melodies||{})){
    ensure(safeId(key)&&record(song)&&stamp(song.t)&&Array.isArray(song.notes)&&song.notes.length>0&&song.notes.length<=16);
    let last=-1;
    for(const tone of song.notes){
      ensure(Array.isArray(tone)&&tone.length===2&&tone.every(Number.isInteger)&&tone[0]>=1&&tone[0]<=6
        &&(last<0?tone[1]===0:tone[1]>last&&tone[1]-last<=1600));
      last=tone[1];
    }
    const present=out.melodies[key];
    if(!present||song.t>present.t)out.melodies[key]=song;
    if(present&&!same(song.notes,present.notes)){
      const other=out.melodies[key]===song?present:song;
      keep('lyre.'+key,other,'Refrain · '+key,other.notes.map(([n])=>n).join(' '),[]);
    }
  }
  const history=input.history||[];
  ensure(history.every(r=>chapter(r)&&stamp(r.t)));
  out.history=recent([...out.history,...history],r=>r.b+'.'+r.c,30);
  const memory=new Map(out.memory.map(card=>[refKey(card.ref),card]));
  for(const card of input.memory||[]){
    ensure(safeId(card?.id)&&chapter(card.ref)&&text(card.text)&&Number.isInteger(card.box)&&card.box>=0&&card.box<=5);
    const key=refKey(card.ref);
    const old=memory.get(key);
    if(!old||card.reps>old.reps)memory.set(key,card);
  }
  out.memory=Array.from(memory.values());
  for(const [key,course] of Object.entries(input.courses||{})){
    ensure(safeId(key)&&record(course)&&record(course.done||{})&&record(course.quiz||{}));
    const here=out.courses[key]||{};
    const next=(here.t||0)>(course.t||0)?here:course;
    const quiz={...here.quiz};
    for(const [id,score] of Object.entries(course.quiz||{})){
      ensure(safeId(id)&&Array.isArray(score)&&score.length>=2&&score.every(stamp));
      if(!quiz[id]||score[0]>quiz[id][0])quiz[id]=score;
    }
    out.courses[key]={...here,...course,last:next.last||here.last||course.last||'',t:next.t||0,
      pinned:!!(here.pinned||course.pinned),done:{...course.done,...here.done},quiz,
      place:{...here.place,...course.place,...next.place}};
  }
  for(const [key,item] of Object.entries(input.customPlans||{})){
    ensure(/^custom-[a-z0-9-]+$/.test(key)&&item?.id===key&&text(item.title)&&stamp(item.t)&&Number.isInteger(item.first)&&item.first>=0&&
      Number.isInteger(item.last)&&item.first<=item.last&&item.last<1189&&Number.isInteger(item.count)&&item.count>=1&&item.count<=item.last-item.first+1);
    if(!out.customPlans[key])out.customPlans[key]=item;
  }
  for(const [key,plan] of Object.entries(input.plans||{})){
    ensure(safeId(key)&&record(plan)&&record(plan.done)&&text(plan.start));
    const here=out.plans[key];
    ensure(record(plan.manual||{})&&record(plan.seen||{}));
    out.plans[key]={...plan,...here,done:{...plan.done,...here?.done},
      manual:{...plan.manual,...here?.manual},
      ...((here?.seen||plan.seen)?{seen:{...plan.seen,...here?.seen}}:{})};
  }
  for(const [key,list] of Object.entries(input.playlists||{})){
    ensure(/^my-[a-z0-9-]+$/.test(key)&&key===list?.id&&text(list.title)&&stamp(list.t)&&Array.isArray(list.items));
    for(const r of list.items){
      const n=chapter(r)&&BOOKS[r.b].v[r.c-1];
      ensure(n&&r.ce===r.c&&(r.v==null&&r.ve==null||Number.isInteger(r.v)&&Number.isInteger(r.ve)&&r.v>=1&&r.v<=r.ve&&r.ve<=n));
    }
    if(!out.playlists[key])out.playlists[key]=list;
    else if(!same(out.playlists[key].items,list.items)||out.playlists[key].title!==list.title){
      const id='my-'+copyId(key,list);
      if(!out.playlists[id])out.playlists[id]={...list,id,title:list.title+' · Backup'};
    }
  }
  for(const [key,row] of Object.entries(input.listeningSets||{})){
    ensure(safeId(key)&&record(row)&&stamp(row.t)&&Number.isInteger(row.at)&&row.at>=0&&record(row.done));
    const here=out.listeningSets[key];
    out.listeningSets[key]={...((here?.t||0)>row.t?here:row),done:{...row.done,...here?.done}};
  }
  for(const [key,round] of Object.entries(input.mapRounds||{})){
    ensure(safeId(key)&&validMapRound(round));
    const old=out.mapRounds?.[key];
    out.mapRounds||={};
    out.mapRounds[key]={...((old?.t||0)>round.t?old:round),best:Math.max(old?.best??-1,round.best)};
  }
  const practice=input.practice||{};
  for(const [key,round] of Object.entries(practice.rounds||{})){
    ensure(safeId(key)&&record(round)&&Array.isArray(round.items)&&record(round.results));
    if(!out.practice.rounds[key]||round.updated>out.practice.rounds[key].updated)out.practice.rounds[key]=round;
  }
  for(const [key,score] of Object.entries(practice.best||{})){
    ensure(safeId(key)&&record(score)&&stamp(score.right)&&stamp(score.length));
    const here=out.practice.best[key];
    if(!here||score.right/score.length>here.right/here.length)out.practice.best[key]=score;
  }
  ensure(record(practice.review||{}));
  out.practice.review={...practice.review,...out.practice.review};
  const streak=input.streak;
  if(streak&&text(streak.last)&&stamp(streak.n)&&(streak.last>out.streak.last||streak.last===out.streak.last&&streak.n>out.streak.n)){
    out.streak=streak;
  }
  const bookmarks=Array.isArray(parsed.listening)?parsed.listening.filter(position):[];
  const listening=recent([...positions.filter(position),...bookmarks],r=>r.id,80);
  return {out,listening,copies};
}
