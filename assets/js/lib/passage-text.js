// A reference belongs to the words themselves. Verse numbers, headings,
// controls and surrounding teaching prose stay out of the copied text.
import {h} from './dom.js';

export function verseId({b,c,v},edition){
  return [b,c,v,edition].join('.');
}
export function verseNode(row,edition,text=row.text){
  return h('span',{'data-scripture':verseId(row,edition)},text);
}
export function showVerses(parent,rows,edition,empty=''){
  const words=[];
  for(const row of rows){
    if(!row.text)continue;
    if(words.length)words.push(' ');
    words.push(verseNode(row,edition));
  }
  parent.replaceChildren(...(words.length?words:[empty]));
}
