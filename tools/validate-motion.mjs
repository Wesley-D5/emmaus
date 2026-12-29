#!/usr/bin/env node
// Every visible painting must have an independently verifiable scene. The
// smaller edition shares its geometry with the panorama. Six atlas layers
// instead derive highlights from the currently projected map.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readdirSync,readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {motionFiles} from '../assets/js/content/motion.js';
import {storyFiles} from '../assets/js/content/story-files.js';
import {illustrated} from '../assets/js/lib/folio.js';
import {paintingId,rigFiles} from '../assets/js/lib/art-motion.js';
import {storyShelf,themes,themedArt,paintingFiles} from '../assets/js/lib/gallery-sets.js';
import {detailsFor} from '../assets/js/lib/living/details.js';
import {NightSky} from '../assets/js/lib/living/meteors.js';
import {Weather} from '../assets/js/lib/living/weather.js';
import {depthField,decodeDepth} from '../assets/js/lib/living/depth.js';
import {pose,parallax} from '../assets/js/lib/living/tilt.js';
import {W,H,mw,mh,panels} from '../assets/js/lib/living/surfaces.js';

// A calibrated phone should not jump on rotation, north crossing or
// vertical hold. The same tilt travels sideways after a quarter turn.
const front=pose({alpha:359,beta:90,gamma:0});
assert.equal(pose({beta:null,gamma:1}),null);
for(const angle of [0,90,-90,180]){
  assert(parallax(front,front,angle).every(v=>v===0));
  assert(parallax(front,pose({alpha:0,beta:90,gamma:0}),angle).every(v=>Math.abs(v)<.04));
}
const turn=pose({alpha:359,beta:90,gamma:20});
assert(parallax(front,turn,0)[0]>.7);
assert(parallax(front,turn,90)[1]>.7);

function testCloth(scene){
  const parts=panels(scene).filter(p=>p.material==='cloth'||p.material==='sail');
  if(!parts.length)return;
  const w=new Weather(scene.id,parts,scene);
  w.breeze(1033);
  const seen=new Set();
  for(let i=0;i<32;i++){
    w.advance(i%2?1/60:.134);
    for(const {fabric:f} of w.modes){
      const p=f.position;
      assert(p.subarray(0,4).every(a=>a===0),scene.id+' drape anchor');
      assert(p.every(a=>Math.abs(a)<9),scene.id+' unstable fabric');
      if(Math.abs(p[32])>.023)seen.add(f);
      for(let j=7;j<p.length;j+=4)assert(p[j]<=p[j-4],scene.id+' fabric stretches');
    }
  }
  assert.equal(seen.size,parts.length,scene.id+' cloth motion');
}

const url=p=>new URL(p,import.meta.url);
const sha=b=>createHash('sha256').update(b).digest('hex').slice(0,15);
const verified=new Set();
const digest=([path,size,hash])=>{
  const u=url(path),file=decodeURIComponent(u.pathname);
  const bytes=readFileSync(u);
  assert.equal(bytes.length,size,path+' length');
  assert.equal(sha(bytes),hash,path+' digest');
  assert(!verified.has(file),'Duplicate file '+file);
  verified.add(file);
  return bytes;
};
const data=([path,...meta])=>JSON.parse(digest([path,...meta]));
const all=[...illustrated,...storyShelf.map(item=>item.art)];
assert.deepEqual(storyShelf.map(s=>s.art.key).sort(),Object.keys(storyFiles).sort());
assert.deepEqual(all.map(s=>paintingId(s.key)).sort(),Object.keys(motionFiles).sort());
const totals={chapters:illustrated.length,previews:0,stories:storyShelf.length,maps:0,
  files:0,cameras:0,details:0,stars:0,paths:0,simulated:0,parts:0,bytes:0};
const validPoint=([x,y])=>x>=0&&x<=W&&y>=0&&y<=H;
function checkStars(scene,mask,view){
  const {routes,id,seed}=scene;
  totals.stars++;
  assert.equal(routes.length,48,id+' sky coverage');
  assert.equal(new Set(routes.map(f=>f.join())).size,routes.length,id+' duplicate corridor');
  const valid=new Set();
  for(const [x,y,a,b]of routes){
    assert(validPoint([x,y])&&validPoint([a,b])&&b>y,id+' sky bounds');
    // Walk the entire path at sub-cell resolution, including its endpoints.
    const n=Math.ceil(Math.hypot(x-a,y-b)/1.8);
    for(let i=0;i<=n;i++){
      const u=i/n,j=Math.floor((x+(a-x)*u)*mw/W),k=Math.floor((y+(b-y)*u)*mh/H);
      assert.equal(mask[j+k*mw],2,id+' trajectory outside sky');
    }
    totals.paths++;
  }
  const sky=new NightSky(seed,routes);
  assert(sky.next>=80&&sky.next<170,id+' initial delay');
  const quiet=new NightSky(seed,routes);
  quiet.automatic=false;
  assert.equal(quiet.at(3600).length,0);
  assert.equal(quiet.count,0);
  quiet.watch(3600);quiet.watch(3600.2);
  assert.equal(quiet.at(3601.25).length,1);
  quiet.at(7200);
  assert.equal(quiet.count,1);
  let previous=-1;
  while(sky.next<3600){
    const t=sky.next;
    const tracks=sky.at(t);
    const wait=sky.next-t;
    assert(wait>=180&&wait<=360&&Math.abs(wait-previous)>4.29,id+' timing');
    previous=wait;
    for(const e of tracks){
      const [x,y,a,b]=e.points;
      assert(b>y&&e.seconds>.25&&e.seconds<1.4,id+' invalid flight');
      const path=e.points.map(q=>q.toFixed(3)).join();
      assert(!valid.has(path),id+' identical flight');
      valid.add(path);
    }
    assert(tracks.length>0&&tracks.length<=2,id+' tracks not retired');
  }
  totals.simulated+=sky.count;
  assert(sky.count>=10&&sky.count<=20&&sky.count===valid.size,id+' schedule');
  const [,x,y]=view;
  const zoom=new NightSky(seed,routes);
  zoom.watch(0,[x,y]);
  for(let i=0;i<60;i++){
    for(const e of zoom.at(zoom.next)){
      const [a,b,c,d]=e.points;
      assert(Math.abs(x-(a+c)/2)<W/1.91/2&&Math.abs(y-(b+d)/2)<H/1.91/2,id+' close-up misses a star');
    }
  }
}
// Sample places that are easy to misclassify. Coordinates correspond
// to the full uncropped 648 by 270 composition, including on a phone.
const landmarks={
  'base-exile':{fixed:[[81,126],[94,153],[119,85],[136,74],[202,42],[209,46],[245,35],[249,105],[238,140],[300,118],[358,167]],water:[[499,188],[434,143]],cloth:[[322,170]]},
  'psa-137':{fixed:[[79,118],[193,73],[241,71],[436,191]],water:[[573,210]]},
  'base-lamps':{fixed:[[296,171],[366,175]],water:[[462,166]]},
  'rev-1':{fixed:[[296,174],[376,176]],water:[[483,160]]},
  'jos-3':{fixed:[[210,172],[410,161]],water:[[565,143]]},
  'mat-22':{fixed:[[448,157]]},
  'jol-3':{fixed:[[324,165]],jet:[[325,85],[311,206]]},
  'jdg-15':{fixed:[[439,178]],jet:[[467,90]]},
  'psa-139':{fixed:[[431,184],[511,194]],water:[[132,159]]},
  'base-dragon':{fixed:[[437,62]],cloth:[[218,96]]}
};
function checkCamera(scene){
  const {id,camera}=scene;
  assert(camera,id+' is missing its depth field');
  const grid=decodeDepth(inflateSync(Buffer.from(camera,'base64')));
  const {width,height,sample}=depthField({camera:grid});
  let lo=255,hi=0;
  for(let i=0;i<grid.length;i++){
    lo=Math.min(lo,grid[i]);hi=Math.max(hi,grid[i]);
    const dx=i%width?Math.abs(grid[i]-grid[i-1]):0;
    const dy=i>=width?Math.abs(grid[i]-grid[i-width]):0;
    // A gesture can move a plane by 55 x 25 pixels in painting space.
    // Keep both axes monotone and check the diagonal at full travel.
    const shift=(55*dx*width/W+25*dy*height/H)/255;
    assert(shift<=.205,id+' unsafe camera slope at '+i);
  }
  assert(hi-lo>=18,id+' no separation of near and far planes');
  if(id==='base-exile'){
    const z=(x,y)=>sample(x/864,y/360);
    assert(Math.abs(z(330,86)-z(330,145))<.035,'The lyre stretches under tilt');
    assert(Math.abs(z(427,175)-z(460,269))<.045,'The seated figure stretches under tilt');
    assert(z(85,160)-z(647,152)>.45,'The willow and city need distinct depth');
    assert(z(703,298)>z(716,219),'The near river must be closer than the far shore');
  }
  totals.cameras++;
}
function checkEdges(scene,mask){
  const {id,streams,parts}=scene;
  for(const [area,points]of Object.entries(landmarks[id]||{})){
    for(const [x,y]of points){
      const i=Math.floor(y*mh/270)*mw+Math.floor(x*mw/648),v=mask[i];
      const ok=area==='fixed'?[0,1,5].includes(v):area==='water'?v===3:area==='jet'?v===4:[3,4].includes(parts[v-8]?.[0]);
      assert(ok,id+' at '+[x,y]+' must be '+area+', got '+v);
    }
  }
  if(id==='base-exile'){
    const at=(x,y)=>mask[Math.floor(y*mh/270)*mw+Math.floor(x*mw/648)];
    for(const xy of [[117,145],[118,151],[121,159],[245,102],[240,116],[354,171],[358,205],[136,193]]){
      assert.equal(at(...xy),1,'Moving root, lyre or joint at '+xy);
    }
    for(const xy of [[111,131],[103,159],[105,136],[194,143]])assert.equal(parts[at(...xy)-8]?.[0],0,'Willow missing '+xy);
    for(const xy of [[115,240],[197,231]])assert.equal(parts[at(...xy)-8]?.[0],2,'Poppy missing '+xy);
    for(const xy of [[245,155],[226,174]])assert.equal(at(...xy),3,'Still water below lyre '+xy);
    assert.equal(at(103,159),at(111,131),'Broken willow joint');
    assert(at(283,162)!==at(305,197),'The cloak must follow separate folds');
    assert(parts.filter(p=>p[0]===0&&p[8]>p[6]).length>=16,'Willow sprays missing');
  }
  if(mask.includes(4))assert(streams?.length,id+' has no flow direction');
  for(const trace of streams||[]){
    assert(trace.length>=6&&trace.length%3===0,id+' malformed jet');
    for(let n=0;n<trace.length;n+=3){
      assert(trace[n]>=0&&trace[n]<=648&&trace[n+1]>=0&&trace[n+1]<=270&&trace[n+2]>0,id+' jet outside frame');
      if(n)assert(trace[n+1]>trace[n-2],id+' flow should travel downhill');
    }
  }
}
for(const art of all){
  const id=paintingId(art.key),[main,extra]=rigFiles(id);
  const expected=art.hash||storyFiles[art.key][0];
  const prints=paintingFiles(art.key).filter(([f])=>f.includes('.webp'));
  assert.equal(prints.length,art.hash?2:1,id+' artwork');
  for(const file of prints)digest(file);
  totals.previews+=prints.length-1;
  const scene=data(main),note=id+' scene';
  assert.equal(scene.id,id,note);
  assert.equal(scene.hash,expected,note);
  assert.equal(scene.v,1,note);
  testCloth(scene);
  const flags=motionFiles[id][2];
  assert(flags.length&&/^[nfwyral]+$/.test(flags),note);
  assert(scene.wind.every(Number.isFinite)&&scene.wind[0]!==0&&scene.light.slice(1).every(Number.isFinite),note);
  assert.equal(flags.includes('n'),!!scene.routes?.length,note);
  assert.equal(flags.includes('a'),!!scene.parts.length,note);
  const mask=inflateSync(Buffer.from(scene.mask,'base64'));
  assert.equal(mask.length,mw*mh,note);
  checkCamera(scene);checkEdges(scene,mask);
  const used=new Uint32Array(256);
  for(const i of mask)used[i]++;
  for(let i=6;i<256;i++)if(used[i])assert(i>=8&&i<8+scene.parts.length,note+' unknown material '+i);
  assert(scene.parts.length<=64,note);
  for(const [index,part]of scene.parts.entries()){
    assert(used[index+8],note+' empty group');
    const [kind,x,y,w,h,a,b,c,d,amp]=part;
    assert(kind>=0&&kind<=5&&part.slice(0,11).every(Number.isFinite),note+' invalid part');
    assert(validPoint([x,y])&&validPoint([x+w,y+h])&&w>0&&h>0&&amp>0&&Math.hypot(a-c,b-d)>0,note+' joint');
  }
  assert(scene.events.every(e=>e.length===5&&e.slice(1).every(Number.isFinite)),note+' emitters');
  const views=detailsFor(scene);
  assert.equal(views.length,3,note+' details');
  assert.equal(new Set(views.map(v=>v[0])).size,3,note+' duplicate detail');
  for(const [label,x,y,z,frame]of views){
    assert(label?.trim()&&label.length<=19&&validPoint([x,y])&&z>1&&z<=5,note+' framing');
    if(frame)assert(frame.length===3&&frame.every(v=>v>0&&v<100)&&frame[2]<=62,note+' thumbnail');
  }
  const sky=views.find(v=>v[0]==='Shooting stars');
  assert.equal(!!sky,flags.includes('n'),note+' sky control');
  if(sky)checkStars(scene,mask,sky);
  if(extra){
    const s=data(extra);
    assert.equal(s.id,id,note);assert.equal(s.hash,expected,note);
    assert.equal(s.camera,scene.camera,id+' camera changed in the detail view');
    const raw=inflateSync(Buffer.from(s.detail,'base64'));
    const meta=JSON.parse(raw.subarray(4,4+raw.readUInt32LE()).toString());
    assert(meta.id===id&&meta.width===W&&meta.height===H,note+' cloth geometry');
  }
  totals.bytes+=main[1]+(extra?.[1]||0);
  totals.files+=extra?2:1;totals.parts+=scene.parts.length;
  totals.details+=views.length;
}
for(const [theme]of themes)assert(themedArt(theme).length,theme+' empty gallery');
const atlas=readFileSync(url('../assets/js/lib/atlas-map.js'),'utf8');
for(const name of readdirSync(url('../assets/art/atlas/')).filter(f=>f.endsWith('.webp'))){
  assert(atlas.includes("['"+name.slice(0,-5)+"',"),'Unused terrain '+name);
  verified.add(decodeURIComponent(url('../assets/art/atlas/'+name).pathname));
  totals.maps++;
}
assert.equal(totals.maps,6);
assert.equal(totals.cameras,all.length);
const files=readdirSync(url('../assets/art/'),{recursive:true});
for(const file of files.filter(f=>f.endsWith('.webp')||f.startsWith('motion/')&&f.endsWith('.json'))){
  assert(verified.has(decodeURIComponent(url('../assets/art/'+file).pathname)),'Unknown artwork or scene '+file);
}
console.log('Validated living artwork',totals);
