// Common to the browser and pre-renderer. One item per journey lets the
// narration advance the map without stopping playback between scenes.
import { parseRef, BOOKS } from './ref.js';
import { sites } from './geography.js';
import { editionKey } from './edition-text.js';

export function spokenReference(input) {
  const r=typeof input==='string'?parseRef(input):input;
  if (!r) return input;
  const book=BOOKS[r.b];
  const title=(book.id==='psa' && r.ce===r.c?'Psalm':book.name).replace(/^[123]/,n=>['','First','Second','Third'][n]);
  const ch=book.v.length===1?'':(book.id==='psa'?' ':', chapter ')+r.c;
  if (!r.v) return title+ch+(r.ce>r.c?' through '+r.ce:'');
  if (r.ce>r.c) return title+ch+', verse '+r.v+', through chapter '+r.ce+', verse '+r.ve;
  return title+ch+(r.ve>r.v?', verses '+r.v+' through '+r.ve:', verse '+r.v);
}

export function journeyScript(j,passages) {
  const lines=[j.title+'. '+j.question+' Our readings come from the Berean Standard Bible.'];
  const labels=['Introduction'], step=[0], starts=[], scripture=[];
  j.stops.forEach(([id,ref,title,observation],i)=>{
    const place=id==='lod'?'Lydda':sites.get(id).name;
    const refs=passages[i].map(x=>x.text).filter(Boolean).join(' ');
    if (!refs) throw new Error('Missing passage '+ref);
    starts.push(lines.length);
    lines.push('Stop '+(i+1)+'. '+place+'. '+title+'. '+observation);
    labels.push(place);step.push(i);
    scripture.push(lines.length);
    lines.push(spokenReference(ref)+'.\n'+refs);
    labels.push(ref);step.push(i);
  });
  return {tr:'lessons',id:'atlas',ch:j.id,label:j.title,lines,labels,step,starts,scripture,key:editionKey(lines)};
}
