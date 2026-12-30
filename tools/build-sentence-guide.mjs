// Build a compact token map from the English word order and original order
// in the public Berean Standard Bible tables, https://berean.bible/downloads.htm.
import {createReadStream,readFileSync,writeFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
const R=fileURLToPath(new URL('../',import.meta.url))
const input=process.argv[2]
assert(input,'Pass bsb_tables.tsv from the public Berean Bible downloads directory')
const {BOOKS,parseRef}=await import(R+'/assets/js/lib/ref.js')
const {alignOriginal}=await import(R+'/assets/js/lib/numbering.js')
const {cleanBook}=await import(R+'/assets/js/lib/edition-text.js')
const fold=t=>(t||'').toLowerCase().normalize('NFD').replace(/ς/g,'σ').replace(/[^\p{L}\p{N}]+/gu,'')
const tokens=t=>Array.from(t.matchAll(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu),m=>fold(m[0]))
const eq=(a,b)=>a===b&&!!a
// Keep only links shared by forward and reverse passes. Avoid arbitrarily
// attaching a repeated article to a different token if editions diverge.
function match(xs,ys,same=eq){
 const m=ys.length,n=xs.length
 if(m===n&&xs.every((x,i)=>same(x,ys[i])))return xs.map((_,i)=>i)
 const run=(rev=false)=>{
   const x=rev?xs.slice().reverse():xs,y=rev?ys.slice().reverse():ys
   const grid=Array.from({length:n+1},()=>new Uint16Array(m+1))
   for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)
     grid[i][j]=same(x[i],y[j])?1+grid[i+1][j+1]:Math.max(grid[i][j+1],grid[i+1][j])
   const map=[]
   for(let i=0,j=0;i<n&&j<m;){
     if(same(x[i],y[j])){map[rev?n-1-i:i]=rev?m-1-j:j;i++;j++}
     else if(grid[i+1][j]>=grid[i][j+1])i++
     else j++
   }
   return map
 }
 const l=run(),r=run(true)
 return xs.map((_,i)=>l[i]!=null&&l[i]===r[i]?l[i]:null)
}
const read=f=>JSON.parse(readFileSync(R+'/data/'+f))
const cache={}
function book(b){
 if(!cache[b]){
   for(const k of Object.keys(cache))delete cache[k]
   const {id}=BOOKS[b]
   const orig=alignOriginal(read('orig/'+id+'.json'),b)
   const en=cleanBook('BSB',id,read('text/BSB/'+id+'.json'))
   cache[b]={orig,en}
 }
 return cache[b]
}
const maps=BOOKS.map(book=>book.v.map(n=>Array(n).fill('')))
const bad=[],counts={refs:0,words:0,recognized:0}
let ref=null,rows=[]
function finish(){
 if(!ref)return
 const {b,c,v}=ref
 const {orig,en}=book(b)
 const verse=en[c-1][v-1]
 const terms=orig[c-1][v-1],english=tokens(verse)
 const printed=rows.flatMap(row=>row.pieces.map(word=>({word,row})))
 const aligned=match(english,printed,(x,y)=>eq(x,y.word))
 const source=rows.filter(r=>r.form).sort((x,y)=>x.index-y.index)
 const expected=terms.map(([f,,,s,,traditional],i)=>({i,form:fold(f),tag:Number((s||'').slice(1,5)),traditional}))
 const same=(x,y)=>eq(x.form,y.form)&&(!x.tag||!y.tag||x.tag===y.tag)
 const assigned=match(source,expected,same)
 for(const [i,j] of assigned.entries())if(j!=null)source[i].link=j+1
 const unambiguous=(arr,fn)=>{const a=arr.filter(fn);return a.length===1?a[0]:null}
 for(const row of source){
   if(row.link||!row.tag)continue
   // Orthographic differences are common across base editions. For these,
   // require exactly one occurrence of this Strong's ID on each side.
   const is=x=>x.tag===row.tag
   const candidate=unambiguous(expected,is)
   if(candidate&&!candidate.traditional&&unambiguous(source,is)&&!assigned.includes(candidate.i))row.link=candidate.i+1
 }
 const flags=aligned.map(i=>i==null?0:printed[i].row.link||0)
 if(english.length&&flags.filter(Boolean).length/english.length<.52)bad.push([BOOKS[b].id,c,v,english.length,flags.filter(Boolean).length])
 counts.words+=english.length
 counts.recognized+=flags.filter(Boolean).length
 counts.refs++
 assert(flags.every(x=>x<=terms.length&&x<150))
 assert(!maps[b][c-1][v-1],JSON.stringify(ref))
 maps[b][c-1][v-1]=String.fromCharCode(...flags.map(x=>x+48))
}
let current=0
for await(const line of createInterface({input:createReadStream(input),crlfDelay:Infinity})){
 const fields=line.split('\t')
 if(!Number(fields[3])||fields[4]==='z')continue
 if(+fields[3]!==current){
   finish()
   ref=parseRef(fields[12].trim());current=Number(fields[3]);rows=[]
   if(!ref){console.log('unparsed',fields[12],current);break}
 }
 const english=fields[18].trim()
 if(!fields[5]&&!english)continue
 const index=Number(fields[ref.b<39?0:1])
 const form=fold(fields[5]),tag=Number(fields[ref.b<39?10:11])
 const pieces=tokens(english.replace(/<[^>]+>/g,' '))
 rows.push({index,form,tag,pieces})
}
finish()
console.log(counts,bad.length,bad.slice(0,4))
assert.equal(counts.refs,31102);assert(counts.recognized>710000)
if(counts.refs===31102){
 writeFileSync(R+'/assets/js/content/english-order.json',JSON.stringify(maps)+'\n')
 for(const [n,b] of BOOKS.entries())if(n===42||n===0)console.log(b.id,Array.from(maps[n][0][0],s=>s.charCodeAt(0)-48))
}
