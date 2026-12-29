// One recording for each book. The five traditional divisions of Psalms
// keep even the largest download small enough to save on a phone.
import {BOOKS} from './books.js';
import {editionKey} from './edition-text.js';
import {byChapter} from './folio.js';
import {paintingNotes} from '../content/art-notes.js';

const ordinal=['','First','Second','Third'];
const speak=s=>s.replace(/\b([123]) (?=Samuel|Kings|Chronicles|Corinthians|Thessalonians|Timothy|Peter|John)/g,(_,n)=>ordinal[n]+' ')
  .replace(/(\d+):(\d+)(?:[–-](\d+))?/g,(_,a,b,c)=>a+', verse'+(c?'s ':' ')+b+(c?' through '+c:''));
function sentence(title){
  return speak(title)+(/[!?.]$/.test(title)?'':'.');
}
// Keep the studio script independent of screen-reader edits to the
// description. Both recorded lines describe the same passage and scene.
const studioCaptions={
  'amo-9':'Ripe grapes and newly turned soil meet at harvest.',
  'mat-12':'A disciple picks heads of grain on the Sabbath.'
};
const memo=new Map();
export function galleryAlbums(book){
  if(memo.has(book.id))return memo.get(book.id);
  const {id,name,v}=book;
  const firsts=id==='psa'?[1,42,73,90,107]:[1];
  const [overview,body]=paintingNotes[id];
  const albums=firsts.map((first,i)=>{
    const last=(firsts[i+1]||v.length+1)-1;
    const ch=id+(firsts.length>1?'-'+(i+1):'');
    const label=name+(firsts.length>1?' '+first+'–'+last:'');
    const lines=first===1?['A walk through '+speak(name)+'.\n'+sentence(overview)+'\n'+speak(body)]:[];
    const cues=[];
    for(let c=first;c<=last;c++){
      const key=id+'-'+c;
      const [title,note]=paintingNotes[key];
      const chapter=id==='psa'?'Psalm '+c:v.length>1?'Chapter '+c:speak(name);
      cues.push({c,index:lines.length});
      lines.push(chapter+'.\n'+speak(studioCaptions[key]??byChapter[key].alt),sentence(title)+'\n'+speak(note));
    }
    return {tr:'lessons',id:'gallery',ch,label:'Chapter gallery · '+label,first,last,cues,lines,key:editionKey(lines)};
  });
  memo.set(id,albums);
  return albums;
}
export function galleryAlbum(b,c){
  return galleryAlbums(BOOKS[b]).find(a=>a.first<=c&&a.last>=c);
}
