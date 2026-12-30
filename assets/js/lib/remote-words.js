import {referenceData} from './reference-data.js';
import {voiceBeats} from '../content/voice-beats.js';

export function expandTicks(encoded,duration){
  if(!encoded)return null;
  const data=atob(encoded);
  const ticks=[];
  let time=0,next=1;
  for(let i=0;i<data.length;i++){
    const byte=data.charCodeAt(i);
    time+=(byte&127)*next;
    if(time>duration+20||next>2097152)throw Error('Timing outside recording');
    if(byte&128)next*=128;
    else{ticks.push(time);next=1}
  }
  if(next!==1)throw Error('Incomplete timing');
  return ticks;
}
// Web KJV uses a different cut from the local reading. The title, timing,
// start offset and voice must all match before any recorded mark is used.
export async function attachWordStarts(info,track,row){
  if(!track.catalog)return;
  const [book,number]=track.recording.replace('/','_').split('-');
  const id=track.id==='kjv-readers'?book.replace(/^KJV_/,'kjv-readers-'):book.replace('_','-');
  const data=await referenceData('cadence/chapters/'+id+'.json',voiceBeats[id]);
  const record=data?.[number];
  if(!record||record[6]!==track.id||!row.slice(0,4).every((v,i)=>v===record[i])||record[4].length!==info.m.length)return;
  info.w=record[4].map(code=>expandTicks(code,row[3]));
  if(record[5])info.postscript=record[5];
  if(record[7])info.wordBase=record[7];
}
