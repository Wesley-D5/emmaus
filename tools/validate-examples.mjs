// Check every link in both directions and each English span as shipped.
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {BOOKS,gv,fromGv} from '../assets/js/lib/ref.js'
import {alignOriginal} from '../assets/js/lib/numbering.js'
import {cleanBook} from '../assets/js/lib/edition-text.js'
const json=file=>JSON.parse(readFileSync(new URL('../'+file+'.json',import.meta.url)))
const order=json('assets/js/content/english-order')
const examples=json('assets/js/content/example-index')
const wanted=new Map()
for(const [id,links] of Object.entries(examples)){
  assert(links.length>1&&links.length<=5)
  const seen=new Set()
  for(const ptr of links){
    const g=Math.floor(ptr/256)
    assert(!seen.has(g)&&!wanted.has(ptr))
    seen.add(g)
    wanted.set(ptr,id)
  }
}
let readings=0,assigned=0,tokens=0,links=wanted.size
for(const [b,{id}] of BOOKS.entries()){
  const src=alignOriginal(json('data/orig/'+id),b,'BSB')
  const bsb=cleanBook('BSB',id,json('data/text/BSB/'+id))
  for(const [c,chapter] of src.entries())for(const [v,words] of chapter.entries()){
    const line=bsb[c]?.[v],code=order[b][c]?.[v]
    const g=gv(b,c+1,v+1)
    if(!words?.length||!line)continue
    const terms=line.match(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu)||[]
    if(code){
      assert.equal(terms.length,code.length,id+' '+(c+1)+':'+(v+1))
      for(const chr of code){
        if(chr==='0')continue
        const i=chr.charCodeAt(0)-49
        assert(words[i]?.[3],id+' '+(c+1)+':'+(v+1)+' #'+i)
        assigned++
      }
    }
    readings++
    tokens+=terms.length
    for(const [i,form] of words.entries()){
      const ptr=g*256+i
      if(!wanted.has(ptr))continue
      assert.deepEqual(fromGv(g),{b,c:c+1,v:v+1})
      assert.equal(wanted.get(ptr),form[3])
      wanted.delete(ptr)
    }
  }
}
assert.equal(wanted.size,0)
console.log({readings,assigned,tokens,links})
for(const tr of ['KJV','ESV']){
 const indexes=json('assets/js/content/english-'+tr.toLowerCase())
 let votes=0,covered=0
 for(const [b,{id}] of BOOKS.entries()){
  const printed=cleanBook(tr,id,json('data/text/'+tr+'/'+id)),src=alignOriginal(json('data/orig/'+id),b,tr)
  for(const [c,chapter] of indexes[b].entries())for(const [v,code] of chapter.entries()){
    if(!code)continue
    const terms=printed[c][v].match(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu)||[]
    assert.equal(code.length,terms.length)
    for(const ch of code){
      if(ch==='0')continue
      const k=ch.charCodeAt(0)-49
      assert(src[c][v][k]?.[3]&&!src[c][v][k][5])
      votes++
    }
    covered++
  }
 }
 for(const [j,i] of [[5,4],[8,7],[14,16]])assert.equal(indexes[42][0][0].charCodeAt(j)-49,i)
 console.log({tr,votes,covered})
}
