// Shared interface pieces: toasts, modals, verse previews, passage picker, command palette.
import { h, esc, $, $$, debounce } from './dom.js';
import { icon } from './icons.js';
import { BOOKS, SECTIONS, parseRef, formatRef, refHref, expandRef, strongLabel, bookIndex } from './ref.js';
import { getPassage, getLex, searchLexicon, localId } from './bible.js';
import { settings, setSetting, lastRead, isRead } from './store.js';
import { animate, stagger } from './motion.js';

// ---------------------------------------------------------------- toast
let toastHost = null;
export function toast(text, ic = 'check') {
  toastHost ||= document.body.appendChild(h('div.toast-host', { 'aria-live': 'polite' }));
  const el = h('div.toast', { html: `${icon(ic)}<span>${esc(text)}</span>` });
  toastHost.append(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2400);
}

export async function copyText(text, message = 'Copied') {
  try { await navigator.clipboard.writeText(text); toast(message, 'copy'); }
  catch {
    const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } }); ta.value = text; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); toast(message, 'copy'); } catch { toast('Could not copy', 'alert'); }
    ta.remove();
  }
}

// ---------------------------------------------------------------- modal
let openModals = 0;
export function openModal(build, { wide = false, label = 'Dialog', onClose = null, focus = true } = {}) {
  const prev = document.activeElement;
  const scrim = h('div.scrim');
  const modal = h(`div.modal${wide ? '.modal-wide' : ''}`, { role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' });
  let closed = false;
  const close = () => {
    if (closed) return; closed = true; openModals--; onClose?.();
    scrim.classList.remove('in'); modal.classList.remove('in');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(() => { scrim.remove(); modal.remove(); }, 320);
    if (prev && prev.focus) prev.focus({ preventScroll: true });
  };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  scrim.addEventListener('click', close);
  build(modal, close);
  document.body.append(scrim, modal);
  openModals++;
  requestAnimationFrame(() => { scrim.classList.add('in'); modal.classList.add('in'); ((focus && modal.querySelector('input,textarea,button')) || modal).focus?.({ preventScroll: true }); });
  return { close, modal };
}
export const modalOpen = () => openModals > 0;

// ---------------------------------------------------------------- rich text tokens
/** Turn [[ref]] / [[ref|label]] and {{Strong}} / {{Strong|label}} tokens into links. */
export function rich(html = '') {
  return String(html)
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, ref, label) => {
      const r = parseRef(ref);
      // a quoted phrase used as the link text must be free to wrap; a bare reference stays on one line
      return r ? `<a class="ref${label && label.length > 26 ? ' ref-long' : ''}" data-ref="${esc(ref)}" href="${refHref(r)}">${label || esc(formatRef(r))}</a>` : (label || esc(ref));
    })
    .replace(/\{\{([^}|]+)(?:\|([^}]*))?\}\}/g, (_, id, label) => {
      id = id.trim();
      return `<a class="word-chip" data-strong="${esc(id)}" href="#/word/${esc(id)}"><span class="o"></span><span class="tl">${label || ''}</span></a>`;
    });
}
export function refLink(ref, label) {
  const r = typeof ref === 'string' ? parseRef(ref) : ref;
  if (!r) return esc(label || String(ref));
  return `<a class="ref" data-ref="${esc(formatRef(r))}" href="${refHref(r)}">${label || esc(formatRef(r))}</a>`;
}
/** Fill word chips with the lemma and transliteration from the lexicon. */
export function hydrateWords(root = document) {
  for (const chip of $$('.word-chip[data-strong]:not(.ready)', root)) {
    chip.classList.add('ready');
    const id = chip.dataset.strong;
    getLex(id).then((e) => {
      if (!e) { chip.querySelector('.tl').textContent ||= strongLabel(id); return; }
      const o = chip.querySelector('.o'); o.textContent = e.w; o.classList.add(id[0] === 'G' ? 'grk' : 'heb');
      const tl = chip.querySelector('.tl'); if (!tl.textContent) tl.textContent = e.t;
      chip.title = `${e.g} · ${strongLabel(id)}`;
    }).catch(() => {});
  }
}

// ---------------------------------------------------------------- verse preview popovers
let pop = null, popFor = null, showT = 0, hideT = 0, pointer = 'mouse';
function hidePop() { clearTimeout(showT); if (pop) { pop.classList.remove('in'); popFor = null; } }
async function showPop(a) {
  const r = parseRef(a.dataset.ref);
  if (!r) return;
  pop ||= document.body.appendChild(h('div.popover', { role: 'tooltip' }));
  popFor = a;
  const verses = expandRef(r, 400);
  const shown = await getPassage({ ...r, ...(verses.length > 6 ? { ce: verses[5].c, ve: verses[5].v, v: verses[0].v } : {}) }).catch(() => []);
  if (popFor !== a) return;
  const multi = shown.length > 1;
  pop.innerHTML = `<div class="pv-ref"><span>${esc(formatRef(r))} · ${esc(localId())}</span><a class="pv-open" href="${refHref(r)}">Open →</a></div>
    <div class="pv-text">${shown.map((v) => `${multi ? `<sup>${v.v}</sup>` : ''}${esc(v.text)}`).join(' ') || '<span class="muted">Text unavailable offline.</span>'}${verses.length > shown.length ? ' …' : ''}</div>`;
  const rect = a.getBoundingClientRect();
  const pw = Math.min(380, innerWidth - 24);
  let left = rect.left + rect.width / 2 - pw / 2;
  left = Math.max(12, Math.min(innerWidth - pw - 12, left));
  pop.style.width = `${pw}px`; pop.style.left = `${left + scrollX}px`;
  pop.style.setProperty('--ox', `${rect.left + rect.width / 2 - left}px`);
  pop.style.top = '0px';
  const ph = pop.offsetHeight;
  const below = rect.bottom + 10 + ph < innerHeight || rect.top < ph + 20;
  pop.style.top = `${(below ? rect.bottom + 8 : rect.top - ph - 8) + scrollY}px`;
  pop.classList.add('in');
}
export function initPopovers() {
  document.addEventListener('pointerdown', (e) => { pointer = e.pointerType || 'mouse'; }, true);
  document.addEventListener('pointerover', (e) => {
    if (pointer !== 'mouse' || !(e.target instanceof Element)) return;
    if (e.target.closest('.popover')) { clearTimeout(hideT); return; }
    const a = e.target.closest('[data-ref]');
    if (!a) return;
    clearTimeout(hideT); clearTimeout(showT);
    showT = setTimeout(() => showPop(a), 260);
  });
  document.addEventListener('pointerout', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('[data-ref], .popover')) return;
    clearTimeout(showT); clearTimeout(hideT);
    hideT = setTimeout(hidePop, 240);
  });
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    if (e.target.closest('.popover')) { if (e.target.closest('a')) hidePop(); return; }
    const a = e.target.closest('[data-ref]');
    if (!a) { hidePop(); return; }
    const r = parseRef(a.dataset.ref);
    if (!r) return;
    if (pointer !== 'mouse' && popFor !== a) { e.preventDefault(); showPop(a); return; }
    if (!a.getAttribute('href')) { e.preventDefault(); location.hash = refHref(r); }
    hidePop();
  });
  addEventListener('hashchange', hidePop);
  addEventListener('scroll', () => { if (pointer !== 'mouse') hidePop(); }, { passive: true });
}

// ---------------------------------------------------------------- passage picker
export function openPicker({ b = 0, onPick } = {}) {
  return openModal((modal, close) => {
    const input = h('input', { placeholder: 'Type a passage — “John 3”, “Ps 23”, “Rom 8:28”', 'aria-label': 'Passage', autocomplete: 'off', spellcheck: 'false' });
    const body = h('div.modal-body.picker');
    modal.append(h('div.modal-head', { html: icon('book') }, input, h('button.icon-btn', { 'aria-label': 'Close', html: icon('x'), onclick: close })), body);
    const pick = (bi, c, v) => { close(); onPick ? onPick(bi, c, v) : (location.hash = refHref({ b: bi, c, v: v || null, ce: c, ve: v || null })); };

    const pad=h('div.passage-pad');
    const open=h('button.btn.btn-soft',{onclick:()=>{
      const r=parseRef(input.value);
      if(r&&!input.value.endsWith(':'))pick(r.b,r.c,r.v);
      else toast('Check the book, chapter and verse','info');
    }},'Open');
    const key=h('button.btn.btn-accent',{'aria-label':'Add verse',onclick:()=>{
      if(input.value.includes(':'))return open.click();
      const r=parseRef(input.value);
      if(!r)return toast('Choose a book and chapter first','info');
      input.value=BOOKS[r.b].name+' '+r.c+':';sync();
    }},':');
    const sync=()=>{
      const verse=input.value.includes(':');
      key.textContent=verse?'↵':':';key.setAttribute('aria-label',verse?'Open passage':'Add verse');
    };
    const digit=n=>{
      if(!input.value.trim())input.value=BOOKS[b].name;
      input.value=input.value.trimEnd().replace(/([a-z])$/i,'$1 ')+n;sync();
    };
    pad.append(...[1,2,3,4,5,6,7,8,9,0].map(n=>h('button.btn.btn-soft',{onclick:()=>digit(n)},String(n))),
      h('button.btn.btn-soft',{'aria-label':'Backspace',onclick:()=>{input.value=input.value.trimEnd().slice(0,-1);sync()}},'⌫'),key,open);
    modal.insertBefore(pad,body);
    input.addEventListener('input',sync);
    const showBooks = (filter = '') => {
      body.textContent = '';
      const f = filter.trim().toLowerCase();
      for (const t of ['ot', 'nt']) {
        const books = BOOKS.map((bk, i) => ({ bk, i })).filter(({ bk }) => bk.t === t && (!f || bk.name.toLowerCase().includes(f) || bk.id.includes(f)));
        if (!books.length) continue;
        body.append(h('div.pal-group', t === 'ot' ? 'Old Testament' : 'New Testament'));
        const grid = h('div.picker-books');
        for (const { bk, i } of books) {
          grid.append(h(`button.picker-book${i === b ? '.cur' : ''}`, { 'data-color': SECTIONS[bk.sec].color, onclick: () => showChapters(i) },
            h('b', bk.code.replace(/^(\d)/, '$1 ')), h('span', bk.name)));
        }
        body.append(grid);
        stagger(grid.children, [{ opacity: 0, transform: 'translateY(8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380 }, 7);
      }
      if (!body.children.length) body.append(h('div.empty', h('p', 'No book matches that. Try a reference like “Isaiah 53”.')));
    };
    const showChapters = (bi) => {
      const bk = BOOKS[bi];
      input.value=bk.name+(bk.v.length===1?' 1:':' ');sync();input.blur();
      body.textContent = '';
      body.append(h('button.picker-back', { html: `${icon('chev-l')}<span>All books</span>`, onclick: () => {input.value='';sync();showBooks()} }),
        h('h3.picker-title', { 'data-color': SECTIONS[bk.sec].color }, bk.name));
      const grid = h('div.picker-chapters', { 'data-color': SECTIONS[bk.sec].color });
      bk.v.forEach((_, i) => grid.append(h(`button${isRead(bi, i + 1) ? '.read' : ''}`, { onclick: () => pick(bi, i + 1) }, String(i + 1))));
      body.append(grid);
      stagger(grid.children, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 320 }, 5);
    };
    input.addEventListener('input', () => showBooks(input.value.replace(/[\d:.\-\s]+$/, '')));
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if(input.value.endsWith(':'))return;
      const r = parseRef(input.value);
      if (r) return pick(r.b, r.c, r.v);
      const bi = bookIndex(input.value.trim());
      if (bi >= 0) showChapters(bi);
    });
    showBooks();
  }, { wide: true, label: 'Choose a passage' });
}

// ---------------------------------------------------------------- command palette
const NAV = [
  { title: 'Home', href: '#/', icon: 'home' },
  { title: 'Read the Bible', href: '#/read', icon: 'book' },
  { title: 'Courses', href: '#/learn', icon: 'cap' },
  { title: 'Library — all 66 books', href: '#/library', icon: 'library' },
  { title: 'Explore — cross-reference map', href: '#/explore', icon: 'compass' },
  { title:'Word study · Hebrew and Greek', href:'#/words', icon:'lang' },
  { title:'Learn the alphabets', href:'#/words/alphabet', icon:'lang' },
  { title:'Vocabulary review', href:'#/words/saved', icon:'target' },
  { title: 'Search', href: '#/search', icon: 'search' },
  { title: 'Reading plans', href: '#/plans', icon: 'calendar' },
  { title: 'My notes', href: '#/notes', icon: 'note' },
  { title: 'Highlights', href: '#/notes?tab=highlights', icon: 'marker' },
  { title: 'Settings', href: '#/settings', icon: 'settings' },
  { title: 'About & credits', href: '#/about', icon: 'info' },
];
let paletteOpen = false;
export function openPalette(initial = '') {
  if (paletteOpen) return;
  paletteOpen = true;
  let items = [], sel = 0, token = 0, courses = null;
  import('../content/courses/index.js').then((m) => m.loadAllCourses()).then((c) => { courses = c; }).catch(() => {});
  const { close } = openModal((modal, closeModal) => {
    const input = h('input', { placeholder: 'Go to a passage, search the Bible, find a word or course…', 'aria-label': 'Command palette', autocomplete: 'off', spellcheck: 'false', value: initial });
    const body = h('div.modal-body');
    modal.append(h('div.modal-head', { html: icon('search') }, input, h('kbd', 'esc')), body,
      h('div.modal-foot', { html: '<span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span>Try “John 3:16”, “shalom”, “H7965”, or any phrase</span>' }));
    const go = (it) => { if (!it) return; closeModal(); if (it.run) it.run(); else location.hash = it.href; };
    const paint = () => {
      body.textContent = '';
      let group = '';
      items.forEach((it, i) => {
        if (it.group !== group) { group = it.group; body.append(h('div.pal-group', group)); }
        const row = h(`button.pal-item${i === sel ? '.sel' : ''}`, { html: `${icon(it.icon)}<span class="t">${it.html || esc(it.title)}</span>${it.sub ? `<span class="s">${esc(it.sub)}</span>` : ''}`, onclick: () => go(it) });
        row.addEventListener('pointermove', () => { if (sel !== i) { sel = i; $$('.pal-item', body).forEach((r, j) => r.classList.toggle('sel', j === i)); } });
        body.append(row);
      });
    };
    const build = async () => {
      const q = input.value.trim();
      const my = ++token;
      const out = [];
      if (!q) {
        const last = lastRead();
        if (last) out.push({ group: 'Continue', icon: 'book', title: `Continue reading ${formatRef({ b: last.b, c: last.c, v: null, ce: last.c, ve: null })}`, href: refHref({ b: last.b, c: last.c, v: null, ce: last.c, ve: null }) });
        NAV.forEach((n) => out.push({ group: 'Go to', ...n }));
        out.push({ group: 'Actions', icon: settings.theme === 'light' ? 'moon' : 'sun', title: 'Switch theme', run: () => window.dispatchEvent(new CustomEvent('emmaus:toggle-theme')) });
      } else {
        const lq = q.toLowerCase();
        const r = parseRef(q);
        if (r) out.push({ group: 'Passage', icon: 'book', title: `Open ${formatRef(r)}`, href: refHref(r) });
        BOOKS.forEach((bk, i) => { if (bk.name.toLowerCase().startsWith(lq) && out.length < 6) out.push({ group: 'Books', icon: 'library', title: bk.name, sub: `${bk.v.length} chapters`, href: `#/library/${bk.id}` }); });
        NAV.filter((n) => n.title.toLowerCase().includes(lq)).forEach((n) => out.push({ group: 'Go to', ...n }));
        for (const c of courses || []) {
          if (c.title.toLowerCase().includes(lq)) out.push({ group: 'Courses', icon: 'cap', title: c.title, sub: `${c.lessons.length} lessons`, href: `#/learn/${c.id}` });
          for (const l of c.lessons) if (l.title.toLowerCase().includes(lq) && out.length < 14) out.push({ group: 'Courses', icon: 'cap', title: l.title, sub: c.title, href: `#/learn/${c.id}/${l.id}` });
        }
        out.push({ group: 'Search', icon: 'search', html: `Search the Bible for <strong>“${esc(q)}”</strong>`, title: q, href: `#/search?q=${encodeURIComponent(q)}` });
        items = out; sel = 0; paint();
        const words = await searchLexicon(q, 6).catch(() => []);
        if (my !== token) return;
        for (const w of words) out.push({ group: 'Hebrew & Greek words', icon: 'lang', html: `<span class="${w.id[0] === 'G' ? 'grk' : 'heb'}">${esc(w.w)}</span> &nbsp;<em>${esc(w.t)}</em> — ${esc(w.g)}`, title: w.g, sub: `${strongLabel(w.id)} · ${w.n}×`, href: `#/word/${w.id}` });
      }
      if (my !== token) return;
      items = out; sel = Math.min(sel, Math.max(0, out.length - 1)); paint();
    };
    input.addEventListener('input', debounce(build, 90));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(1, items.length);
        $$('.pal-item', body).forEach((r, j) => { r.classList.toggle('sel', j === sel); if (j === sel) r.scrollIntoView({ block: 'nearest' }); });
      } else if (e.key === 'Enter') { e.preventDefault(); go(items[sel]); }
    });
    build();
  }, { label: 'Command palette', onClose: () => { paletteOpen = false; } });
  return close;
}

// ---------------------------------------------------------------- small builders
/** Progress ring element. */
export function ring(pct, label = '', size = 44) {
  const el = h('div.ring', { style: { '--sz': `${size}px` } }, h('span', label));
  requestAnimationFrame(() => requestAnimationFrame(() => el.style.setProperty('--p', pct)));
  return el;
}
export function loading(text = 'Loading…') { return h('div.loading', h('div.spinner'), h('span', text)); }
export function errorBox(e, retry) {
  return h('div.empty', { html: icon('wifi') }, h('h3', 'Something didn’t load'), h('p', e?.message || String(e)),
    retry ? h('button.btn.btn-soft.btn-sm', { onclick: retry, style: { marginTop: '14px' } }, 'Try again') : null);
}
export { animate };
