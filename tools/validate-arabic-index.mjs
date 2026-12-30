// node tools/validate-arabic-index.mjs <published study directory>
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {BOOKS,gv,fromGv} from '../assets/js/lib/ref.js'
import {alignOriginal} from '../assets/js/lib/numbering.js'
import {arabicKey,arabicShard,arabicKeys} from '../assets/js/lib/arabic-key.js'
import {positions} from '../assets/js/lib/phrase-links.js'
import {parallel} from '../assets/js/content/van-dyck.js'
import {arabicPins} from '../assets/js/content/arabic-index.js'
const R=fileURLToPath(new URL('../',import.meta.url)),dir=process.argv[2]
function read(name,pin){
  const buffer=readFileSync(dir+'/'+name+'.json')
  assert.deepEqual([createHash('sha256').update(buffer).digest('hex').slice(0,24),buffer.byteLength],pin)
  return JSON.parse(buffer)
}
const byBook=BOOKS.map(()=>new Map())
let checked=0,spellings=0
for(const [n,pin] of arabicPins.entries()){
  const data=read('ar-words/'+n,pin)
  for(const [key,words] of Object.entries(data)){
    spellings++
    assert.equal(arabicShard(key),n)
    assert.equal(key,arabicKey(key))
    for(const [id,list] of Object.entries(words)){
      assert(list.length)
      for(const packed of list){
        const {b}=fromGv(Math.floor(packed/256))
        const set=byBook[b]
        assert(!set.has(packed))
        set.set(packed,[id,key])
      }
    }
  }
}
for(const [b,book] of BOOKS.entries()){
  const {id}=book
  const pending=byBook[b]
  const ar=read(id,parallel[id]).ar
  const src=alignOriginal(JSON.parse(readFileSync(R+'data/orig/'+id+'.json','utf8')),b,'BSB')
  for(const [j,ch] of src.entries())for(const [v,original] of ch.entries()){
    const [line,tags]=ar[j][v]
    for(const [i,word] of original.entries()){
      const code=gv(b,j+1,v+1)*256+i
      const link=positions(tags[i])
      if(!link.length){assert(!pending.has(code));continue}
      const [source,key]=pending.get(code)
      assert.equal(source,word[3])
      const s=link.map(n=>line[n-1]).join(' ')
      assert.equal(key,arabicKey(s))
      assert.equal(key,arabicKey(s.normalize('NFD')))
      assert.equal(key,arabicKey(s.replace(/^[^\p{L}]+|[^\p{L}\p{M}]+$/gu,'')))
      assert(key.length<=90)
      pending.delete(code)
      checked++
    }
  }
  assert.equal(pending.size,0)
}
assert(checked===430238&&spellings===73338)
assert.equal(arabicKey('الْكَلِمَةُ،'),'الكلمة')
assert.equal(arabicKey('ٱلسَّلَامُ'),'السلام')
assert( arabicKeys.every(row=>row.name&&row.letter) )
console.log('PASS',{checked,spellings})
