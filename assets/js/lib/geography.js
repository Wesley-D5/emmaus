// Lookup indexes shared by the reader, the atlas and courses. All canonical
// references are zero based internally. These locations are evidence, not GPS fixes.
import { PLACES } from '../content/atlas/places.js';
import { JOURNEYS } from '../content/atlas/journeys.js';
import { BOOKS, bookIndex, chapterCount, gv, fromGv, parseRef, formatRef, spanRef } from './ref.js';

export { PLACES, JOURNEYS };
export const sites = new Map(PLACES.map(p => [p.id,p]));
export const located = PLACES.filter(p => p.point);
export const journeys = new Map(JOURNEYS.map(j => [j.id,j]));
const links = new Map();
const byBook = new Map();
const byPassage = new Map();
const add = (index,key,item) => {
  if (!index.has(key)) index.set(key,[]);
  index.get(key).push(item);
};
for (const p of PLACES) {
  const counts = new Map();
  for (const g of p.refs) {
    const { b,c } = fromGv(g);
    const key = b * 1000 + c;
    if (!links.has(key)) links.set(key,new Map());
    add(links.get(key),p.id,g);
    counts.set(b,(counts.get(b) || 0)+1);
  }
  for (const [b,n] of counts) add(byBook,b,[p,n]);
}
for (const list of byBook.values()) list.sort((a,b) => b[1]-a[1]);
for (const j of JOURNEYS) {
  for (const [i,[id,ref]] of j.stops.entries()) {
    const r = parseRef(ref);
    if (!r || !sites.has(id)) continue;
    for (let c=r.c;c<=r.ce;c++) add(byPassage,r.b*1000+c,{j,i});
  }
}
export function linksFor(b,c,v) {
  const places = [];
  for (const [id,all] of links.get(b*1000+c) || []) {
    const refs = v ? all.filter(g => g===gv(b,c,v)) : all;
    if (refs.length) places.push({p:sites.get(id),refs});
  }
  return places.sort((a,b) => a.refs[0]-b.refs[0] || b.refs.length-a.refs.length);
}
export const bookPlaces = (b,limit=8) => (byBook.get(b)||[]).filter(([p])=>p.point).slice(0,limit).map(([p])=>p);
export const chapterJourneys = (b,c) => (byPassage.get(b*1000+c)||[]).filter((r,i,a)=>a.findIndex(s=>s.j===r.j)===i);
export function chapterMap(b,c,v) {
  return '#/atlas?book='+BOOKS[b].id+'&chapter='+c+(v?'&verse='+v:'');
}
export function routeMap(id,step=0) {
  return '#/atlas?journey='+encodeURIComponent(id)+(step?'&step='+(step+1):'');
}
export function placeMap(id) {
  return '#/atlas?place='+encodeURIComponent(id);
}
export function atlasChapter(query) {
  const b=bookIndex(query.get('book')), c=Number(query.get('chapter')), v=Number(query.get('verse'));
  if (b<0 || c<1 || !Number.isInteger(c) || c>chapterCount(b)) return null;
  return {b,c,v:Number.isInteger(v) && v>0 && v<=BOOKS[b].v[c-1] ? v : null};
}
const alias = {
  lod:'Lydda', 'sea-of-galilee':'Lake of Gennesaret Lake Tiberias Sea of Chinnereth Sea of Kinnereth',
  'jerusalem':'Salem Yerushalayim', 'bethlehem-1':'Ephrath Ephrathah', 'tyre':'Tyros',
  'joppa':'Jaffa Yafo', 'babylon-1':'Babel', 'mount-sinai':'Jebel Musa', 'susa':'Shushan',
  'bethel-1':'Luz', 'dead-sea':'Salt Sea Sea of the Arabah', 'chebar':'Kebar', 'beth-shemesh-1':'Beth Shemesh',
  'penuel':'Peniel', haran:'Harran', 'sychar':'Samaria', 'jonah':'Jonas',
};
const normalize = s => (s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const searchable = PLACES.map(p => [p,normalize(p.name),normalize([alias[p.id],p.site,...(p.alternatives||[]).map(a=>a[0])].join(' '))]);
export function searchPlaces(input,limit=25) {
  const q=normalize(input);
  const ranked=[];
  for (const [p,name,more] of searchable) {
    const score = name===q ? 5 : name.startsWith(q) ? 4 : name.includes(q) ? 3 : more.startsWith(q) ? 2 : more.includes(q) ? 1 : 0;
    if (score) ranked.push({p,score});
  }
  return ranked.sort((a,b)=>b.score-a.score).slice(0,limit).map(o=>o.p);
}
export const statusLabel = p => p.status==='unlocated' ? 'Location unknown' : p.status==='debated' ? 'Debated location' :
  p.status==='proposed' ? 'Proposed site' : p.area ? 'Approximate area' : 'Common identification';
export const nameOf = p => p.id==='lod' ? 'Lydda (Lod)' : p.name;
export const siteName = p => p.site && normalize(p.site)!==normalize(p.name) ? p.site : '';
export const siteSubtitle = p => [siteName(p),p.kind,formatRef(spanRef(p.refs[0]))].filter(Boolean).join(' · ');
export const siteSource = p => 'https://www.openbible.info/geo/ancient/'+encodeURIComponent(p.uid)+'/'+encodeURIComponent(p.id);
export function kilometers([x,y],[u,v]) {
  const rad = Math.PI/180;
  const a = Math.sin((v-y)*rad/2)**2+Math.cos(y*rad)*Math.cos(v*rad)*Math.sin((u-x)*rad/2)**2;
  return 12742.018*Math.asin(Math.min(1,Math.sqrt(a)));
}
export function nearestPlaces(p,n=5) {
  if (!p.point) return [];
  return located.filter(q => q!==p && !q.area).map(q=>[q,kilometers(p.point,q.point)])
    .filter(([,d])=>d>.15).sort((a,b)=>a[1]-b[1]).slice(0,n);
}
