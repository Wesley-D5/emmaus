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
import {linkedWords,phraseGroup} from './phrase-links.js';
import {anotherUse} from './word-examples.js';
import {passageWindow} from './passage-window.js';
import {readSample} from './word-sound.js';
import {wordParts} from './hebrew-parts.js';
import {translationPhrases} from './translation-phrases.js';
import {meaningFor} from './term-meaning.js';
const external=(title,link)=>h('a',{href:link,target:'_blank',rel:'noopener noreferrer'},title,ico('external'));
const caption=title=>h('div.wi-caption',title);
const arabicURL='https://github.com/STEPBible/STEPBible-Data/tree/master/Tagged-Bibles/Arabic%20Bibles';
const shortName=(a,cv)=>BOOKS[a.b].name+' '+(cv||a.c+':'+a.v);
function showArabic(data,info){
  const {a,tr,words,token,guide}=info;
  const [parts,align,num]=data;
  const rev=linkedWords(data,words);
  const initial=phraseGroup(data,rev,token);
  const origin=initial.targets[0]||1;
  const pair=h('div.wi-pair');
  const copy=h('div.wi-breakdown',{'aria-live':'polite'});
  const back=h('button.wi-return',{type:'button',onclick:()=>{
    paint(null);
    const first=buttons[origin-1];
    if(first?.focus)first.focus({preventScroll:true});
  }},ico('chev-l'),token<0?'Full verse':'Back to this word');
  const buttons=parts.map((w,i)=>rev[i].length?h('button.wi-unit',{type:'button',lang:'ar',dir:'rtl',
    onclick:()=>paint(i)},w):h('span',{lang:'ar',dir:'rtl'},w));
  const line=h('div.wi-line.wi-arabic',{dir:'rtl',lang:'ar'},buttons.map((b,i)=>[i?' ':'',b]));
  const examples=h('div');
  function paint(focus){
    if(focus!=null&&initial.targets.includes(focus+1))focus=null;
    const {members,targets,text,partial}=focus==null?initial:phraseGroup(data,rev,token,focus);
    const home=focus==null;
    back.hidden=home;
    examples.hidden=!home;
    buttons.forEach((b,i)=>{
      const on=targets.includes(i+1);
      if(rev[i].length)b.setAttribute('aria-pressed',String(on));
      b.replaceChildren(on?h('mark',parts[i]):parts[i]);
    });
    const present=!!targets.length;
    const one=home?token:members[0];
    const glosses=members.map(i=>studyLabel(phraseLabel(words[i])));
    const whole=members.length>1&&glosses.every(Boolean)&&glosses.join(' · ').length<=65;
    const summary=whole?glosses.join(' · '):home?guide.label||guide.main:members.length===1?glosses[0]:'';
    pair.hidden=!present;
    pair.replaceChildren(...(present?[h('b',{dir:'rtl',lang:'ar'},text),
      ...(summary?[h('span',{dir:'auto'},summary)]:[])]:[]));
    const note=!present?(token<0?'Choose an Arabic expression to see the source words behind it.':
      align[token]===0?'The Arabic edition gives this form no separate expression. Its sense may be carried by the surrounding phrase.':
        'The readings differ here or the link is uncertain. No individual expression has been marked.'):
      partial?'The selected wording is part of a longer expression. These tags show which source words it overlaps.':
      members.length>1?'This wording brings together '+members.length+' words in the source text.':
      targets.length>1?'The Arabic translation spreads this word across several expressions.':
      align[one]<0?'This wording carries part of a larger expression.':'';
    const items=members.map(i=>{
      const w=words[i],id=w[3],greek=a.b>=39,arc=w[4]?.startsWith('A');
      const lang=greek?'grc':arc?'arc':'he';
      const sense=studyLabel(phraseLabel(w))||'Part of the phrase';
      const name=surface(w[0]);
      const attrs=id?{href:entryHref(id,address(a),tr,i),'aria-label':'Study '+name+' · '+sense}:{};
      return h((id?'a':'div')+'.wi-origin',{...attrs,class:i===token?'is-source':''},
        h('div',h('b',{lang,dir:greek?'ltr':'rtl',class:greek?'grk':'heb'},name),w[1]?h('small',w[1]):null),
        h('span',sense,h('small',parseMorph(w[4],w[3])||'')),id?ico('chev-r'):null);
    });
    copy.replaceChildren(...[present&&!partial?readSample(text,'ar'):null,note?h('p.wi-detail',note):null,
      items.length?caption('From the '+(a.b>=39?'Greek':words[members[0]]?.[4]?.startsWith('A')?'Aramaic':'Hebrew')):null,
      ...items,present&&!partial?h('a.wi-action.wi-trace',{href:'#/search?q='+encodeURIComponent(text)},
        'Trace this Arabic wording',ico('arrow-r')):null].filter(Boolean));
  }
  const another=anotherUse(info,true,initial.text);
  if(another)examples.append(another);
  paint(null);
  return h('div.wi-translation',caption('Arabic · Smith & Van Dyck'),pair,
    line,h('div.wi-reading-hint',h('small',shortName(a,num),num?' · Arabic numbering':''),back),
    rev.some(item=>item.length)?h('p.wi-detail','Read from right to left. Choose any underlined phrase to see how it was translated.'):null,
    copy,examples,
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
  const {a,word,words,token}=info;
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
    out.replaceChildren(type==='ar'?showArabic(v,info):translatedHebrew(v,a,word,words,token));
  }
  load();
  return out;
}
function originalText(info){
  const {a,words,token,tr,language,guide}=info;
  const line=h('div.wi-line.heb',{dir:'rtl',lang:language==='Aramaic'?'arc':'he'},words.map((w,i)=>[
    i?' ':'',token===i?h('mark',surface(w[0])):w[3]?h('a',{title:phraseLabel(w),href:entryHref(w[3],address(a),tr,i)},surface(w[0])):surface(w[0])]));
  return h('div.wi-translation',wordParts(info),
    language==='Hebrew'&&info.word?.[3]&&!/^H30(?:68|69)/.test(info.word[3])?readSample(surface(info.word[0]),'he'):null,
    caption(language+' · source text'),line,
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
  return h('div.wi-scene',caption(common?.[1]||storyTitle(a.b,a.c,a.v)||line?.label||address(a)),
    common?h('p',common[2]):line?.text?h('p',line.text):null,
    passageWindow(info),
    row?h('div.wi-comment',h('small',SOURCES[row[2]].name+' · '+formatRef({...a,v:row[0],ce:a.c,ve:row[1]})),
      h('p',row[3]),creditFor(row[2],undefined,a,row[4])):null,
    common?.[3]?links(common[3],tr):null,
    h('a.wi-action',{href:more},common?'Compare interpretations':'Open the study notes',ico('arrow-r')),
    h('a.wi-action',{href:refHref(reader)+'?t='+tr},'Read '+address(reader),ico('book')));
}
function orderSources(tr,id){
  const direct=['BSB','KJV','ESV'].includes(tr);
  return h('details.wi-credit',
    h('summary','How the words are linked'),
    h('p',direct?'Emmaus checks the '+tr+' word guide against the text of this verse. A guide may mark one word in a longer phrase.':
      'Emmaus compares the '+tr+' wording with the BSB, ESV and KJV and the interlinear labels. Shared phrasing suggests a link. The '+tr+' translators may have grouped the words differently.'),
    /^H(?:3068[GH]?|3069)$/.test(id)?h('p','The ',external('American Standard Version preface','https://ebible.org/eng-asv/INT01.htm'),
      ' explains the choice of “Jehovah” where many English editions print LORD or GOD.'):null,
    h('p','The comparison uses the ',external('Berean Bible translation tables','https://berean.bible/downloads.htm'),', the ',external('CrossWire KJV','https://wiki.crosswire.org/CrossWire_KJV'),' tags © 2003–2023 CrossWire Bible Society and adapted TTESV 1.1 tags from Tyndale House, Cambridge, and ',external('STEPBible.org','https://stepbible.github.io/STEPBible-Data/'),' · ',external('CC BY-NC 4.0','https://creativecommons.org/licenses/by-nc/4.0/'),'.'),
    h('p','Select a word in the original line to check the match. Its short label in this passage covers only part of its dictionary meaning.'));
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
    rtl?wordParts(info,info.source):null,
    role&&(!note||word[3]!=='H0853')?h('p.wi-detail',role):null,
    note&&showRange?h('div.wi-range',caption('Other dictionary senses'),h('p',meanings)):null,
    example.length?h('div.wi-range',caption('Wording in the interlinear'),h('p',example.join(' · '))):null,
    entry?.n?h('small.wi-totals',plural(entry.n,'use')+' across '+plural(entry.verses?.length||1,'verse')):null,
    translationPhrases(info),anotherUse(info)||null,detail||null,orderSources(info.tr,word[3]));
}
export function wordInsight({entry,word,words,a,reader=a,token,tr,notes,primary,detail,ranges,state={}}){
  const unlinked=!word&&token===-1;
  if(!word&&!unlinked)return primary;
  if(unlinked)word=[];
  const greek=a.b>=39;
  const language=greek?'Greek':(unlinked?words[0]:word)?.[4]?.startsWith('A')?'Aramaic':'Hebrew';
  const guide=unlinked?{label:'',echo:[]}:meaningFor(entry,word);
  const info={entry,word,words,token,a,reader,tr,notes,primary,detail,guide,language,ranges,source:()=>{
    select('source',true);
    rail.querySelector('[data-key="source"]').focus({preventScroll:true});
    rail.scrollIntoView({block:'nearest'});
  }};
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
