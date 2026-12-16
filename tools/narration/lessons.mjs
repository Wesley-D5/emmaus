// Produce the spoken text, a navigation index and a source fingerprint for
// every lesson. Rebuild when changing any lesson, lexicon or BSB text.
// node tools/narration/lessons.mjs [course-id ...] > lessons.jsonl
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {loadCourse, COURSE_IDS} from '../../assets/js/content/courses/index.js';
import {BOOKS,parseRef,formatRef,expandRef} from '../../assets/js/lib/ref.js';
import {editionKey,cleanBook} from '../../assets/js/lib/edition-text.js';
import {spokenReference} from '../../assets/js/lib/journey-script.js';

const dest=process.env.EMMAUS_LESSON_DIR?pathToFileURL(process.env.EMMAUS_LESSON_DIR+'/'):new URL('../../assets/js/content/narration/',import.meta.url);
mkdirSync(dest,{recursive:true});
const memo=new Map();
const data=path=>{
  if(!memo.has(path))memo.set(path,JSON.parse(readFileSync(new URL('../../data/'+path+'.json',import.meta.url))));
  return memo.get(path);
};
function lex(id) {
  const row=data('lex/'+id[0].toLowerCase()+Math.floor(Number.parseInt(id.slice(1),10)/1000))[id];
  if(!row)throw new Error('No entry for '+id);
  return row;
}
function passage(input) {
  const r=parseRef(input);
  if(!r) throw new Error('Invalid passage '+input);
  const id=BOOKS[r.b].id;
  if(!memo.has('reader/'+id))memo.set('reader/'+id,cleanBook('BSB',id,data('text/BSB/'+id)));
  const book=memo.get('reader/'+id);
  const verses=expandRef(r,200);
  return verses.map(({c,v})=>book[c-1][v-1]).filter(Boolean).join(' ');
}
const alias=/\b((?:[123]\s*)?(?:Gen|Exod?|Lev|Num|Deut?|Josh?|Judg|Ruth|Sam|Ki|Kgs|Chr|Chron|Psa?|Prov?|Eccl|Song|Isa|Jer|Lam|Ezek?|Dan|Hos|Amos|Obad|Jonah|Mic|Nah|Hab|Zeph|Hag|Zech|Mal|Matt?|Mark|Mk|Luke|Lk|John|Jn|Acts|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Titus|Phlm|Heb|Jas|Pet|Jude|Rev))\.?\s+(\d+(?::\d+)?(?:[-–]\d+(?::\d+)?)?)/gi;
function plain(source) {
  if(source==null)return '';
  let s=String(source)
    .replace(/<\/(?:p|li|h[1-6]|blockquote)>|<br\s*\/?>/gi,'\n')
    .replace(/<[^>]*>/g,'')
    .replace(/&(?:nbsp|amp|lt|gt|quot|apos|#39);/g,k=>({'&nbsp;':' ','&amp;':' and ','&lt;':'less than','&gt;':'greater than','&quot;':'"','&apos;':"'",'&#39;':"'"}[k]))
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(_,ref,label)=>label||spokenReference(ref))
    .replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g,(_,id,label)=>label||lex(id.trim()).t)
    .replace(/\bvv?\.\s*(?=\d)/gi,k=>k.toLowerCase().startsWith('vv')?'verses ':'verse ')
    .replace(/\b(?:ch|chs)\.\s*(?=\d)/gi,k=>k.toLowerCase().startsWith('chs')?'chapters ':'chapter ')
    .replace(/\b(?:NT|OT)\b/g,k=>k==='NT'?'New Testament':'Old Testament')
    .replace(/\bBooks I[–-]II\b/g,'Books one and two')
    .replace(/\bBook (I|II|III|IV|V)\b/g,(_,n)=>'Book '+({I:1,II:2,III:3,IV:4,V:5})[n])
    .replace(/\bAntiochus IV\b/g,'Antiochus the Fourth')
    .replace(/\bJeroboam II\b/g,'Jeroboam the Second')
    .replace(/\b(\d{3,4})\/(\d{3,4})\b/g,'$1 or $2')
    .replace(/\b([123]) (Kings|Chronicles|Samuel|Corinthians|Thessalonians|Timothy|Peter|John)\b/g,(_,n,b)=>['','First','Second','Third'][n]+' '+b)
    .replace(/\s+\/\s+/g,', ')
    .replace(/\bBSB\b/g,'Berean Standard Bible')
    .replace(/\b(?:NIV|KJV|ESV|ASV|CSB|NLT|NASB|NRSV)\b/g,k=>k.split('').join('. ')+'.')
    .replace(/\b(?:B\.?C\.?E?|A\.?D\.?)\b/g,k=>k.length>=2 && !k.includes('.')?k.split('').join('. ')+'.':k)
    .replace(/\bc\.\s*(?=\d)/g,'around ')
    .replace(/\b(?:e\.g\.|i\.e\.)\s*/g,s=>s.startsWith('e')?'for example, ':'that is, ')
    .replace(/≈\s*/g,'about ').replace(/2\/5\b/g,'two fifths')
    .replace(/\s*×\s*/g,' times ').replace(/\s*·\s*/g,', ')
    .replace(/\bA′/g,'A prime').replace(/\bB′/g,'B prime').replace(/\bC′/g,'C prime')
    .replace(/(\d)\s*:\s*(\d)/g,'$1:$2')
    .replace(alias,(orig,b,span)=>{const r=parseRef(b+' '+span);return r?spokenReference(r):orig;})
    .replace(/(\d+):(\d+)/g,'chapter $1, verse $2')
    .replace(/\s*[–-]\s*(?=\d)/g,(sep,i,t)=>/\d$/.test(t.slice(0,i))?' through ':sep)
    .replace(/[ \t]+/g,' ').replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n{2,}/g,'\n')
    .replace(/([?!])\./g,'$1').replace(/\.{2,}/g,'…').replace(/\s+([.?!,;])/g,'$1').trim();
  // Make English prose flow instead of speaking typographical symbols.
  s=s.replace(/\b(\d+)x\b/g,'$1 times').replace(/\(\s*([^)]+?)\s*\)/g,', $1, ')
    .replace(/,\s*([,.?!:;])/g,'$1').replace(/\s+,/g,',').replace(/,\s*$/,'').replace(/[.?!],\.?\s*\n/g,'.\n')
    .replace(/\s*[—–]\s*$/,'').replace(/[ \t]{2,}/g,' ').trim();
  if (/\[\[|{{|<[^>]+>|[HG]\d{3,}/.test(s)) throw new Error('Unresolved lesson markup '+s.slice(0,190));
  return s;
}
const sentence=s=>s.replace(/(.+?)(?:\n|$)/g,(_,v)=>v.trim() && /[.?!…:;]([’”'"])?$/.test(v.trim())?v.trim()+'\n':v.trim()+'.\n').trim();
const phrase=(...pieces)=>pieces.flat(6).map(plain).filter(Boolean).map(sentence).join('\n').trim();
const labelsByType={text:'Teaching',heading:'Part',scripture:'Scripture',callout:'Observation',word:'Word study',chiasm:'Mirror pattern',
  parallel:'Poetry',timeline:'Timeline',thread:'Follow the thread',compare:'Compare',pairs:'Pairs',steps:'Steps',cards:'Review cards',
  quiz:'Check yourself',reflect:'Reflection',practice:'Practice',structure:'Structure',layers:'Layers',quote:'Consider',scene:'Interlude',
  stats:'Numbers',journey:'Map',arrange:'Put in order',observe:'Close reading',decision:'At a crossroads',evidence:'Weigh the evidence',gallery:'Illustration',trace:'Find the word',measure:'Market experiment',seasons:'Find the pair',deed:'Weigh the silver',ledger:'Rewrite the bills',lyre:'Play a refrain',voices:'Read together'};
const short=(s,max=64)=>s.length<=max?s:s.slice(0,max-1).replace(/\s+\S*$/,'')+'…';

// Lexicon glosses use compact dictionary conventions. Give the spoken
// edition one connected explanation, with distinct senses joined naturally.
function spokenGloss(w) {
  const raw=w.g.replace(/^\(?[ab12]\)\s+/,'').replace(/\//g,', or ').trim();
  const senses={
    'land: soil':'land or soil',
    'land: country, or planet':'land or earth',
    'to serve: minister':'to serve or to minister',
    'to cut: make(covenant)':'to cut, as in making a covenant',
    'house: household':'a house or a household',
    'truth: faithful':'truth or faithfulness',
    'seed: children':'seed or offspring',
    'tribe: staff':'a staff or a tribe',
    'distress: evil':'distress or evil',
    'to reveal: remove':'to uncover or to remove',
    'to trust (in)':'to trust',
    'servant, or slave':'a servant or a slave',
    'to stretch':'to lie down',
    'sojourner':'a sojourner',
    'Christ':'the anointed one',
    'Satan':'an adversary or accuser',
  };
  const term=senses[raw]||raw.replace(/^(to )?([^:]+): \2$/i,'$1$2').replace(/: /g,' or ');
  return term;
}
function compile(c,lesson,number) {
  const lines=[],map=[],checkpoints=[],starts=[];
  let block=-1;
  const add=(label,contents,{pause=false,part=null,kind='line'}={})=>{
    if(!contents || !/[\p{L}\p{N}]/u.test(contents))throw new Error('Missing narration '+c.id+' '+lesson.id+' block '+block);
    const i=lines.length;
    if(block>=0 && starts[block]==null)starts[block]=i;
    if(pause)checkpoints.push(i);
    lines.push(contents);
    map.push({b:block,l:short(label),...(part==null?{}:{p:part}),...(kind==='line'?{}:{k:kind})});
  };
  add('Introduction',phrase(c.title,'Lesson '+number+'. '+lesson.title,lesson.summary));
  for (const [i,b] of lesson.blocks.entries()) {
    block=i;
    const make=(...contents)=>phrase(...contents);
    const label=b.title||b.ref&&formatRef(b.ref)||labelsByType[b.type];
    const header=[b.title,b.intro];
    const where=r=>r?spokenReference(r):'';
      const entry=(lbl,parts,idx,opts={})=>add(lbl,make(idx===0?header:[],parts),{part:idx,...opts});
    switch(b.type){
    case 'text': {
      const t=plain(b.html);
      add(short(t.split(/[.!?\n]/)[0],50)||label,sentence(t));
      break;
    }
    case 'heading':add(label,make(b.kicker,b.title));break;
    case 'scripture':add(label,make(where(b.ref),passage(b.ref),b.caption));break;
    case 'callout':add(label,make(b.title,b.html));break;
    case 'word': {
      const w=lex(b.strong);
      const lng=w.m?.startsWith('A:')?'Aramaic':b.strong.startsWith('G')?'Greek':'Hebrew';
      const gloss=spokenGloss(w);
      add(lng+' · '+w.t,make('The '+lng+' word '+w.t+' can mean '+gloss,b.note));
      break;
    }
    case 'chiasm':add(label,make(header,where(b.ref),b.lines.map(l=>[l.center?'At the center':'',l.text,l.ref?where(l.ref):'']),b.note));break;
    case 'parallel':add(label,make(header,where(b.ref),b.lines.map(l=>[l.a+' '+l.b,l.note])));break;
    case 'timeline':
      b.events.forEach((e,n)=>entry(e.title,[e.date,e.title,e.text,where(e.ref)],n));break;
    case 'thread':
      b.stops.forEach((e,n)=>entry(e.title,[e.title,where(e.ref),e.text],n));break;
    case 'compare':
      add(label,make(header,b.left.label,where(b.left.ref),passage(b.left.ref)),{part:0});
      add(b.right.label||formatRef(b.right.ref),make(b.right.label,where(b.right.ref),passage(b.right.ref)),{part:1});
      if (b.links?.length || b.note) add('What connects them',make(b.links.map(({a,b,note})=>[
        a.toLowerCase()===b.toLowerCase()?'Both passages use “'+a+'”':'Compare “'+a+'” with “'+b+'”',note]),b.note),{part:2});
      break;
    case 'pairs':
      b.rows.forEach(({left,right,link},n)=>entry(left.title||label,[n===0?[b.leftHead,b.rightHead]:[],
        left.title,left.text,where(left.ref),right.title,right.text,where(right.ref),link,n===b.rows.length-1?b.note:null],n));break;
    case 'steps':b.items.forEach((e,n)=>entry(e.title,['Step '+(n+1)+'. '+e.title.replace(/^\d+\s*([:.,·–—-])\s*/,''),e.html],n));break;
    case 'cards':
      b.items.forEach((e,n)=>{
        entry('Card '+(n+1),[n===0?'Let’s review.':'',e.front],n,{kind:'prompt'});
        add('Card '+(n+1)+' · Answer',make(e.back,where(e.ref)),{pause:true,part:n,kind:'answer'});
      });break;
    case 'quiz':
      b.questions.forEach((q,n)=>{
        add('Question '+(n+1),make(n===0?'Let’s check your understanding.':'','Question '+(n+1),q.q,
          q.options.map((o,j)=>'Option '+(j+1)+'. '+o)),{part:n,kind:'prompt'});
        add('Question '+(n+1)+' · Answer',make('The answer is option '+(q.answer+1)+'. '+q.options[q.answer],q.explain),{pause:true,part:n,kind:'answer'});
      });break;
    case 'reflect':add(label,make('Take a moment to reflect.',b.prompt));break;
    case 'practice':
      add(label,make(b.title,where(b.ref),b.task),{kind:'prompt'});
      add('What to notice',make('Here’s what to look for.',b.reveal),{pause:true,kind:'answer'});break;
    case 'structure':b.parts.forEach((e,n)=>entry(e.label,[e.label,where(e.range),e.text],n));break;
    case 'layers':b.layers.forEach((e,n)=>entry(e.label,[e.label,e.text,where(e.ref),n===b.layers.length-1?b.note:null],n));break;
    case 'quote':add(label,make(b.text,b.cite));break;
    case 'scene':add(label,make(b.title,b.text));break;
    case 'stats':add(label,make(b.items.map(e=>[e.value+' '+e.label,e.note])));break;
    case 'journey':add(label,make(header,b.task,b.note));break;
    case 'arrange':
      add(label,make(header,b.task),{kind:'prompt'});
      add('In order',make('Here’s the order.',b.items.map(e=>[e.title,where(e.ref),e.text]),b.note),{pause:true,kind:'answer'});break;
    case 'observe':
      add(label,make(header,where(b.ref),passage(b.ref),b.task),{kind:'prompt'});
      add('What to look for',make(b.targets.map(e=>[e.phrase,e.note]),b.note),{pause:true,kind:'answer'});break;
    case 'evidence':
      add(label,make(header,b.task,where(b.ref),passage(b.ref),'For each claim, decide whether the passage states it, leaves it open, or rules it out.'));
      b.claims.forEach((e,n)=>{
        add('Claim '+(n+1),make('Claim '+(n+1),e.claim),{part:n,kind:'prompt'});
        const verdict={stated:'Stated',open:'Left open',out:'Ruled out'}[e.answer];
        add(verdict,make(verdict,e.reason,n===b.claims.length-1?b.note:null),{part:n,pause:true,kind:'answer'});
      });
      break;
    case 'decision':
      add(label,make(header,b.task,b.options.map((e,n)=>'Option '+(n+1)+'. '+e.title)),{kind:'prompt'});
      add('Consider the options',make(b.options.map(e=>[e.title,e.note,where(e.ref)]),b.note),{pause:true,kind:'answer'});break;
    case 'voices':
      add(label,make(header,b.task,'To join the cast, choose a part. Or listen as I read the passage.',where(b.ref)),{kind:'prompt'});
      add('The reading',make(passage(b.ref)),{kind:'excerpt'});
      add('After the reading',make(b.note),{pause:true,kind:'answer'});break;
    case 'trace': {
      const r=parseRef(b.ref),w=lex(b.strong);
      const matches=data('orig/'+BOOKS[r.b].id)[r.c-1].slice(r.v-1,r.ve).flat().filter(x=>!x[5]&&x[3]===b.strong);
      if(!matches.length)throw new Error('No matching words in '+b.ref);
      add(label,make(header,where(b.ref),passage(b.ref)),{kind:'excerpt'});
      add('Find the word',make('Look for forms of '+(b.strong==='H0216'?'ohr':w.t),b.task),{kind:'prompt'});
      add('Compare the forms',make(matches.length===1?'There is one match.':'There are '+matches.length+' matches.',b.note),{kind:'answer',pause:true});
      break;
    }
    case 'seasons':
      add(label,make(header,where(b.ref),b.task),{kind:'prompt'});
      b.pairs.forEach(([left,right,question],n)=>{
        add('Pair '+(n+1),make('A time '+left),{part:n,kind:'prompt'});
        add('Pair '+(n+1)+' · Answer',make('And a time '+right,question),{part:n,kind:'answer',pause:true});
      });
      add('After the last pair',make(b.note),{kind:'answer'});break;
    case 'deed':
      add(label,make(header,where(b.ref),passage(b.ref),b.task),{kind:'prompt'});
      add('What belongs in the jar?',make(b.note),{pause:true,kind:'answer'});break;
    case 'ledger':
      add(label,make(header,where(b.ref),passage(b.ref),b.task),{kind:'prompt'});
      add('Whose share was it?',make(b.note),{pause:true,kind:'answer'});break;
    case 'measure':
      add(label,make(header,where(b.ref),b.task),{kind:'prompt'});
      add('Check the price',make(b.note),{pause:true,kind:'answer'});break;
    case 'lyre':
      add(label,make(header,where(b.ref),b.task,'This exercise uses a modern tuning. The ancient melody is unknown.',
        'Follow the lit strings or compose your own response.'),{kind:'prompt'});
      add('After you play',make(b.note),{pause:true,kind:'answer'});break;
    case 'gallery':
      add(label,make(header,b.caption,b.text));
      (b.spots||[]).forEach((s,n)=>add(s.title,make(s.title,s.note,where(s.ref)),{part:n}));
      if(b.note)add('Picture notes',make(b.note));
      break;
    default:throw new Error('No narration recipe for '+b.type);
    }
    if(starts[i]==null)throw new Error('Missing cue '+b.type);
  }
  const record={tr:'lessons',id:c.id,ch:lesson.id,label:lesson.title,lines,key:editionKey(lines)};
  const table={source:editionKey([JSON.stringify(lesson)]),key:record.key,lines,map,starts,checkpoints};
  return {record,table};
}
let n=0,words=0,tracks=0;
const verify=process.argv.includes('--verify');
const ids=process.argv.slice(2).filter(id=>id!=='--verify');
for(const id of ids.length?ids:COURSE_IDS){
  if(!/^[a-z0-9-]+$/.test(id))throw new Error('Invalid course identifier');
  // A new module can be voiced and verified before it joins the catalogue.
  const c=COURSE_IDS.includes(id)?await loadCourse(id):(await import('../../assets/js/content/courses/'+id+'.js')).default;
  if(!c)throw new Error('Cannot load '+id);
  const manifest={};
  for(const [i,l] of c.lessons.entries()){
    const {record,table}=compile(c,l,i+1);
    n+=l.blocks.length;tracks++;
    words+=record.lines.join(' ').split(/\s+/).length;
    manifest[l.id]=table;
    if(!verify)console.log(JSON.stringify(record));
  }
  const file=new URL(c.id+'.json',dest);
  if(verify){
    const checked=JSON.parse(readFileSync(file,'utf8'));
    for(const key of new Set([...Object.keys(manifest),...Object.keys(checked)])){
      const next=manifest[key],prior=checked[key];
      if(JSON.stringify(prior)===JSON.stringify(next))continue;
      const sameAudio=next&&prior&&JSON.stringify(next.lines)===JSON.stringify(prior.lines);
      const hint=sameAudio?'Rebuild the narration index.':'Rebuild the index and review both recordings.';
      throw Error('Stale lesson narration for '+id+'/'+key+'. '+hint);
    }
  }else writeFileSync(file,JSON.stringify(manifest)+'\n');
}
console.error(tracks+' lessons · '+n+' blocks · '+words+' spoken words');
