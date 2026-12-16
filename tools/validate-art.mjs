#!/usr/bin/env node
// Validate the complete art catalogue, including the small offline editions.
// --draft permits chapters still in review and old revisions in a working copy.
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {BOOKS} from '../assets/js/lib/books.js';
import {byChapter,chapterFiles} from '../assets/js/lib/folio.js';
import {paintingNotes,artSources,paintingVerses} from '../assets/js/content/art-notes.js';

const draft=process.argv.includes('--draft');
const issues=[],missing=[],hashes=new Set(),files=new Set(),chapters=new Set(),books=new Set();
let used=0;
const guideTitles=new Set(),guideTexts=new Set();
const requireThat=(test,key,why)=>{if(!test)issues.push(key+' · '+why)};
const sha=b=>createHash('sha256').update(b).digest('hex').slice(0,15);
function dimensions(b){
  if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)+8!==b.length)return [];
  const kind=b.toString('ascii',12,16);
  if(kind==='VP8 ')return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
  if(kind==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
  if(kind==='VP8L'){const bits=b.readUInt32LE(21);return [1+(bits&16383),1+((bits>>>14)&16383)]}
  return [];
}
function checkRange(key,bounds,limit){
  const [a,b]=bounds;
  requireThat(Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&a<=b&&b<=limit,key,'invalid verses '+a+'–'+b+' of '+limit);
}
for(const book of BOOKS){
  const {id,v}=book;
  books.add(id);
  const rows=(await import('../assets/js/content/chapters/'+id+'.js')).default;
  requireThat(rows.length===v.length,id,'wrong number of chapter questions');
  for(let j=0;j<v.length;j++){
    const ref=id+'-'+(j+1),item=byChapter[ref];
    chapters.add(ref);
    const [first,last,fallback]=rows[j];
    checkRange(ref,[first,last],v[j]);
    if(paintingVerses[ref])checkRange(ref,paintingVerses[ref],v[j]);
    requireThat(!!paintingNotes[id],id,'missing book introduction');
    requireThat(!!paintingNotes[ref]||draft,ref,'missing chapter guide');
    if(paintingNotes[ref]){
      const [name,copy]=paintingNotes[ref];
      requireThat(!guideTitles.has(name)&&!guideTexts.has(copy),ref,'repeated chapter guide');
      guideTitles.add(name);guideTexts.add(copy);
    }
    requireThat(existsSync(new URL('../assets/art/'+fallback+'.webp',import.meta.url)),ref,'missing fallback '+fallback);
    if(!item){missing.push(ref);continue}
    requireThat(item.start===first&&item.end===last&&item.fallback===fallback,ref,'stale listening question anchor');
    requireThat(item.alt?.trim().length>8&&item.motif,ref,'missing description or animation');
    requireThat(item.center.every(n=>Number.isFinite(n)&&n>=0&&n<=1),ref,'invalid focal point');
    const pair=chapterFiles(ref);
    requireThat(pair.length===2,ref,'expected one preview and one full image');
    for(const [path,size,digest] of pair){
      const u=new URL(path,import.meta.url);
      if(!existsSync(u)){issues.push('Missing '+path);continue}
      const content=readFileSync(u),[w,h]=dimensions(content);
      const tiny=path.includes('/small/');
      requireThat(content.length===size&&sha(content)===digest,path,'size or digest changed');
      requireThat(!hashes.has(digest),path,'duplicate image');
      hashes.add(digest);files.add(path);used+=size;
      requireThat(w&&h&&Math.abs(w/h-2.4)<.18&&(tiny?w===480:w>=1750&&h>=716),path,'unexpected dimensions '+w+' × '+h);
    }
  }
}
for(const ref of [...Object.keys(byChapter),...Object.keys(paintingVerses)])requireThat(chapters.has(ref),ref,'unknown chapter');
for(const [key,[title,detail,source]] of Object.entries(paintingNotes)){
  requireThat(books.has(key)||chapters.has(key),key,'unknown subject');
  requireThat(title?.length&&detail?.length>=40,key,'missing explanation');
  if(source)requireThat(artSources[source],key,'unknown comparison source '+source);
}
for(const [key,[title,url]] of Object.entries(artSources)){
  const u=new URL(url);
  requireThat(title&&u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.'),key,'invalid source');
}
const old=[];
for(const dir of ['../assets/art/folio/','../assets/art/folio/small/']){
  for(const file of readdirSync(new URL(dir,import.meta.url))){
    if(file.endsWith('.webp')&&!files.has(dir+file))old.push(dir+file);
  }
}
if(!draft){
  if(missing.length)issues.push('Missing chapter paintings '+missing.join(', '));
  if(old.length)issues.push('Orphan files '+old.join(', '));
}
console.log(chapters.size+' chapters, '+(chapters.size-missing.length)+' original paintings, '+files.size+' files, '+(used/1048576).toFixed(1)+' MiB');
console.log(Object.keys(paintingNotes).length+' gallery notes, '+Object.keys(artSources).length+' sources, '+Object.keys(paintingVerses).length+' independent passages');
if(draft)console.log('In review '+missing.join(' ')+' · old files '+old.length);
if(issues.length){console.error(issues.slice(0,30).join('\n'));process.exitCode=1}
console.log(issues.length+' error(s)');
