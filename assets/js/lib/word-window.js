// The small study view uses the same occurrence, printed numbering, translation
// and source notes as the full entry. English alone cannot determine a lemma.
import {englishOrder,occurrenceFromOrder,marksFromOrder} from './english-order.js';
import {wordInsight} from './word-insight.js';
import {nameInVerse,neighbors,readingClue,sharedLabel} from './english-help.js';
import {h,plural} from './dom.js';
import {getOrig,getLex,getChapter,availableTranslations} from './bible.js';
import {formatRef,parseRef,strongLabel} from './ref.js';
import {studyRef,studyToken,compareLines} from './numbering.js';
import {senseInVerse,phraseLabel} from './word-meaning.js';
import {studyLabel} from './word-pairs.js';
import {wordMarks,splitVerse} from './verse-alignment.js';
import {notesAt,leadNote,readingAt,learningHref,shorter,links,creditFor} from './reading-notes.js';
import {STORIES} from '../content/word-stories.js';
import {entryHref,glyph,ico,saveButton} from './word-tools.js';
import {surface} from './spelling.js';
import {parseMorph,lexPos} from './morph.js';
import {artThumb} from './painting.js';
import {passageArt} from './story-art.js';
import {traditionAt} from './traditions.js';
import {reduced} from './motion.js';

const local=(id,r)=>STORIES[id]?.find(([ref])=>{
  const v=parseRef(ref);
  return v&&v.b===r.b&&v.c===r.c&&v.v===r.v;
});
const spelling=t=>t.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
const label=w=>phraseLabel(w)||'Joined to the phrase';
const unique=rows=>Array.from(new Set(rows.filter(Boolean)));
const same=(words,i)=>words.map((w,n)=>w[3]===words[i][3]?n:-1).filter(n=>n>=0);
function alignment(words,i,story,tr,verse,order=null){
  const ix=same(words,i),occ=ix.indexOf(i);
  const data=marksFromOrder(order,ix,occ,verse)||wordMarks(words[i][3],story,tr,verse,ix.map(n=>words[n]),occ);
  return {...data,ix,occ};
}
export function chooseOccurrence(words,address,tr,verse,selected,order=null){
  if(selected?.text&&verse){
    const linked=occurrenceFromOrder(order,selected);
    if(linked?.exact)return linked;
    const name=nameInVerse(words,verse,selected);
    if(name)return name;
    const disputed=order?.find(t=>t.alternatives?.length&&t.start<selected.z&&t.end>selected.a);
    if(disputed)return {i:-1,alternatives:disputed.alternatives};
    const hint=!linked&&sharedLabel(words,verse,selected,order);
    if(hint)return hint;
    const raw=spelling(selected.text);
    const matches=[];
    for(let i=0;i<words.length;i++){
      const id=words[i][3];if(!id||words[i][5])continue;
      const a=alignment(words,i,local(id,address),tr,verse);
      if(a.spans.some(m=>m.start<selected.z&&m.end>selected.a&&m.indexes.length===1&&m.indexes[0]===a.occ))matches.push(i);
    }
    if(linked&&(!matches.length||matches.length===1&&matches[0]===linked.i))return linked;
    if(matches.length===1&&!linked)return {i:matches[0],exact:!!local(words[matches[0]][3],address)};
    const printed=words.map((w,i)=>spelling(label(w))===raw&&!w[5]?i:-1).filter(i=>i>=0);
    if(raw&&printed.length===1&&verse.split(/\s+/u).filter(t=>spelling(t)===raw).length===1)
      return {i:printed[0],exact:false};
    // Never show a polished but unrelated entry for a tap. A confident
    // subphrase must occur once in the verse and in only one source gloss.
    const parts=words.flatMap((w,n)=>w[3]&&!w[5]&&spelling(label(w)).split(/\s+/).includes(raw)?[n]:[]);
    if(parts.length===1&&raw.length>2&&verse.split(/\s+/u).filter(t=>spelling(t)===raw).length===1)
      return {i:parts[0],exact:false};
    return {i:-1};
  }
  const i=words.findIndex(w=>!!w[3]&&!!local(w[3],address));
  if(i>=0)return {i};
  const j=words.findIndex(w=>w[3]&&!w[5]&&!/^(H0853|G3588|G2532)$/.test(w[3]));
  return {i:Math.max(j,0)};
}
function readings(ref,tr){
  const r=readingAt(ref),tradition=traditionAt(ref);
  return h('div.ww-readings',
    h('a.ww-more',{href:learningHref(ref,tr)},ico('book'),
      h('span',h('small',r?'Context & interpretations':'Read in context'),h('b',r?.[1]||'Explore '+formatRef(ref))),ico('chev-r')),
    tradition?h('a.ww-more',{href:tradition.href},ico('people'),
      h('span',h('small','Faiths & traditions'),h('b',tradition.title)),ico('chev-r')):null);
}
export async function wordWindow({ref,tr,verse,at,selected,onChange,onFocus}){
  const {b,c,v}=ref,greek=b>=39;
  const words=await getOrig(b,c,v,tr);
  if(!words.length)return h('div.study-empty',h('p','No original-language data for this verse.'),readings(ref,tr));
  const answer=h('div.ww-result'),viewState={};
  const chips=h('div.ww-rail.panel-words',{dir:greek?'ltr':'rtl',role:'group','aria-label':'Words in source order'});
  const count=h('span.ww-count');
  const prev=h('button',{'aria-label':'Previous word',onclick:()=>show(index-1,true)},ico(greek?'chev-l':'chev-r'));
  const next=h('button',{'aria-label':'Next word',onclick:()=>show(index+1,true)},ico(greek?'chev-r':'chev-l'));
  const trail=h('div.ww-trail',{dir:greek?'ltr':'rtl'},prev,chips,next);
  const order=await englishOrder(ref,tr,verse,words);
  const first=Number.isInteger(at)&&words[at]?{i:at,exact:true}:chooseOccurrence(words,studyRef(ref,tr),tr,verse,selected,order);
  const warning=selected&&!first.exact?h('div.ww-tip',
    first.byName?(first.i<0?'The Hebrew name appears more than once here. Choose an occurrence.':'This translation uses “'+selected.text+'” for the Hebrew name YHWH.'):
    first.phrase?'The wording “'+first.phrase+'” also appears in the label for this source form.':
    first.exact===false?
    first.sources?.length?'Matched by phrasing in '+first.sources.join(' · ')+'. Check the words beside it.':'Matched by wording. Check the words beside it.':
    first.alternatives?'The word guides link “'+selected.text+'” to different parts of this sentence.':'“'+selected.text+'” may be part of a phrase. Choose a source word below.'):null;
  const back=h('div.ww-position',h('span',greek?'Greek':'Hebrew & Aramaic'),count);
  const frame=h('div.words-tab.word-window',back,trail,warning,answer);
  let index=-1,version=0;
  const buttons=words.map((w,i)=>h('button.ww-chip',{type:'button',dir:'ltr',onclick:()=>show(i,true),
    title:[surface(w[0]),w[1],label(w)].filter(Boolean).join(' · ')},
    h('span',{class:greek?'grk':'heb',lang:greek?'grc':'he',dir:greek?'ltr':'rtl'},surface(w[0])),
    h('small',label(w))));
  chips.append(...buttons);
  function reveal(quick){
    const btn=buttons[index];
    if(!btn?.isConnected)return;
    const box=chips.getBoundingClientRect(),item=btn.getBoundingClientRect();
    chips.scrollBy({left:item.left+item.width/2-box.left-box.width/2,behavior:quick||reduced()?'instant':'smooth'});
  }
  chips.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    const dir=(e.key==='ArrowRight')===greek?1:-1;
    if(buttons[index+dir]){e.preventDefault();buttons[index+dir].focus({preventScroll:true});show(index+dir,true)}
  });
  async function show(i,byHand=false){
    if(!words[i]||index===i)return;
    const job=++version;index=i;onChange(i);
    if(byHand&&warning)warning.hidden=true;
    const w=words[i],address=studyRef(ref,tr,i),token=studyToken(ref,tr,i);
    count.textContent=(i+1)+' / '+words.length;
    back.firstChild.textContent=greek?'Greek':w[4]?.startsWith('A')?'Aramaic':'Hebrew';
    prev.disabled=i===0;next.disabled=i===words.length-1;
    buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)));
    requestAnimationFrame(()=>reveal(!byHand));
    answer.setAttribute('aria-busy','true');
    const [entry,notes]=await Promise.all([w[3]?getLex(w[3]).catch(()=>null):null,notesAt(address).catch(()=>[])]);
    if(version!==job)return;
    const id=entry?.id||w[3],story=local(id,address);
    const sense=senseInVerse(entry,w,story);
    const note=leadNote(notes,token);
    const {ix,spans,occ}=alignment(words,i,story,tr,verse,order);
    if(byHand&&onFocus)onFocus(spans.filter(item=>item.indexes.includes(occ)));
    const focus=story?.[6]?.[occ];
    const detail=entryHref(id,formatRef(address),tr,token);
    const tag=entry?.m&&lexPos(entry.m);
    const grammar=parseMorph(w[4],w[3]);
    const head=h('div.ww-head',
      artThumb(story?.[3]||passageArt(ref),'ww-back'),
      h('div.ww-top',h('span',id?strongLabel(id):'Source text',tag?' · '+tag:''),entry?saveButton(entry):null),
      h('div.ww-letters',glyph(surface(entry?.w||w[0]),id||(greek?'G':'H')),h('em',entry?.t||w[1])),
      h('h2',sense));
    function quote(text,version,interactive){
      const {spans}=alignment(words,i,story,version,text,version===tr?order:null);
      const picked=interactive&&selected&&!byHand&&i===first.i&&!first.exact;
      const seen=picked&&first.phrase?[{start:first.a,end:first.z,indexes:[occ]}]:
        picked&&!spans.some(s=>s.indexes.includes(occ)&&s.start<selected.z&&s.end>selected.a)?
        [{start:selected.a,end:selected.z,indexes:[occ]}]:spans;
      return h('blockquote.ww-quote',splitVerse(text,seen,(piece,positions)=>{
        const chosen=positions.includes(occ);
        const change=positions.length===1?ix[positions[0]]:null;
        return interactive&&!chosen&&change!=null?h('button',{title:'Study this occurrence',onclick:()=>show(change,true)},piece):
          h(chosen?'mark':'span',piece);
      }).runs);
    }
    const other=unique((entry?.x||[]).map(([text])=>studyLabel(text)))
      .filter(text=>spelling(text)!==spelling(sense)&&spelling(text)!==spelling(label(w))).slice(0,4);
    const section=h('div.ww-now',h('div.ww-byline',h('b',focus?.[0]||'In this sentence'),
      h('span',tr,ix.length>1?' · '+(occ+1)+' of '+ix.length:'')),
      verse?quote(verse,tr,true):null,
      focus||story?h('p',focus?.[1]||story[2]):null,
      focus?.[2]||story?.[5]?links(focus?.[2]||story[5],tr):null);
    const tagged=order?.filter(w=>w.index===i);
    if(order&&!order[0]?.comparison&&tagged?.length>1)section.append(h('small.wi-shared','The '+tr+' word guide pairs the highlighted English phrase with one '+back.firstChild.textContent+' form. Its parts work together.'));
    if(ix.length>1&&spans.length<ix.length)section.append(h('div.ww-repeat',ix.map((n,t)=>
      h('button',{'aria-pressed':String(n===i),onclick:()=>show(n,true)},'Use '+(t+1)))));
    if(!story&&!note){
      const nearby=words.slice(Math.max(0,i-1),i+2);
      if(nearby.length>1)section.append(h('div.ww-phrase',nearby.map(part=>h('span',{class:part===w?'ww-this':''},label(part)))));
      if(!spans.length)section.append(h('small','These are short labels in source order. English can combine several words into one phrase.'));
    }
    if(note?.[3]){
      const long=note[3].length>245;
      section.append(long||story?h('details.ww-source',h('summary','Translator’s note'),h('p',note[3])):
         h('div.ww-note',h('small','Translator’s note'),h('p',note[3])));
    }
    if(w[5])section.append(h('small','This form belongs to the traditional Greek reading. Your translation may follow a different text.'));
    if(note?.[3])section.append(creditFor('notes',undefined,address,note[4]));
    const open=id?h('a.ww-entry',{href:detail},'Full word study',ico('arrow-r')):null;
    const compare=h('details.ww-compare',h('summary','Compare translations'));
    let loaded=false;
    compare.ontoggle=async()=>{
      if(!compare.open||loaded)return;
      loaded=true;
      const others=availableTranslations().filter(a=>a.id!==tr);
      const pick=h('select',{'aria-label':'Compare a translation'},others.map(t=>h('option',{value:t.id},t.id)));
      const target=h('div');
      compare.append(pick,target);
      let tick=0;
      pick.onchange=async()=>{
        const edition=pick.value,j=++tick;
        const ch=await getChapter(edition,b,c).catch(()=>null);
        if(j!==tick)return;
        const text=ch&&compareLines(b,c,tr,edition,ch)[v-1];
        target.replaceChildren(text?quote(text,edition,false):h('p','No separate verse in this edition, or the text is offline.'));
      };
      if(others.length)pick.onchange();else target.textContent='No other editions are available on this device.';
    };
    const spellingNote=(entry?.d||'').replace(/<br[^>]*>/gi,' · ').replace(/<[^>]+>/g,'').trim();
    const form=h('details.ww-grammar',h('summary','Form & grammar'),
      h('div.ww-letters',glyph(surface(w[0]),id||(greek?'G':'H')),h('em',w[1])),
      grammar?h('p',grammar):null,
      entry?.n?h('p',plural(entry.n,'use')+' across '+plural(entry.verses.length,'verse')):null,
      other.length?h('p','Other English labels for this entry include '+other.join(', ')+'.'):null,
      spellingNote?h('p',shorter(spellingNote,395)):null);
    const elsewhere=STORIES[id]?.find(s=>s!==story);
    const another=elsewhere?h('a.ww-else',{href:entryHref(id,elsewhere[0],tr)},
      artThumb(elsewhere[3]||passageArt(parseRef(elsewhere[0]))),
      h('span',h('small','Same word · '+elsewhere[0]),h('b',elsewhere[1])),ico('chev-r')):null;
    const studyWords=(ref.b===46&&ref.c===13&&ref.v===12&&(tr==='CSB'||tr==='NRSV'))?
      words.slice(i<5?0:5,i<5?5:undefined):words;
    const insight=wordInsight({entry,word:w,words:studyWords,a:address,reader:ref,token,tr,notes,primary:section,ranges:spans.filter(s=>s.indexes.includes(occ)),state:viewState});
    answer.replaceChildren(...[head,insight,open,another,compare,form,readings(ref,tr)].filter(Boolean));
    answer.removeAttribute('aria-busy');
    requestAnimationFrame(()=>reveal(!byHand));
    if(byHand&&!reduced())head.animate([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:195,easing:'ease-out'});
  }
  if(first.i<0){
    count.textContent=words.length+' words';
    prev.disabled=true;next.disabled=false;
    const choices=(i,editions)=>{
      const w=words[i],lang=greek?'grc':w[4]?.startsWith('A')?'arc':'he';
      return h('button.wi-choice',{type:'button',onclick:()=>show(i,true)},
        h('b',{dir:greek?'ltr':'rtl',lang,class:greek?'grk':'heb'},surface(w[0])),
        h('span',editions?h('small',editions.join(' · ')+' · Word '+(i+1)):null,label(w)));
    };
    const buttons=words.map((_,i)=>choices(i));
    const nearby=first.alternatives?[]:neighbors(verse,selected,order);
    const clue=readingClue(selected);
    const primary=h('div',h('div.ww-now',h('div.ww-byline',h('b','“'+selected.text+'” in context'),h('span',tr)),
      h('blockquote.ww-quote',verse.slice(0,selected.a),h('mark',verse.slice(selected.a,selected.z)),verse.slice(selected.z)),
      h('p',first.byName?'Compare the words that surround each use of the name.':
        clue||(first.alternatives?'Translators can group words differently. Explore each link to see how the phrase fits together.':
        'An English expression can come from more than one source word. Check how the surrounding words fit together.'))),
      first.alternatives?h('div.wi-choices',first.alternatives.map(([i,editions])=>choices(i,editions))):null,
      nearby.length?h('div.wi-caption','Words beside “'+selected.text+'”'):null,
      nearby.length?h('div.wi-choices',nearby.map(([i,title])=>choices(i,title))):null,
      first.alternatives||nearby.length?h('div.wi-caption','All words in source order'):null,
      h('div.wi-choices',buttons));
    const address=studyRef(ref,tr);
    const notes=await notesAt(address).catch(()=>[]);
    answer.replaceChildren(wordInsight({words,a:address,reader:ref,token:-1,tr,notes,primary,ranges:[{start:selected.a,end:selected.z}],state:viewState}),readings(ref,tr));
  }else await show(first.i);
  requestAnimationFrame(()=>reveal(true));
  return frame;
}
