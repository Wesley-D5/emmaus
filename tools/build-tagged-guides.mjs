// Optional noncommercial reader dictionaries, never publisher verse text.
// Input 1: CrossWire KJV XML, kjv.xml from https://www.crosswire.org/~dmsmith/kjv2006/sword/kjvxml.zip
// Input 2: Tyndale House, TTESV 1.1 from STEPBible.org, CC BY-NC 4.0.
// The compact outputs are alignments to the source numbering used by Emmaus.
// A zero leaves the choice with the reader. No interpolation between words.
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {BOOKS} from '../assets/js/lib/ref.js'
import {alignOriginal} from '../assets/js/lib/numbering.js'
import {cleanBook} from '../assets/js/lib/edition-text.js'
const json=k=>JSON.parse(readFileSync(new URL('../'+k+'.json',import.meta.url)))
const order=json('assets/js/content/english-order')
const norm=t=>String(t||'').normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
const parts=t=>(t||'').match(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu)?.map(norm)||[]
const root=(p,id)=>p+String(+id).padStart(4,'0')
const stem=id=>id?.slice(0,5)
const xml=readFileSync(process.argv[2],'utf8')
const raw=readFileSync(process.argv[3],'utf8')
const esvRows=new Map(),kjvRows=new Map()
const osis='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ')
const step='Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Song Isa Jer Lam Ezek Dan Hos Joel Amo Oba Jon Mic Nah Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev'.split(' ')
const key=(b,c,v)=>[b,c,v].join('.')
for(const [,id,c,v,body] of raw.matchAll(/^\$(\S+) (\d+):(\d+)[\t ]+(.+)$/gm)){
  const b=step.indexOf(id)
  if(b>=0)esvRows.set(key(b,c,v),body)
}
for(const [,id,c,v,body] of xml.matchAll(/<verse osisID="(\w+)\.(\d+)\.(\d+)" sID="[^"]+"\/>([\s\S]*?)<verse eID="[^"]+"\/>/g)){
  const b=osis.indexOf(id)
  if(b>=0)kjvRows.set(key(b,c,v),body)
}
const special={'G2258':'G1510','G2076':'G1510','G1526':'G1510','G1511':'G1510','G2071':'G1510'}
function kjvSegments(row,line){
  const y=[],groups=[]
  const cleaned=row.replace(/<(?:note|title)\b[^>]*>[\s\S]*?<\/(?:note|title)>/g,'')
  const add=s=>y.push(...parts(s.replace(/<[^>]+>/g,'')))
  let at=0
  for(const m of cleaned.matchAll(/<w\b([^>]*)>([\s\S]*?)<\/w>/g)){
    add(cleaned.slice(at,m.index))
    const first=y.length
    add(m[2])
    const raw=Array.from(m[1].matchAll(/strong:([HG])(\d+)/g),a=>root(a[1],a[2])).map(id=>special[id]||id)
    const ids=raw.filter(id=>raw.length===1||id!=='H0853')
    const src=m[1].match(/\bsrc="([\d ]+)"/)?.[1]?.trim().split(/\s+/).map(Number)||[]
    if(ids.length>0&&y.length>first)groups.push({idx:y.slice(first).map((_,j)=>first+j),ids,src})
    at=m.index+m[0].length
  }
  add(cleaned.slice(at))
  // Project only runs whose spelling and position are certain. In Psalms the
  // same heading may be included in one edition's first verse.
  const delta=line.length-y.length
  if(delta>=0&&y.every((t,j)=>line[j+delta]===t)){
    for(const g of groups)g.idx=g.idx.map(i=>i+delta)
    return groups
  }
  const unique=new Map()
  for(let i=0;i<y.length;i++){
    const token=y[i],positions=[]
    for(let j=0;j<line.length;j++)if(token===line[j]&&(line[j-1]===y[i-1]||line[j+1]===y[i+1]))positions.push(j)
    if(positions.length===1&&y.indexOf(token)===y.lastIndexOf(token))unique.set(i,positions[0])
  }
  return groups.map(g=>({...g,idx:g.idx.map(i=>unique.get(i)).filter(i=>i!=null)})).filter(g=>g.idx.length)
}
function esvSegments(row,b,line,source,base){
  const original=Array.from(row.matchAll(/(\d+(?:\+\d+)*)=(<\d+>(?:\+<\d+>)*)/g),m=>({
    idx:m[1].split('+').map(i=>+i-1),
    ids:Array.from(m[2].matchAll(/<(\d+)>/g),n=>root(b<39?'H':'G',n[1])),src:[]
  }))
  // Positions come from a particular printing. Require corroboration from
  // a known rendering in this actual verse before using an English index.
  let best=-1,offset=0,ties=0
  for(let delta=0;delta<=Math.min(line.length-1,b===18?70:2);delta++){
    const score=original.reduce((n,g)=>n+Number(g.idx.some(i=>g.ids.some(id=>base.get(id)?.has(line[i+delta])))),0)
    if(score>best){best=score;offset=delta;ties=0}else if(score===best)ties++
    if(delta===0&&best>=original.length*.79)break
  }
  if(best===0||ties&&offset>0)return []
  return original.map(g=>({...g,idx:g.idx.map(i=>i+offset)}))
}
function build(tr){
 const out=[]
 let marked=0,total=0,verses=0
 for(const [b,{id}] of BOOKS.entries()){
  const source=alignOriginal(json('data/orig/'+id),b,tr)
  const printed=cleanBook(tr,id,json('data/text/'+tr+'/'+id))
  const bsb=cleanBook('BSB',id,json('data/text/BSB/'+id))
  out.push(printed.map((chapter,c)=>chapter.map((text,v)=>{
    const terms=parts(text),original=source[c]?.[v]||[]
    const n=terms.length
    const address=key(b,c+1,v+1)
    const input=(tr==='KJV'?kjvRows:esvRows).get(address)
    total+=n
    if(!input||!n||!original.length)return ''
    const tagged=new Map(),guide=new Map()
    const put=(id,t)=>{if(id&&t){if(!guide.has(id))guide.set(id,new Set());guide.get(id).add(t)}}
    original.forEach((word,i)=>{
      if(!word[3]||word[5])return
      const id=stem(word[3])
      if(!tagged.has(id))tagged.set(id,[])
      tagged.get(id).push(i)
      for(const t of parts(word[2]))put(id,t)
    })
    const code=order[b]?.[c]?.[v]||''
    parts(bsb[c]?.[v]).forEach((t,j)=>put(stem(original[code.charCodeAt(j)-49]?.[3]),t))
    const groups=tr==='KJV'?kjvSegments(input,terms):esvSegments(input,b,terms,original,guide)
    const index=Array(n).fill('0')
    for(const [id,slots] of tagged){
      const matched=groups.filter(g=>g.ids.includes(id))
      if(!matched.length)continue
      for(const [occ,g] of matched.entries()){
        const exact=g.src.length===g.ids.length?g.src[g.ids.indexOf(id)]-1:-1
        const slot=slots.includes(exact)?exact:slots.length===1?slots[0]:matched.length===slots.length?slots[occ]:null
        if(slot==null)continue
        if(slots.length>1&&exact!==slot&&id==='G3588')continue
        for(const j of g.idx){
          if(j<0||j>=n)continue
          const strong=g.ids.filter(z=>z!=='G3588')
          const article=terms[j]==='the'&&g.ids.includes('G3588')&&g.idx.length>1
          if(g.ids.length>1){
            if(article&&id!=='G3588')continue
            if(!article&&id==='G3588')continue
            if(!article&&strong.length>1&&strong.filter(z=>guide.get(z)?.has(terms[j])).length!==1)continue
          }
          if((tr==='ESV'||!article&&strong.length>1)&&!guide.get(id)?.has(terms[j]))continue
          if(tr==='KJV'&&id==='H0853'&&terms[j]==='and'&&!original[slot]?.[0]?.startsWith('ו'))continue
          const tag=String.fromCharCode(49+slot)
          index[j]=index[j]==='0'||index[j]===tag?tag:'!'
        }
      }
    }
    const encoded=index.join('').replaceAll('!','0')
    const count=encoded.replaceAll('0','').length
    if(count){assert.equal(terms.length,encoded.length);verses++;marked+=count;return encoded}
    return ''
  })))
 }
 console.log(tr,{verses,marked,total},out[0][0][0],out[42][0][0])
 assert(verses>28000)
 writeFileSync(new URL('../assets/js/content/english-'+tr.toLowerCase()+'.json',import.meta.url),JSON.stringify(out)+'\n')
}
console.log('References',kjvRows.size,esvRows.size)
build('KJV')
build('ESV')
