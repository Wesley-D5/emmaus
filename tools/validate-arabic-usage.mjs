// Validate against each separate spelling and its original token offsets.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {arabicPins} from '../assets/js/content/arabic-index.js';
import {usagePins} from '../assets/js/content/arabic-usage.js';
import {arabicShard} from '../assets/js/lib/arabic-key.js';
const root=process.argv[2];
assert(root);
function read(id,n,pins){
  const data=readFileSync(root+'/'+id+'/'+n+'.json');
  assert.deepEqual([createHash('sha256').update(data).digest('hex').slice(0,24),data.length],pins[n]);
  return JSON.parse(data);
}
const expected=new Map();
let sum=0,entries=0;
for(const n of arabicPins.keys()){
  for(const [key,row] of Object.entries(read('ar-words',n,arabicPins))){
    for(const [id,uses] of Object.entries(row)){
      if(!expected.has(id))expected.set(id,new Map());
      expected.get(id).set(key,uses);
    }
  }
}
for(const n of usagePins.keys()){
  for(const [id,rows] of Object.entries(read('ar-usage',n,usagePins))){
    assert.equal(arabicShard(id),n);
    const spellings=expected.get(id);
    assert(rows.length>1&&rows.length===spellings.size);
    for(const [j,[key,count,first,next]] of rows.entries()){
      const codes=spellings.get(key);
      assert.equal(count,codes.length);
      assert(!j||rows[j-1][1]>=count);
      assert.equal(first,codes[0]);
      assert.equal(next,codes.find(q=>Math.floor(q/256)!==Math.floor(first/256)));
      sum+=count;
      spellings.delete(key);
    }
    assert.equal(spellings.size,0);
    expected.delete(id);
    entries++;
  }
}
assert([...expected.values()].every(v=>v.size===1));
assert.equal(entries,9143);
assert.equal(sum,418987);
console.log('PASS ·',entries,'source entries with more than one Arabic spelling ·',sum,'tagged occurrences');
