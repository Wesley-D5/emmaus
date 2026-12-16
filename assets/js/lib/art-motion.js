// Independent of the renderer. Offline downloads and the gallery use the
// same versioned filenames as the reader, including its smaller prints.
import { motionFiles } from '../content/motion.js';

export const paintingId=key=>key.startsWith('folio/')?key.slice(6,-16):'base-'+key;
export const effectsFor=key=>motionFiles[paintingId(key)]?.[2]||'';
export function rigFiles(id){
  const row=motionFiles[id];
  if(!row)return [];
  const entry=(name,sha,bytes)=>['../assets/art/motion/'+name+'-'+sha+'.json',bytes,sha];
  const files=[entry(id,row[0],row[1])];
  if(row[3])files.push(entry(id+'-detail',row[3],row[4]));
  return files;
}
const base=new URL('../../../data/',import.meta.url);
const saved=new Map(),pending=new Map();
const maxBytes=4600000;
let used=0;
// Only the compressed descriptions can be retained across page changes.
async function load(file,priority){
  const [path,length,digest]=file;
  if(saved.has(path)){
    const data=saved.get(path);
    saved.delete(path);saved.set(path,data);
    return data.value;
  }
  if(pending.has(path))return pending.get(path);
  const request=(async()=>{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),18000);
    try{
      const read=async(retry=false)=>{
        const response=await fetch(new URL(path,base),{
          priority,signal:controller.signal,cache:retry?'reload':'default'
        });
        if(!response.ok||response.redirected){
          const error=Error('Motion data unavailable');
          error.stop=response.redirected||response.status<500;
          throw error;
        }
        const buffer=await response.arrayBuffer();
        if(buffer.byteLength!==length)throw Error('Incomplete motion data');
        if(globalThis.crypto?.subtle){
          const sha=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
          const id=Array.from(sha.subarray(0,8),x=>x.toString(16).padStart(2,'0')).join('').slice(0,15);
          if(id!==digest)throw Error('Artwork and motion data do not match');
        }
        return JSON.parse(new TextDecoder().decode(buffer));
      };
      const value=await read().catch(async error=>{
        if(error.stop||controller.signal.aborted||navigator.onLine===false)throw error;
        await new Promise(resolve=>setTimeout(resolve,220));
        return read(true);
      });
      while(used+length>maxBytes&&saved.size){
        const first=saved.keys().next().value;
        used-=saved.get(first).length;saved.delete(first);
      }
      saved.set(path,{value,length});used+=length;
      return value;
    }finally{clearTimeout(timer);pending.delete(path)}
  })();
  pending.set(path,request);
  return request;
}
export async function getRig(key,detail=false,preview=false){
  const id=paintingId(key),files=rigFiles(id);
  if(!files.length)throw Error('Unknown painting');
  const data=await load(detail&&files[1]||files[0],preview?'low':'auto');
  if(data.id!==id||key.startsWith('folio/')&&!key.endsWith('-'+data.hash))throw Error('Mismatched motion data');
  return data;
}
