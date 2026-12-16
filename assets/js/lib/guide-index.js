import {BOOKS,parseRef,formatRef,gv,verseCount} from './ref.js';
import {READINGS} from '../content/passage-voices.js';
import {STORIES} from '../content/word-stories.js';
import {GUIDE_WORDS,GUIDE_CHAPTERS} from '../content/guide-words.js';
import {storyArt,passageArt} from './story-art.js';
import {entryHref} from './word-tools.js';
import {learningHref} from './reading-notes.js';

export const normalizeTopic=s=>String(s??'').normalize('NFKD').replace(/\p{M}+/gu,'').toLowerCase()
  .replace(/[’'ʻʾʿ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const rows=[];
function add(item,fields){
  const {r,ref,title}=item,book=BOOKS[r.b];
  item.point=gv(r.b,r.c,r.v||1);
  item.end=gv(r.b,r.ce,r.ve||verseCount(r.b,r.ce));
  item.book=book.id;
  item.terms=[title,item.latin,item.script,item.id].map(normalizeTopic).filter(Boolean);
  item.primary=normalizeTopic([ref,title,book.name,book.id,book.code,...fields].join(' '));
  item.secondary=normalizeTopic(item.summary+' '+(item.related||''));
  rows.push(item);
}
for(const [ref,title,summary,other,options] of READINGS){
  const r=parseRef(ref);
  add({kind:'passage',r,ref,title,summary,count:options.length,related:options.map(o=>o[0]+' '+o[1]+' '+o[2]).join(' '),
    art:passageArt(r),url:tr=>learningHref(r,tr)},[]);
}
for(const [id,items] of Object.entries(STORIES)){
  const [script,latin,gloss]=GUIDE_WORDS[id]||['','',''];
  for(const [ref,title,summary,art,triggers,next,instances] of items){
    const r=parseRef(ref);
    add({kind:'word',r,ref,title,summary,script,id,latin,gloss,art,related:(instances||[]).flat().join(' '),
      url:tr=>entryHref(id,ref,tr)},[id,id.replace(/^(G|H)0+/,'$1'),script,latin,gloss,triggers]);
  }
}

for(const [b,book] of BOOKS.entries()){
  for(const [i,[v,ve,caption,title]] of GUIDE_CHAPTERS[book.id].entries()){
    const c=i+1,r={b,c,v,ce:c,ve};
    add({kind:'chapter',r,ref:formatRef(r),title,summary:caption,art:storyArt(b,c),
      url:tr=>'#/read/'+book.id+'/'+c+'?study=1&t='+tr},[caption]);
  }
}
// Match original script, a scholarly spelling, a short English gloss, a
// number or a phrase. Primary matches come before details inside a reading.
export function subjects(query='',kind='',book=''){
  const phrase=normalizeTopic(query),words=phrase.split(' ').filter(Boolean);
  const ref=query.trim()&&parseRef(query.trim());
  const hasChapter=ref&&/\d\s*$/.test(query);
  const first=hasChapter?gv(ref.b,ref.c,ref.v||1):0;
  const last=hasChapter?gv(ref.b,ref.ce,ref.ve||verseCount(ref.b,ref.ce)):0;
  const rank=row=>{
    if(ref){
      if(row.r.b!==ref.b)return 0;
      if(!hasChapter)return 3;
      return row.point<=last&&first<=row.end?5:0;
    }
    if(!words.length)return 1;
    if(row.terms.includes(phrase))return 4;
    const main=' '+row.primary+' ',extra=' '+row.secondary+' ';
    if(main.includes(' '+phrase+' '))return 3;
    if(words.every(w=>main.includes(' '+w)))return 2;
    return words.every(w=>main.includes(' '+w)||extra.includes(' '+w))?1:0;
  };
  const include=r=>(!book||r.book===book)&&(!kind||r.kind===kind);
  const hits=rows.filter(include).map(item=>({item,score:rank(item)})).filter(d=>d.score);
  const urgency={passage:0,word:1,chapter:2};
  const sort=(a,b)=>b.score-a.score||a.item.point-b.item.point||urgency[a.item.kind]-urgency[b.item.kind];
  const canon=hits.sort(sort).map(d=>d.item);
  if(book||words.length)return canon;
  // First page gives each book a place instead of sending everyone
  // through fifty chapters of Genesis before the next book.
  const books=new Map(),out=[];
  const sorted=kind?canon:canon.sort((a,b)=>a.r.b-b.r.b||urgency[a.kind]-urgency[b.kind]||a.point-b.point);
  for(const row of sorted){
    if(!books.has(row.book))books.set(row.book,[]);
    books.get(row.book).push(row);
  }
  for(let i=0;out.length<canon.length;i++)for(const items of books.values())if(items[i])out.push(items[i]);
  return out;
}
export const guides=rows;
