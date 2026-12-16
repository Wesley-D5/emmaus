import {readFileSync} from 'node:fs';
import {BOOKS,expandRef} from '../../assets/js/lib/ref.js';
import {cleanBook} from '../../assets/js/lib/edition-text.js';
import {JOURNEYS} from '../../assets/js/lib/geography.js';
import {journeyScript} from '../../assets/js/lib/journey-script.js';
const books=new Map();
function passage(ref) {
  return expandRef(ref).map(({b,c,v})=>{
    if (!books.has(b)) books.set(b,cleanBook('BSB',BOOKS[b].id,JSON.parse(readFileSync(new URL('../../data/text/BSB/'+BOOKS[b].id+'.json',import.meta.url)))));
    return {b,c,v,text:books.get(b)[c-1][v-1]};
  });
}
for (const j of JOURNEYS) {
  const lines=journeyScript(j,j.stops.map(s=>passage(s[1])));
  console.log(JSON.stringify(lines));
}
