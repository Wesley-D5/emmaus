// Build small duration hints without fetching hundreds of transcripts on the phone.
import fs from 'node:fs';
import {PLAYLISTS} from '../../assets/js/content/playlists.js';
import {parseRef,BOOKS} from '../../assets/js/lib/ref.js';
import {TRANSLATIONS} from '../../assets/js/lib/books.js';
import {chapterSilence} from '../../assets/js/lib/audio.js';
const rows={},human=new Set(['ASV','KJV','BSB','YLT']);
let n=0,missing=0;
for(const [id,,,,,data] of PLAYLISTS){
  if(rows[id])throw Error('duplicate playlist');
  const links=data.split('|').map(parseRef);
  if(links.some(r=>!r||r.c!==r.ce))throw Error('Bad reference '+id);
  const row=rows[id]={};
  n+=links.length;
  for(const tr of TRANSLATIONS)for(const dir of human.has(tr)?['readers','studio']:['studio']){
    let total=0;
    for(const r of links){
      const book=BOOKS[r.b].id;
      const file=new URL('../../data/audio/'+dir+'/'+tr+'/'+book+'-'+r.c+'.json',import.meta.url);
      if(!fs.existsSync(file)){missing++;total=0;break;}
      const meta=JSON.parse(fs.readFileSync(file,'utf-8'));
      const [head,tail]=dir==='readers'?chapterSilence(meta):[0,0];
      const begin=r.v?meta.m.slice(r.v-1,r.ve).find(v=>v!=null):head;
      const end=(r.ve?meta.m.slice(r.ve).find(v=>v!=null):null)??(meta.d-tail);
      if(!(end>begin))throw Error([dir,tr,id,book,r.c,r.v,r.ve].join(' ')+' no recorded words');
      total+=end-begin;
    }
    if(total)row[tr+(dir==='readers'?'-human':'')]=Math.round(total);
  }
}
if(missing&&process.argv.includes('--strict'))throw Error(missing+' playlist duration totals unavailable');
fs.writeFileSync(new URL('../../assets/js/content/playlist-timings.js',import.meta.url),'export const SECONDS='+JSON.stringify(rows)+';\n');
console.log(Object.keys(rows).length+' playlists · '+n+' selections · '+missing+' duration totals pending');
