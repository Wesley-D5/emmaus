// A backup is additive. Sync also has to respect edits and removals. Rebase
// each record against the exact snapshot last acknowledged by both sides.
// Edits made to unrelated records never compete for one device timestamp.
import {combineBackup} from './backup.js';

const own=(o,k)=>Object.hasOwn(o||{},k);
const fields=(...sources)=>new Set(sources.flatMap(o=>Object.keys(o||{})));
export function sameStudy(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>sameStudy(v,b[i]));
  const k=Object.keys(a);
  return k.length===Object.keys(b).length&&k.every(id=>own(b,id)&&sameStudy(a[id],b[id]));
}

const encoded=s=>JSON.stringify({app:'emmaus',version:2,data:s.data,listening:s.listening});
export function acceptStudy(value,defaults,refKey){
  if(!value?.data||!Array.isArray(value.listening)||!value.data.notes||!value.data.courses)
    throw Error('This study copy cannot be opened. Your progress is still on this device.');
  const {out,listening}=combineBackup(encoded(value),defaults,[],refKey);
  delete out.settings;
  return {data:out,listening};
}
const asMap=(array,makeKey)=>Object.fromEntries((array||[]).map(row=>[makeKey(row),row]));
function align(old,here,away,concurrent){
  for(const k of fields(old,here,away)){
    const a=here[k],b=away[k],before=old?.[k];
    if(sameStudy(a,b)||sameStudy(before,b)){delete away[k];continue}
    if(sameStudy(before,a)){
      if(b===undefined)delete here[k];else here[k]=b;
      delete away[k];continue;
    }
    // Both sides changed. Preserve the surviving edit after a concurrent
    // removal. The ordinary backup merger keeps both versions of written work.
    if(a!==undefined&&b!==undefined&&concurrent)concurrent(k,before,a,b,here,away);
  }
}
function newer(k,o,a,b,x,y){
  if((b?.t||b?.updated||0)>(a?.t||a?.updated||0))x[k]=b;
  delete y[k];
}
function course(k,o,a,b){
  if(!o)return;
  if(!!a.pinned===!!o.pinned)a.pinned=b.pinned;
  else if(!!b.pinned===!!o.pinned)b.pinned=a.pinned;
  align(o.place,a.place||={},b.place||={});
}
function plan(k,o,a,b,x,y){
  if(!o||a.start!==b.start)return;
  for(const part of ['done','manual','seen'])align(o[part],a[part]||={},b[part]||={});
  for(const day of fields(a.done,b.done,a.manual,b.manual)){
    const done=Math.max(a.done[day]||0,b.done[day]||0);
    const manual=Math.max(a.manual[day]||0,b.manual[day]||0);
    if(done&&manual){
      const field=done> manual?'manual':'done';delete a[field][day];delete b[field][day];
    }
  }
  a.t=Math.max(a.t||0,b.t||0);
}
export function joinStudy(old,left,right,refKey){
  const local=structuredClone(left),remote=structuredClone(right);
  if(old){
    const x=local.data,y=remote.data,z=old.data;
    const resolve={courses:course,plans:plan,excerpts:newer};
    for(const k of fields(x,y)){
      if(['guide','history','memory','streak','practice','settings'].includes(k))continue;
      align(z[k],x[k]||={},y[k]||={},resolve[k]);
    }
    for(const k of ['rounds','review','best'])align(z.practice[k],x.practice[k],y.practice[k],k==='review'?newer:null);
    const arrays=(root,field,id)=>{
      const o=root?old.data:old,a=root?x:local,b=root?y:remote;
      const here=asMap(a[field],id),there=asMap(b[field],id);
      align(asMap(o[field],id),here,there);
      a[field]=Object.values(here);b[field]=Object.values(there);
    };
    arrays(true,'memory',r=>refKey(r.ref));
    arrays(false,'listening',r=>r.id);
  }
  const {out,listening,copies}=combineBackup(encoded(remote),local.data,local.listening,refKey);
  for(const [id,doc] of Object.entries(out.docs)){
    if(id.startsWith('ncopy')&&!left.data.docs[id]&&!right.data.docs[id])
      doc.title=doc.title.replace(/^From backup · /,'Also saved · ');
  }
  delete out.settings;
  return {snapshot:{data:out,listening},copies};
}
