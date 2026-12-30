// A study always belongs to a specific occurrence. For source languages
// use the local text. The right-to-left parallels are read on demand.
import {h,plural} from './dom.js';
import {BOOKS,formatRef,refHref} from './ref.js';
import {surface,plain} from './spelling.js';
import {phraseLabel} from './word-meaning.js';
import {parseMorph} from './morph.js';
import {readingAt,learningHref,links,creditFor,animateIn,address} from './reading-notes.js';
import {outlineAt} from './chapter-study.js';
import {storyTitle} from './story-art.js';
import {entryHref,ico} from './word-tools.js';
import {SOURCES} from '../content/study-sources.js';
import {parallel} from '../content/van-dyck.js';
import {loadLexIndex} from './bible.js';
import {studyLabel} from './word-pairs.js';
import {hebrewForms,wordKeys} from '../content/word-keys.js';
import {referenceData} from './reference-data.js';
import {anotherUse,arabicPhrase} from './word-examples.js';
import {meaningFor} from './term-meaning.js';
const external=(title,link)=>h('a',{href:link,target:'_blank',rel:'noopener noreferrer'},title,ico('external'));
const caption=title=>h('div.wi-caption',title);
const arabicURL='https://github.com/STEPBible/STEPBible-Data/tree/master/Tagged-Bibles/Arabic%20Bibles';
const shortName=(a,cv)=>BOOKS[a.b].name+' '+(cv||a.c+':'+a.v);
function showArabic(data,a,token,label){
  const [words,align,num]=data;
  const index=align[token];
  const targets=Array.isArray(index)?index:index?[Math.abs(index)]:[];
  const present=targets.length>0;
  const shared=Array.isArray(index)||index<0;
  const reading=words.map((w,i)=>[i>0?' ':'',targets.includes(i+1)?h('mark',w):w]);
  const heading=arabicPhrase(data,token);
  return h('div.wi-translation',caption('Arabic · Smith & Van Dyck'),
    present?h('div.wi-pair',h('b',{dir:'rtl',lang:'ar'},heading),h('span',{dir:'auto'},label)):null,
    h('div.wi-line',{dir:'rtl',lang:'ar'},reading),
    h('p.wi-detail',token<0?'This is the complete Arabic verse. Choose a source word to see how it is translated.':present?(shared?'The marked Arabic phrase carries more than one part of the sentence.':'The Arabic wording marked here corresponds to this use in the source text.'):
      index===0?'The Arabic word index gives this form no separate expression. Its sense may be carried by the surrounding phrase.':
      'The original and the tagged Arabic edition differ here, or the match is uncertain. The full reading is shown without a word mark.'),
    h('small',shortName(a,num),num?' · Arabic numbering':''),
    h('details.wi-credit',h('summary','About this translation'),
      h('p','Published in 1865. Emmaus has regrouped the Arabic phrases and indexed the source tags to match the reader. The original work by STEPBible.org, and Arabic Bible Outreach Ministry, is available for free at ',external('STEPBible Arabic Bibles',arabicURL),'.'),
      external('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')));
}
function hebrewConnection(echo,greek){
  const gloss=h('div.wi-cognate');
  const label=h('span',greek?'Greek · '+greek:'');
  const block=h('div.wi-echo',caption('A Hebrew connection'),
    h('div.wi-pair',h('b.heb',{lang:'he',dir:'rtl'},echo),label),
    h('p.wi-detail','The Abbott-Smith lexicon records this Greek word as a translation of the Hebrew term above in the Septuagint, the ancient Greek translation of the Hebrew Scriptures.'),gloss);
  // Keep the vowel points and reject unrelated homographs. A dictionary
  // match is a route into earlier usage, not the source language of the NT.
  loadLexIndex().then(rows=>{
    const forms=rows.filter(([id,form,,,n])=>n>0&&id[0]==='H'&&form.normalize('NFC')===echo.normalize('NFC'));
    const roots=new Set(forms.map(([id])=>id.slice(0,5)));
    if(!forms.length||roots.size!==1)return;
    forms.sort((a,b)=>b[4]-a[4]);
    const [id,,latin]=forms[0];
    label.textContent=latin||'';
    const choices=h('div.wi-glosses',{'aria-label':'Open a Hebrew word study'});
    const seen=new Set();
    for(const [key,,,short] of forms){
      const meaning=studyLabel((short||'').split(/:\s+/u).at(-1));
      if(!meaning||seen.has(plain(meaning)))continue;
      seen.add(plain(meaning));
      choices.append(h('a',{href:entryHref(key)},meaning,ico('chev-r')));
      if(seen.size===3)break;
    }
    if(choices.children.length)gloss.append(caption('Hebrew dictionary'),choices);
    if(forms.length===1&&wordKeys[id])gloss.append(h('p',wordKeys[id]));
  }).catch(()=>{});
  return block;
}
function translatedHebrew(data,a,word,words,token){
  const [text,num,flag]=Array.isArray(data)?data:[data];
  const id=word[3]?.slice(0,5);
  const allowed=hebrewForms[id]?.split(' ')||[];
  const same=words.flatMap((w,i)=>w[3]?.slice(0,5)===id?[i]:[]);
  const pieces=text.split(/(\s+)/u),matches=[];
  for(const [i,s] of pieces.entries()){
    const t=plain(s);
    if(t&&allowed.some(w=>t===w||t.endsWith(w)&&/^(?:ו?[בהכלמ]|וה|וב|ו)$/u.test(t.slice(0,-w.length))))matches.push(i);
  }
  // Only the manually verified opening of John receives a word link.
  // Other matches are reading aids, without an asserted one-to-one alignment.
  const exact=a.b===42&&a.c===1&&a.v===1&&['G0746','G2316','G3056','G1510'].includes(id)&&same.length===matches.length;
  const focus=exact?[matches[same.indexOf(token)]]:matches;
  const mark=focus.filter(i=>i!=null).length;
  const note=flag==='gap'?'The supplied text has a damaged word, marked […].':flag==='joined'?'The Hebrew edition prints these verses together.':flag==='number'?'The Hebrew edition divides these lines differently.':'';
  return h('div.wi-translation',caption('Hebrew translation · New Testament'),
    h('div.wi-line.heb',{dir:'rtl',lang:'he'},pieces.map((s,i)=>focus.includes(i)?h('mark',s):s)),
    h('p.wi-detail','This verse was written in Greek. ',exact?'The marked word is how this Hebrew translation renders the selected occurrence.':
      mark?'The marks show related Hebrew wording to compare. This edition has no individual word links.':'Read the full Hebrew line alongside the Greek. This edition has no individual word links.'),
    note?h('p.wi-detail',note):null,
    h('small',shortName(a,num?a.c+':'+num:null),' · ',external('Modern Hebrew Bible','https://ebible.org/Bible/details.php?id=heb')));
}
function parallelPanel(type,info){
  const {a,word,words,token,guide}=info;
  const out=h('div.wi-parallel',{'aria-live':'polite'});
  const {id}=BOOKS[a.b];
  async function load(){
    out.replaceChildren(h('p.wi-detail','Opening the parallel text…'));
    const book=await referenceData('study/'+id+'.json',parallel[id]);
    const v=book?.[type]?.[a.c-1]?.[a.v-1];
    if(!v){
      out.replaceChildren(h('p.wi-detail','This book’s parallel text is unavailable. The source words and dictionary still work here.'),
        h('button.wi-action',{onclick:load},'Try again'));
      return;
    }
    out.replaceChildren(type==='ar'?showArabic(v,a,token,guide.label||guide.main):translatedHebrew(v,a,word,words,token));
    const examples=type==='ar'&&anotherUse(info,true);
    if(examples)out.append(examples);
  }
  load();
  return out;
}
function originalText(info){
  const {a,words,token,tr,language,guide}=info;
  const line=h('div.wi-line.heb',{dir:'rtl',lang:language==='Aramaic'?'arc':'he'},words.map((w,i)=>[
    i?' ':'',token===i?h('mark',surface(w[0])):w[3]?h('a',{title:phraseLabel(w),href:entryHref(w[3],address(a),tr,i)},surface(w[0])):surface(w[0])]));
  return h('div.wi-translation',caption(language+' · source text'),line,
    h('p.wi-detail','Read from right to left. Choose another word in this line to open its study.'),
    guide.role?h('p',guide.role):null,
    language==='Aramaic'?h('p.wi-detail','The language here is Biblical Aramaic, written in the same script used for Hebrew. The Arabic tab shows a later translation.'):null);
}
function contextPanel(info){
  const {a,tr,notes,guide,reader}=info;
  const common=readingAt(a);
  const line=outlineAt(a.b,a.c);
  const candidates=notes.filter(row=>row[2]==='tyndale'&&row[3]);
  const rank=row=>(row[1]-row[0])*10-(guide.label?.length>3&&row[3].toLowerCase().includes(guide.label.toLowerCase())?5:0);
  const row=candidates.sort((l,r)=>rank(l)-rank(r))[0];
  const more=learningHref(reader,tr);
  return h('div.wi-scene',caption(storyTitle(a.b,a.c)||line?.label||address(a)),
    common?h('p',common[2]):line?.text?h('p',line.text):null,
    row?h('div.wi-comment',h('small',SOURCES[row[2]].name+' · '+formatRef({...a,v:row[0],ce:a.c,ve:row[1]})),
      h('p',row[3]),creditFor(row[2],undefined,a,row[4])):null,
    common?.[3]?links(common[3],tr):null,
    h('a.wi-action',{href:more},common?'Compare interpretations':'Open the study notes',ico('arrow-r')),
    h('a.wi-action',{href:refHref(reader)+'?t='+tr},'Read '+address(reader),ico('book')));
}
function orderSources(tr){
  const step=tr==='ESV',kjv=tr==='KJV';
  return h('details.wi-credit',
    h('summary','How the words are linked'),
    step?h('p','The English positions are adapted from TTESV 1.1 by Tyndale House, Cambridge, and STEPBible.org. Emmaus matches each tag to the source forms in this verse and checks the printed wording. The tags can cover the main word of a longer phrase. ',
        external('STEPBible data','https://stepbible.github.io/STEPBible-Data/'),' · ',
        external('CC BY-NC 4.0','https://creativecommons.org/licenses/by-nc/4.0/')):
      kjv?h('p','The phrase links follow the ',external('CrossWire KJV','https://wiki.crosswire.org/CrossWire_KJV'),
        ' word tags, © 2003–2023 CrossWire Bible Society. Emmaus checks the wording and matches these tags to the text in this reader. A phrase can include words supplied in English.'):
      h('p',tr==='BSB'?'The English order and source tags come from the ':'Emmaus compares the wording with the BSB and the short labels on the source words. The BSB order comes from the ',
        external('Berean Bible translation tables','https://berean.bible/downloads.htm'),'. A translated phrase can cover several words.'),
    h('p','Choose the word in the original line to check a match. The word labels help you read in order. They are only part of the dictionary meaning.'));
}
function meaningPanel(info){
  const {guide,word,entry,language,primary,detail}=info;
  const {note,role,range,form,main,samples,label}=guide;
  const grammar=parseMorph(word[4],word[3]);
  const rtl=language!=='Greek';
  const chips=h('div.wi-form',h('span',{dir:rtl?'rtl':'ltr',lang:rtl?language==='Hebrew'?'he':'arc':'grc',class:rtl?'heb':'grk'},form),
    h('div',h('b',word[1]||entry?.t||''),h('small',grammar||language)));
  const meanings=range.length?range.join(' · '):main;
  const showRange=meanings&&plain(meanings)!==plain(label)&&!/^(\(object marker\)|object marker)$/.test(meanings);
  const example=samples.filter(s=>!range.some(t=>plain(t)===plain(s))).slice(0,3);
  return h('div.wi-meaning',primary||null,
    note?h('p.wi-lead',note):null,
    !note&&showRange?h('div.wi-range',caption('Dictionary meanings'),h('p',meanings)):null,
    chips,
    role&&(!note||word[3]!=='H0853')?h('p.wi-detail',role):null,
    note&&showRange?h('div.wi-range',caption('Other dictionary senses'),h('p',meanings)):null,
    example.length?h('div.wi-range',caption('Wording in the interlinear'),h('p',example.join(' · '))):null,
    entry?.n?h('small.wi-totals',plural(entry.n,'use')+' across '+plural(entry.verses?.length||1,'verse')):null,
    anotherUse(info)||null,detail||null,orderSources(info.tr));
}
export function wordInsight({entry,word,words,a,reader=a,token,tr,notes,primary,detail,state={}}){
  const unlinked=!word&&token===-1;
  if(!word&&!unlinked)return primary;
  if(unlinked)word=[];
  const greek=a.b>=39;
  const language=greek?'Greek':(unlinked?words[0]:word)?.[4]?.startsWith('A')?'Aramaic':'Hebrew';
  const guide=unlinked?{label:'',echo:[]}:meaningFor(entry,word);
  const info={entry,word,words,token,a,reader,tr,notes,primary,detail,guide,language};
  const rail=h('div.wi-rail',{role:'group','aria-label':'Explore this word'});
  const host=h('div.wi-body');
  const box=h('section.wi',{'aria-label':'Word and passage'},rail,host);
  const panels=new Map();
  const renderers=[
    ['meaning',unlinked?'Words':'Meaning',()=>unlinked?primary:meaningPanel(info)],
    ['scene','Context',()=>contextPanel(info)],
    ['source',greek?'Hebrew':language,()=>{
      if(!greek)return originalText(info);
      const echo=guide.echo[0];
      return h('div',echo?hebrewConnection(echo,entry?.t||word[1]):null,
        parallelPanel('he',info));
    }],
    ['arabic','Arabic',()=>parallelPanel('ar',info)]
  ];
  function select(key,animate=false){
    const current=renderers.find(([k])=>k===key)||renderers[0];
    state.key=current[0];
    [...rail.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===state.key)));
    if(!panels.has(state.key))panels.set(state.key,current[2]());
    const panel=panels.get(state.key);
    host.replaceChildren(panel);
    if(animate)animateIn(panel);
  }
  for(const [key,title] of renderers){
    const btn=h('button',{type:'button',dataset:{key},onclick:()=>select(key,true)},title);
    rail.append(btn);
  }
  rail.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    const i=renderers.findIndex(([k])=>k===state.key);
    const next=rail.children[(i+(event.key==='ArrowLeft'?3:1))%4];
    event.preventDefault();event.stopPropagation();next.focus({preventScroll:true});next.click();
  });
  select(state.key);
  return box;
}
