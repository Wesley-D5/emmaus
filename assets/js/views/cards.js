// Memory cards — “Thy word have I hid in mine heart.” Spaced repetition, on this device only.
// Cards come from three places: the reader's selection bar, highlights, or the reference box below.
import { h, esc, fmt } from '../lib/dom.js';
import { icon, iconEl } from '../lib/icons.js';
import { BOOKS, parseRef, formatRef } from '../lib/ref.js';
import { memoryList, memoryDue, memoryStats, addMemoryCard, removeMemoryCard, gradeMemory, state } from '../lib/store.js';
import { getPassage, getVerseText, localId } from '../lib/bible.js';
import { openPicker, toast, copyText } from '../lib/ui.js';
import { burstFrom, stagger, reveal } from '../lib/motion.js';
import { fromGv } from '../lib/ref.js';

const SUGGESTED = ['John 3:16', 'Psalm 119:105', 'Romans 8:28', 'Philippians 4:13', 'Isaiah 40:31', 'Proverbs 3:5-6', 'Joshua 24:15', 'Micah 6:8'];

export default async function view() {
  let mode = 'deck';                 // deck | review
  let queue = [], qi = 0, flipped = false, graded = 0;

  const el = h('div.wrap.wrap-cards');
  const title = 'Memory cards';

  // ---------------------------------------------------------------- deck screen
  const statsRow = h('div.card-stats');
  const listBox = h('div.memory-list');
  const reviewBtn = h('button.btn.btn-gold.btn-lg', { onclick: startReview }, '');
  const refInput = h('input', { placeholder: 'Add a verse — “John 3:16”, “Ps 119:9”, “Rom 8:28-39”', 'aria-label': 'Verse reference', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' });
  const addBtn = h('button.btn.btn-soft', { onclick: addByRef }, 'Add');
  const hlBtn = h('button.btn.btn-ghost', { onclick: importHighlights }, '');
  const suggestRow = h('div.memory-suggest', SUGGESTED.map((s) => h('button.chip', { onclick: () => addOne(s) }, s)));

  function paintDeck() {
    const st = memoryStats();
    statsRow.replaceChildren(
      statCard(st.total, 'verses', 'layers'),
      statCard(st.due, 'due now', 'flame'),
      statCard(st.learned, 'hidden in the heart', 'seed'));
    reviewBtn.replaceChildren(iconEl('play'), h('span', st.due ? `Review ${st.due} card${st.due === 1 ? '' : 's'}` : 'Review'));
    reviewBtn.disabled = !st.due;
    hlBtn.replaceChildren(iconEl('marker'), h('span', Object.keys(state.highlights).length ? `Import ${Object.keys(state.highlights).length} highlighted verses` : 'Import your highlights'));
    hlBtn.disabled = !Object.keys(state.highlights).length;

    const list = memoryList().slice().sort((a, z) => (a.due || 0) - (z.due || 0));
    if (!list.length) {
      listBox.replaceChildren(h('div.empty', { html: icon('seed') },
        h('h3', 'No cards yet'),
        h('p', 'A card is one verse or passage. Add verses as you read, highlight them in the reader, or start with the suggestions below. Review them here as spaced repetition brings each one back right before you would forget it.')));
    } else {
      listBox.replaceChildren(...list.map(cardRow));
      stagger(listBox.children, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380 }, 18);
    }
  }
  function statCard(n, label, ic) {
    return h('div.card.stat-card', { 'data-reveal': '' }, h('div.course-glyph', { html: icon(ic) }), h('b', fmt(n)), h('span', label));
  }
  function cardRow(m) {
    const ref = m.ref;
    const due = (m.due || 0) <= Date.now();
    const dots = h('div.box-dots', Array.from({ length: 6 }, (_, i) => h(`i${i < m.box ? '.on' : ''}`)));
    const label = formatRef({ b: ref.b, c: ref.c, v: ref.v, ce: ref.ce, ve: ref.ve }, { short: true });
    return h('div.memory-row', { 'data-reveal': '' },
      h('div.memory-row-main', { onclick: () => openPicker({ b: ref.b }) },
        h('b', label), h('small', m.tr || localId())),
      dots,
      h('span.memory-due', due ? 'due' : dueLabel(m.due)),
      h('button.icon-btn', { 'aria-label': 'Remove card', html: icon('trash'), onclick: () => { removeMemoryCard(m.id); paintDeck(); } }));
  }
  const dueLabel = (t) => {
    if (!t) return '';
    const days = Math.ceil((t - Date.now()) / 864e5);
    return days <= 1 ? 'tomorrow' : `in ${days} days`;
  };

  // ---------------------------------------------------------------- adding
  async function addOne(refStr) {
    const r = parseRef(refStr);
    if (!r) { toast('That reference was not understood', 'alert'); return; }
    const tr = localId();
    const vs = await getPassage({ ...r, ve: r.ve || r.v }, tr).catch(() => []);
    const text = vs.map((v) => `${v.v} ${v.text}`).join(' ');
    const added = addMemoryCard({ ref: { b: r.b, c: r.c, v: r.v, ce: r.ce || r.c, ve: r.ve || r.v }, text, tr });
    if (added) { toast(`${formatRef(r, { short: true })} added to Memory cards`, 'seed'); paintDeck(); }
    else toast('Already in your deck', 'info');
  }
  function addByRef() {
    const v = refInput.value.trim();
    if (!v) { openPicker({ onPick: (b, c, ver) => addOne(formatRef({ b, c, v: ver || null, ce: c, ve: ver || null }, { short: true })) }); return; }
    refInput.value = '';
    addOne(v);
  }
  async function importHighlights() {
    const gs = Object.keys(state.highlights).map(Number).sort((a, z) => a - z);
    if (!gs.length) return;
    let added = 0;
    const tr = localId();
    for (const g of gs) {
      const { b, c, v } = fromGv(g);
      if (memoryList().some((m) => m.ref.b === b && m.ref.c === c && m.ref.v === v)) continue;
      const text = await getVerseText(g, tr).catch(() => '');
      if (addMemoryCard({ ref: { b, c, v, ce: c, ve: v }, text, tr })) added++;
    }
    toast(added ? `${added} highlighted verses added` : 'Those highlights are already cards', added ? 'seed' : 'info');
    paintDeck();
  }

  // ---------------------------------------------------------------- review session
  function startReview() {
    queue = memoryDue().map((m) => m.id);
    if (!queue.length) return;
    qi = 0; graded = 0; flipped = false; mode = 'review';
    render();
  }
  const cardById = (id) => memoryList().find((m) => m.id === id);

  const flipCard = h('div.flip-card', h('div.flip-inner',
    h('div.flip-face.flip-front', h('div.flip-ref', ''), h('div.flip-prompt', 'What does it say?'), h('button.btn.btn-ghost.btn-sm.flip-reveal', { onclick: flip }, 'Reveal')),
    h('div.flip-face.flip-back', h('div.flip-text', ''), h('div.flip-meta', ''))));
  const gradeRow = h('div.grade-row',
    h('button.btn.grade.again', { onclick: () => grade('again'), html: '<span>Again</span><kbd>1</kbd>' }),
    h('button.btn.grade.good', { onclick: () => grade('good'), html: '<span>Good</span><kbd>2</kbd>' }),
    h('button.btn.grade.easy', { onclick: () => grade('easy'), html: '<span>Easy</span><kbd>3</kbd>' }));
  const reviewProgress = h('div.review-progress', h('div.bar', { style: { '--p': 0 } }, h('i')), h('small', ''));

  function flip() {
    if (flipped) return;
    flipped = true;
    flipCard.classList.add('flipped');
    gradeRow.classList.add('show');
  }
  function unflip() {
    flipped = false;
    flipCard.classList.remove('flipped');
    gradeRow.classList.remove('show');
  }
  function paintReviewCard() {
    const m = cardById(queue[qi]);
    if (!m) return endSession();
    const label = formatRef({ b: m.ref.b, c: m.ref.c, v: m.ref.v, ce: m.ref.ce, ve: m.ref.ve }, { short: true });
    flipCard.querySelector('.flip-ref').textContent = label;
    flipCard.querySelector('.flip-text').textContent = m.text || 'This verse is not available on this device.';
    flipCard.querySelector('.flip-meta').textContent = m.tr ? `${m.tr} · card ${m.box + 1} of 6` : `card ${m.box + 1} of 6`;
    reviewProgress.querySelector('small').textContent = `${qi + 1} of ${queue.length}`;
    reviewProgress.querySelector('.bar i').parentElement.style.setProperty('--p', Math.round((qi / queue.length) * 100));
    unflip();
    flipCard.animate?.([{ opacity: 0.3, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  function grade(g) {
    const m = cardById(queue[qi]);
    if (!m) return endSession();
    gradeMemory(m.id, g);
    graded++;
    if (g === 'again') queue.push(m.id);           // see it again before the session ends
    qi++;
    if (qi >= queue.length) return endSession();
    paintReviewCard();
  }
  function endSession() {
    mode = 'deck';
    burstFrom(reviewProgress, { count: 40, power: 0.8 });
    toast(graded ? `Session done — ${graded} card${graded === 1 ? '' : 's'} reviewed` : 'Session ended', 'flame');
    render();
  }

  function renderReview() {
    el.replaceChildren(
      h('nav.crumbs', h('a', { href: '#/cards', onclick: (e) => { e.preventDefault(); endSession(); } }, 'Memory cards'), h('span', { html: icon('chev-r') }), h('span', 'Review')),
      reviewProgress,
      h('div.review-stage', flipCard),
      gradeRow,
      h('p.muted.review-hint', 'Tap the card or press Space to reveal · 1 Again · 2 Good · 3 Easy'));
    paintReviewCard();
    flipCard.onclick = (e) => { if (!e.target.closest('button')) flip(); };
    setTimeout(() => flipCard.querySelector('button')?.focus({ preventScroll: true }), 60);
  }

  function renderDeck() {
    el.replaceChildren(
      h('nav.crumbs',h('a',{href:'#/practice'},iconEl('chev-l'),'Practice')),
      h('header.page-head', h('div.kicker', 'Saved on this device'), h('h1', 'Memory cards'),
        h('p', 'Choose a passage to learn by heart. Grade each attempt to decide when the verse comes back.')),
      statsRow,
      h('section.card.set-card', h('div.row', { style: { flexWrap: 'wrap' } }, reviewBtn, refInput, addBtn, hlBtn), suggestRow),
      listBox);
    paintDeck();
  }

  function render() {
    if (mode === 'review') renderReview(); else renderDeck();
    reveal(el);
  }
  render();

  return {
    el, title,
    mounted() { reveal(el); },
    destroy() {},
    key(e) {
      if (mode !== 'review') return false;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!flipped) flip(); else grade('good'); return true; }
      if (flipped && (e.key === '1' || e.key === '2' || e.key === '3')) { e.preventDefault(); grade(['again', 'good', 'easy'][+e.key - 1]); return true; }
      return false;
    },
  };
}