import {gunzipSync} from './gunzip.js';

// Keep the chapter URL and the concise notes readable during upgrades. The
// final row is a size-limited gzip member, decoded only for a chapter in use.
export const packedNotes=rows=>Array.isArray(rows)&&rows.at(-1)?.[2]==='gz2';
export async function decodeNotes(rows){
  if(!Array.isArray(rows))throw Error('Unexpected commentary chapter');
  if(!packedNotes(rows))return rows;
  const [,, ,data,size,count]=rows.at(-1);
  if(!Number.isSafeInteger(size)||size<2||size>2097152||!Number.isSafeInteger(count)||count<0||
     typeof data!=='string'||data.length>3000000)throw Error('Unexpected commentary size');
  const binary=atob(data);
  const bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  if(bytes.length<18||new DataView(bytes.buffer).getUint32(bytes.length-4,true)!==size)throw Error('Incomplete commentary');
  let expanded;
  if(typeof DecompressionStream==='function'){
    try{
      const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
      const reader=stream.getReader();
      const out=new Uint8Array(size);
      let offset=0;
      while(true){
        const {value,done}=await reader.read();
        if(done)break;
        if(value.length>size-offset){await reader.cancel();throw Error('Unexpected data')}
        out.set(value,offset);
        offset+=value.length;
      }
      if(offset===size)expanded=out;
    }catch{/* Some WebViews expose the API without gzip support. */}
  }
  if(!expanded)expanded=gunzipSync(bytes,{out:new Uint8Array(size)});
  if(expanded.length!==size)throw Error('Incomplete commentary text');
  const extra=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(expanded));
  if(!Array.isArray(extra)||extra.length!==count)throw Error('Incomplete commentary index');
  return rows.slice(0,-1).concat(extra).sort((a,b)=>(a[1]-a[0])-(b[1]-b[0])||a[0]-b[0]);
}
