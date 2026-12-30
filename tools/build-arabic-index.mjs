// Word and expression index for Smith & Van Dyck, adapted from TTArabicSVD
// 4.0.1 by STEPBible.org and Arabic Bible Outreach Ministry, CC BY-SA 4.0.
// node tools/build-arabic-index.mjs /path/to/study
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {BOOKS,gv,fromGv} from '../assets/js/lib/ref.js'
import {alignOriginal} from '../assets/js/lib/numbering.js'
import {arabicKey,arabicShard} from '../assets/js/lib/arabic-key.js'
import {positions} from '../assets/js/lib/phrase-links.js'
import {parallel} from '../assets/js/content/van-dyck.js'
const R=fileURLToPath(new URL('../',import.meta.url)),folder=process.argv[2]
assert(folder,'Please supply the study directory')
const sha=buf=>createHash('sha256').update(buf).digest('hex').slice(0,24)
const root=folder+'/ar-words/'
mkdirSync(root,{recursive:true})
const data=Array.from({length:41},()=>Object.create(null)),pins=[]
const lex=new Set(JSON.parse(readFileSync(R+'data/lex/index.json','utf8')).map(t=>t[0]))
let all=0,skipped=0,linked=0,max=0,phrases=0,forms=0
for(const [b,{id}] of BOOKS.entries()){
  const buffer=readFileSync(folder+'/'+id+'.json')
  assert.deepEqual([sha(buffer),buffer.byteLength],parallel[id])
  const bible=JSON.parse(buffer).ar
  const src=alignOriginal(JSON.parse(readFileSync(R+'data/orig/'+id+'.json','utf8')),b,'BSB')
  for(const [j,chapter] of src.entries())for(const [k,words] of chapter.entries()){
    const g=gv(b,j+1,k+1)
    const [ar,list]=bible[j][k]
    const r=fromGv(g)
    assert(r.b===b&&r.c===j+1&&r.v===k+1&&words.length===list.length&&words.length<256)
    for(const [i,at] of list.entries()){
      const p=positions(at)
      if(!p.length)continue
      all++
      const term=words[i][3]
      if(!term||!lex.has(term)){skipped++;continue}
      const spelling=arabicKey(p.map(n=>ar[n-1]).join(' '))
      assert(spelling&&/^[\p{Script=Arabic} ]+$/u.test(spelling),JSON.stringify({id,j,k,spelling}))
      const shard=data[arabicShard(spelling)]
      const index=shard[spelling]??=Object.create(null)
      ;(index[term]??=[]).push(g*256+i)
      linked++
    }
  }
}
for(const [key,shard] of data.entries()){
  for(const [spelling,words] of Object.entries(shard)){
    forms++
    if(spelling.includes(' '))phrases++
    for(const group of Object.values(words))assert(new Set(group).size===group.length)
  }
  const buffer=Buffer.from(JSON.stringify(shard))
  assert(buffer.length<2900000)
  max=Math.max(max,buffer.length)
  pins[key]=[sha(buffer),buffer.length]
  writeFileSync(root+key+'.json',buffer)
}
assert.equal(all,430238)
console.log({all,linked,skipped,forms,phrases,max})
writeFileSync(R+'assets/js/content/arabic-index.js','// Derived from TTArabicSVD 4.0.1. CC BY-SA 4.0. See study/CREDITS.md.\nexport const arabicPins='+JSON.stringify(pins)+';\n')
