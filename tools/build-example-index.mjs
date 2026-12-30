// Examples are attested uses of exactly the same tagged entry. The index
// stores locators, never text from translations or inferred definitions.
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {BOOKS,gv,fromGv} from '../assets/js/lib/ref.js'
import {alignOriginal} from '../assets/js/lib/numbering.js'
import {cleanBook} from '../assets/js/lib/edition-text.js'
const json=file=>JSON.parse(readFileSync(new URL('../'+file+'.json',import.meta.url)))
const order=json('assets/js/content/english-order')
const index=new Map()
for(const [b,{id}] of BOOKS.entries()){
  const src=alignOriginal(json('data/orig/'+id),b,'BSB')
  const bsb=cleanBook('BSB',id,json('data/text/BSB/'+id))
  for(const [c,chapter] of src.entries())for(const [v,words] of chapter.entries()){
    const line=bsb[c]?.[v]
    if(!line||!words?.length)continue
    const orderLine=order[b][c]?.[v]||''
    const g=gv(b,c+1,v+1)
    const canon=fromGv(g)
    if(canon.b!==b||canon.c!==c+1||canon.v!==v+1)continue
    const terms=line.toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu)||[]
    for(const [i,form] of words.entries()){
      const key=form[3]
      if(!key||form[5])continue
      assert(i<256)
      const positions=terms.flatMap((t,j)=>orderLine.length===terms.length&&orderLine.charCodeAt(j)===i+49?[j]:[])
      const translated=positions.map(j=>terms[j]).join(' ')
      const label=translated||form[2]||''
      const normalized=label.toLowerCase().replace(/^(?:and |a |the |to )+/,'').replace(/[^\p{L}\p{N}]+/gu,'')
      const rank=(translated?0:32)+(normalized?0:3)+
        Number(terms.length>40)*5+Number(terms.length<4)*3+Math.abs(terms.length-18)/7+
        Number(positions.length>0&&positions.at(-1)-positions[0]+1!==positions.length)*8+
        Number(words.filter(w=>w[3]===key).length!==1)*4+
        Number(/[:;,]\s*$/.test(line))*1.5
      if(!index.has(key))index.set(key,[])
      index.get(key).push([g*256+i,normalized,rank,b,g])
    }
  }
}
const result={}
let pairs=0,hits=0,exact=0
for(const [key,rows] of index){
  if(rows.length<2)continue
  hits+=rows.length
  const chapters=new Set(rows.map(row=>row[4]))
  if(chapters.size===1)continue
  const seenForms=new Set(),seenBooks=new Set(),seenVerses=new Set()
  const chosen=[]
  // Prefer short, complete lines. Variety of English wording is a
  // discovery aid, never evidence of a different dictionary sense.
  for(let n=0;n<5;n++){
    let winner=Infinity,best=null
    for(const row of rows){
      const [,form,rank,b,g]=row
      if(seenVerses.has(g))continue
      const score=rank+Number(seenForms.has(form))*8+Number(seenBooks.has(b))*2.6
      if(score<winner){winner=score;best=row}
    }
    if(!best)break
    chosen.push(best[0]);seenForms.add(best[1]);seenBooks.add(best[3]);seenVerses.add(best[4])
    if(best[2]<32)exact++
  }
  assert(chosen.length>=2)
  result[key]=chosen
  pairs+=chosen.length
}
writeFileSync(new URL('../assets/js/content/example-index.json',import.meta.url),JSON.stringify(result)+'\n')
console.log('keys',index.size,'with other verses',Object.keys(result).length,'links',pairs,'with BSB wording',exact,'repeated tokens',hits)
