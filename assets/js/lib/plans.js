import {BOOKS,CHAPTERS,bookIndex,parseRef} from './ref.js';
import {state,save,planState} from './store.js';
import {guided} from '../content/guided-plans.js';
const range = (from, to) => { const a = bookIndex(from), z = bookIndex(to); return CHAPTERS.filter((ch) => ch.b >= a && ch.b <= z); };
/** Split a run of chapters into `days` readings of roughly equal length (by verse count). */
function split(chapters, days) {
  const total = chapters.reduce((a, c) => a + c.n, 0);
  const out = []; let acc = 0, cur = [];
  chapters.forEach((ch, i) => {
    cur.push(ch); acc += ch.n;
    const left = chapters.length - i - 1, need = days - out.length - 1;
    if (out.length < days - 1 && (acc >= (total * (out.length + 1)) / days || left <= need)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}
/** Chapter list from references such as "Gen 1-2" or "John 20". */
const chaptersOf = (refs) => refs.flatMap((s) => { const r = parseRef(s); const out = []; for (let c = r.c; c <= r.ce; c++) out.push(CHAPTERS.find((x) => x.b === r.b && x.c === c)); return out; });

const STORY = [
  'Gen 1-2', 'Gen 3', 'Gen 6-7', 'Gen 8-9', 'Gen 11-12', 'Gen 15', 'Gen 22', 'Gen 37', 'Gen 45', 'Exod 3',
  'Exod 12', 'Exod 14', 'Exod 19-20', 'Exod 32-34', 'Deut 6', 'Josh 1', 'Judg 2', 'Ruth 1-4', '1 Sam 16-17', '2 Sam 7',
  '1 Kgs 8', '1 Kgs 18', '2 Kgs 25', 'Ps 1-2', 'Ps 22-23', 'Isa 40', 'Isa 52-53', 'Jer 31', 'Ezek 37', 'Dan 7',
  'Luke 1-2', 'Mark 1', 'Matt 5-7', 'John 1', 'Luke 15', 'Mark 14-15', 'John 20', 'Acts 2', 'Rom 8', 'Rev 21-22',
];

export const PLANS = [
  ...guided.map(([id,title,art,group,text,lessons])=>({
    id,title,art,group,text,lessons,days:()=>lessons.map(([ref])=>chaptersOf([ref]))
  })),
  { id: 'story-40',art:'road',group:'Big story', title: 'The Story in 40 Days', color: 'gold', glyph: 'path', text: 'Forty landmark readings from Genesis to Revelation. The quickest way to see how the whole Bible hangs together.', days: () => STORY.map((s) => chaptersOf([s])) },
  { id: 'gospels-30',art:'nets',group:'Gospels', title: 'Four Gospels in 30 Days', color: 'lapis', glyph: 'crown', text: 'Matthew, Mark, Luke and John, about three chapters a day.', days: () => split(range('mat', 'jhn'), 30) },
  { id: 'nt-90',art:'harbor',group:'Book by book', title: 'New Testament in 90 Days', color: 'teal', glyph: 'dove', text: 'All 27 books in three months, around ten minutes a day.', days: () => split(range('mat', 'rev'), 90) },
  { id: 'psalms-60',art:'shepherd',group:'Prayer', title: 'Psalms & Proverbs in 60 Days', color: 'violet', glyph: 'harp', text: 'Israel’s prayer book and its book of wisdom, side by side.', days: () => { const ps = split(range('psa', 'psa'), 60), pr = split(range('pro', 'pro'), 60); return ps.map((d, i) => [...d, ...(pr[i] || [])]); } },
  { id: 'torah-60',art:'sinai',group:'Book by book', title: 'The Torah in 60 Days', color: 'ember', glyph: 'scroll', text: 'Read from the beginning of Genesis to the last day of Moses’ life.', days: () => split(range('gen', 'deu'), 60) },
  { id: 'year',art:'first-light',group:'Book by book', title: 'The Whole Bible in a Year', color: 'rose', glyph: 'tree', text: 'Every chapter, in order, in 365 balanced readings of about fifteen minutes.', days: () => split(CHAPTERS, 365) },
];

/** Built-in plans compute their days; AI-built plans store them. */
export const daysOf = (p) => (typeof p.days === 'function' ? p.days() : (p.days || []));

export const divided=(first,last,count)=>split(CHAPTERS.slice(first,last+1),count);
export const planList=()=>[
  ...Object.values(state.customPlans||{}).sort((a,b)=>b.t-a.t).map(p=>({...p,group:'Mine',personal:true,days:()=>divided(p.first,p.last,p.count)})),
  ...Object.entries(state.aiPlans||{}).map(([id,p])=>({...p,id,group:'Mine',generated:true})).sort((a,b)=>b.t-a.t),
  ...PLANS
];
export const seen=(p,c)=>!!(p?.seen||state.read)[c.b+'.'+c.c];
export function statusOf(plan){
  const days=daysOf(plan),st=planState(plan.id);
  let changed=false;
  if(st)days.forEach((items,i)=>{
    if(!items.length||st.done[i]||st.manual?.[i])return;
    if(items.every(c=>seen(st,c))){st.done[i]=Date.now();st.t=Date.now();changed=true;}
  });
  if(changed)save();
  const n=days.reduce((n,_,i)=>n+!!st?.done[i],0);
  const day=days.findIndex((_,i)=>!st?.done[i]);
  const next=day>=0?days[day]:null;
  const pct=days.length?Math.round(n*100/days.length):0;
  return {plan,st,n,day,pct,days,next};
}
export function activePlans(){
  return planList().filter(p=>planState(p.id)).map(statusOf).filter(p=>p.next).sort((a,b)=>(b.st.t||0)-(a.st.t||0));
}
