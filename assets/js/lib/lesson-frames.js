// Derive each cue's picture, reference and diagram from the authored lesson.
// Keep activity answers out of previews until the answer is being read.
import {parseRef,refHref,formatRef} from './ref.js';
import {cuePlaces} from './spoken-places.js';
import {passageArt} from './story-art.js';
function refOf(text){
  if(typeof text!=='string')return null;
  try{return parseRef(text)}catch{return null}
}
const source=block=>{
  if(block.type==='compare')return [block.left,block.right];
  return block.layers||block.stops||block.parts||block.events||block.items||block.lines||[];
};
const activities=new Set(['practice','evidence','quiz','observe','trace','decision','arrange','cards','pairs','measure','seasons','deed','ledger','lyre','reflect','voices']);
export function framesFor({lesson,script,cover,titles,types}){
  let picture=cover,ref=refOf(lesson.keyVerse),part=lesson.title;
  const stamps=[],regions=cuePlaces(lesson,script);
  for(const [i,cue] of script.map.entries()){
    const {b,p=0,k}=cue;
    const block=lesson.blocks[b]||{};
    const type=block.type||'intro';
    const list=source(block);
    const entry=list[p];
    if(type==='heading'&&block.title)part=block.title;
    const title=block.title||(type==='intro'?lesson.title:part);
    const pick=refOf(entry?.ref||entry?.range)||refOf(block.ref)||refOf(block.range);
    if(pick){ref=pick;picture=passageArt(pick)||picture}
    if(block.art)picture=block.art;
    if(type==='heading'&&!pick){
      const next=lesson.blocks.slice(b+1,b+4).find(x=>x.ref||x.art);
      const r=refOf(next?.ref);
      if(next?.art)picture=next.art;
      else if(r)picture=passageArt(r)||picture;
    }
    const strong=block.strong;
    const heading=type==='scripture'&&pick?(block.title||formatRef(pick)):type==='word'?cue.l:type==='intro'?lesson.title:type==='text'||type==='heading'?title:
      entry?.title||entry?.label||entry?.date||title;
    const tag=type==='intro'?'Introduction':type==='scripture'&&regions[i]?.length?'Places in the passage':(types[type]||'Lesson');
    const link=type==='journey'?{href:'#/atlas?journey='+encodeURIComponent(block.route)+'&step='+((block.step||0)+1),text:'Open route'}:
      strong?{href:'#/word/'+encodeURIComponent(strong),text:'Study '+strong}:
      ref?{href:refHref(ref),text:formatRef(ref)}:null;
    const count=script.map.filter(x=>x.b===b&&!x.k).length;
    const track=activities.has(type)||type==='journey'||count<2?null:
      script.map.flatMap((x,j)=>x.b===b&&!x.k?[{title:x.l,index:j}]:[]);
    stamps.push({i,b,places:regions[i]||[],tag,k,p,heading,context:titles[b]||title,picture,type,link,block,track,activity:activities.has(type)});
  }
  return stamps;
}
