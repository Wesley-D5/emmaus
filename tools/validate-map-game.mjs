#!/usr/bin/env node
import {strict as assert} from 'node:assert';
import {JOURNEYS,sites,nameOf} from '../assets/js/lib/geography.js';
import {mapQuestion,mapHint,rankPin} from '../assets/js/lib/map-questions.js';
import {pinCamera,yScale} from '../assets/js/lib/map-projection.js';
import {newMapRound,validMapRound,markPin,mapScore,tryAgain,advanceMapRound} from '../assets/js/lib/map-progress.js';
import {combineBackup} from '../assets/js/lib/backup.js';
import {joinStudy} from '../assets/js/lib/study-merge.js';
import {parseRef} from '../assets/js/lib/ref.js';
import {stopArt} from '../assets/js/content/scene-paintings.js';

const sizes=[[294,174],[270,175],[366,330],[850,470],[2570,1260],[320,844],
  [488,205],[2700,211],[768,240],[1024,460],[340,660],[2550,512]];
let count=0,placements=0;
const visited=new Set();
for(const trip of JOURNEYS){
  const n=trip.stops.length;
  const round=newMapRound(n,0);
  assert(validMapRound(round,n));
  for(const [i,[id,ref]]of trip.stops.entries()){
    count++;
    visited.add(id);
    assert(parseRef(ref));
    assert(stopArt(ref)?.key,ref);
    for(let seed=0;seed<24;seed++){
      const q=mapQuestion(trip,i,seed);
      const {target,pins,anchor,answer}=q;
      assert.equal(target,sites.get(id));
      assert.equal(pins[answer],target);
      assert.equal(q.reference,ref);
      assert.equal(new Set(pins.map(nameOf)).size,3);
      assert.equal(new Set(pins.map(p=>rankPin(pins,p))).size,3);
      assert.notEqual(anchor,answer);
      assert(mapHint(q).includes(nameOf(pins[anchor])));
      assert(!mapHint(q).includes('undefined'));
      assert(pins.every(p=>p===target||p.status==='known'&&!p.area));
      const same=mapQuestion(trip,i,seed);
      assert.deepEqual(pins.map(p=>p.id),same.pins.map(p=>p.id));
      for(const [w,h]of sizes){
        const {lon,lat,k}=pinCamera(pins.map(p=>p.point),w,h);
        const points=pins.map(({point:[x,y]})=>[w/2+(x-lon)*k,h/2+(lat-y)*k*yScale]);
        const d=w>1350&&h>380?60:44;
        const tag=trip.id+'/'+i+' @ '+w+'×'+h+', seed '+seed;
        for(const [j,[x,y]]of points.entries()){
          assert(x>=d/2&&x<=w-71&&y>=d/2&&y<=h-d/2,tag);
          for(const [u,v]of points.slice(j+1))assert(Math.hypot(x-u,y-v)>=d+2,tag);
        }
        placements++;
      }
      if(seed)continue;
      assert(!advanceMapRound(round,n));
      if(i%3===1){
        assert(markPin(round,q,0,true));
        assert(!markPin(round,q,anchor));
      }
      if(i%3===2){
        assert(markPin(round,q,anchor));
        assert(!markPin(round,q,anchor));
        assert(markPin(round,q,0,true));
        assert.equal(round.hint,anchor);
      }
      assert(markPin(round,q,answer));
      assert(!markPin(round,q,answer));
      assert(validMapRound(round,n));
      assert.equal(round.answers[i],i%3);
      assert(advanceMapRound(round,n));
      assert(validMapRound(round,n));
    }
  }
  assert.equal(mapScore(round),Math.ceil(n/3));
  assert.equal(round.best,mapScore(round));
  const review=tryAgain(round);
  assert.deepEqual(review,round.order.filter(i=>i%3!==0));
  const second=newMapRound(n,123,round,review);
  for(const i of review){
    const q=mapQuestion(trip,i,second.seed);
    assert(markPin(second,q,q.answer));
    assert(advanceMapRound(second,n));
  }
  assert.equal(second.best,round.best);
  assert.equal(mapScore(second),review.length);
  assert(validMapRound(second,n));
  assert(!validMapRound({...second,at:review.length+1},n));
  assert(!validMapRound({...round,order:[0,0,1]},n));
  assert(!validMapRound({...round,misses:[3]},n));
}

const initial=()=>({data:{history:[],notes:{},courses:{},docs:{},memory:[],practice:{best:{},rounds:{},review:{}}},listening:[]});
const left=initial(),right=initial(),old=initial();
const a={...newMapRound(3,1),best:3,t:25},b={...newMapRound(3,2),best:1,t:30};
left.data.mapRounds={emmaus:a};
right.data.mapRounds={emmaus:b};
const merged=joinStudy(old,left,right,JSON.stringify).snapshot;
assert.equal(merged.data.mapRounds.emmaus.seed,2);
assert.equal(merged.data.mapRounds.emmaus.best,3);
const carry=r=>combineBackup(JSON.stringify({app:'emmaus',version:2,data:{mapRounds:{emmaus:r}}}),initial().data,[],JSON.stringify).out;
assert.deepEqual(carry(a).mapRounds.emmaus,a);
assert.throws(()=>carry({...a,order:[0,1,832]}));
console.log('Map practice verified',JOURNEYS.length,'journeys,',count,'stops,',visited.size,'places,',placements,'map layouts, scores, reviews and backup merges.');
