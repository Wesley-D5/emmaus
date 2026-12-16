// Check the release catalog in a regular checkout without studio masters.
// The audio release process separately verifies the remote file digests.
import {strict as assert} from 'node:assert';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {CHAPTERS,BOOKS} from '../assets/js/lib/ref.js';
import {editionKey} from '../assets/js/lib/edition-text.js';
import {COURSE_IDS,loadCourse} from '../assets/js/content/courses/index.js';
import {discover} from '../assets/js/lib/discovery.js';
import {recordingAddress} from '../assets/js/lib/distribution.js';
import {ensemble} from '../assets/js/content/ensemble.js';
import {RECORDING_NOTES} from '../assets/js/content/recording-notes.js';

const path=s=>new URL('../'+s,import.meta.url);
const json=s=>JSON.parse(readFileSync(path(s+'.json'),'utf8'));
const bytes=s=>readFileSync(path(s));
const run=(s,...args)=>execFileSync(process.execPath,[fileURLToPath(path('tools/narration/'+s+'.mjs')),...args],{encoding:'utf8',maxBuffer:16*1024*1024});
const expected=new Map();
function register(slug,row){
  assert(!expected.has(slug),slug);
  assert(row.lines.length&&editionKey(row.lines)===row.key,slug);
  expected.set(slug,{key:row.key,n:row.lines.length});
}
function timing(slug,meta,{n,key},voice){
  assert.equal(meta.voice,voice,slug);
  assert.equal(meta.k,key,slug);
  assert.equal(meta.m.length,n,slug);
  assert(Number.isFinite(meta.d)&&meta.d>0,slug);
  let prev=-1;
  for(const t of meta.m){
    assert(Number.isFinite(t)&&t>=0&&t>prev&&t<meta.d,slug+' at '+t);
    prev=t;
  }
}
function checkFile(file,meta){
  const b=bytes('data/audio/'+file);
  assert.equal(meta.bytes,b.length,file);
  assert.equal(meta.sha256,createHash('sha256').update(b).digest('hex'),file);
}
run('lessons','--verify');
for(const id of COURSE_IDS){
  const course=await loadCourse(id);
  const script=json('assets/js/content/narration/'+id);
  for(const lesson of course.lessons)register(id+'-'+lesson.id,script[lesson.id]);
}
const lessons=expected.size;
for(const line of run('journeys').trim().split('\n')){
  const record=JSON.parse(line);
  register('atlas-'+record.ch,record);
}
const routes=expected.size-lessons;
const guided=new Set();
for(const line of run('gallery').trim().split('\n')){
  const r=JSON.parse(line);
  register('gallery-'+r.ch,r);
  const book=r.ch.slice(0,3);
  assert.equal(r.cues.length,r.last-r.first+1,r.ch);
  assert.equal(r.lines.length,2*r.cues.length+(r.first===1?1:0),r.ch);
  for(const [i,cue] of r.cues.entries()){
    assert.equal(cue.c,r.first+i,r.ch);
    assert.equal(cue.index,2*i+(r.first===1?1:0),r.ch);
    const id=book+'-'+cue.c;
    assert(!guided.has(id),id);guided.add(id);
  }
}
const tours=expected.size-lessons-routes;
assert.equal(guided.size,CHAPTERS.length);
for(const {b,c} of CHAPTERS)assert(guided.has(BOOKS[b].id+'-'+c));
for(const {b,c} of CHAPTERS)register('discover-'+BOOKS[b].id+'-'+c,await discover(b,c));
let total=0;
for(const [folder,voice] of [['lessons','olive'],['lessons-cedar','cedar']]){
  const base='data/editions/'+folder+'/';
  const groups=new Map(),assets=new Set();
  assert.deepEqual(readdirSync(path(base)).filter(f=>f.endsWith('.json')).sort(),[...expected.keys()].map(s=>s+'.json').sort());
  for(const [slug,row] of expected){
    const info=json(base+slug);
    timing(slug,info,row,voice);
    assert(recordingAddress(info),slug);
    assert(/^[a-f0-9]{64}$/.test(info.sha256)&&Number.isSafeInteger(info.bytes)&&info.bytes>0,slug);
    const match=slug.match(/^discover-([a-z0-9]{3})-([0-9]+)$/);
    const name=match?'questions-'+match[1]:slug;
    const [tag,file]=info.asset.split('/');
    assert(tag.startsWith('audio-'+voice+'-'),slug);
    assert.equal(file,name+'-'+info.sha256.slice(0,14)+'.m4a',slug);
    if(match){
      const previous=groups.get(name);
      assert(Number.isFinite(info.start)&&info.start>=0,slug);
      if(previous){
        assert.equal(previous.asset,info.asset,slug);
        assert.equal(previous.bytes,info.bytes,slug);
        assert.equal(previous.sha256,info.sha256,slug);
        assert(info.start>previous.start,slug);
      }
      groups.set(name,info);
    }
    assets.add(info.asset);
  }
  assert.equal(groups.size,BOOKS.length);
  assert.equal(assets.size,lessons+routes+tours+BOOKS.length);
  total+=assets.size;
}
for(const scene of ensemble){
  const slug='studio/ensemble/play-'+scene.id;
  const script=json('assets/js/content/parts/'+scene.id);
  const lines=script.map(c=>c[1].map(p=>p[1]).join(' '));
  const voices=script.map(c=>scene.cast[c[0]].voice);
  assert.equal(scene.key,editionKey([lines,voices]),slug);
  const info=json('data/audio/'+slug);
  timing(slug,info,scene,'ensemble');
  checkFile(slug+'.m4a',info);
}
const edits=Object.entries(RECORDING_NOTES).filter(([,note])=>note.edited);
for(const [id] of edits){
  assert(/^(ASV|YLT)\/[a-z0-9]{3}-\d+$/.test(id),id);
  checkFile('readers/'+id+'.mp3',json('data/audio/readers/'+id));
}
console.log(lessons+' lessons, '+routes+' map tours, '+tours+' art recordings covering '+guided.size+' paintings, '+CHAPTERS.length+' questions per voice · '+total+' release files');
console.log(ensemble.length+' cast readings and '+edits.length+' edited recordings checked by digest');
