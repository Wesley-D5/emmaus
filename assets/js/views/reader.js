// The reader: chapter text, parallel translations, interlinear, and the study panel.
import { h, esc, $, $$, debounce, clamp, plural } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, bookIndex, formatRef, refHref, gv, nextChapter, prevChapter, verseCount, strongLabel } from '../lib/ref.js';
import { addToNote } from '../lib/notebook.js';
import { addBibles } from '../lib/addbible.js';
import { translation, availableTranslations, isAvailable, getChapter, getOrig, getLex, getXrefs, getPassage, loadOrigBook } from '../lib/bible.js';
import { state, settings, setSetting, subscribe, HL_COLORS, setHighlight, setNote, toggleBookmark, pushHistory, markRead, lastRead, addMemoryCard } from '../lib/store.js';
import { parseMorph, lexPos } from '../lib/morph.js';
import { animate, stagger, reduced, burstFrom } from '../lib/motion.js';
import { toast, copyText, openPicker, loading, errorBox } from '../lib/ui.js';
import { narratorsFor, standIns, officialAudio, audioUrl, verseMarks, verseAt, deviceVoices, pickVoice, voiceLabel, fmtTime, registerLocalAudio } from '../lib/audio.js';

const chRef = (b, c) => ({ b, c, v: null, ce: c, ve: null });

export default async function reader(ctx) {
  let b = 0, c = 1, verses = [], second = null, origBook = null;
  let sel = new Set(), active = null, tab = 'xref', activeWord = null;
  let interlinear = false, speaking = false, speakToken = 0, loadToken = 0, loadedAt = 0, menuEl = null;

  // ---------------------------------------------------------------- skeleton
  const passageBtn = h('button.passage-btn', { 'aria-label': 'Choose a passage', onclick: () => openPicker({ b, onPick: (bi, ch, v) => go(bi, ch, v) }) });
  const trBtn = h('button.tool-btn.tr-btn', { 'aria-label': 'Translation', onclick: (e) => trMenu(e.currentTarget, false) });
  const parBtn = h('button.tool-btn', { 'aria-label': 'Parallel translation', title: 'Compare side by side', onclick: (e) => trMenu(e.currentTarget, true) });
  const ilBtn = h('button.tool-btn', { 'aria-label': 'Interlinear', title: 'Hebrew / Greek word by word (I)', html: `${icon('lang')}<span>Original</span>`, onclick: () => setInterlinear(!interlinear) });
  const listenBtn = h('button.tool-btn', { 'aria-label': 'Listen', title: 'Listen', html: icon('volume'), onclick: () => (speaking ? stopSpeaking() : speak()) });
  const typeBtn = h('button.tool-btn', { 'aria-label': 'Text settings', title: 'Text settings', html: icon('type'), onclick: (e) => typeMenu(e.currentTarget) });
  const panelBtn = h('button.tool-btn', { 'aria-label': 'Study panel', title: 'Study panel (S)', html: icon('panel'), onclick: () => togglePanel() });
  const bar = h('header.reader-bar',
    h('button.tool-btn.nav-arrow', { 'aria-label': 'Previous chapter', html: icon('chev-l'), onclick: () => step(-1) }),
    passageBtn,
    h('button.tool-btn.nav-arrow', { 'aria-label': 'Next chapter', html: icon('chev-r'), onclick: () => step(1) }),
    h('span.spacer'), trBtn, parBtn, ilBtn, listenBtn, typeBtn, panelBtn);

  const chapterEl = h('article.chapter');
  const main = h('div.reader-main', chapterEl);
  const panelHead = h('div.study-head');
  const panelBody = h('div.study-body');
  const panel = h('aside.study', { 'aria-label': 'Study panel' }, h('div.study-grab'), panelHead, panelBody);
  const selBar = h('div.sel-bar', { role: 'toolbar', 'aria-label': 'Verse actions' });
  const el = h('div.reader', bar, h('div.reader-grid', main, panel), selBar);
  const applyPanelClass = () => el.classList.toggle('panel-open', !!settings.panelOpen);
  applyPanelClass();
  applyType();

  // ---------------------------------------------------------------- navigation
  function go(bi, ch, v) {
    location.hash = refHref({ b: bi, c: ch, v: v || null, ce: ch, ve: v || null });
  }
  function step(d) {
    const n = d > 0 ? nextChapter(b, c) : prevChapter(b, c);
    if (n) go(n.b, n.c);
  }

  async function load(cx, initial = false) {
    const [bid, ch, v1, v2] = cx.params;
    if (!bid) { const l = lastRead(); location.replace(refHref(chRef(l ? l.b : 42, l ? l.c : 1))); return; }
    const nb = bookIndex(bid);
    if (nb < 0) { location.replace('#/read/jhn/1'); return; }
    const nc = clamp(+ch || 1, 1, BOOKS[nb].v.length);
    const qt = (cx.query.get('t') || '').toUpperCase();
    if (qt && isAvailable(qt) && qt !== settings.translation) setSetting('translation', qt);
    if (!isAvailable(settings.translation)) setSetting('translation', 'BSB');
    registerLocalAudio(settings.translation);   // fire-and-forget: offers a generated reading when one exists on this machine
    if (settings.parallel && (!isAvailable(settings.parallel) || settings.parallel === settings.translation)) setSetting('parallel', '');
    const dir = initial ? 0 : (nb * 1000 + nc) - (b * 1000 + c);
    const same = !initial && nb === b && nc === c;
    b = nb; c = nc;
    const cont = autoNext && !same ? true : false; autoNext = false;
    if (cont) { speakToken++; curV = 0; marks = null; } else stopSpeaking();
    if (!same) { sel = new Set(); active = null; activeWord = null; }
    updateBar();
    const token = ++loadToken;
    if (!same && !initial) await animate(chapterEl, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${dir > 0 ? -28 : 28}px)` }], { duration: 160, easing: 'ease-in' })?.finished.catch(() => {});
    try {
      const pText = getChapter(settings.translation, b, c);
      const sText = settings.parallel ? getChapter(settings.parallel, b, c).catch((e) => ({ error: e })) : null;
      const oText = interlinear ? loadOrigBook(b) : null;
      [verses, second, origBook] = await Promise.all([pText, sText, oText]);
    } catch (e) {
      if (token !== loadToken) return;
      chapterEl.replaceChildren(errorBox(e), h('p', { style: { textAlign: 'center' } }, h('a.btn.btn-soft.btn-sm', { href: '#/settings' }, 'Open Settings'), ' ',
        h('button.btn.btn-soft.btn-sm', { onclick: () => { setSetting('translation', 'BSB'); load(cx, true); } }, 'Read in the BSB')));
      chapterEl.getAnimations().forEach((a) => a.cancel());
      return;
    }
    if (token !== loadToken) return;
    if (second?.error) { toast(second.error.message, 'alert'); second = null; setSetting('parallel', ''); updateBar(); }
    render();
    chapterEl.getAnimations().forEach((a) => a.cancel());
    if (!same) {
      chapterEl.classList.remove('enter'); void chapterEl.offsetWidth; chapterEl.classList.add('enter');
      if (!initial) animate(chapterEl, [{ opacity: 0, transform: `translateX(${dir > 0 ? 28 : -28}px)` }, { opacity: 1, transform: 'none' }], { duration: 420 });
    }
    pushHistory(b, c); loadedAt = Date.now();
    if (cont && speaking) speak(1); else if (resumeAt) { const at = Math.min(resumeAt, verses.length); resumeAt = 0; speak(at); }
    const fv = +v1 || 0;
    if (fv && fv <= verses.length) {
      const to = clamp(+v2 || fv, fv, verses.length);
      sel = new Set(); for (let i = fv; i <= to; i++) sel.add(i);
      active = fv; paintSelection(); renderPanel(); renderSelBar();
      requestAnimationFrame(() => {
        const target = $(`[data-v="${fv}"]`, chapterEl);
        target?.scrollIntoView({ block: 'center', behavior: reduced() || initial ? 'auto' : 'smooth' });
        for (let i = fv; i <= to; i++) $(`[data-v="${i}"]`, chapterEl)?.classList.add('flash');
      });
    } else {
      if (!same && !initial) window.scrollTo({ top: 0, behavior: 'auto' });
      renderPanel(); renderSelBar();
    }
  }

  function updateBar() {
    const bk = BOOKS[b];
    passageBtn.innerHTML = `<span class="pb-book">${esc(bk.name)}</span><span class="pb-ch">${bk.v.length > 1 ? c : ''}</span>${icon('chev-d')}`;
    passageBtn.dataset.color = SECTIONS[bk.sec].color;
    trBtn.innerHTML = `<b>${esc(settings.translation)}</b>${icon('chev-d')}`;
    parBtn.innerHTML = settings.parallel ? `${icon('columns')}<b>${esc(settings.parallel)}</b>` : `${icon('columns')}<span>Compare</span>`;
    parBtn.classList.toggle('on', !!settings.parallel);
    ilBtn.classList.toggle('on', interlinear);
    panelBtn.classList.toggle('on', !!settings.panelOpen);
    listenBtn.classList.toggle('on', speaking);
    listenBtn.innerHTML = icon(speaking ? 'stop' : 'volume');
    paintPlayer();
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
  function render() {
    const bk = BOOKS[b];
    const greek = b >= 39;
    const head = h('header.ch-head', { 'data-color': SECTIONS[bk.sec].color },
      h('div.ch-kicker', `${SECTIONS[bk.sec].name}`),
      h('h1', h('span.ch-book', bk.name), bk.v.length > 1 ? h('span.ch-num', String(c)) : null),
      h('div.ch-sub', `${translation(settings.translation).name}${settings.parallel ? ` · ${translation(settings.parallel).name}` : ''}`));
    const body = h(`div.verses${settings.parallel && !interlinear ? '.parallel' : ''}${interlinear ? '.interlinear' : ''}`, { 'data-layout': settings.layout, class: settings.verseNumbers ? '' : 'no-nums' });
    const n = Math.max(verses.length, second ? second.length : 0);
    for (let v = 1; v <= n; v++) {
      const text = verses[v - 1] || '';
      const style = { '--i': Math.min(v - 1, 44) };
      if (interlinear) {
        const words = origBook?.[c - 1]?.[v - 1] || [];
        body.append(h('div.v.il', { 'data-v': v, class: verseClasses(v), style },
          h('div.il-row', { dir: greek ? 'ltr' : 'rtl' }, h('sup.vn', { dir: 'ltr' }, String(v)),
            words.map((w, i) => h(`button.il-w${w[5] ? '.tr-only' : ''}`, { dir: 'ltr', 'data-w': i, title: w[5] ? 'Found in the traditional (Textus Receptus) text only' : '' },
              h(`span.${greek ? 'grk' : 'heb'}`, w[0]), h('em', w[1]), h('small', w[2] || '·')))),
          h('p.il-text.vt', text)));
      } else if (settings.parallel && second) {
        body.append(h('div.v.vrow', { 'data-v': v, class: verseClasses(v), style },
          h('sup.vn', String(v)), h('div.vcell', h('span.vt', text)), h('div.vcell.alt', h('span.vt', second[v - 1] || ''))));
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
    chapterEl.replaceChildren(head, body, foot);
    document.title = `${title()} · Emmaus`;
    observeEnd(foot);
  }

  let endObs = null;
  function observeEnd(foot) {
    endObs?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    endObs = new IntersectionObserver((e) => {
      if (e[0].isIntersecting && Date.now() - loadedAt > 4000) { if (markRead(b, c)) toast(`${title()} marked as read`, 'check'); endObs.disconnect(); }
    }, { threshold: 0.4 });
    endObs.observe(foot);
  }

  // ---------------------------------------------------------------- selection
  function paintSelection() {
    $$('.v', chapterEl).forEach((n) => { const v = +n.dataset.v; n.className = n.className.replace(/\b(hl(-\w+)?|has-note|has-mark|sel|active)\b/g, '').replace(/\s+/g, ' ').trim(); const extra = verseClasses(v); if (extra) n.className += ` ${extra}`; if (v === active) n.classList.add('active'); });
  }
  chapterEl.addEventListener('click', (e) => {
    const w = e.target.closest('.il-w');
    const vn = e.target.closest('.v');
    if (!vn || e.target.closest('a')) return;
    if (window.getSelection()?.toString().length > 1) return;
    const v = +vn.dataset.v;
    if (w) { sel = new Set([v]); active = v; tab = 'words'; activeWord = +w.dataset.w; openPanel(); }
    else if (sel.has(v) && active === v) { sel.delete(v); active = sel.size ? [...sel].pop() : null; }
    else { if (!e.shiftKey && !e.metaKey && !e.ctrlKey && !matchMedia('(hover: none)').matches) sel = new Set(); sel.add(v); active = v; activeWord = null; }
    paintSelection(); renderSelBar(); renderPanel();
  });

  function selectedList() { return [...sel].sort((x, y) => x - y); }
  function selectionRef() {
    const list = selectedList();
    if (!list.length) return null;
    const contiguous = list.every((v, i) => i === 0 || v === list[i - 1] + 1);
    return { b, c, v: list[0], ce: c, ve: contiguous ? list[list.length - 1] : list[0] };
  }
  function selectionText() {
    const list = selectedList();
    const body = list.map((v) => (list.length > 1 ? `${v} ` : '') + (verses[v - 1] || '')).join(' ');
    const contiguous = list.every((v, i) => i === 0 || v === list[i - 1] + 1);
    const label = contiguous ? formatRef(selectionRef()) : `${formatRef(chRef(b, c))}:${list.join(',')}`;
    return `${body}\n— ${label} (${settings.translation})`;
  }
  function renderSelBar() {
    const list = selectedList();
    selBar.classList.toggle('show', list.length > 0);
    if (!list.length) return;
    const gs = list.map((v) => gv(b, c, v));
    const marked = gs.every((g) => state.bookmarks[g]);
    selBar.replaceChildren(
      h('span.sel-label', list.length === 1 ? formatRef(selectionRef(), { short: true }) : `${list.length} verses`),
      h('div.sel-colors', HL_COLORS.map((col) => h(`button.dot.dot-${col}`, { 'aria-label': `Highlight ${col}`, onclick: (e) => { gs.forEach((g) => setHighlight(g, col)); burstFrom(e.currentTarget, { count: 14, power: 0.45 }); } })),
        h('button.dot.dot-none', { 'aria-label': 'Remove highlight', html: icon('x'), onclick: () => gs.forEach((g) => setHighlight(g, null)) })),
      h('button.sel-btn', { title: 'Note', html: icon('pen'), onclick: () => { active = list[0]; tab = 'note'; openPanel(); renderPanel(); } }),
      h('button.sel-btn', { title: 'Add to one of your notes', 'aria-label': 'Add to one of your notes', html: icon('note-add'), onclick: () => addToNote(gs) }),
      h(`button.sel-btn${marked ? '.on' : ''}`, { title: 'Bookmark', html: icon('bookmark'), onclick: () => { const on = !marked; gs.forEach((g) => { if (!!state.bookmarks[g] !== on) toggleBookmark(g); }); toast(on ? 'Bookmarked' : 'Bookmark removed', 'bookmark'); } }),
      h('button.sel-btn', { title: 'Copy', html: icon('copy'), onclick: () => copyText(selectionText(), 'Verse copied') }),
      h('button.sel-btn', { title: 'Memorize', 'aria-label': 'Add to memory cards', html: icon('seed'), onclick: (e) => { const body = list.map((v) => (list.length > 1 ? `${v} ` : '') + (verses[v - 1] || '')).join(' '); if (addMemoryCard({ ref: selectionRef(), text: body, tr: settings.translation })) { toast('Added to Memory cards', 'seed'); burstFrom(e.currentTarget, { count: 14, power: 0.4 }); } else toast('Already in your deck', 'info'); } }),
      h('button.sel-btn.sel-link', { title: 'Copy link', html: icon('link'), onclick: () => copyText(location.href.split('#')[0] + refHref(selectionRef()), 'Link copied') }),
      h('button.sel-btn.sel-study', { title: 'Study', html: `${icon('sparkle')}<span>Study</span>`, onclick: () => { active = list[0]; openPanel(); renderPanel(); } }),
      h('button.sel-btn', { title: 'Clear selection', html: icon('x'), onclick: () => { sel = new Set(); active = null; paintSelection(); renderSelBar(); renderPanel(); } }));
  }

  // ---------------------------------------------------------------- study panel
  function openPanel() { if (!settings.panelOpen) { setSetting('panelOpen', true); applyPanelClass(); updateBar(); } el.classList.add('sheet-up'); }
  function togglePanel() {
    const open = !settings.panelOpen || (matchMedia('(max-width: 1099px)').matches && !el.classList.contains('sheet-up'));
    setSetting('panelOpen', open); applyPanelClass(); updateBar();
    el.classList.toggle('sheet-up', open);
    if (open) renderPanel();
  }
  panel.querySelector('.study-grab').addEventListener('click', () => el.classList.remove('sheet-up'));

  const TABS = [['xref', 'Cross-refs', 'link'], ['words', 'Words', 'lang'], ['compare', 'Compare', 'columns'], ['note', 'Note', 'pen']];
  let panelToken = 0;
  async function renderPanel() {
    const token = ++panelToken;
    if (!active) {
      panelHead.replaceChildren(h('div.study-title', h('b', 'Study'), h('button.icon-btn.study-close', { 'aria-label': 'Close panel', html: icon('x'), onclick: () => { el.classList.remove('sheet-up'); if (!matchMedia('(max-width: 1099px)').matches) togglePanel(); } })));
      panelBody.replaceChildren(h('div.study-empty', { html: icon('sparkle') }, h('h3', 'Tap any verse'),
        h('p', 'See its cross-references, the Hebrew or Greek behind every word, other translations, and your own notes.'),
        h('div.study-tips', h('span', { html: `<kbd>←</kbd> <kbd>→</kbd> chapters` }), h('span', { html: `<kbd>I</kbd> original` }), h('span', { html: `<kbd>S</kbd> panel` }))));
      return;
    }
    const ref = { b, c, v: active, ce: c, ve: active };
    const g = gv(b, c, active);
    panelHead.replaceChildren(
      h('div.study-title', h('b', formatRef(ref)), h('button.icon-btn.study-close', { 'aria-label': 'Close panel', html: icon('x'), onclick: () => { el.classList.remove('sheet-up'); if (!matchMedia('(max-width: 1099px)').matches) togglePanel(); } })),
      h('div.study-tabs', TABS.map(([id, label, ic]) => h(`button${tab === id ? '.on' : ''}`, { html: `${icon(ic)}<span>${label}</span>`, onclick: () => { tab = id; renderPanel(); } }))));
    panelBody.replaceChildren(loading(''));
    try {
      let content;
      if (tab === 'xref') content = await xrefTab(ref);
      else if (tab === 'words') content = await wordsTab(ref);
      else if (tab === 'compare') content = await compareTab(ref);
      else content = noteTab(ref, g);
      if (token !== panelToken) return;
      panelBody.replaceChildren(content);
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
    const words = await getOrig(b, c, ref.v);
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
      const plain = (lex?.d || '').replace(/<br>/g, ' · ').replace(/<[^>]+>/g, '');
      detail.replaceChildren(h('div.wd-card', { 'data-color': greek ? 'lapis' : 'gold' },
        h('div.wd-top', h(`div.wd-lemma.${greek ? 'grk' : 'heb'}`, lex?.w || w[0]), h('div', h('div.wd-tl', lex?.t || w[1]), h('div.wd-gloss', lex?.g || w[2]))),
        h('dl.wd-facts',
          h('dt', 'In this verse'), h('dd', h(`span.${greek ? 'grk' : 'heb'}`, w[0]), ` — “${w[2]}”`),
          h('dt', 'Grammar'), h('dd', parseMorph(w[4], w[3]) || '—'),
          w[3] ? [h('dt', 'Strong’s'), h('dd', `${strongLabel(w[3])}${lex?.m ? ` · ${lexPos(lex.m)}` : ''}`)] : null,
          lex?.n ? [h('dt', 'Used'), h('dd', `${plural(lex.n, 'time')} in ${plural(lex.verses.length, 'verse')}`)] : null),
        plain ? h('p.wd-def', plain.length > 300 ? `${plain.slice(0, 298)}…` : plain) : null,
        w[5] ? h('p.wd-note', 'This word appears in the traditional (Textus Receptus) text behind the KJV, not in the earliest manuscripts.') : null,
        w[3] ? h('a.btn.btn-accent.btn-sm', { href: `#/word/${lex?.id || w[3]}`, html: `<span>Full word study</span>${icon('arrow-r')}` }) : null));
      animate(detail.firstChild, [{ opacity: 0, transform: 'translateY(12px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
    };
    words.forEach((w, i) => row.append(h(`button.il-w${w[5] ? '.tr-only' : ''}`, { dir: 'ltr', 'data-in': '', onclick: () => show(i) }, h(`span.${greek ? 'grk' : 'heb'}`, w[0]), h('em', w[1]), h('small', w[2] || '·'))));
    const wrap = h('div.words-tab', h('p.study-hint', `${greek ? 'Greek' : 'Hebrew'} word by word. Tap a word.`), row, detail);
    const firstContent = words.findIndex((w) => w[3] && !/^(H0853|G3588|G2532)$/.test(w[3]));
    show(activeWord != null && words[activeWord] ? activeWord : Math.max(0, firstContent));
    return wrap;
  }

  async function compareTab(ref) {
    const list = availableTranslations();
    const texts = await Promise.all(list.map((t) => getChapter(t.id, b, c).then((ch) => ch[ref.v - 1] || '').catch(() => '')));
    const wrap = h('div.compare');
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
  function closeMenu() { menuEl?.remove(); menuEl = null; document.removeEventListener('pointerdown', outside, true); }
  function outside(e) { if (menuEl && !menuEl.contains(e.target) && !e.target.closest('.tool-btn')) closeMenu(); }
  function popMenu(anchor, content) {
    const wasFor = menuEl?.anchor === anchor;
    closeMenu();
    if (wasFor) return;
    menuEl = h('div.menu', content); menuEl.anchor = anchor;
    document.body.append(menuEl);
    const r = anchor.getBoundingClientRect();
    const mw = menuEl.offsetWidth;
    menuEl.style.left = `${clamp(r.right - mw, 10, innerWidth - mw - 10) + scrollX}px`;
    const mh = menuEl.offsetHeight, up = r.bottom + 8 + mh > innerHeight && r.top - mh - 8 > 0;
    menuEl.style.top = `${(up ? r.top - mh - 8 : r.bottom + 8) + scrollY}px`;
    requestAnimationFrame(() => menuEl?.classList.add('in'));
    document.addEventListener('pointerdown', outside, true);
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
          if (parallel && interlinear) setInterlinear(false); else reload();
        },
      }, h('b', t.id), h('span', h('strong', t.name), h('small', t.note))));
    }
    // your own Bibles are added straight from here: pick the files, and they join the list
    items.push(h('button.menu-item.menu-add', {
      onclick: async () => {
        closeMenu();
        const added = await addBibles({ onStatus: (t) => toast(t, 'book') });
        if (added) toast(added.length === 1 ? `Added ${added[0]}` : `Added ${added.length} Bibles`);
      },
    }, h('b', { html: icon('plus') }), h('span', h('strong', 'Add a Bible'), h('small', 'NIV, ESV, NASB, CSB, NLT, NRSV… from your own files'))));
    popMenu(anchor, [h('div.menu-title', parallel ? 'Compare with' : 'Translation'), ...items]);
  }
  function typeMenu(anchor) {
    const size = h('input', { type: 'range', min: '15', max: '28', step: '1', value: String(settings.fontSize), 'aria-label': 'Text size' });
    size.addEventListener('input', () => { setSetting('fontSize', +size.value); applyType(); });
    const seg = h('div.seg', [['paragraph', 'Paragraphs'], ['lines', 'Verse per line']].map(([id, label]) => h(`button${settings.layout === id ? '.on' : ''}`, { onclick: (e) => { setSetting('layout', id); $$('button', seg).forEach((x) => x.classList.toggle('on', x === e.currentTarget)); $('.verses', chapterEl)?.setAttribute('data-layout', id); } }, label)));
    const sw = h(`button.switch${settings.verseNumbers ? '.on' : ''}`, { role: 'switch', 'aria-label': 'Verse numbers', onclick: () => { setSetting('verseNumbers', !settings.verseNumbers); sw.classList.toggle('on', settings.verseNumbers); $('.verses', chapterEl)?.classList.toggle('no-nums', !settings.verseNumbers); } });
    popMenu(anchor, [h('div.menu-title', 'Text'), h('div.menu-row', h('span', { style: { fontSize: '13px' } }, 'A'), size, h('span', { style: { fontSize: '20px' } }, 'A')), h('div.menu-row', seg), h('div.menu-row', h('span', 'Verse numbers'), h('span.spacer'), sw)]);
  }
  function applyType() { el.style.setProperty('--read-size', `${settings.fontSize}px`); }
  function reload() { load({ params: [BOOKS[b].id, String(c)], query: new URLSearchParams() }, false); }
  async function setInterlinear(on) {
    interlinear = on;
    if (on && settings.parallel) setSetting('parallel', '');
    updateBar();
    if (on) { chapterEl.classList.add('busy'); origBook = await loadOrigBook(b).catch(() => null); chapterEl.classList.remove('busy'); if (!origBook) { interlinear = false; toast('Original-language data is not available offline yet', 'alert'); } }
    reload();
  }

  // ---------------------------------------------------------------- listen
  const RATES = [0.85, 1, 1.15, 1.3, 1.5];
  const audio = new Audio(); audio.preload = 'auto';
  let mode = null, narr = null, subbing = false, toldSub = '', marks = null, curV = 0, pendingV = 0, autoNext = false, devPaused = false, seeking = false;
  const ppBtn = h('button.pl-pp', { 'aria-label': 'Pause', onclick: () => togglePause() });
  const plTitle = h('b'), plSub = h('small');
  const plSeek = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Position' });
  const plNow = h('span', '0:00'), plEnd = h('span', '0:00');
  const rateBtn = h('button.pl-btn.pl-rate', { 'aria-label': 'Speed', title: 'Speed', onclick: () => { const i = RATES.indexOf(settings.speechRate || 1); setRate(RATES[(i + 1) % RATES.length]); } });
  const voiceBtn = h('button.pl-btn.tool-btn', { 'aria-label': 'Choose a voice', title: 'Voice', html: icon('volume'), onclick: (e) => voiceMenu(e.currentTarget) });
  const player = h('div.player', { role: 'region', 'aria-label': 'Listening' },
    h('div.pl-row', ppBtn, h('div.pl-info', plTitle, plSub), rateBtn, voiceBtn,
      h('button.pl-btn', { 'aria-label': 'Stop listening', title: 'Stop', html: icon('x'), onclick: () => stopSpeaking() })),
    h('div.pl-seek', plNow, plSeek, plEnd));
  el.append(player);

  const isPaused = () => (mode === 'human' ? audio.paused : devPaused);
  /** Recordings of the translation on screen that cover this book. */
  const ownNarrators = () => narratorsFor(settings.translation, b);
  const standIn = () => { const list = standIns(); return list.find((x) => x.id === settings.narrator) || list[0]; };
  function listenPlan() {
    if (settings.listenWith !== 'device' && navigator.onLine !== false) {
      const own = ownNarrators();
      const want = settings.translation === 'BSB' ? settings.narrator : settings.narratorBy?.[settings.translation];
      const n = want === 'bsb' ? null : own.find((x) => x.id === want) || own.find((x) => x.kind === 'human') || own[0];
      if (n) return { mode: 'human', n, sub: false };
      return { mode: 'human', n: standIn(), sub: true };          // no recording of this translation (or the reader prefers it): a narrator reads the BSB
    }
    return { mode: 'device' };
  }
  function paintPlayer() {
    if (!speaking) return;
    ppBtn.innerHTML = icon(isPaused() ? 'play' : 'pause'); ppBtn.setAttribute('aria-label', isPaused() ? 'Play' : 'Pause');
    plTitle.textContent = title();
    const voice = mode === 'device' ? pickVoice(settings.voice) : null;
    plSub.textContent = mode === 'human' ? (subbing ? `${narr.name} reads the BSB` : narr.kind === 'human' ? `Read by ${narr.name}` : narr.name) : `${voice ? voiceLabel(voice) : 'Device voice'}${curV ? ` · verse ${curV} of ${verses.length}` : ''}`;
    rateBtn.textContent = `${settings.speechRate || 1}×`;
    player.classList.toggle('no-seek', mode !== 'human');
  }
  function markVerse(v) {
    if (v === curV) return;
    curV = v;
    $$('.v.speaking', chapterEl).forEach((n) => n.classList.remove('speaking'));
    const node = $(`[data-v="${v}"]`, chapterEl);
    node?.classList.add('speaking');
    node?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    if (mode === 'device') paintPlayer();
  }
  function setRate(r) {
    setSetting('speechRate', r); audio.playbackRate = r; paintPlayer();
    if (mode === 'device' && speaking && !devPaused) speakFrom(curV || 1);
  }
  function stopSpeaking() {
    if (!speaking) return;
    speaking = false; speakToken++; mode = null; curV = 0; marks = null; devPaused = false;
    audio.pause(); audio.removeAttribute('src');
    window.speechSynthesis?.cancel();
    $$('.v.speaking', chapterEl).forEach((n) => n.classList.remove('speaking'));
    el.classList.remove('listening');
    if (menuEl?.anchor === voiceBtn) closeMenu();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'none';
    updateBar();
  }
  function speak(fromV) {
    const plan = listenPlan();
    if (plan.mode === 'device' && !window.speechSynthesis) { toast(navigator.onLine === false ? 'Listening needs a connection on this device' : 'This device has no voice to read with', 'alert'); return; }
    if (speaking) { speakToken++; audio.pause(); window.speechSynthesis?.cancel(); }
    speaking = true; mode = plan.mode; narr = plan.n || null; subbing = !!plan.sub; curV = 0; marks = null; devPaused = false;
    if (subbing && toldSub !== settings.translation) {
      toldSub = settings.translation;
      toast(`No free ${settings.translation} recording can play here, so ${narr.name} reads the BSB. More choices: the speaker button.`, 'volume');
    }
    el.classList.add('listening');
    const v = fromV ?? (selectedList()[0] || 1);
    if (mode === 'human') {
      pendingV = v > 1 ? v : 0;
      plSeek.value = '0'; plNow.textContent = '0:00'; plEnd.textContent = '–:––';
      audio.src = audioUrl(narr, b, c); audio.playbackRate = settings.speechRate || 1;
      audio.play().catch((e) => { if (e?.name === 'NotAllowedError') paintPlayer(); });
      if ('mediaSession' in navigator) {
        try { navigator.mediaSession.metadata = new MediaMetadata({ title: title(), artist: narr.name, album: `Emmaus · ${translation(subbing ? 'BSB' : settings.translation).name}` }); } catch {}
      }
    } else speakFrom(v);
    updateBar(); paintPlayer();
  }
  function speakFrom(start) {
    const synth = window.speechSynthesis;
    const token = ++speakToken;
    const voice = pickVoice(settings.voice);
    let v = start;
    const next = () => {
      if (token !== speakToken) return;
      if (v > verses.length) return finished();
      const text = verses[v - 1];
      const at = v++;
      if (!text) return next();
      markVerse(at);
      const u = new SpeechSynthesisUtterance(text.replace(/[“”"‘’]/g, '').replace(/—/g, ', '));
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
      u.rate = (settings.speechRate || 1) * 0.96;
      u.onend = next; u.onerror = (e) => { if (token === speakToken && e.error !== 'interrupted' && e.error !== 'canceled') stopSpeaking(); };
      synth.speak(u);
    };
    synth.cancel(); devPaused = false; next();
  }
  function finished() {
    markRead(b, c);
    const n = nextChapter(b, c);
    if (!n) return stopSpeaking();
    autoNext = true; go(n.b, n.c);
  }
  function togglePause() {
    if (!speaking) return;
    if (mode === 'human') { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); }
    else { const synth = window.speechSynthesis; if (devPaused) { devPaused = false; speakFrom(curV || 1); } else { devPaused = true; speakToken++; synth.cancel(); } }
    paintPlayer();
  }
  function seekVerse(d) { if (!speaking) return; const v = clamp((curV || 1) + d, 1, verses.length); if (mode === 'human' && marks) audio.currentTime = marks[v - 1]; else if (mode === 'device') speakFrom(v); }

  audio.addEventListener('loadedmetadata', () => {
    if (mode !== 'human') return;
    marks = verseMarks(verses, audio.duration); plEnd.textContent = fmtTime(audio.duration);
    if (pendingV) { audio.currentTime = marks[pendingV - 1] || 0; pendingV = 0; }
  });
  audio.addEventListener('timeupdate', () => {
    if (mode !== 'human' || !marks) return;
    if (!seeking) { plSeek.value = String(Math.round((audio.currentTime / audio.duration) * 1000) || 0); plNow.textContent = fmtTime(audio.currentTime); }
    markVerse(verseAt(marks, audio.currentTime));
  });
  for (const ev of ['play', 'pause', 'playing']) audio.addEventListener(ev, () => { paintPlayer(); if ('mediaSession' in navigator && speaking) navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing'; });
  audio.addEventListener('ended', () => { if (mode === 'human') finished(); });
  audio.addEventListener('error', () => {
    if (mode !== 'human' || !speaking || !audio.getAttribute('src')) return;
    if (!window.speechSynthesis) { toast('The recording could not be reached', 'alert'); return stopSpeaking(); }
    toast(narr?.kind === 'local' ? 'This chapter has not been generated yet — the device voice reads it for now' : 'The recording could not be reached — using this device’s voice', 'alert');
    mode = 'device'; speakFrom(curV || 1); paintPlayer();
  });
  plSeek.addEventListener('input', () => { seeking = true; if (audio.duration) plNow.textContent = fmtTime((plSeek.value / 1000) * audio.duration); });
  plSeek.addEventListener('change', () => { if (audio.duration) audio.currentTime = (plSeek.value / 1000) * audio.duration; seeking = false; });
  if ('mediaSession' in navigator) {
    const act = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch {} };
    act('play', () => speaking && isPaused() && togglePause()); act('pause', () => speaking && !isPaused() && togglePause());
    act('previoustrack', () => seekVerse(-1)); act('nexttrack', () => seekVerse(1));
    act('seekbackward', () => { if (mode === 'human') audio.currentTime = Math.max(0, audio.currentTime - 15); });
    act('seekforward', () => { if (mode === 'human') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15); });
  }
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (speaking && mode === 'device') paintPlayer(); });

  function voiceMenu(anchor) {
    const tr = settings.translation;
    registerLocalAudio(tr);
    const again = () => { closeMenu(); if (speaking) speak(curV || 1); };
    const choose = (n) => {
      setSetting('listenWith', 'human');
      if (n.tr === 'BSB') { setSetting('narrator', n.id); if (tr !== 'BSB') setSetting('narratorBy', { ...settings.narratorBy, [tr]: 'bsb' }); }
      else setSetting('narratorBy', { ...settings.narratorBy, [tr]: n.id });
      again();
    };
    const row = (n, on, name, note) => h(`button.menu-item${on ? '.on' : ''}`, { onclick: () => choose(n) }, h('b', { html: icon('volume') }), h('span', h('strong', name), h('small', note)));
    const items = [];
    const own = ownNarrators();
    const people = own.filter((n) => n.kind === 'human'), others = own.filter((n) => n.kind !== 'human');
    const playing = (n, sub) => mode === 'human' && narr?.id === n.id && subbing === sub;
    if (people.length) {
      items.push(h('div.menu-title', tr === 'BSB' ? 'Human narration' : `Human narration · ${tr}`));
      for (const n of people) items.push(row(n, playing(n, false), n.name, n.note));
    }
    if (others.length) {
      items.push(h('div.menu-title', `Recording · ${tr}`));
      for (const n of others) items.push(row(n, playing(n, false), n.name, n.note));
    }
    if (tr !== 'BSB') {
      // a narrator reading the BSB while you follow in your own translation
      items.push(h('div.menu-title', people.length ? 'Or a narrator reading the BSB' : 'Human narration · reads the BSB'));
      if (!own.length) items.push(h('p.menu-note', `There is no free recording of the ${tr} that can play here, so a narrator reads the Berean Standard Bible while you follow along. The wording will differ a little.`));
      for (const n of standIns().slice(0, people.length ? 1 : 3)) items.push(row(n, playing(n, true), n.name, 'Recorded reading of the BSB · public domain'));
    }
    const links = officialAudio(tr, b, c);
    if (links.length) {
      items.push(h('div.menu-title', `Hear the ${tr} itself`));
      for (const l of links) items.push(h('a.menu-item', { href: l.href, target: '_blank', rel: 'noopener', onclick: () => { closeMenu(); if (speaking && !isPaused()) togglePause(); } },
        h('b', { html: icon('external') }), h('span', h('strong', `${l.site}${l.by ? ` · ${l.by}` : ''}`), h('small', l.note || `Free on the publisher’s player · opens ${title()}`))));
    }
    const voices = deviceVoices().slice(0, 4);
    if (voices.length) {
      const cur = pickVoice(settings.voice);
      items.push(h('div.menu-title', `This device · reads the ${tr}`));
      for (const v of voices) items.push(h(`button.menu-item${mode === 'device' && cur?.voiceURI === v.voiceURI ? '.on' : ''}`, { onclick: () => { setSetting('listenWith', 'device'); setSetting('voice', v.voiceURI); again(); } },
        h('b', v.lang.replace('_', '-').slice(0, 5)), h('span', h('strong', voiceLabel(v)), h('small', v.localService ? 'Works offline' : 'Needs a connection'))));
    }
    popMenu(anchor, items);
  }
  let resumeAt = 0;

  // ---------------------------------------------------------------- touch swipe between chapters
  let sx = 0, sy = 0, st = 0;
  main.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  main.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 90 && Math.abs(dy) < 50 && Date.now() - st < 600 && !e.target.closest('.il-row')) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  const unsub = [
    subscribe('marks', () => { paintSelection(); renderSelBar(); }),
  ];

  await load(ctx, true);

  return {
    el,
    get title() { return title(); },
    update: (cx) => load(cx, false),
    key(e) {
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key.toLowerCase() === 'i') setInterlinear(!interlinear);
      else if (e.key.toLowerCase() === 's') togglePanel();
      else if (e.key === 'Escape' && sel.size) { sel = new Set(); active = null; paintSelection(); renderSelBar(); renderPanel(); }
    },
    destroy() { stopSpeaking(); closeMenu(); endObs?.disconnect(); unsub.forEach((u) => u()); },
  };
}
