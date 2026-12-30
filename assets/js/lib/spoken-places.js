// References resolve homonyms before a place can be plotted. A number of
// biblical people share a name with a town. Don't turn them into map pins.
import {PLACES,sites,statusLabel,placeMap,nameOf} from './geography.js';
import {parseRef,gv} from './ref.js';
const index=new Map();
const ambiguous=new Set(('Put Laban Adam Tamar Bilhah Ephraim Ramah Midian Sheba Uz Shema Ham Media Sin North East South West River Dan Moreh Tob Tema Dura Terah Abiezer Bethuel Nahor Nimrod Shen Amalek Eglon Havilah Hezron Reuben Levi Judah Benjamin Simeon Naphtali Gad Manasseh Zebulun Asher Kish Samuel Gilead Ephrathah Shur Zion Cush Edom Moab Ammon Shem Ashur').split(' '));
const skip=new Set(['West','South','East','North','River','Put','Sin','Holy Place','Most Holy Place','Second Quarter','Laban','Adam','Tamar','Bilhah','Shema','Ham','Tob','Terah','Abiezer','Bethuel','Nahor','Nimrod','Hezron','Shem']);
for(const p of PLACES){
  if(skip.has(p.name)||p.name.length<=2&&p.name!=='Ur')continue;
  if(!index.has(p.name))index.set(p.name,[]);
  index.get(p.name).push(p);
}
for(const [phrase,id] of Object.entries({'Lake of Galilee':'sea-of-galilee','Sea of Tiberias':'sea-of-galilee','Sinai':'mount-sinai',
  'Mount of Olives':'mount-of-olives','Antioch in Pisidia':'antioch-2','Pisidian Antioch':'antioch-2','Syrian Antioch':'antioch-1',
  'River Jordan':'jordan','Jordan River':'jordan','Mount Zion':'zion','Jaffa':'joppa','Sea of Galilee':'sea-of-galilee'})){
  if(sites.get(id))index.set(phrase,[sites.get(id)]);
}
const quote=word=>word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=new RegExp('\\b(?:'+[...index.keys()].sort((a,b)=>b.length-a.length).map(quote).join('|')+')\\b','gu');
export function mentions(line,ref){
  if(!line)return [];
  const r=typeof ref==='string'?parseRef(ref):ref;
  const from=r&&gv(r.b,r.c,r.v||1),to=r&&gv(r.b,r.ce||r.c,r.ve||r.v||1);
  const used=new Set(),list=[];
  for(const m of line.matchAll(pattern)){
    const name=m[0],choices=index.get(name);
    const direct=r&&choices.find(p=>p.refs.some(v=>v>=from&&v<=to));
    const lead=line.slice(Math.max(0,m.index-24),m.index);
    if(!direct&&ambiguous.has(name)&&!/(?:in|to|from|toward|through|at|near|land of|mount|fields of|border of|into|across|valley of) (?:the )?$/i.test(lead))continue;
    if(/\b(?:book|letter|letters|epistle) (?:of|to) $/i.test(lead)&&['Jeremiah','Ruth','Judges','James','Numbers','John'].includes(name))continue;
    const p=direct||choices[0];
    if(!p||p.kind==='people group'||used.has(p.id))continue;
    const first=lead.length&&line.slice(0,m.index).trim();
    const at=first?first.split(/\s+/).length:0;
    list.push({p,at,name:nameOf(p),label:statusLabel(p),href:placeMap(p.id)});
    used.add(p.id);
  }
  return list;
}

export function cuePlaces(lesson,script){
  const seen=new Map();
  return script?.map.map(({b,k},i)=>{
    const block=lesson.blocks[b];
    if(block?.type==='journey')return [];
    if(!seen.has(b))seen.set(b,new Set());
    const local=seen.get(b);
    const found=mentions(script.lines[i],block?.ref||block?.range||lesson.keyVerse);
    return found.map(m=>{
      const first=!local.has(m.p.id);local.add(m.p.id);return {...m,first};
    });
  })||[];
}
