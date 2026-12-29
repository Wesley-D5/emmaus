import {chooseText,cancelText} from '../lib/text-marks.js';
import {immerseBadge} from '../lib/immersive-controls.js';
import {holdScene,revealScene} from '../lib/scene-turn.js';
import {navPair} from '../lib/navigation.js';
import {verseRail,verseScroller,enterChapter} from '../lib/verse-rail.js';
import {chapterSwipe} from '../lib/page-turn.js';
import {phraseLabel,senseInVerse} from '../lib/word-meaning.js';
import {traditionAt} from '../lib/traditions.js';
import {shareSelection} from '../lib/share-verses.js';
import {verseLink,linkedVerses} from '../lib/verse-message.js';
import {studyRef,studyToken,numbering,compareLines,printedLast} from '../lib/numbering.js';
import {entryHref} from '../lib/word-tools.js';
import { readingLayout, readingControls, applyReading, studyDivider } from '../lib/reading.js';
import {readingAt,learningHref} from '../lib/reading-notes.js';
import { peek } from '../lib/living/peek.js';
import { painting, artThumb } from '../lib/painting.js';
import { expandArt,viewingArt,openArt } from '../lib/art-lens.js';
import { storyArt,storyTitle,passageArt } from '../lib/story-art.js';
import { chapterMap,linksFor } from '../lib/geography.js';
import { studyGuide,outlineAt } from '../lib/chapter-study.js';
import { isRead, unmarkRead, bookReadCount } from '../lib/store.js';
import { makePopover } from '../lib/popover.js';
// The reader: chapter text, parallel translations, interlinear, and the study panel.
import { h, esc, $, $$, debounce, clamp, plural } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, bookIndex, parseRef, formatRef, refHref, gv, nextChapter, prevChapter, verseCount, strongLabel } from '../lib/ref.js';
import { addToNote } from '../lib/notebook.js';
import { translation, availableTranslations, isAvailable, getChapter, getOrig, getLex, getXrefs, getPassage, loadOrigBook } from '../lib/bible.js';
import { state, settings, setSetting, subscribe, HL_COLORS, setHighlight, setNote, toggleBookmark, pushHistory, markRead, lastRead, rememberVerse, rememberedVerse, addMemoryCard } from '../lib/store.js';
import { parseMorph, lexPos } from '../lib/morph.js';
import { animate, stagger, reduced, burstFrom } from '../lib/motion.js';
import {STORIES} from '../content/word-stories.js';
import {studyLabel} from '../lib/word-pairs.js';
import {notesAt,leadNote} from '../lib/reading-notes.js';
import { toast, copyText, openPicker, openPalette, loading, errorBox } from '../lib/ui.js';
import { bibleTracks, humanAvailable, officialAudio, trackType } from '../lib/audio.js';
import {queueAt,queueBanner,addToPlaylist,selectedParts} from '../lib/playlist.js';
import { effectsFor } from '../lib/art-motion.js';
import { verseView } from '../lib/verse-view.js';
import { narrationPlayer } from '../lib/player.js';
import { ownTrack, personalDialog } from '../lib/personal-audio.js';
import { editionKey } from '../lib/edition-text.js';

const chRef = (b, c) => ({ b, c, v: null, ce: c, ve: null });

import {leaveReadingAt,readingPlace,renumber,visiblePlace,preservePlace} from '../lib/reading-place.js';
export default async function reader(ctx) {
  let art=null,panelStudy=null,mounted=false,afterMount=null,cinema=null,queue=null,picture=null;
  const scroller=verseScroller();
  function centerVerse(node,behavior='instant',unlessVisible=false){
    if(!node?.isConnected)return;
    scroller.cancel();
    const rect=node.getBoundingClientRect();
    const top=Math.max(0,bar.getBoundingClientRect().bottom)+12;
    let bottom=innerHeight-14;
    for(const tool of [$('.tabbar'),player.dock,selBar]){
      if(!tool||tool.hidden||!tool.offsetHeight||tool===selBar&&!tool.classList.contains('show'))continue;
      const offset=parseFloat(getComputedStyle(tool).bottom);
      if(!Number.isFinite(offset))continue;
      bottom=Math.min(bottom,innerHeight-offset-tool.offsetHeight-14);
    }
    if(window.visualViewport)bottom=Math.min(bottom,visualViewport.offsetTop+visualViewport.height-16);
    if(unlessVisible&&rect.top>=top&&rect.bottom<=bottom)return;
    const span=Math.max(0,bottom-top),y=top+Math.max(0,span-rect.height)*.46;
    if(!viewingArt()&&Math.abs(rect.top-y)>2)scroller.by(rect.top-y,behavior);
  }
  const narrow=()=>matchMedia('(max-width: 1099px)').matches;
  let b = 0, c = 1, verses = [], second = null, origBook = null;
  let sel = new Set(), active = null, tab = 'xref', activeWord = null;
  let interlinear = false, speaking = false, loadToken = 0, loadedAt = 0;

  // ---------------------------------------------------------------- skeleton
  const passageBtn = h('button.passage-btn', { 'aria-label': 'Choose a passage', onclick: () => openPicker({ b, c, onPick: go }) });
  const trBtn = h('button.tool-btn.tr-btn', { 'aria-label': 'Translation', onclick: (e) => trMenu(e.currentTarget, false) });
  const parBtn = h('button.tool-btn', { 'aria-label': 'Parallel translation', title: 'Compare side by side', onclick: (e) => trMenu(e.currentTarget, true) });
  const ilBtn = h('button.tool-btn', { 'aria-label': 'Interlinear', title: 'Hebrew / Greek word by word (I)', html: `${icon('lang')}<span>Original</span>`, onclick: () => setInterlinear(!interlinear) });
  const listenBtn = h('button.tool-btn', { 'aria-label': 'Listen', title: 'Listen', html: icon('volume'), onclick: () => listen() });
  const typeBtn = h('button.tool-btn', { 'aria-label': 'Text settings', title: 'Text settings', html: icon('type'), onclick: (e) => typeMenu(e.currentTarget) });
  const panelBtn = h('button.tool-btn', { 'aria-label': 'Study panel', title: 'Study panel (S)', html: icon('panel'), onclick: () => togglePanel() });
  const moreBtn = h('button.tool-btn.read-more', { 'aria-label':'More reading tools', html:icon('sliders'), onclick:e=>readerTools(e.currentTarget) });
  parBtn.classList.add('tool-compare'); ilBtn.classList.add('tool-words'); panelBtn.classList.add('tool-study');
  const searchBtn=h('button.tool-btn.find-text',{'aria-label':'Search and commands',title:'Search',html:icon('search'),onclick:()=>openPalette()});
  const exit=navPair(true);
  listenBtn.classList.add('reader-audio');
  const bar = h('header.reader-bar',exit,
    h('button.tool-btn.nav-arrow', { 'aria-label': 'Previous chapter', html: icon('chev-l'), onclick: () => step(-1) }),
    passageBtn,
    h('button.tool-btn.nav-arrow', { 'aria-label': 'Next chapter', html: icon('chev-r'), onclick: () => step(1) }),
    h('span.spacer'), trBtn, searchBtn, parBtn, ilBtn, listenBtn, typeBtn, panelBtn, moreBtn);

  const chapterEl = h('article.chapter');
  let rail;
  const destination=d=>d>0?nextChapter(b,c):prevChapter(b,c);
  const main = h('div.reader-main', chapterEl);
  const panelHead = h('div.study-head');
  const panelBody = h('div.study-body');
  const curtain=h('button.study-curtain',{type:'button','aria-label':'Return to chapter',tabindex:-1,onclick:hideSheet});
  const panel = h('aside.study', { 'aria-label': 'Study panel' }, h('div.study-grab'), panelHead, panelBody);
  const selBar = h('div.sel-bar', { role: 'toolbar', 'aria-label': 'Verse actions' });
  const el = h('div.reader', bar, h('div.reader-grid', main, curtain, panel), selBar);
  const applyPanelClass = () => el.classList.toggle('panel-open', !!settings.panelOpen);
  const layout = readingLayout(chapterEl);
  const anchor=preservePlace(chapterEl,()=>({b,c,tr:currentEdition}));
  const spot=()=>visiblePlace(chapterEl,{b,c,tr:currentEdition,active:rail?.pinned||active,playing:+audioNode?.dataset.v});
  let memoryTimer=0,windowWidth=innerWidth,lastPoint=null;
  function recordPlace(){
    clearTimeout(memoryTimer);
    if(!mounted||!verses.length||!chapterEl.isConnected||el.hasAttribute('aria-busy'))return;
    const point=scrollY>20?spot():null;
    if(!cinema)lastPoint=point;
    const at=cinema&&player.state.index>=0?player.state.index+1:scroller.active&&rail.pinned||point?.v||1;
    rememberVerse(b,c,at,currentEdition);
    return point;
  }
  function queuePlace(){
    clearTimeout(memoryTimer);
    if(!cinema)memoryTimer=setTimeout(recordPlace,520);
  }
  function onHidden(){if(document.hidden)recordPlace()}
  // Resizing has already rewrapped lines when resize fires. Look back
  // to the last stable reading position, never at the new line under it.
  function reflowPage(){
    if(windowWidth===innerWidth)return;
    windowWidth=innerWidth;
    if(!mounted||!verses.length||cinema||viewingArt()||el.hasAttribute('aria-busy'))return;
    const last=lastPoint?.b===b&&lastPoint.c===c&&lastPoint.tr===currentEdition?lastPoint:null;
    const v=player.state.active&&!settings.audioFollow&&last?last.v:rail.current;
    if(!v||scrollY<=20&&(!rail.pinned||v===1))return;
    scroller.cancel();
    const fraction=last?.v===v?clamp(last.y/last.height,.25,.56):.33;
    rail.indicate(v);
    anchor.pin({b,c,v,tr:currentEdition,fraction,y:innerHeight*fraction})();
  }
  studyDivider(el,pinPage);
  applyPanelClass();
  applyType();

  // ---------------------------------------------------------------- navigation
  function go(bi, ch, v, ve=v) {
    location.hash = refHref({ b: bi, c: ch, v: v || null, ce: ch, ve: ve || null });
  }
  function step(d) {
    const n=destination(d);
    if (n) go(n.b, n.c);
  }

  let readingHash=location.hash;
  async function load(cx, initial = false) {
    cancelText();readingHash=location.hash;
    const [bid, ch, v1, v2] = cx.params;
    if (!bid) { const l = lastRead(); location.replace(refHref(chRef(l ? l.b : 42, l ? l.c : 1))); return; }
    const nb = bookIndex(bid);
    if (nb < 0) { location.replace('#/read/jhn/1'); return; }
    const nc = clamp(Math.trunc(+ch) || 1, 1, BOOKS[nb].v.length);
    const qt = (cx.query.get('t') || '').toUpperCase();
    if (qt && isAvailable(qt) && qt !== settings.translation) setSetting('translation', qt);
    if (!isAvailable(settings.translation)) setSetting('translation', 'BSB');
    if (settings.parallel && (!isAvailable(settings.parallel) || settings.parallel === settings.translation)) setSetting('parallel', '');
    const dir = initial ? 0 : (nb * 1000 + nc) - (b * 1000 + c);
    const same = !initial && nb === b && nc === c;
    b = nb; c = nc;
    const requestedTr = settings.translation;
    const cont = autoNext && autoNext.b===nb && autoNext.c===nc;
    autoNext=null;
    const lastQueue=queue;
    queue=queueAt(cx.query,b,c);
    const changed=lastQueue?.id!==queue?.id||lastQueue?.at!==queue?.at;
    if(changed){sel.clear();active=null;activeWord=null;}
    const keepPlaying = !changed && same && player.state.active && currentEdition===requestedTr;
    if(!keepPlaying && player.state.active)player.stop();
    closeMenu();
    if (!same) { lastPoint=null;anchor.cancel();if (!initial) hideSheet(); sel = new Set(); active = null; activeWord = null; }
    updateBar();
    clearTimeout(memoryTimer);scroller.cancel();
    const token = ++loadToken;
    // Keep the current page legible while the next passage loads.
    // No arbitrary exit delay in front of cached scripture.
    if(!same&&!initial)el.setAttribute('aria-busy','true');
    if (token !== loadToken) return;
    try {
      const pText = getChapter(settings.translation, b, c);
      const sText = settings.parallel ? getChapter(settings.parallel, b, c).catch((e) => ({ error: e })) : null;
      const oText = interlinear ? loadOrigBook(b,settings.translation) : null;
      const result = await Promise.all([pText, sText, oText, ownTrack(requestedTr,b,c)]);
      if (token !== loadToken || requestedTr !== settings.translation) return;
      [verses, second, origBook, personal] = result;
    } catch (e) {
      if (token !== loadToken) return;
      el.removeAttribute('aria-busy');rail.el.hidden=true;
      chapterEl.replaceChildren(errorBox(e), h('p', { style: { textAlign: 'center' } }, h('a.btn.btn-soft.btn-sm', { href: '#/settings' }, 'Open Settings'), ' ',
        h('button.btn.btn-soft.btn-sm', { onclick: () => { setSetting('translation', 'BSB'); load(cx, true); } }, 'Read in the BSB')));
      chapterEl.getAnimations().forEach((a) => a.cancel());
      return;
    }
    if (token !== loadToken) return;
    if (second?.error) { toast(second.error.message, 'alert'); second = null; setSetting('parallel', ''); updateBar(); }
    if(same&&currentEdition!==requestedTr){
      const translate=v=>renumber(b,c,v,currentEdition,requestedTr);
      sel=new Set([...sel].map(translate).filter(v=>v&&verses[v-1]));
      active=translate(active);
      if(!sel.has(active))active=[...sel][0]||null;
      activeWord=null;
    }
    el.removeAttribute('aria-busy');
    render(dir);
    if(!same&&!initial)enterChapter(chapterEl,dir,false);
    if(!same)pushHistory(b,c);
    loadedAt=Date.now();
    if (!keepPlaying) configureAudio(!!cont);
    else highlightAudio(player.state.index, false);

    const fv = clamp(Math.trunc(+v1)||0,0,verses.length);
    const immersive=cx.query.get('view')==='verse';
    const supplied=cx.query.get('painting');
    if(!same||immersive)picture=immersive&&/^[a-z0-9-]+$/.test(supplied||'')&&effectsFor(supplied)?supplied:null;
    if (cx.query.get('listen')==='1'||immersive) {
      if(queue){
        queue.record();
        player.start(queue.clip?.first??null,{fresh:true,clip:queue.clip});
      }else if(fv&&cx.query.get('range')==='1')player.excerpt(fv-1,clamp(+v2||fv,fv,verses.length)-1);
      else if(fv)player.start(fv-1,{fresh:true});
      else player.start();
      const query=new URLSearchParams(cx.query);
      query.delete('listen');query.delete('range');if(immersive){query.delete('view');query.delete('painting')}
      const path=location.hash.split('?')[0];
      history.replaceState(history.state,'',path+(query.size?'?'+query:''));
    }
    readingHash=location.hash;
    if (fv && fv <= verses.length&&!cx.readerReturn) {
      const to = clamp(+v2 || fv, fv, verses.length);
      sel=new Set(linkedVerses(cx.query.get('verses'),fv,to,verses.length));
      active = fv; paintSelection(); renderPanel(); renderSelBar();
      const revealVerse=()=>requestAnimationFrame(()=>requestAnimationFrame(() => {
        if(token!==loadToken)return;
        const target = $(`[data-v="${fv}"]`, chapterEl);
        centerVerse(target,reduced()||initial?'instant':'smooth');rail.indicate(fv);
        for (const i of sel) $(`[data-v="${i}"]`, chapterEl)?.classList.add('flash');
      }));
      if(mounted)revealVerse();else afterMount=revealVerse;
    } else {
      if (!same && !initial) window.scrollTo({ top: 0, behavior: 'instant' });
      renderPanel(); renderSelBar();
    }
    if(cx.query.get('study')==='1')showChapterStudy();
    if(cinema)cinema.chapter(verseData());
    else if(immersive){
      if(mounted)openVerseView();
      else afterMount=openVerseView;
    }
  }

  function updateBar() {
    const bk = BOOKS[b];
    passageBtn.innerHTML = `<span class="pb-book">${esc(bk.name)}</span><span class="pb-ch">${bk.v.length > 1 ? c : ''}</span>${icon('chev-d')}`;
    passageBtn.dataset.color = SECTIONS[bk.sec].color;
    passageBtn.classList.toggle('long-name',bk.name.length>9);
    for(const [i,btn] of $$('.nav-arrow',bar).entries()){
      const target=destination(i?1:-1);
      btn.disabled=!target;
      if(target)btn.title=formatRef(chRef(target.b,target.c));
    }
    $('.pb-book', passageBtn).dataset.short=bk.code.replace(/^(\d)/, '$1 ');
    passageBtn.setAttribute('aria-label','Choose a passage, '+formatRef(chRef(b,c)));
    trBtn.innerHTML = `<b>${esc(settings.translation)}</b>${icon('chev-d')}`;
    parBtn.innerHTML = settings.parallel ? `${icon('columns')}<b>${esc(settings.parallel)}</b>` : `${icon('columns')}<span>Compare</span>`;
    parBtn.classList.toggle('on', !!settings.parallel);
    ilBtn.classList.toggle('on', interlinear);
    panelBtn.classList.toggle('on', !!settings.panelOpen);
    showPlayback(player.state);
  }
  const title = () => formatRef(chRef(b, c));

  // ---------------------------------------------------------------- render chapter
  function verseClasses(v) {
    const g = gv(b, c, v);
    const cls = [];
    if (state.highlights[g]) cls.push('hl', `hl-${state.highlights[g]}`);
    if (state.notes[g]) cls.push('has-note');
    if (state.bookmarks[g]) cls.push('has-mark');
    if (sel.has(v)) cls.push('sel');
    return cls.join(' ');
  }
  const symbol=id=>h('i',{'aria-hidden':'true',html:icon(id)});
  let stopLooking;
  function removeArt(){
    stopLooking?.();stopLooking=null;art?.destroy();art=null;
  }
  function updateArt(){
    const target=$('.ch-paint',chapterEl);
    if(!target)return;
    if(settings.readerFocus||!settings.readerArt){
      removeArt();target.replaceChildren();return;
    }
    if(!art){
      art=painting(storyArt(b,c),{seed:BOOKS[b].id+c});
    }
    if(art.el.parentElement!==target){
      target.replaceChildren(art.el);
      stopLooking=peek(target.closest('.ch-head'),art,$('.ch-tilt',chapterEl),$('.ch-moving',chapterEl));
      if(mounted)art.mount();
    }
  }
  function paintProgress(){
    const mark=$('.ch-progress',chapterEl);
    if(!mark)return;
    const done=isRead(b,c);
    const count=bookReadCount(b,BOOKS[b].v.length);
    mark.setAttribute('aria-pressed',String(done));
    mark.title=done?'Mark this chapter unread':'Mark this chapter as read';
    mark.replaceChildren(symbol(done?'check':'book'),h('span',done?'Read':'Mark as read'),h('small',count+' / '+BOOKS[b].v.length));
    const study=$('.ch-question',chapterEl);
    study?.classList.toggle('answered',!!state.discoveries[b+'.'+c]);
  }
  function render(dir=0) {
    const bk = BOOKS[b];
    const greek = b >= 39;
    const sameArt=art?.el.dataset.art===storyArt(b,c);
    const held=!sameArt&&!cinema?holdScene(art):null;
    if(!sameArt)removeArt();else{stopLooking?.();stopLooking=null}
    const sub=storyTitle(b,c)||outlineAt(b,c)?.label||'';
    const version=translation(settings.translation).name+(settings.parallel?' · '+translation(settings.parallel).name:'');
    const text=h('div.ch-name',
      h('a.ch-kicker',{href:'#/library/'+bk.id},SECTIONS[bk.sec].name,symbol('chev-r')),
      h('h1',h('span.ch-book',bk.name.length>8?{'data-long':'true'}:{},bk.id==='psa'?'Psalm':bk.name),bk.v.length>1?h('span.ch-num',String(c)):null),
      sub?h('div.ch-caption',sub):null,h('div.ch-sub',version));
    const quick=h('div.ch-guide-tools',
      h('button.ch-guide-open',{onclick:showChapterStudy,title:'Chapter study','aria-label':'Study this chapter'},symbol('target'),h('span','Study')),
      h('a.ch-map-open',{href:chapterMap(b,c),title:'Open in the atlas','aria-label':'Open in the atlas'},symbol('map'),h('span','Map')));
    const illustration={title:title(),caption:sub,seed:bk.id+c,readAlong:openVerseView};
    const along=h('button.ch-along.art-expand',{type:'button',title:'Immerse · Listen with the words and artwork in full screen',
      'aria-label':'Immerse · Read along in full screen',onclick:openVerseView},immerseBadge(),h('span','Immerse'));
    const panorama=h('button.ch-world.art-expand',{title:'Full screen panorama','aria-label':'Explore chapter panorama',type:'button',
      onclick:e=>openArt(storyArt(b,c),{...illustration,immersive:true,opener:e.currentTarget})},symbol('compass'),h('span','Panorama'));
    const tilt=h('button.ch-tilt.art-expand',{type:'button',hidden:true},symbol('tilt'));
    const tools=h('div.ch-art-actions',along,panorama,tilt,expandArt(storyArt(b,c),illustration));
    const label=text.firstElementChild;
    text.prepend(h('div.ch-eyebrow',label,tools));
    const head=h('header.ch-head',{'data-color':SECTIONS[bk.sec].color},
      h('div.ch-paint'),text,h('span.ch-moving',{role:'status',hidden:true}),h('div.ch-controls',player.strip,quick));
    const body = h(`div.verses${settings.parallel && !interlinear ? '.parallel' : ''}${interlinear ? '.interlinear' : ''}`, { 'data-layout': settings.layout, class: settings.verseNumbers ? '' : 'no-nums' });
    body.setAttribute('aria-label',title()+' · '+version);
    const aligned=compareLines(b,c,settings.translation,settings.parallel,second);
    const n = printedLast(b,c,settings.translation,Math.max(verses.length, second ? second.length : 0));
    const layoutNote=numbering({b,c,v:12},settings.translation)||numbering({b,c,v:12},settings.parallel);
    if(layoutNote)body.append(h('p.study-hint.numbering-note',layoutNote+(second?' The parallel text follows the first column’s rows.':'')));
    for (let v = 1; v <= n; v++) {
      const text = verses[v - 1] || '';
      const style = { '--i': Math.min(v - 1, 44) };
      if (interlinear) {
        const words = origBook?.[c - 1]?.[v - 1] || [];
        body.append(h('div.v.il', { 'data-v': v, class: verseClasses(v), style },
          h('div.il-row', { dir: greek ? 'ltr' : 'rtl' }, h('sup.vn', { dir: 'ltr' }, String(v)),
            words.map((w, i) => h(`button.il-w${w[5] ? '.tr-only' : ''}`, { dir: 'ltr', 'data-w': i, title: w[5] ? 'Found in the traditional (Textus Receptus) text only' : '' },
              h(`span.${greek ? 'grk' : 'heb'}`, w[0]), h('em', w[1]), h('small', phraseLabel(w) || '·')))),
          h('p.il-text.vt', text)));
      } else if (settings.parallel && second) {
        body.append(h('div.v.vrow', { 'data-v': v, class: verseClasses(v), style },
          h('sup.vn', String(v)), h('div.vcell', h('span.vt', text)), h('div.vcell.alt', h('span.vt', aligned[v - 1] || ''))));
      } else {
        if (!text && verses.length > 1) continue;
        body.append(h('span.v', { 'data-v': v, class: verseClasses(v), style }, h('sup.vn', String(v)), h('span.vt', text), ' '));
      }
    }
    const prev = prevChapter(b, c), next = nextChapter(b, c);
    const foot = h('footer.ch-foot',
      h('div.ch-nav',
        prev ? h('a.card.card-hover.ch-nav-card', { href: refHref(chRef(prev.b, prev.c)) }, h('span', { html: icon('arrow-l') }), h('div', h('small', 'Previous'), h('b', formatRef(chRef(prev.b, prev.c))))) : h('span'),
        next ? h('a.card.card-hover.ch-nav-card.next', { href: refHref(chRef(next.b, next.c)) }, h('div', h('small', 'Next'), h('b', formatRef(chRef(next.b, next.c)))), h('span', { html: icon('arrow-r') })) : h('span')));
    foot.prepend(h('div.ch-close',
      h('button.ch-progress',{onclick:()=>{
        if(isRead(b,c)){endObs?.disconnect();unmarkRead(b,c)}
        else markRead(b,c);
        paintProgress();
      }}),
      h('button.ch-question',{onclick:showChapterStudy},symbol('target'),'Chapter study',symbol('chev-r'))));
    const nearby=[prev,next].filter(Boolean);
    $$('.ch-nav-card',foot).forEach((a,i)=>{
      const r=nearby[i],label=storyTitle(r.b,r.c);
      if(label)$('div',a).append(h('span.ch-next-title',label));
    });
    chapterEl.replaceChildren(head, ...(queue?[queueBanner(queue)]:[]), body, foot);
    updateArt();revealScene(art,held,dir);paintProgress();rail.reset();
    if (second && !interlinear) {
      $$('.vcell',body).forEach(node=>{node.dataset.edition=node.classList.contains('alt')?settings.parallel:settings.translation;});
    }
    for(const part of $$('.v .vt',body)){
      const tr=part.closest('.vcell')?.dataset.edition||settings.translation;
      part.dataset.scripture=[b,c,part.closest('.v').dataset.v,tr].join('.');
    }
    document.title = `${title()} · Emmaus`;
    observeEnd(foot);
    layout.schedule();
  }

  let endObs = null;
  function observeEnd(foot) {
    endObs?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    endObs = new IntersectionObserver((e) => {
      if (!cinema && !queue?.clip && e[0].isIntersecting && Date.now() - loadedAt > 4000 && e[0].target===foot && foot.isConnected) { if (markRead(b, c)) toast(`${title()} marked as read`, 'check'); endObs.disconnect(); }
    }, { threshold: 0.4 });
    endObs.observe(foot);
  }

  // ---------------------------------------------------------------- selection
  let alternateText=false;
  function paintSelection() {
    $$('.v', chapterEl).forEach((n) => { const v = +n.dataset.v; n.className = n.className.replace(/\b(hl(-\w+)?|has-note|has-mark|sel|active)\b/g, '').replace(/\s+/g, ' ').trim(); const extra = verseClasses(v); if (extra) n.className += ` ${extra}`; if (v === active) n.classList.add('active'); });
  }
  chapterEl.addEventListener('click', (e) => {
    const w = e.target.closest('.il-w');
    const vn = e.target.closest('.v');
    if (!vn || e.target.closest('a')) return;
    if (window.getSelection()?.toString().length > 1) return;
    const v = +vn.dataset.v;
    alternateText=!!e.target.closest('.vcell.alt');
    if (w) { sel = new Set([v]); active = v; tab = 'words'; activeWord = +w.dataset.w; openPanel(); }
    else if (sel.has(v) && active === v) { sel.delete(v); active = sel.size ? [...sel].pop() : null; }
    else { if (!e.shiftKey && !e.metaKey && !e.ctrlKey && !matchMedia('(hover: none)').matches) sel = new Set(); sel.add(v); active = v; activeWord = null; }
    paintSelection(); renderSelBar(); renderPanel();
    if(active)rail.indicate(active);else rail.schedule();
  });

  function selectedList() { return [...sel].sort((x, y) => x - y); }
  function selectionRef() {
    const list = selectedList();
    if (!list.length) return null;
    const contiguous = list.every((v, i) => i === 0 || v === list[i - 1] + 1);
    return { b, c, v: list[0], ce: c, ve: contiguous ? list[list.length - 1] : list[0] };
  }
  function shareVerses(list){
    shareSelection({b,c,list,tr:settings.translation,verses,key:passageArt(selectionRef())});
  }
  function moreVerses(anchor,list){
    const start=active||list.at(-1);
    const explicit=new Set(list);
    let individual=false;
    const heading=h('div.menu-title',title());
    const hint=h('p.step-help');
    const mode=h('button.range-mode',{type:'button',onclick:()=>{individual=!individual;update()}});
    const grid=h('div.vv-picker.more-verse-grid',verses.map((line,i)=>h('button',{type:'button',
      disabled:!line,'aria-label':'Verse '+(i+1),onclick:()=>{
        const n=i+1;
        if(individual){
          if(explicit.has(n))explicit.delete(n);else explicit.add(n);
          update();return;
        }
        for(let v=Math.min(start,n);v<=Math.max(start,n);v++)if(verses[v-1])explicit.add(v);
        commit(n);
      }
    },String(i+1))));
    function commit(n){
      if(!explicit.size)return;
      closeMenu();sel=new Set(explicit);active=n||[...sel].at(-1);activeWord=null;
      paintSelection();renderSelBar();renderPanel();rail.indicate(active);
    }
    const done=h('button.btn.range-apply',{onclick:()=>commit()},'Apply');
    function update(){
      hint.textContent=individual?'Tap to add or remove individual verses.':'Choose the other end of your range from verse '+start+'.';
      mode.textContent=individual?'Select a range':'Pick individually';
      done.disabled=!explicit.size;done.textContent='Use '+explicit.size+(explicit.size===1?' verse':' verses');
      for(const [i,button] of [...grid.children].entries())button.setAttribute('aria-pressed',String(explicit.has(i+1)));
    }
    update();
    popMenu(anchor,[heading,hint,grid,h('div.range-footer',mode,done)]);
    requestAnimationFrame(()=>grid.children[start-1]?.scrollIntoView({block:'nearest',behavior:'instant'}));
  }
  function textSelection(list){
    const targets=list.map(v=>{
      const row=$('.v[data-v="'+v+'"]',chapterEl);
      return row&&(alternateText&&$('.vcell.alt .vt',row)||$('.vt',row));
    }).filter(Boolean);
    chooseText(targets,{onDone:commit=>{
      if(!commit||!mounted)return;
      sel.clear();active=null;paintSelection();renderSelBar();renderPanel();
    }});
  }
  function renderSelBar() {
    const list = selectedList();
    selBar.classList.toggle('show', list.length > 0);
    if (!list.length) {selBar.replaceChildren();return}
    const gs = list.map((v) => gv(b, c, v));
    const marked = gs.every((g) => state.bookmarks[g]);
    const clip=list.length>1&&list.at(-1)-list[0]===list.length-1;
    const playTitle='Listen from verse '+list[0]+(clip?' or play selection':'');
    selBar.replaceChildren(
      h('div.sel-mode-row',
        h('span.sel-count',list.length>1?list.length+' verses':'Verse '+list[0]),
        h('button.sel-more',{type:'button',onclick:e=>moreVerses(e.currentTarget,list)},'More verses'),
        h('button.sel-text',{type:'button',onclick:()=>textSelection(list)},'Select text')),
      h('span.sel-label', list.length === 1 ? formatRef(selectionRef(), { short: true }) : `${list.length} verses`),
      h('div.sel-colors', HL_COLORS.map((col) => h(`button.dot.dot-${col}`, { 'aria-label': `Highlight ${col}`, onclick: (e) => { gs.forEach((g) => setHighlight(g, col)); burstFrom(e.currentTarget, { count: 14, power: 0.45 }); } })),
        h('button.dot.dot-none', { 'aria-label': 'Remove highlight', html: icon('x'), onclick: () => gs.forEach((g) => setHighlight(g, null)) })),
      h('button.sel-btn.sel-marker',{'aria-label':'Highlight verses',html:icon('marker'),onclick:e=>{
        popMenu(e.currentTarget,[h('div.menu-title','Highlight'),h('div.quick-colors',
          [...HL_COLORS,null].map(col=>h('button.dot.dot-'+(col||'none'),{'aria-label':col?'Highlight '+col:'Clear color',html:col?'':icon('x'),
            onclick:()=>{closeMenu();gs.forEach(g=>setHighlight(g,col))}})))]);
      }}),
      h('button.sel-btn.sel-hear', { 'aria-label':playTitle,title:playTitle,html:icon('volume'),onclick:e=>{
        const start=list[0]-1;
        const timed=t=>!!(t.meta||t.onDevice);
        const choices=[personal,...bibleTracks(settings.translation,b,c)].filter(t=>t&&t.kind!=='embed')
          .sort((a,z)=>Number(timed(z))-Number(timed(a)));
        popMenu(e.currentTarget,[h('div.menu-title','Read from verse '+list[0]),
          ...choices.map(t=>h('button.menu-item',{onclick:()=>{closeMenu();player.fromVerse(start,t)}},
            h('b',{html:icon('volume')}),h('span',h('strong',t.name+' · '+trackType(t)),h('small',timed(t)?t.note:'Approximate start · '+t.note)))),
          ...(clip?[h('button.menu-item',{onclick:()=>{closeMenu();player.excerpt(start,list.at(-1)-1)}},'Only the selected verses')]:[]),
          h('button.menu-item',{'aria-pressed':String(settings.audioContinue),onclick:ev=>{
            setSetting('audioContinue',!settings.audioContinue);
            ev.currentTarget.setAttribute('aria-pressed',String(settings.audioContinue));
            ev.currentTarget.textContent='Continue to next chapter · '+(settings.audioContinue?'On':'Off');
          }},'Continue to next chapter · '+(settings.audioContinue?'On':'Off'))]);
      } }),
      h('button.sel-btn.sel-write', { title: 'Note', html: icon('pen'), onclick: () => { active = list[0]; tab = 'note'; openPanel(); renderPanel(); } }),
      h('button.sel-btn.sel-add', { title: 'Add to one of your notes', 'aria-label': 'Add to one of your notes', html: icon('note-add'), onclick: () => addToNote(gs) }),
      h(`button.sel-btn.sel-bookmark${marked ? '.on' : ''}`, { title: 'Bookmark', html: icon('bookmark'), onclick: () => { const on = !marked; gs.forEach((g) => { if (!!state.bookmarks[g] !== on) toggleBookmark(g); }); toast(on ? 'Bookmarked' : 'Bookmark removed', 'bookmark'); } }),
      h('button.sel-btn.sel-copy', { title: 'Share or copy verses', 'aria-label':'Share or copy verses', html: icon('share'), onclick: () => shareVerses(list) }),
      h('button.sel-btn.sel-memory', { title: 'Memorize', 'aria-label': 'Add to memory cards', html: icon('seed'), onclick: (e) => { const body = list.map((v) => (list.length > 1 ? `${v} ` : '') + (verses[v - 1] || '')).join(' '); if (addMemoryCard({ ref: selectionRef(), text: body, tr: settings.translation })) { toast('Added to Memory cards', 'seed'); burstFrom(e.currentTarget.offsetWidth?e.currentTarget:$('.sel-actions',selBar), { count: 14, power: 0.4 }); } else toast('Already in your deck', 'info'); } }),
      h('button.sel-btn.sel-playlist', { title:'Add to playlist','aria-label':'Add to playlist',html:icon('list'),onclick:addSelection }),
      h('button.sel-btn.sel-link', { title: 'Copy link', html: icon('link'), onclick: () => copyText(verseLink(b,c,list,settings.translation), 'Link copied') }),
      h('button.sel-btn.sel-study', { title: 'Study', html: `${icon('sparkle')}<span>Study</span>`, onclick: () => { active = list[0]; openPanel(); renderPanel(); } }),
      h('button.sel-btn.sel-actions',{'aria-label':'More verse actions',html:icon('ellipsis'),onclick:e=>{
        const study=traditionAt(selectionRef());
        const popup=(sel,ic,label)=>h('button.menu-item',{onclick:()=>{closeMenu();$('.sel-'+sel,selBar)?.click()}},h('b',{html:icon(ic)}),h('span',h('strong',label)));
        popMenu(e.currentTarget,[h('div.menu-title',list.length===1?formatRef(selectionRef()):list.length+' selected verses'),
          h('button.menu-item',{onclick:()=>{closeMenu();location.hash=learningHref(selectionRef(),settings.translation)}},h('b',{html:icon('people')}),h('span',h('strong','Verse context'))),
          ...(study?[h('button.menu-item',{onclick:()=>{closeMenu();location.hash=study.href}},h('b',{html:icon('columns')}),h('span',h('strong','Faiths & traditions'),h('small',study.title)))]:[]),
          popup('copy','copy','Share or copy verses'),popup('bookmark','bookmark',marked?'Remove bookmarks':'Bookmark'),
          popup('playlist','list','Add to playlist'),popup('memory','seed','Memorize'),popup('add','note-add','Add to a notebook page'),popup('link','link','Copy link')]);
      }}),
      h('button.sel-btn.sel-cancel', { title: 'Clear selection', html: icon('x'), onclick: () => { sel = new Set(); active = null; paintSelection(); renderSelBar(); renderPanel(); } }));
  }

  // ---------------------------------------------------------------- study panel
  function hideSheet(){
    el.classList.remove('sheet-up');panelStudy?.stop();
  }
  function closeStudy(){
    if(narrow())hideSheet();else if(settings.panelOpen)togglePanel();
  }
  function openPanel(){
    if(settings.readerFocus)toggleFocus();
    if(!settings.panelOpen){
      const restore=narrow()?null:pinPage();
      setSetting('panelOpen',true);applyPanelClass();updateBar();restore?.();
    }
    if(narrow())el.classList.add('sheet-up');
  }
  function showChapterStudy(){
    sel.clear();active=null;activeWord=null;
    paintSelection();renderSelBar();openPanel();renderPanel();
    requestAnimationFrame(()=>($('.field-say',panel)||$('.study-close',panel))?.focus({preventScroll:true}));
  }
  function followHint(r){
    hideSheet();
    const node=$('.v[data-v="'+r.v+'"]',chapterEl);
    centerVerse(node,reduced()?'instant':'smooth');
    for(let v=r.v;v<=r.ve;v++){
      const n=$('.v[data-v="'+v+'"]',chapterEl);
      if(!n)continue;
      n.classList.remove('flash');void n.offsetWidth;n.classList.add('flash');
    }
  }
  function togglePanel() {
    if (settings.readerFocus) {openPanel();renderPanel();return;}
    const open = !settings.panelOpen || (matchMedia('(max-width: 1099px)').matches && !el.classList.contains('sheet-up'));
    const restore=narrow()?null:pinPage();
    setSetting('panelOpen', open); applyPanelClass(); updateBar();restore?.();
    if(open&&narrow())el.classList.add('sheet-up');else hideSheet();
    if (open) renderPanel();
  }
  const grab=panel.querySelector('.study-grab');
  let grabStart=null;
  grab.addEventListener('click',hideSheet);
  grab.addEventListener('touchstart',e=>{grabStart=e.touches[0]?.clientY},{passive:true});
  grab.addEventListener('touchend',e=>{if(grabStart!=null&&e.changedTouches[0]?.clientY-grabStart>34)hideSheet();grabStart=null},{passive:true});

  const TABS = [['xref', 'Cross-refs', 'link'], ['words', 'Words', 'lang'], ['compare', 'Compare', 'columns'], ['note', 'Note', 'pen']];
  let panelToken = 0;
  async function renderPanel() {
    const token = ++panelToken;
    panelStudy?.destroy();panelStudy=null;
    if (!active) {
      panelHead.replaceChildren(h('div.study-title',
        h('b','Chapter study'),h('button.icon-btn.study-close',{'aria-label':'Close panel',html:icon('x'),onclick:closeStudy})));
      panelStudy=studyGuide({b,c,go:followHint,
        listen:ref=>{hideSheet();player.excerpt(ref.v-1,ref.ve-1)},
        pause:()=>{if(player.state.embedded)player.stop();else player.pause()},
        changed:paintProgress});
      panelBody.replaceChildren(panelStudy.el);
      panelBody.scrollTop=0;
      return;
    }
    const ref = { b, c, v: active, ce: c, ve: active };
    const g = gv(b, c, active);
    panelHead.replaceChildren(
      h('div.study-title',h('button.study-return',{'aria-label':'Back to chapter study',title:'Chapter study',onclick:showChapterStudy},symbol('chev-l'),h('b',formatRef(ref))),h('button.icon-btn.study-close',{'aria-label':'Close panel',html:icon('x'),onclick:closeStudy})),
      h('div.study-tabs', TABS.map(([id, label, ic]) => h(`button${tab === id ? '.on' : ''}`, { html: `${icon(ic)}<span>${label}</span>`, onclick: () => { tab = id; renderPanel(); } }))));
    panelBody.replaceChildren(loading(''));
    try {
      let content;
      if (tab === 'xref') content = await xrefTab(ref);
      else if (tab === 'words') content = await wordsTab(ref);
      else if (tab === 'compare') content = await compareTab(ref);
      else content = noteTab(ref, g);
      if (token !== panelToken) return;
      if(tab==='xref'&&linksFor(b,c,ref.v).length){
        panelStudy=studyGuide({b,c,verse:ref.v});
        panelBody.replaceChildren(panelStudy.el,content);
      }else panelBody.replaceChildren(content);
      if(tab==='xref'||tab==='words'||tab==='compare'){
        const topic=readingAt(ref)?.[1];
        panelBody.prepend(h('a.pv-teaser',{href:learningHref(ref,settings.translation)},artThumb(passageArt(ref)),
          h('span',h('small','Verse context'),h('b',topic||'Compare interpretations')),symbol('chev-r')));
      }
      panelBody.scrollTop = 0;
      stagger(content.querySelectorAll('[data-in]'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420 }, 28);
    } catch (e) { if (token === panelToken) panelBody.replaceChildren(errorBox(e)); }
  }

  async function xrefTab(ref) {
    const refs = await getXrefs(b, c, ref.v);
    if (!refs.length) return h('div.study-empty', h('p', 'No cross-references are recorded for this verse.'));
    const wrap = h('div.xrefs', h('p.study-hint', `${plural(refs.length, 'passage')} connected to this verse, strongest first.`));
    const texts = await Promise.all(refs.map((r) => getPassage(r).catch(() => [])));
    refs.forEach((r, i) => {
      const t = texts[i].map((x) => x.text).join(' ');
      wrap.append(h('a.xref', { href: refHref(r), 'data-in': '', 'data-color': SECTIONS[BOOKS[r.b].sec].color },
        h('b', formatRef(r)), h('span.serif', t.length > 230 ? `${t.slice(0, 228)}…` : t)));
    });
    return wrap;
  }

  async function wordsTab(ref) {
    const words = await getOrig(b, c, ref.v,settings.translation);
    const greek = b >= 39;
    if (!words.length) return h('div.study-empty', h('p', 'No original-language data for this verse.'));
    const detail = h('div.word-detail');
    const row = h('div.il-row.panel-words', { dir: greek ? 'ltr' : 'rtl' });
    const show = async (i) => {
      activeWord = i;
      $$('.il-w', row).forEach((n, j) => n.classList.toggle('on', j === i));
      const w = words[i];
      detail.replaceChildren(loading(''));
      const lex = w[3] ? await getLex(w[3]).catch(() => null) : null;
      if (activeWord !== i) return;
      const address=studyRef(ref,settings.translation,i);
      const story=STORIES[lex?.id||w[3]]?.find(([label])=>{
        const a=parseRef(label);return a&&a.b===address.b&&a.c===address.c&&a.v===address.v;
      });
      const note=leadNote(await notesAt(address),studyToken(ref,settings.translation,i));
      if(activeWord!==i)return;
      const sense=senseInVerse(lex,w,story);
      const alternatives=(lex?.x||[]).map(([g])=>studyLabel(g)).filter(g=>g&&g.toLowerCase()!==sense?.toLowerCase()).slice(0,4);
      const plain=(lex?.d||'').replace(/<br[^>]*>/gi,' · ').replace(/<[^>]+>/g,'').trim();
      detail.replaceChildren(h('div.wd-card', { 'data-color': greek ? 'lapis' : 'gold' },
        h('div.wd-top', h(`div.wd-lemma.${greek ? 'grk' : 'heb'}`, lex?.w || w[0]), h('div', h('div.wd-tl', lex?.t || w[1]), h('div.wd-gloss',sense))),
        h('dl.wd-facts',
          h('dt', 'In this verse'), h('dd', h(`span.${greek ? 'grk' : 'heb'}`, w[0]), ` — “${phraseLabel(w)||"joined to the phrase"}”`),
          h('dt', 'Grammar'), h('dd', parseMorph(w[4], w[3]) || '—'),
          w[3] ? [h('dt', 'Strong’s'), h('dd', `${strongLabel(w[3])}${lex?.m ? ` · ${lexPos(lex.m)}` : ''}`)] : null,
          lex?.n ? [h('dt', 'Used'), h('dd', `${plural(lex.n, 'time')} in ${plural(lex.verses.length, 'verse')}`)] : null),
        story?.[2]?h('p.wd-def',story[2]):null,
        note?.[3]?h('details.wd-def',h('summary','Translator’s note'),h('p',note[3])):null,
        alternatives.length?h('p.wd-def',h('b','Other uses · '),alternatives.join(' · ')):null,
        plain?h('details.wd-def',h('summary','Dictionary entry'),h('p',plain)):null,
        w[5] ? h('p.wd-note', 'This word appears in the traditional Greek text used by the KJV. Greek editions differ here.') : null,
        w[3] ? h('a.btn.btn-accent.btn-sm', { href:entryHref(lex?.id||w[3],formatRef(studyRef(ref,settings.translation,i)),settings.translation,studyToken(ref,settings.translation,i)), html: `<span>Full word study</span>${icon('arrow-r')}` }) : null));
      animate(detail.firstChild, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
    };
    words.forEach((w, i) => row.append(h(`button.il-w${w[5] ? '.tr-only' : ''}`, { dir: 'ltr', 'data-in': '', onclick: () => show(i) }, h(`span.${greek ? 'grk' : 'heb'}`, w[0]), h('em', w[1]), h('small', phraseLabel(w) || '·'))));
    const wrap = h('div.words-tab', h('p.study-hint', `${greek ? 'Greek' : 'Hebrew'} word by word. Tap a word.`), row, detail);
    const firstContent = words.findIndex((w) => w[3] && !/^(H0853|G3588|G2532)$/.test(w[3]));
    show(activeWord != null && words[activeWord] ? activeWord : Math.max(0, firstContent));
    return wrap;
  }

  async function compareTab(ref) {
    const list = availableTranslations();
    const texts = await Promise.all(list.map((t) => getChapter(t.id, b, c).then((ch) => compareLines(b,c,settings.translation,t.id,ch)[ref.v - 1] || '').catch(() => '')));
    const wrap = h('div.compare');
    const study=traditionAt(ref);
    if(study)wrap.append(h('a.fa-reader',{href:study.href},symbol('people'),h('span',h('small','Faiths & traditions'),h('b',study.title)),symbol('chev-r')));
    if(numbering(ref,'CSB'))wrap.append(h('p.study-hint','The CSB and NRSV join the greetings in verse 12. These sentences are lined up with the selected translation.'));
    list.forEach((t, i) => { if (texts[i]) wrap.append(h('div.cmp', { 'data-in': '' }, h('div.cmp-head', h('b', t.id), h('span', t.name)), h('p.serif', texts[i]))); });
    return wrap;
  }

  function noteTab(ref, g) {
    const area = h('textarea.area', { placeholder: 'Write what you notice, ask, or want to remember…' });
    area.value = state.notes[g]?.text || '';
    const status = h('span.muted', state.notes[g] ? 'Saved on this device' : 'Notes are private and stay on this device');
    const saveNote = debounce(() => { setNote(g, area.value); status.textContent = area.value.trim() ? 'Saved' : 'Notes are private and stay on this device'; }, 400);
    area.addEventListener('input', () => { status.textContent = 'Saving…'; saveNote(); });
    const text = verses[ref.v - 1] || '';
    return h('div.note-tab',
      h('blockquote.serif', { 'data-in': '' }, text),
      h('div.note-colors', { 'data-in': '' }, h('span.muted', 'Highlight'), HL_COLORS.map((col) => h(`button.dot.dot-${col}${state.highlights[g] === col ? '.on' : ''}`, { 'aria-label': col, onclick: () => { setHighlight(g, state.highlights[g] === col ? null : col); renderPanel(); } })),
        h('span.spacer'), h(`button.chip${state.bookmarks[g] ? '.on' : ''}`, { html: `${icon('bookmark')} Bookmark`, onclick: () => { toggleBookmark(g); renderPanel(); } })),
      h('div', { 'data-in': '' }, area), h('div.row', { 'data-in': '' }, status, h('span.spacer'), h('a.ref-link', { href: '#/notes' }, 'All my notes')));
  }

  // ---------------------------------------------------------------- menus
  const menu = makePopover();
  const closeMenu = () => menu.close();
  const popMenu = (anchor, content) => menu.open(anchor, content);
  function addSelection(){
    if(player.state.embedded)player.stop();
    else player.pause();
    addToPlaylist(selectedParts(b,c,selectedList()));
  }
  function readerTools(anchor) {
    const option = (symbol,name,action) => h('button.menu-item', {onclick:()=>{closeMenu();action();}},
      h('b',{html:icon(symbol)}),h('span',h('strong',name)));
    popMenu(anchor,[h('div.menu-title','Reading tools'),
      option('expand','Immerse',openVerseView),
      option('list',sel.size?'Add selection to playlist':'Add chapter to playlist',addSelection),
      option('volume','Choose narrator',()=>player.voices(anchor)),
      option('columns',settings.parallel?'Compare with '+settings.parallel:'Compare translations',()=>trMenu(anchor,true)),
      option('lang',interlinear?'Hide original languages':'Hebrew and Greek',()=>setInterlinear(!interlinear)),
      option('panel','Study this chapter',showChapterStudy),
      option('people','Verse context',()=>location.hash=learningHref({b,c,v:active||1},settings.translation)),
      option('map','Open atlas',()=>location.hash=chapterMap(b,c)),
      option('headphones','Audio library',()=>location.hash='#/listen?tr='+settings.translation+'&book='+BOOKS[b].id+'&chapter='+c),
      option('eye',settings.readerFocus?'Exit focus mode':'Focus mode',toggleFocus),
      option('chev-l','Previous chapter',()=>step(-1)), option('chev-r','Next chapter',()=>step(1))]);
  }
  function trMenu(anchor, parallel) {
    const cur = parallel ? settings.parallel : settings.translation;
    const items = [];
    if (parallel) items.push(h(`button.menu-item${!cur ? '.on' : ''}`, { onclick: () => { closeMenu(); setSetting('parallel', ''); reload(); } }, h('b', '—'), h('span', h('strong', 'Single column'), h('small', 'Turn off side-by-side'))));
    for (const t of availableTranslations()) {
      if (parallel && t.id === settings.translation) continue;
      items.push(h(`button.menu-item${cur === t.id ? '.on' : ''}`, {
        onclick: () => {
          closeMenu();
          if (parallel) setSetting('parallel', t.id); else { setSetting('translation', t.id); if (settings.parallel === t.id) setSetting('parallel', ''); }
          if(!parallel){
            const [base,raw]=location.hash.split('?');
            const query=new URLSearchParams(raw);
            query.set('t',t.id);history.replaceState(history.state,'',base+'?'+query);readingHash=location.hash;
          }
          if (parallel && interlinear) setInterlinear(false); else reload();
        },
      }, h('b', t.id), h('span', h('strong', t.name), h('small', t.note), parallel?null:h('span.tr-audio', h('i',{html:icon('volume')}), humanAvailable(t.id)?'Human + AI':'AI narration'))));
    }
    popMenu(anchor, [h('div.menu-title', parallel ? 'Compare with' : 'Translation'), ...items]);
  }
  function typeMenu(anchor) {
    const v=rail.pinned||spot()?.v||1;
    const example=h('div.comfort-sample',{'aria-hidden':'true'},
      h('div.comfort-copy',verses[v-1]||verses.find(Boolean)||''));
    const done=h('button.comfort-done',{onclick:()=>menu.close(true)},'Done');
    const heading=h('div.comfort-heading',h('strong',title()+':'+v),done);
    const controls=readingControls(()=>{applyType();applyReading(example)});
    applyReading(example);
    menu.open(anchor,[heading,example,controls],{comfort:true});
  }
  function pinPage(){
    const place=mounted&&scrollY>20?spot():null;
    if(!place)return ()=>{};
    const restore=anchor.pin(place);
    return ()=>{
      if(!mounted||place.b!==b||place.c!==c)return;
      rail.indicate(renumber(b,c,place.v,place.tr,currentEdition));
      restore();
    };
  }
  function applyType() {
    const restore=pinPage();
    applyReading(el);
    if (settings.readerFocus) hideSheet();
    updateArt();
    layout.schedule();restore();
  }
  function toggleFocus(){
    setSetting('readerFocus', !settings.readerFocus);
    applyType();
  }
  async function reload() { const restore=pinPage();await load({ params: [BOOKS[b].id, String(c)], query:new URLSearchParams(queue?{queue:queue.id,at:queue.at}:{}) },false);restore(); }
  async function setInterlinear(on) {
    interlinear = on;
    if (on && settings.parallel) setSetting('parallel', '');
    updateBar();
    if (on) { chapterEl.classList.add('busy'); origBook = await loadOrigBook(b,settings.translation).catch(() => null); chapterEl.classList.remove('busy'); if (!origBook) { interlinear = false; toast('Original-language data is not available offline yet', 'alert'); } }
    reload();
  }

  // Listening is bound to the selected translation and the text on screen.
  let autoNext=null, currentEdition='', audioNode=null, personal=null;
  const player=narrationPlayer({
    root:el, onChange:showPlayback, onCue:highlightAudio,
    onEnd:advance=>{
      markRead(b,c);
      if(queue)return endEntry(null,advance);
      const next=nextChapter(b,c);
      if(advance && next){autoNext=next;go(next.b,next.c);}
    }
  });
  function endEntry(clip,advance){
    if(!queue||queue.clip?.first!==clip?.first||queue.clip?.last!==clip?.last)return;
    queue.record(true);
    const next=queue.at+1;
    if(next>=queue.items.length){
      queue.complete=true;
      $('.ps-queue',chapterEl)?.replaceWith(queueBanner(queue));
      cinema?.change();
      if(!cinema)toast(queue.title+' finished','check');
    }else if(advance)queue.move(next,!!cinema,true);
  }
  function queuedNarrator(tr){
    // External players own their timeline. Use a timed local edition for
    // sequential clips, honouring the listener’s choice between local readers.
    const selected=settings.narratorBy?.[tr]||(tr==='BSB'?settings.narrator:null);
    const timed=bibleTracks(tr,b,c).filter(t=>t.meta||t.onDevice);
    return timed.find(t=>t.id===selected)?.id||timed[0]?.id;
  }
  function configureAudio(autoplay){
    const tr=settings.translation;
    currentEdition=tr;
    const name=BOOKS[b].id+'-'+c;
    player.configure({
      id:'bible/'+tr+'/'+name, title:title(), edition:tr,
      href:refHref(chRef(b,c))+'?t='+encodeURIComponent(tr),
      key:editionKey(verses),lines:verses,
      verseView:openVerseView,queue,selectionEnded:endEntry,
      tracks:[personal,...bibleTracks(tr,b,c)].filter(Boolean),links:officialAudio(tr,b,c),
      importAudio:()=>{
        cinema?.close(false);
        player.pause();
        const book=b,chapter=c;
        personalDialog({tr,b,c,onChange:async()=>{
          const voice=await ownTrack(tr,book,chapter);
          if(b===book&&c===chapter&&tr===settings.translation&&el.isConnected){
            personal=voice;configureAudio(false);
          }
        }});
      },
      preferred:queue?queuedNarrator(tr):settings.narratorBy?.[tr] || (tr==='BSB'?settings.narrator:null),
      select:voice=>{
        if(voice.kind==='device')return;
        setSetting('narratorBy',{...settings.narratorBy,[tr]:voice.id});
        if(tr==='BSB')setSetting('narrator',voice.id);
      },
    },autoplay);
  }
  function verseData(){
    return {b,c,picture,edition:currentEdition,verses,ref:queue?.label||title(),queue,first:queue?.clip?.first??(sel.size?selectedList()[0]-1:0)};
  }
  function openVerseView(){
    if(cinema||!verses?.length)return;
    hideSheet();closeMenu();player.closeMenu();panelStudy?.stop();
    const focus=document.activeElement;
    cinema=verseView({player,
      onClose:(restore,current)=>{
        cinema=null;picture=null;
        if(restore&&mounted){
          if(focus?.isConnected)focus.focus({preventScroll:true});
          const node=current>=0?$('.v[data-v="'+(current+1)+'"]',chapterEl):null;
          if(node)centerVerse(node,'instant',true);
        }
      },
      onType:applyType,
      onStep:direction=>{
        if(queue)return queue.move(queue.at+direction);
        const next=direction<0?prevChapter(b,c):nextChapter(b,c);
        if(next&&player.state.active&&!player.state.paused)autoNext=next;
        step(direction);
      },
      onStudy:v=>{
        sel=new Set([v]);active=v;activeWord=null;
        paintSelection();renderSelBar();openPanel();renderPanel();
        const target=$('.v[data-v="'+v+'"]',chapterEl);
        requestAnimationFrame(()=>centerVerse(target,'instant'));
      }
    });
    cinema.chapter(verseData());
    if(!player.state.active)listen();
  }
  function listen(){
    if(speaking||queue)player.toggle();
    else if(sel.size)player.start(selectedList()[0]-1,{fresh:true});
    else player.start();
  }
  function showPlayback(play){
    speaking=play.active;rail?.schedule();
    cinema?.change();
    if(play.active&&!play.paused)panelStudy?.stop();
    const action=play.active?(play.embedded?'Close audio':play.paused?'Play':'Pause'):'Listen';
    listenBtn.classList.toggle('on',speaking);
    listenBtn.title=action+' · '+settings.translation;
    listenBtn.setAttribute('aria-label',action);
    listenBtn.innerHTML=icon(play.embedded?'x':play.active&&!play.paused?'pause':'headphones')+'<span>'+action+'</span>';
  }
  function highlightAudio(i,follow,force){
    cinema?.cue(i,follow,force);rail?.schedule();
    audioNode?.classList.remove('speaking');
    audioNode=i<0?null:$('.v[data-v="'+(i+1)+'"]',chapterEl);
    if(!audioNode)return;
    audioNode.classList.add('speaking');
    if(!follow||cinema)return;
    centerVerse(audioNode,reduced()?'instant':'smooth',!force);
  }

  let guideFrame=0, pointed=null;
  function guide(){
    guideFrame=0;
    if(!settings.readGuide || speaking || !chapterEl.isConnected)return;
    const body=$('.verses',chapterEl);
    if(!body)return;
    const r=body.getBoundingClientRect();
    const node=document.elementFromPoint(r.left+Math.min(130,r.width*.43),innerHeight*.43)?.closest('.v');
    if(!node || !body.contains(node) || node===pointed)return;
    pointed?.classList.remove('guided');
    pointed=node;pointed.classList.add('guided');
  }
  const scrollGuide=()=>{if(settings.readGuide&&!guideFrame)guideFrame=requestAnimationFrame(guide)};
  addEventListener('scroll',scrollGuide,{passive:true});
  chapterEl.addEventListener('pointermove',e=>{
    if(!settings.readGuide || speaking || e.pointerType==='touch')return;
    const node=e.target.closest('.v');
    if(node&&node!==pointed){pointed?.classList.remove('guided');pointed=node;node.classList.add('guided');}
  });
  const unsub = [
    ()=>{removeEventListener('scroll',scrollGuide);cancelAnimationFrame(guideFrame);},
    subscribe('read',paintProgress),
    subscribe('settings',key=>{if(key==='readGuide')scrollGuide();}),
    subscribe('marks', () => { paintSelection(); renderSelBar(); }),
  ];

  function pickSpecific(at){
    openPicker({b,c,at,initial:BOOKS[b].name+' '+c+':',onPick:(bi,ch,v,ve)=>{
      if(bi===b&&ch===c&&v&&(!ve||v===ve)&&rail.jump(v))return;
      go(bi,ch,v,ve);
    }});
  }
  rail=verseRail({root:chapterEl,bar,title,playback:()=>player.state,onPick:pickSpecific,onGo:(v,node)=>{
    rememberVerse(b,c,v,currentEdition);
    const s=player.state;
    if(s.canSeek&&(!s.passage||v>s.passage.first&&v<=s.passage.last+1))player.jump(v-1,false);
    if(!s.active||!settings.audioFollow||s.paused||!s.canSeek||s.passage)centerVerse(node,reduced()?'instant':'smooth');
    const text=$('.vt',node)||node;
    if(!reduced()&&text.animate)text.animate([
      {backgroundColor:'color-mix(in srgb,var(--gold) 28%,transparent)'},
      {backgroundColor:'transparent'}
    ],{duration:1320,easing:'ease-out'});
  }});
  $('.spacer',bar).append(rail.el);
  const stopSwipe=chapterSwipe({host:main,reader:el,chapter:chapterEl,step,
    blocked:()=>!!cinema||document.body.classList.contains('excerpt-open')||el.classList.contains('sheet-up')||viewingArt()||menu.isOpen||player.menuOpen,
    destination:d=>{const n=destination(d);return n?formatRef(chRef(n.b,n.c)):null}
  });
  function readingSnapshot(){
    if(!mounted||!verses.length||el.hasAttribute('aria-busy'))return null;
    const here=recordPlace();
    return {b,c,tr:currentEdition,hash:readingHash,selected:selectedList(),active,
      ...(scrollY>20?here:null),focus:here?.v||active||null};
  }
  function restoreVisit(back){
    if(!back||b!==back.b||c!==back.c)return;
    const map=v=>renumber(b,c,v,back.tr,currentEdition);
    sel=new Set(back.selected.map(map).filter(v=>verses[v-1]));
    active=map(back.active);if(!sel.has(active))active=[...sel][0]||null;
    paintSelection();renderSelBar();renderPanel();
    if(back.v){
      scroller.cancel();rail.indicate(map(back.v));
      anchor.pin({...back,y:back.y*innerHeight/(back.height||innerHeight)})();
    }else if(!cinema)window.scrollTo({top:0,behavior:'instant'});
  }
  const back=ctx.readerReturn||readingPlace();
  const saved=rememberedVerse();
  // Explicit references and playlist links always win. Only a Continue
  // action can opt in to the on-device bookmark across visits.
  const continueHere=saved&&(!ctx.params[0]||ctx.query.get('resume')==='1'&&
    ctx.params[0]===BOOKS[saved.b]?.id&&+ctx.params[1]===saved.c)&&!ctx.params[2]&&
    !['listen','view','study','queue','range'].some(k=>ctx.query.has(k));
  const sameChapter=back&&ctx.params[0]===BOOKS[back.b].id&&+ctx.params[1]===back.c;
  const resume=back&&(!ctx.params[0]||sameChapter&&(!ctx.params[2]||back.hash===location.hash))
    &&!['listen','study','view','range','queue'].some(k=>ctx.query.has(k));
  if(resume&&!ctx.readerReturn){
    const query=new URLSearchParams(ctx.query);
    if(back.hash===location.hash)query.delete('t');
    query.delete('verses');query.delete('resume');
    const path=refHref(chRef(back.b,back.c));
    history.replaceState(history.state,'',path+(query.size?'?'+query:''));
    ctx={...ctx,params:[BOOKS[back.b].id,String(back.c)],query};
  }
  if(continueHere&&!resume){
    const query=new URLSearchParams(ctx.query);
    query.delete('resume');
    const path=refHref(chRef(saved.b,saved.c));
    history.replaceState(history.state,'',path+(query.size?'?'+query:''));
    ctx={...ctx,params:[BOOKS[saved.b].id,String(saved.c)],query};
  }
  leaveReadingAt(null);
  await load(ctx, true);
  if(resume){
    afterMount=()=>restoreVisit(back);
  }else if(continueHere&&saved.v>1&&verses.length){
    const v=renumber(b,c,saved.v,saved.tr,currentEdition);
    if(v&&v<=verses.length)afterMount=()=>{
      rail.indicate(v);
      anchor.pin({b,c,tr:currentEdition,v,y:Math.max(134,innerHeight*.31)})();
    };
  }

  return {
    el,
    mounted(){
      mounted=true;art?.mount();layout.schedule();rail.schedule();afterMount?.();afterMount=null;
      windowWidth=innerWidth;
      addEventListener('resize',reflowPage,{passive:true});
      addEventListener('scroll',queuePlace,{passive:true});
      addEventListener('pagehide',recordPlace);
      document.addEventListener('visibilitychange',onHidden);
      queuePlace();
    },
    get title() { return title(); },
    async update(cx){
      const id=loadToken+1;
      await load(cx,false);
      if(id===loadToken&&mounted&&cx.readerReturn)restoreVisit(cx.readerReturn);
    },
    key(e) {
      if (menu.isOpen || player.menuOpen || cinema || e.defaultPrevented) return;
      if(e.key==='Escape'&&el.classList.contains('sheet-up')){hideSheet();return}
      if(e.key===' ' && !e.target.closest?.('button,a,[role="button"]')){e.preventDefault();listen();return;}
      if(speaking && (e.key==='['||e.key===']')){e.preventDefault();player.skip(e.key==='['?-1:1);return;}
      if(e.key.toLowerCase()==='g'||/^\d$/.test(e.key)){
        e.preventDefault();openPicker({b,c,onPick:go,initial:/^\d$/.test(e.key)?e.key:''});
      }
      else if(['j','k'].includes(e.key.toLowerCase())){e.preventDefault();rail.relative(e.key.toLowerCase()==='j'?1:-1)}
      else if (e.key.toLowerCase() === 'f') toggleFocus();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key.toLowerCase() === 'i') setInterlinear(!interlinear);
      else if (e.key.toLowerCase() === 's') togglePanel();
      else if (e.key === 'Escape' && sel.size) { sel = new Set(); active = null; paintSelection(); renderSelBar(); renderPanel(); }
    },
    readingSnapshot,
    beforeLeave(){leaveReadingAt(readingSnapshot())},
    destroy() {
      removeEventListener('resize',reflowPage);
      removeEventListener('scroll',queuePlace);
      removeEventListener('pagehide',recordPlace);
      document.removeEventListener('visibilitychange',onHidden);
      clearTimeout(memoryTimer);
      anchor.cancel();scroller.cancel();stopSwipe();rail.destroy();
      mounted=false;cinema?.close(false);loadToken++;panelToken++;removeArt();panelStudy?.destroy();layout.destroy(); player.destroy(); closeMenu(); endObs?.disconnect(); unsub.forEach((u) => u()); },
  };
}
