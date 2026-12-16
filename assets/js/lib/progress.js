// Optional, same-origin account sync. A visitor has to opt in on each browser.
// We store the common ancestor separately, so offline edits and deletions can
// be reconciled without shipping a device's settings or downloaded recordings.
import CONFIG from '../../../config.js';
import {studyDefaults,studyHooksFor,studyCopy,acceptRemote,state,memoryKey,subscribe,emit} from './store.js';
import {joinStudy,sameStudy,acceptStudy} from './study-merge.js';

const flag='emmaus:paired:v1';
const key='common';
const watchers=new Set();
let opening,started=false,active=false,timer=0,attempt=0,change=0,runAgain=false;
let fetcher,generation=0,status='',trouble='',recentCopies=0,lastCheck=0;

const pair=()=>{
  if(!CONFIG.online)return null;
  try{
    const info=JSON.parse(localStorage.getItem(flag));
    if(info?.scope&&info?.series)return info;
  }catch{}
  return null;
};
const info=()=>({enabled:!!pair(),active,status,trouble,time:pair()?.time||0,copies:recentCopies,offline:!navigator.onLine});
const notify=()=>{for(const fn of watchers)fn(info())};
export function watchProgress(fn){watchers.add(fn);fn(info());return ()=>watchers.delete(fn)}
function database(){
  return opening||=new Promise((resolve,reject)=>{
    const req=indexedDB.open('emmaus-paired-study',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('history');
    req.onerror=()=>{opening=null;reject(Error('To use sync, allow site storage in this browser.'))};
    req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();opening=null};resolve(req.result)};
  });
}
async function common(what,value){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('history',what==='get'?'readonly':'readwrite');
    const obj=tx.objectStore('history');
    const req=what==='get'?obj.get(key):what==='delete'?obj.delete(key):obj.put(value,key);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(Error('Could not save the sync checkpoint. Check your browser storage.'));
  });
}
const sameReader=(a,b)=>!!a&&a.scope===b?.scope&&a.series===b.series;
function localPayload(data){
  return acceptStudy({data:{...studyDefaults(),...data},listening:[]},studyDefaults(),memoryKey);
}
function reconcile(previous,latest){
  if(previous===latest||!latest||!pair())return;
  // A second tab may have saved an edit since this tab last wrote.
  const old=previous&&localPayload(JSON.parse(previous));
  const {snapshot}=joinStudy(old,localPayload(state),localPayload(JSON.parse(latest)),memoryKey);
  Object.assign(state,snapshot.data);
}
function schedule(delay=2000){
  if(!pair()||!navigator.onLine)return;
  clearTimeout(timer);
  timer=setTimeout(()=>{timer=0;void syncProgress()},delay);
}
function changed(audio=false){
  if(!pair())return;
  change++;
  if(!active)status=navigator.onLine?'Saving changes…':'Saved on this device';
  notify();
  if(audio&&timer)return;
  schedule(audio?8500:1800);
}
function detach(){
  generation++;clearTimeout(timer);timer=0;runAgain=false;
  fetcher?.abort();
  try{localStorage.removeItem(flag)}catch{}
  studyHooksFor(null);
  void common('delete').catch(()=>{});
  lastCheck=0;recentCopies=0;trouble='';status='';notify();
}
export function pauseProgress(){
  detach();
  status='Sync is off here. Your study data stays on this device and in your private copy.';
  notify();
}
const hooks=()=>studyHooksFor({reconcile,changed,disconnect:detach});
const halted=()=>Error('The sync session ended.');
const accountMessage='This browser is linked to a different ChatGPT account. Sign back in to resume. Nothing was transferred.';
const networkMessage='Could not reach your private study copy. Your changes are saved here. Try again when connected.';
async function talk(method,headers,body){
  const controller=fetcher=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),24000);
  try{
    let result;
    try{
      result=await fetch('/api/progress',{method,headers:{'X-Emmaus-Study':'1',...headers},body,
        cache:'no-store',credentials:'same-origin',redirect:'error',signal:controller.signal});
    }catch{throw Error(networkMessage)}
    if(result.status===401||result.status===403)throw Error('Sign in to this private Emmaus site again to resume sync.');
    if(result.status===413)throw Error('This copy is larger than 4 MB. Your local study data is safe. Save a backup under Your data.');
    if(result.status===412)return null;
    if(!result.ok)throw Error(networkMessage);
    const scope=result.headers.get('X-Emmaus-Reader'),revision=result.headers.get('X-Emmaus-Revision');
    if(!scope||!revision)throw Error('Refresh Emmaus and sign in to your private site to sync.');
    const data=result.status===200?await result.json():null;
    return {scope,revision,data,unchanged:result.status===204&&method==='GET'&&revision!=='empty'&&revision===headers['X-Emmaus-Revision']};
  }finally{clearTimeout(timeout);if(fetcher===controller)fetcher=null}
}
const upload=(from,value)=>talk('PUT',{'Content-Type':'application/json','X-Emmaus-Reader':from.scope,'X-Emmaus-Revision':from.revision},JSON.stringify(value));
function stale(){
  detach();
  status='Sync paused because the private copy was reset elsewhere. This browser still has its own copy.';
  notify();
}
async function exchange(mode,seq){
  const start=pair();
  if(mode!=='link'&&!start)return;
  const valid=()=>seq===generation&&(!start?!pair():sameReader(start,pair()));
  let saved=await common('get');
  if(!sameReader(start,saved))saved=null;
  for(let pass=0;pass<5;pass++){
    if(!valid())throw halted();
    const from=await talk('GET',saved?{'X-Emmaus-Revision':saved.revision}:{});
    if(!valid())throw halted();
    if(!from)continue;
    if(start&&start.scope!==from.scope)throw Error(accountMessage);
    const remote=from.data;
    if(remote&&(remote.version!==1||!remote.series||typeof remote.cleared!=='boolean'))throw Error('Update Emmaus before syncing this study copy.');
    if(start&&!from.unchanged&&(!remote||remote.series!==start.series||remote.cleared)){stale();return}
    if(mode==='clear'){
      const result=await upload(from,{version:1,t:Date.now(),series:crypto.randomUUID(),cleared:true});
      if(!valid())throw halted();
      if(!result)throw Error('Another device just saved changes. Check those changes before removing the copy.');
      detach();status='Private copy removed. Studies saved in each browser remain there.';notify();
      return;
    }
    const activeRemote=remote&&!remote.cleared;
    const snapshot=from.unchanged?saved.snapshot:activeRemote?acceptStudy(remote.payload,studyDefaults(),memoryKey):null;
    const series=start?.series||(activeRemote&&remote.series)||crypto.randomUUID();
    const take=()=>acceptStudy(studyCopy(),studyDefaults(),memoryKey);
    const local=take();
    let {snapshot:next,copies}=snapshot?joinStudy(saved?.snapshot,local,snapshot,memoryKey):{snapshot:local,copies:0};
    const stamp=Date.now();
    if(!valid())throw halted();
    let response=from;
    if(!sameStudy(snapshot,next)){
      response=await upload(from,{version:1,series,t:stamp,cleared:false,payload:next});
      if(!valid())throw halted();
      if(!response){saved=await common('get');if(!sameReader(start,saved))saved=null;continue}
    }
    const live=take();
    let merged=next;
    if(!sameStudy(live,local)){
      const result=joinStudy(local,live,next,memoryKey);
      merged=result.snapshot;copies+=result.copies;
    }
    const altered=!sameStudy(merged,live);
    if(altered)acceptRemote(merged);
    const pairing={scope:from.scope,series,time:stamp};
    const observed=change;
    await common('put',{...pairing,revision:response.revision,snapshot:next});
    if(!valid())throw halted();
    localStorage.setItem(flag,JSON.stringify(pairing));hooks();
    lastCheck=Date.now();attempt=0;trouble='';
    if(copies)recentCopies=copies;
    status=altered?'Study progress updated':'Up to date';
    if(!sameStudy(merged,next)||change!==observed)runAgain=true;
    if(altered)emit('progress-updated');
    return;
  }
  throw Error('Two devices saved changes together. Emmaus will try again.');
}
export async function syncProgress(mode='sync'){
  if(!CONFIG.online)return;
  if(active){if(mode==='sync')runAgain=true;return}
  if(!pair()&&mode!=='link')return;
  clearTimeout(timer);timer=0;
  const seq=generation;active=true;runAgain=false;trouble='';
  status=mode==='clear'?'Removing the private copy…':'Checking for progress…';notify();
  try{
    if(navigator.locks?.request)await navigator.locks.request('emmaus-progress',()=>exchange(mode,seq));
    else await exchange(mode,seq);
  }catch(e){
    if(seq===generation){
      status='';trouble=e.message||networkMessage;
      if(mode==='sync'&&trouble!==accountMessage&&navigator.onLine){
        attempt++;schedule(Math.min(240000,6500*2**Math.min(attempt,6)));
      }
    }
  }finally{
    active=false;notify();
    if(runAgain&&seq===generation&&!trouble)schedule(1200);
  }
}
export function startProgress(){
  if(!CONFIG.online||started)return;
  started=true;
  if(pair())hooks();
  subscribe('saved-position',()=>changed(true));
  const foreground=()=>{
    if(pair()&&!document.hidden&&Date.now()-lastCheck>6000)schedule(50);
  };
  window.addEventListener('online',()=>{notify();schedule(350)});
  window.addEventListener('offline',notify);
  window.addEventListener('focus',foreground);
  window.addEventListener('pageshow',foreground);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(timer&&pair()&&navigator.onLine)void syncProgress()}
    else foreground();
  });
  window.addEventListener('storage',e=>{
    if(e.key===flag||e.key===null){
      if(pair()){hooks();trouble='';status='';if(!active)lastCheck=pair()?.time||0}
      else{generation++;studyHooksFor(null);clearTimeout(timer);timer=0;status='Sync is off on this device.'}
      notify();
    }
    if(e.key==='emmaus:v1'&&pair()&&!active)foreground();
  });
  if(pair())void syncProgress();
}
