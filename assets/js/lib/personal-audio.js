// Audio chosen by the reader stays in IndexedDB. One file per edition/chapter.
// Keep this database separate from notes, export data and installable packs.
import {BOOKS,CHAPTERS,bookIndex} from './ref.js';
import {h,plural} from './dom.js';
import {openModal,toast} from './ui.js';
import {icon} from './icons.js';
import {settings,setSetting} from './store.js';

const database='emmaus-personal-audio';
let pending;
function open(){
  if(!pending)pending=new Promise((resolve,reject)=>{
    if(!window.indexedDB){reject(new Error('No browser storage'));return;}
    const request=indexedDB.open(database,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('files');
    request.onsuccess=()=>{
      request.result.onversionchange=()=>{request.result.close();pending=null};
      resolve(request.result);
    };
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Close other Emmaus windows to update storage.'));
  }).catch(e=>{pending=null;throw e});
  return pending;
}
async function run(mode,job){
  const db=await open();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('files',mode),files=tx.objectStore('files');
    const q=job(files);
    tx.oncomplete=()=>resolve(q?.result);
    tx.onerror=tx.onabort=()=>reject(tx.error||q?.error||new Error('Storage unavailable'));
  });
}
export const personalKey=(tr,b,c)=>tr+'/'+BOOKS[b].id+'-'+c;
export const personalKeys=()=>run('readonly',s=>s.getAllKeys());
async function savedFile(k){
  const entry=await run('readonly',s=>s.get(k));
  return entry?.bytes ? new Blob([entry.bytes],{type:entry.type}) : entry;
}
// Some Safari configurations allow IDB writes but reject blob-backed data.
// Fall back to a portable record one chapter at a time to bound peak memory.
let useBytes=false;
async function storeFile(key,file){
  if(!useBytes){
    try{return await run('readwrite',s=>s.put(file.slice(0,file.size,file.type),key))}
    catch(err){
      if(err.name==='QuotaExceededError')throw err;
      useBytes=true;
    }
  }
  const bytes=await file.arrayBuffer();
  await run('readwrite',s=>s.put({bytes,type:file.type},key));
}
export async function ownTrack(tr,b,c){
  const key=personalKey(tr,b,c);
  try{
    if(!await run('readonly',s=>s.count(key)))return null;
    return {id:'personal',tr,name:'My recording',kind:'owned',note:'On this device · Estimated verse timing',blob:()=>savedFile(key)};
  }catch{return null}
}
function fileRef(f){
  const cleaned=f.name.replace(/\.[^.]+$/,'').toLowerCase().replace(/[_\s-]+/g,' ').trim();
  const match=cleaned.match(/(?:^|\s)([123]?\s*[a-z]+(?: [a-z]+){0,3}?)\s*(?:chapter\s*)?(\d{1,3})(?:\s|$)/);
  if(!match)return;
  const c=+match[2], words=match[1].trim().split(' ');
  for(let i=0;i<words.length;i++){
    const b=bookIndex(words.slice(i).join(' '));
    if(b>=0&&BOOKS[b].v[c-1])return {b,c};
  }
}
function validAudio(file){
  return new Promise(resolve=>{
    const a=new Audio(),url=URL.createObjectURL(file);
    let settled=false;
    const cleanup=ok=>{
      if(settled)return;settled=true;clearTimeout(timer);
      a.removeAttribute('src');a.load();URL.revokeObjectURL(url);resolve(ok);
    };
    const timer=setTimeout(()=>cleanup(false),10000);
    a.preload='metadata';
    a.onloadedmetadata=()=>cleanup(Number.isFinite(a.duration)&&a.duration>.1);
    a.onerror=()=>cleanup(false);
    a.src=url;
  });
}
const ico=name=>h('i',{'aria-hidden':'true',html:icon(name)});
function fileSize(n){
  return n>1024**3?(n/1024**3).toFixed(1)+' GB':(n/1024**2).toFixed(1)+' MB';
}

export function personalDialog({tr,b,c,onChange}){
  let canceled=false,changed=false,files=[],keys=new Set(),busy=false;
  const index=CHAPTERS.findIndex(r=>r.b===b&&r.c===c);
  const label=({b,c})=>BOOKS[b].name+' '+c;
  const current=personalKey(tr,b,c);
  return openModal((modal,close)=>{
    const input=h('input',{type:'file',accept:'.mp3,.m4a,.aac,.wav,.mp4,.ogg,.flac,.opus,.webm,audio/*',multiple:true,'aria-label':'Select chapter recordings'});
    const order=h('select',{'aria-label':'Assign files to chapters'},
      h('option',{value:'series'},'In file name order from '+label({b,c})),
      h('option',{value:'names'},'Find books and chapters in file names'));
    const preview=h('div.ear-files'),actions=h('div.ear-file-actions');
    const feedback=h('p.ear-feedback',{role:'status','aria-live':'polite'});
    const submit=h('button.btn.btn-accent',{disabled:true,onclick:save},'Add recordings');
    const cancel=h('button.btn.btn-soft',{onclick:close},'Close');
    const summary=h('h3','Choose audio files');
    const here=h('div.ear-storage');
    function assigned(){
      return files.map((f,i)=>{
        const ref=order.value==='names'?fileRef(f):CHAPTERS[index+i];
        return {file:f,ref,key:ref&&personalKey(tr,ref.b,ref.c)};
      });
    }
    function show(){
      order.hidden=files.length<2;
      const list=assigned(),mapped=new Set(list.map(x=>x.key));
      const replaced=list.filter(x=>keys.has(x.key)).length;
      const invalid=list.some(x=>!x.ref)||mapped.size!==list.length;
      const total=files.reduce((n,f)=>n+f.size,0);
      const bytes=files.length?' · '+fileSize(total):'';
      summary.textContent=files.length?plural(files.length,'file')+bytes:'Choose audio files';
      feedback.textContent=invalid?'Some files have missing or duplicate chapters. Review the order or choose fewer files.':replaced?'This selection replaces '+plural(replaced,'saved chapter')+'.':'';
      submit.disabled=busy||invalid||!list.length;
      submit.textContent=replaced?'Import and replace':'Add recordings';
      preview.replaceChildren(...list.map(x=>h('div',{class:x.ref?'':'missing'},h('span',{title:x.file.name},x.file.name),h('b',x.ref?label(x.ref):'Unassigned'),keys.has(x.key)?h('small','Replace'):null)));
    }
    async function refresh(){
      try{
        keys=new Set(await personalKeys());
        const count=Array.from(keys).filter(k=>k.startsWith(tr+'/')).length;
        here.replaceChildren(h('span',plural(count,'saved chapter')+' in '+tr));
        if(count){
          const btn=h('button',{onclick:()=>confirmDelete(false)},'Remove '+tr+' files');
          if(keys.has(current))here.append(h('button',{onclick:()=>confirmDelete(true)},'Remove '+label({b,c})));
          here.append(btn);
        }
        show();
      }catch{feedback.textContent='This browser is blocking local audio storage.';submit.disabled=true}
    }
    function confirmDelete(single){
      if(busy)return;
      const matches=Array.from(keys).filter(k=>single?k===current:k.startsWith(tr+'/'));
      const msg=single?'Remove your recording of '+label({b,c})+'?':'Remove '+plural(matches.length,'recording')+' for '+tr+' from this browser?';
      here.replaceChildren(h('span',msg),h('button',{onclick:refresh},'Cancel'),h('button',{onclick:async()=>{
        try{await run('readwrite',store=>{for(const key of matches)store.delete(key)});changed=true;await refresh();}
        catch{feedback.textContent='The files could not be removed.'}
      }},'Remove'));
    }
    async function save(){
      if(busy||!files.length)return;
      busy=true;submit.disabled=true;input.disabled=true;order.disabled=true;
      const list=assigned();let finished=0;
      try{
        for(const {key,file} of list){
          if(canceled)return;
          feedback.textContent='Checking and saving '+(finished+1)+' of '+list.length+'…';
          if(!await validAudio(file))throw new Error('Could not play '+file.name+'. Try an MP3 or M4A file.');
          if(canceled)return;
          await storeFile(key,file);
          finished++;changed=true;
          if(canceled){onChange?.();return;}
        }
        setSetting('narratorBy',{...settings.narratorBy,[tr]:'personal'});
        toast(plural(finished,'chapter')+' added to '+tr,'headphones');close();
      }catch(e){
        busy=false;input.disabled=false;order.disabled=false;
        await refresh();
        feedback.textContent=finished+' saved. '+(e.name==='QuotaExceededError'?'The browser is out of storage.':e.message||'Try fewer files at a time.');
      }
    }
    input.addEventListener('change',()=>{
      files=Array.from(input.files).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
      order.value='series';show();
    });
    actions.append(cancel,submit);
    order.addEventListener('change',show);
    modal.append(h('div.ear-own',h('header',ico('headphones'),h('h2','My audio · '+tr)),
      h('p','Choose recordings you can use, one file per chapter. They stay in this browser. Verse timing is estimated.'),
      h('p','Start at '+label({b,c})+'. Check that the recording matches the translation and the order below.'),
      summary,input,order,preview,feedback,here,actions));
    show();refresh();
  },{label:'My recordings for '+tr,onClose:()=>{canceled=true;if(changed)onChange?.()}});
}
