// node tools/validate-hebrew-parts.mjs path/to/study/parts
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {BOOKS} from '../assets/js/lib/books.js'
import {partsPins} from '../assets/js/content/hebrew-parts.js'
import {partAt,describePart} from '../assets/js/lib/hebrew-parts.js'
const root=fileURLToPath(new URL('../',import.meta.url))
const cases={
  gen:[[1,1,0,['in','beginning']],[1,2,0,['and','the','earth']],[1,1,5,['and','object marker']]],
  dan:[[2,20,13,['wisdom','the']]],
}
let count=0,n=0,t=0,arc=0
for(const [b,{id}] of BOOKS.slice(0,39).entries()){
  const buffer=readFileSync(process.argv[2]+'/'+id+'.json')
  assert.deepEqual([createHash('sha256').update(buffer).digest('hex').slice(0,24),buffer.byteLength],partsPins[id])
  const pack=JSON.parse(buffer)
  const orig=JSON.parse(readFileSync(root+'data/orig/'+id+'.json','utf8'))
  for(const [c,v,token,gloss] of cases[id]||[]){
    const word=orig[c-1][v-1][token]
    const rows=partAt(pack,{a:{b,c,v},token,word})
    assert.deepEqual(rows.map(row=>describePart(row,b===26?'Aramaic':'Hebrew')[1]),gloss)
    assert(!partAt(pack,{a:{b,c,v},token,word:['x']}))
  }
  for(const [j,ch] of orig.entries())for(const [k,words] of ch.entries()){
    assert.equal(words.length,pack[j][k].length)
    for(const [token,word] of words.entries()){
      count++
      const raw=pack[j][k][token]
      if(raw===0)continue
      const result=partAt(pack,{a:{b,c:j+1,v:k+1},token,word})
      assert(result?.length>1&&result.length<=6)
      const language=word[4]?.startsWith('A')?'Aramaic':'Hebrew'
      if(language==='Aramaic')arc++
      for(const row of result){
        const [part,sense,help]=describePart(row,language)
        assert(part&&help?.length>12&&sense&&/[a-z]/i.test(sense)&&!/[<>\[\]¿]|\b(?:null|undefined)\b/.test(sense),JSON.stringify({id,j,k,row,part,sense}))
        t++
      }
      n++
    }
  }
}
assert.equal(count,305634)
assert.equal(n,145687)
console.log('PASS',{count,n,t,arc})
