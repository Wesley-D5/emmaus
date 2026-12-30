import {englishOrder,marksFromOrder,hasOrder} from './english-order.js';
import {wordInsight} from './word-insight.js';
import {verseNode,verseId} from './passage-text.js';
import {guidesById} from '../content/word-senses.js';
import {wordComparison,companion} from './word-explore.js';
import {compareFaiths} from './traditions.js';
import {readingRef,studyRef,studyToken,numbering} from './numbering.js';
import {wordGame} from './word-game.js';
import {phraseLabel,senseInVerse as shortSense} from './word-meaning.js';
import {studyUrl,changeStudyEdition} from '../lib/study-url.js';
import {h,fmt,plural} from './dom.js';
import {BOOKS,fromGv,parseRef,gv,refHref,formatRef} from './ref.js';
import {availableTranslations,getChapter,getOrig,getVerseText,localId} from './bible.js';
import {STORIES} from '../content/word-stories.js';
import {wordMarks,splitVerse,wordingNote} from './verse-alignment.js';
import {address,learningHref,readingAt,sharedReading,notesAt,leadNote,sourceBrowser,shorter,links,animateIn} from './reading-notes.js';
import {settings} from './store.js';
import {surface,entryLabel} from './spelling.js';
import {glyph,entryHref,saveButton,ico} from './word-tools.js';
import {parseMorph,lexPos} from './morph.js';
import {artThumb,painting} from './painting.js';
import {storyArt,storyTitle,passageArt} from './story-art.js';
import {outlineAt} from './chapter-study.js';
import {editionKey} from './edition-text.js';
import {bibleTracks} from './audio.js';
import {narrationPlayer} from './player.js';
import {copyText,toast} from './ui.js';
import {burstFrom,reduced} from './motion.js';

function wordIllustration(r,fallback){
  const scene=passageArt(r);
  return scene?.startsWith('folio/')?scene:fallback||scene;
}
const verseIndex=raw=>{
  const r=parseRef(raw);return r?.v?gv(r.b,r.c,r.v):null;
};
const versionQuery=(q,tr)=>{
  q.set('version',tr);
  studyUrl(location.hash.split('?')[0]+'?'+q);
};
const chapterHere=(r,tr)=>refHref(r)+'?t='+tr;
const posName=e=>lexPos(e.m)?.split(/[,·]/)[0]?.toLowerCase()||'';
export async function wordData(e,counts,query){
  const stories=STORIES[e.id]||[];
  const rows=counts.rows;
  const byVerse=new Map(rows.map((a,i)=>[a.g,i]));
  if(!rows.length)return null;
  const requested=verseIndex(query.get('ref'));
  const defaults=stories.map(s=>verseIndex(s[0])).find(g=>byVerse.has(g));
  const valid=rows.findIndex(row=>row.forms.some(f=>!f.traditional));
  const n=byVerse.get(requested)??byVerse.get(defaults)??Math.max(0,valid);
  const {r,g}=rows[n];
  const tr=localId(query.get('version')||query.get('tr')||undefined);
  const story=stories.find(v=>verseIndex(v[0])===g);
  const [words,chapter,notes]=await Promise.all([getOrig(r.b,r.c,r.v).catch(()=>[]),getChapter(tr,r.b,r.c).catch(()=>[]),notesAt(r).catch(()=>[])]);
  const ix=words.map((w,i)=>w[3]===e.id?i:-1).filter(i=>i>=0);
  const asked=Number(query.get('token')??-1);
  const start=ix.includes(asked)?ix.indexOf(asked):Math.max(0,ix.findIndex(i=>!words[i][5]));
  const word=words[ix[start]];
  const isTraditional=!!word?.[5];
  const shown=readingRef(r,tr);
  const order=hasOrder(tr)?await englishOrder(r,tr,chapter[r.v-1],words):null;
  return {e,order,r:shown,studyAddress:address(r),g,n,counts,ref:address(shown),story,stories,words,ix,start,word,tr,chapter,notes,
    misplaced:query.has('ref')&&(requested==null||requested!==g),isTraditional,
    sense:shortSense(e,word,story),read:readingAt(r),art:wordIllustration(r,story?.[3])};
}

function encounter(d,i){
  const {e,ix,words,r,story,tr,notes}=d;
  const token=ix[i],row=words[token],hint=story?.[6]?.[i],note=leadNote(notes,token);
  if(hint)return h('div.cx-answer',h('b',hint[0]),h('p',hint[1]),links(hint[2],tr));
  const next=story?.[5];
  if(note&&!story)return h('div.cx-answer',
    h('b','A translator’s clue'),h('p',shorter(note[3],275)),h('a.cx-under',{href:'#',onclick:ev=>{
      ev.preventDefault();const block=ev.currentTarget.closest('.cx-context').querySelector('.cx-archive');
      block?.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
    }},'Translation notes · Read the source',ico('arrow-r')));
  if(story)return h('div.cx-answer',h('b','Read on'),h('p','Which details nearby help you recognize this use of '+(e.t||e.w)+'?'),links(next,tr));
  const surrounding=words.slice(Math.max(0,token-2),token+3);

  return h('div.cx-answer',h('b','Listen to the phrase'),
    h('div.cx-cluster',{dir:r.b<39?'rtl':'ltr'},surrounding.map(w=>h('span',{dir:'ltr',class:w===row?'active':''},
      glyph(surface(w[0]),e.id),h('small',phraseLabel(w)||'·')))),

    row?.[5]?h('small','The tagged word belongs to the traditional Greek reading. Some translations omit it.'):null);
}
export function versePlayer(root,r){
  let player=null,trigger;
  return {
    configure(tr,chapter){
      if(!chapter?.length)return;
      player?.destroy();
      player?.dock.remove();
      player=narrationPlayer({root,onChange:state=>{
        if(!trigger)return;
        const sounding=state.active&&!state.paused;
        trigger.replaceChildren(ico(sounding?'pause':'play'),sounding?'Pause':state.active?'Resume':'Play verse');
        trigger.setAttribute('aria-label',sounding?'Pause':(state.active?'Resume ':'Play ')+address(r)+' in '+tr);
      }});
      const {b,c}=r;
      const tracks=bibleTracks(tr,b,c).filter(t=>t.meta||t.onDevice);
      if(tracks.length)player.configure({id:'bible/'+tr+'/'+BOOKS[b].id+'-'+c,title:address(r),edition:tr,
        href:chapterHere(r,tr),key:editionKey(chapter),lines:chapter,tracks,preferred:settings.narratorBy?.[tr]});
    },
    control(tr,chapter){
      trigger=h('button.cx-hear',{'aria-label':'Play '+address(r)+' in '+tr,onclick:()=>{
        if(!chapter?.[r.v-1]){toast('This edition has no separate reading for this verse.','alert');return}
        if(!player)this.configure(tr,chapter);
        if(!player?.state.track&&bibleTracks(tr,r.b,r.c).every(v=>!v.meta&&!v.onDevice)){toast('No matching recording for this edition.','alert');return}
        if(player?.state.active&&!player.state.failed)player.toggle();else player?.excerpt(r.v-1,r.v-1);
      }},ico('play'),'Play verse');
      return trigger;
    },
    reset(){trigger=null;player?.destroy();player?.dock.remove();player=null},
    stop(){player?.stop()},
    destroy(){player?.destroy()}
  };
}
export function surroundings(r,chapter,tr){
  const near=[];
  for(let v=Math.max(1,r.v-2);v<=Math.min(chapter.length,r.v+2);v++){
    if(chapter[v-1])near.push(h('p',{class:v===r.v?'here':''},h('sup',v+' '),verseNode({...r,v},tr,chapter[v-1])));
  }
  return h('details.cx-around',h('summary',ico('book'),'Read around this verse',ico('chev-d')),
    h('div.cx-surround',near,h('a.lx-go',{href:chapterHere(r,tr)},'Open chapter',ico('arrow-r'))));
}
export function chapterScope(d){
  const {r,tr}=d;
  const outline=outlineAt(r.b,r.c),title=storyTitle(r.b,r.c,r.v);
  if(!title&&!outline)return null;
  return h('section.cx-frame.cx-box',h('div.cx-label',ico('book'),'The wider passage'),
    h('h2',outline?.label||title),outline?h('p',outline.text):null,
    h('a.lx-go',{href:chapterHere(r,tr)},'Read '+formatRef({b:r.b,c:r.c,ce:r.c}),ico('arrow-r')));
}
function entryTitle(d,language){
  const {e,r,ref,story,sense}=d;
  const art=painting(d.art,{seed:ref+e.id});
  const name=e.t||entryLabel(e.id);
  const copy=h('button.lx-keep',{title:'Copy word and verse','aria-label':'Copy word and verse',onclick:()=>copyText(
    [e.w,name,entryLabel(e.id),ref,d.chapter[r.v-1],d.tr].filter(Boolean).join(' · '))},ico('copy'));
  const intro=story?.[2]||guidesById.get(e.id)?.meaning||null;
  const cover=h('header.cx-cover',art.el,h('div.ws-heading.cx-copy',
    h('div.cx-kicker',language,posName(e)?' · '+posName(e):'',' · '+entryLabel(e.id)),
    h('h1',glyph(e.w||name,e.id),h('em',name)),
    h('div.cx-sense',h('strong',sense),h('a',{href:chapterHere(r,d.tr)},'in '+ref,ico('arrow-r'))),
    intro?h('p',intro):null,
    h('div.cx-actions.ws-actions',saveButton(e,null,true),copy)));
  return {cover,art};
}
export const originalLine=(d,i,select)=>{
  const {words,e,ix,r,tr}=d;
  if(!words.length)return null;
  const seq=h('div.cx-original',{dir:r.b<39?'rtl':'ltr'});
  words.forEach((w,index)=>{
    const hit=ix.indexOf(index);
    const content=[glyph(surface(w[0]),e.id),h('em',w[1]),h('small',phraseLabel(w)||'·'),w[5]?h('sup','TR'):null];
    seq.append(hit>=0?h('button',{dir:'ltr',onclick:()=>select(hit),'aria-pressed':String(hit===i),dataset:{same:'1'}},content):
      w[3]?h('a',{dir:'ltr',href:entryHref(w[3],d.studyAddress||address(studyRef(r,tr,index)),tr,d.studyAddress?index:studyToken(r,tr,index))},content):h('span',{dir:'ltr'},content));
  });
  return seq;
};
const sortedNotes=(rows,token)=>rows.filter(t=>t[2]!=='notes'||t[4]?.[2]?.includes(token));
function storyDeck(d){
  const {stories,e,tr,g,counts}=d,others=stories.filter(s=>verseIndex(s[0])!==g);
  const rows=counts.rows;
  if(rows.length<2)return null;
  // New notes often arrive in book order. Keep a range of voices and
  // meanings in the first four cards, with all the others one tap away.
  const show=[],books=new Set(),senses=new Set();
  const pick=(sameBook,sameSense)=>{
    for(const row of others){
      if(show.length===4)break;
      const b=parseRef(row[0])?.b,sense=row[1].trim().toLowerCase();
      if(show.includes(row)||(!sameBook&&books.has(b))||(!sameSense&&senses.has(sense)))continue;
      show.push(row);books.add(b);senses.add(sense);
    }
  };
  pick(false,false);pick(true,false);pick(true,true);
  const more=others.filter(row=>!show.includes(row));
  if(show.length<3){
    const seen=new Set(stories.map(a=>verseIndex(a[0])));
    const groups=new Set();
    for(const i of [0,Math.floor(rows.length*.26),Math.floor(rows.length*.61),rows.length-1,...rows.slice(0,9).map((_,i)=>i)]){
      if(show.length>=4)break;
      const row=rows[i];
      if(!row||row.g===d.g||seen.has(row.g)||row.forms.every(f=>f.traditional))continue;
      const r=row.r;if(rows.length>10&&groups.has(r.b))continue;
      seen.add(row.g);groups.add(r.b);
      show.push([address(r),readingAt(r)?.[1]||storyTitle(r.b,r.c,r.v)||outlineAt(r.b,r.c)?.label||BOOKS[r.b].name,'',passageArt(r)]);
    }
  }
  if(!show.length)return null;
  const cards=items=>h('div.cx-cards',items.map(([ref,sense,,art])=>{
    const r=parseRef(ref);
    return h('a.cx-scene',{href:entryHref(e.id,ref,tr)},
      artThumb(r?wordIllustration(r,art):art),h('div',h('small',ref),h('b',sense)),ico('arrow-r'));
  }));
  return h('section.cx-deck',h('div.lx-line',h('h2',others.length>1?'One word, different meanings':'Meet the word again'),
    h('span',fmt(counts.rows.length)+' verses')),cards(show),
    more.length?h('details.cx-examples',h('summary',h('span',more.length+' more '+(more.length===1?'example':'examples'))),cards(more)):null);
}
function challenge(d){
  const {e,tr,g}=d;
  if(e.id!=='G3056')return null;
  const opts=[['word','There is another Greek word behind the English noun for what was spoken. Look for rhēma in the line.'],
    ['account','Logos is the account people give. Rhēma is the word they said. The same English word can lead you to a completely different Greek entry.'],
    ['judgment','Judgment names the occasion. What will the speakers have to give?']];
  const out=h('div.cx-explain',{'aria-live':'polite'});
  const buttons=h('div.cx-picks');
  let solved=false;
  function choose(index,b){
    if(solved)return;
    const right=index===1;
    b.dataset.result=right?'yes':'again';
    out.replaceChildren(h('b',right?'You found it':'Look again'),h('p',opts[index][1]));
    if(right){
      solved=true;burstFrom(b);
      out.append(h('a.lx-go',{href:entryHref('G4487','Matthew 12:36',tr)},'Meet rhēma',ico('arrow-r')));
      [...buttons.children].forEach(el=>el.disabled=true);
    }
    animateIn(out);
  }
  for(const [i,[title]] of opts.entries()){const b=h('button',{onclick:()=>choose(i,b)},title);buttons.append(b)}
  const quote=h('p.cx-glimpse',{'data-scripture':verseId(parseRef('Matthew 12:36'),'BSB')});
  getVerseText(verseIndex('Matthew 12:36'),'BSB').then(t=>{quote.textContent=t}).catch(()=>{});
  return h('section.cx-riddle.cx-box',h('div.cx-label',ico('target'),'Try it · Matthew 12:36 · BSB'),h('h2','Which word is logos?'),quote,buttons,out);
}


export function wordEncounter(d,language,query,root,goAll){
  const {e,r,ref,stories,ix,notes,read,story,words,n,counts}=d;
  const {cover,art}=entryTitle(d,language);
  const player=versePlayer(root,r);
  const quote=h('section.cx-sentence.cx-box');
  const context=h('div.cx-context'),viewState=query.get('focus')==='ar'?{key:'arabic'}:{};
  const left=h('div.cx-left',quote,wordComparison(d));
  const right=h('div.cx-right');
  const leading=h('div.cx-duet',left,right);
  const source=h('div.cx-source-host');
  const later=h('div.cx-after');
  const deck=storyDeck(d);
  const quiz=challenge(d);
  const matching=wordGame(d,language);
  const choices=counts.rows;
  let current=d.start,dead=false,originalOpen=false,aroundOpen=false;
  const fallback=ref=>h('a.lx-go',{href:chapterHere(r,d.tr)},ref,ico('arrow-r'));
  const switchOccurrence=(step)=>{
    const i=(n+step+choices.length)%choices.length;
    location.hash=entryHref(e.id,address(choices[i].r),d.tr);
  };
  const pick=h('nav.cx-nav',{'aria-label':'Other occurrences'},
    choices.length>1?h('button',{'aria-label':'Previous verse with this word',onclick:()=>switchOccurrence(-1)},ico('chev-l')):null,
    h('button',{onclick:goAll},fmt(n+1)+' of '+fmt(choices.length)+' '+(choices.length===1?'verse':'verses')),
    choices.length>1?h('button',{'aria-label':'Next verse with this word',onclick:()=>switchOccurrence(1)},ico('chev-r')):null);
  function choose(i){
    if(!Number.isInteger(i)||i<0||i>=ix.length)return;
    if(current===i)return;
    current=i;
    query.set('ref',d.studyAddress);query.set('token',ix[current]);
    studyUrl(entryHref(e.id)+'?'+query);
    update();
  }
  function update(){
    const token=ix[current],row=words[token];
    const {chapter,tr}=d;
    const main=chapter[r.v-1]||'';
    const answer=h('div.cx-take',{'aria-live':'polite'});
    const bibles=h('select',{'data-study-edition':'','aria-label':'Verse translation',onchange:()=>{
      const args=new URLSearchParams(query);
      args.set('version',bibles.value);
      args.set('ref',d.studyAddress);
      changeStudyEdition(bibles,entryHref(e.id)+'?'+args);
    }},availableTranslations().map(t=>h('option',{value:t.id,selected:t.id===tr},t.id)));
    const tools=h('div.cx-verse-tools',bibles,main?player.control(tr,chapter):null);
    const intro=h('div.lx-line.cx-verse-head',
      h('a',{href:chapterHere(r,tr)},h('h2',ref),ico('arrow-r')),tools);
    const {targets,spans}=marksFromOrder(d.order,ix,current,main)||wordMarks(e.id,story,tr,main,ix.map(j=>words[j]),current);
    const shared=spans.findIndex(mark=>mark.indexes.length>1);
    const combined=shared>=0;
    const position=shared===0?'first':shared===1?'second':shared===2?'third':'shared';
    const {runs,count}=splitVerse(main,spans,(s,indices)=>h('button.cx-mark',{
      'aria-label':s+(targets>1?' · '+indices.map(i=>i+1).join(' and ')+' of '+targets:''),
      'aria-pressed':String(indices.includes(current)),
      onclick:()=>{
        if(ix.length===1){originalOpen=!originalOpen;update()}
        else choose(indices[(indices.indexOf(current)+1)%indices.length]);
      }
    },s));
    const clue=story&&wordingNote(e.id,story[0],tr);
    const divider=h('div.cx-hint');
    if(ix.length>1){
      divider.append(h('span',combined?'The '+position+' phrase carries two '+(language==='Aramaic'?'Aramaic':r.b<39?'Hebrew':'Greek')+' words. Tap it twice.':count?'Tap each highlighted word':'Choose an occurrence in the original'),
        h('div.cx-dots',ix.map((token,i)=>h('button',{'aria-label':'Occurrence '+(i+1),'aria-pressed':String(i===current),onclick:()=>choose(i)},String(i+1)))));
    }else if(row){
      divider.append(h('button.cx-toggle',{onclick:()=>{originalOpen=!originalOpen;update()},'aria-expanded':String(originalOpen)},
        glyph(surface(row[0]),e.id),h('span','“'+shortSense(e,row,story)+'”'),ico('chev-d')));
    }
    const hint=encounter(d,current);
    const layout=numbering(r,tr);
    if(layout)answer.append(h('p.cx-translation-clue',layout));
    if(clue)answer.append(h('p.cx-translation-clue',h('b',tr+' · '),clue));
    const wordStudy=row&&wordInsight({entry:e,word:row,words,a:fromGv(d.g),reader:r,token,tr,notes,primary:hint,ranges:spans.filter(s=>s.indexes.includes(current)),state:viewState});
    if(wordStudy||hint)answer.append(wordStudy||hint);
    const original=h('details.cx-around',{open:originalOpen,ontoggle:()=>{if(original.isConnected)originalOpen=original.open}},
      h('summary',ico('lang'),r.b<39?(language==='Aramaic'?'See the Aramaic':'See the Hebrew'):'See the Greek',ico('chev-d')),
      originalLine(d,current,choose),
      row?h('div.cx-grammar',glyph(surface(row[0]),e.id),h('em',row[1]),h('p',parseMorph(row[4],row[3])||'')):null,
      h('p.cx-help','Choose any tagged word to follow it in this sentence. The short English labels come from STEPBible. English translations may group the words differently.'));
    const around=surroundings(r,chapter,tr);
    around.open=aroundOpen;
    around.ontoggle=()=>{if(around.isConnected)aroundOpen=around.open};
    quote.replaceChildren(intro,main?h('blockquote.cx-verse',{'data-scripture':verseId(r,tr)},runs):h('p','This edition has no separate verse at this number. Try another translation.'),
      ...(row?.[5]?[h('p.cx-help','This form is tagged in the traditional Greek text only. Your translation may follow a different reading.')]:[]),
      divider,answer,companion(d),h('div.cx-extras',around,original,h('a.lx-go.pv-byline',{href:learningHref(r,tr)},ico('book'),'Explore the whole verse',ico('arrow-r'))),pick);
    source.replaceChildren(sourceBrowser(r,notes,token));
    if(row&&!story){
      const el=cover.querySelector('.cx-sense strong');
      el.textContent=shortSense(e,row,story);
    }
    const active=quote.querySelector('button.cx-mark[aria-pressed="true"]');
    if(!reduced()&&active)active.animate?.([{filter:'brightness(1.23)'},{filter:'none'}],{duration:340});
    animateIn(answer);
  }
  update();
  const shared=sharedReading(fromGv(d.g),read,d.tr,1);
  const frame=chapterScope(d);
  const traditions=compareFaiths(fromGv(d.g));
  if(traditions)right.append(traditions);
  if(shared){
    right.append(shared);
    if(quiz)left.append(quiz);
    if(matching)(quiz?later:left).append(matching);
    later.append(source);
    if(frame)later.append(frame);
  }else{
    right.append(source);
    if(frame)left.append(frame);
    if(quiz)right.append(quiz);
    if(matching)left.append(matching);
  }
  if(d.resolved)context.append(h('p.cx-message','This verse uses '+entryLabel(e.id)+', a related entry for the same word.'));
  if(d.misplaced)context.append(h('p.cx-message','This entry is not tagged at the requested location. Showing '+ref+' instead.'));
  context.append(leading);
  if(deck)context.append(deck);
  if(later.childElementCount)context.append(later);
  return {hero:cover,body:context,mount:()=>art.mount(),stop:()=>player.stop(),destroy:()=>{dead=true;art.destroy();player.destroy()}};
}
