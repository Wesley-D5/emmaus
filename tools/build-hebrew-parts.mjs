// Restore the written boundaries in TAHOT, indexed by Emmaus's existing
// interlinear sequence. Original work by Tyndale House, Cambridge, STEPBible.org.
// https://github.com/STEPBible/STEPBible-Data (CC BY 4.0).
// node tools/build-hebrew-parts.mjs <raw folder> <output folder>
import {createReadStream,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {BOOKS} from '../assets/js/lib/books.js'
const R=fileURLToPath(new URL('../',import.meta.url))
const [raw,folder]=process.argv.slice(2)
assert(raw&&folder,'Pass the source folder containing step/TAHOT-1.txt etc. and a destination')
mkdirSync(folder,{recursive:true})
const books=Object.fromEntries(BOOKS.slice(0,39).map(b=>[b.code,b]))
const strip=s=>s.replace(/[֑-ֽ֯׀׃ׅׄ׆]/g,'').trim()
const clean=s=>s.replace(/\//g,' ').replace(/<obj\.>/g,'[obj]').replace(/<([^>]*)>/g,'‹$1›').replace(/\s+/g,' ').trim()
const components=s=>(s||'').split('\\')[0].split('/')
const totals={},types={},samples={},pins={}
function count(k,src){totals[k]=(totals[k]||0)+1;if(src&&totals[k]<=3)(samples[k]??=[]).push(src)}
let prev='',orig,index,output
for(let f=1;f<=4;f++){
  const reader=createInterface({input:createReadStream(raw+'/step/TAHOT-'+f+'.txt'),crlfDelay:Infinity})
  for await(const row of reader){
    const m=/^([1-3A-Za-z]{3})\.(\d+)\.(\d+)[^#\t]*#(\d+)=([^\t]*)\t/.exec(row)
    const book=books[m?.[1]]
    if(!book)continue
    const cols=row.split('\t')
    const letters=components(cols[1])
    const forms=letters.map(strip)
    if(!forms.join(''))continue
    if(book.id!==prev){
      if(prev)save()
      prev=book.id
      orig=JSON.parse(readFileSync(R+'data/orig/'+prev+'.json','utf8'))
      output=orig.map(ch=>ch.map(verse=>verse.map(()=>0)))
      index=orig.map(ch=>ch.map(()=>0))
    }
    const c=Math.min(+m[2],book.v.length)-1
    const v=Math.min(+m[3]||1,book.v[c])-1
    const i=index[c][v]++
    const source=orig[c][v][i]
    const example=cols.slice(0,6).join(' ')
    count('forms')
    if(!source||strip(letters.join(''))!==source[0]||clean(cols[3])!==source[2]){
      count('mismatch',example+' / '+source?.[0])
      continue
    }
    const gloss=cols[3].split('/').map(clean)
    const codes=components(cols[4])
    const morph=components(cols[5])
    const lang=morph[0][0]
    morph[0]=morph[0].slice(1)
    const base=codes.findIndex(id=>id.includes('{'))
    if(forms.length===1&&codes.length===1)continue
    count('compound')
    // 1 Chronicles 27.12 has punctuation inside a joined gentilic.
    // Only the first written form is shown in Emmaus's interlinear.
    if(m[1]==='1Ch'&&c===26&&v===11&&m[4]==='06'&&forms.length===2&&gloss.length===4){
      gloss.length=morph.length=2
    }
    // A few Daniel tags give the article before the noun in English.
    // Return the two labels to the order of the Aramaic spelling.
    for(const [j,role] of morph.entries()){
      if(role==='Ta'&&j&&gloss[j-1]==='‹the›'&&gloss[j]!=='the'){
        const noun=gloss[j]
        gloss[j]=gloss[j-1]
        gloss[j-1]=noun
        count('article last')
      }
    }
    if(forms.length!==codes.length||forms.length!==morph.length||forms.length!==gloss.length||base<0){
      count('uncertain',example)
      continue
    }
    // Ignore the joining mark in forms written as two connected words.
    const pieces=[]
    for(const [j,part] of forms.entries()){
      if(!part||part==='־')continue
      const id=codes[j].replace(/[{}+]/g,'')
      if(!id||!gloss[j]||!morph[j])continue
      if(gloss[j]==='sp'&&id==='H9002'&&morph[j]==='C')gloss[j]='connector'
      const tag=/^H90\d\d$/.test(id)?+id.slice(3):0
      types[tag]=(types[tag]||0)+1
      pieces.push([part,gloss[j],tag,morph[j]])
    }
    if(pieces.length<2||pieces.map(t=>t[0]).join('')!==source[0].replace(/[\s־]/g,'')){
      count('skip',example)
      continue
    }
    if(pieces.some(t=>!/^[\p{Script=Hebrew}\p{M}]+$/u.test(t[0])))throw Error(example)
    output[c][v][i]=pieces
    count('included')
  }
}
save()
console.log(totals,samples)
assert.equal(Object.keys(pins).length,39)
assert.equal(totals.mismatch||0,0)
assert.equal(totals.included,totals.compound)
assert(totals.included>145000)
writeFileSync(R+'assets/js/content/hebrew-parts.js','// Boundaries from STEPBible TAHOT, CC BY 4.0. See study/CREDITS.md.\nexport const partsPins='+JSON.stringify(pins)+';\n')
function save(){
  for(const [k,ch] of orig.entries())for(const [j,v] of ch.entries())assert.equal(index[k][j],v.length,prev+' '+k+'/'+j)
  const data=JSON.stringify(output)
  const bytes=Buffer.byteLength(data)
  assert(bytes<=2900000)
  pins[prev]=[createHash('sha256').update(data).digest('hex').slice(0,24),bytes]
  writeFileSync(folder+'/'+prev+'.json',data)
}
