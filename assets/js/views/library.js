import {showVerses} from '../lib/passage-text.js';
// Library: the shelf of sixty-six books, and an introduction page for each one.
import { h, esc, fmt, plural } from '../lib/dom.js';
import { byChapter,illustrated } from '../lib/folio.js';
import { artThumb } from '../lib/painting.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, bookIndex, parseRef, formatRef, refHref, chapterCount } from '../lib/ref.js';
import { getPassage, localId } from '../lib/bible.js';
import { settings, setSetting, bookReadCount, isRead, state } from '../lib/store.js';
import { ring } from '../lib/ui.js';

const ids = (s) => s.split(' ').map((id) => BOOKS.findIndex((b) => b.id === id));
const ENGLISH = [
  ['Old Testament', [['law', 'Torah'], ['history', 'History'], ['wisdom', 'Poetry & Wisdom'], ['major', 'Major Prophets'], ['minor', 'The Twelve']]],
  ['New Testament', [['gospels', 'Gospels'], ['acts', 'Acts'], ['paul', 'Paul’s Letters'], ['general', 'General Letters'], ['apocalypse', 'Revelation']]],
];
// The order of the Hebrew Bible (Torah, Prophets, Writings), which is the order Jesus knew.
const TANAK = [
  ['Torah · Instruction', 'gold', ids('gen exo lev num deu')],
  ['Nevi’im · Former Prophets', 'ember', ids('jos jdg 1sa 2sa 1ki 2ki')],
  ['Nevi’im · Latter Prophets', 'rose', ids('isa jer ezk')],
  ['Nevi’im · The Twelve', 'coral', ids('hos jol amo oba jon mic nam hab zep hag zec mal')],
  ['Ketuvim · Writings', 'violet', ids('psa pro job sng rut lam ecc est dan ezr neh 1ch 2ch')],
];

function tile(b) {
  const book = BOOKS[b], n = chapterCount(b), read = bookReadCount(b, n);
  return h('a.book-tile', { href: `#/library/${book.id}`, dataset: { color: SECTIONS[book.sec].color } },
    h('small', book.code), h('b', book.name), h('span', plural(n, 'chapter')),
    h('div.bar', h('i', { style: { '--p': Math.round((read / n) * 100) } })));
}
function group(label, color, books, i) {
  return h('section.shelf-group', { dataset: { color }, 'data-reveal': '', style: { '--reveal-delay': `${Math.min(i, 6) * 50}ms` } },
    h('div.shelf-label', label), h('div.shelf', books.map(tile)));
}

function galleryLink(){
  const item=byChapter['gen-6']||illustrated[0];
  if(!item)return null;
  return h('a.shelf-gallery',{href:'#/gallery'},
    artThumb(item.key),h('span',h('div',h('b','Chapter gallery'),h('small','Take a narrated art tour, zoom into a scene or try the question.')),
    h('i',{'aria-hidden':'true',html:icon('arrow-r')})));
}

function shelf() {
  const body = h('div');
  const seg = h('div.seg', h('button', { dataset: { o: 'english' } }, 'English order'), h('button', { dataset: { o: 'tanak' } }, 'Hebrew Bible order'));
  const totalRead = Object.keys(state.read).length;
  const render = () => {
    const tanak = settings.canonOrder === 'tanak';
    seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.o === settings.canonOrder));
    const out = []; let i = 0;
    if (tanak) {
      out.push(h('h2', { style: { fontSize: '26px', margin: '6px 0 16px' } }, 'TaNaK'));
      for (const [label, color, books] of TANAK) out.push(group(label, color, books, i++));
      out.push(h('h2', { style: { fontSize: '26px', margin: '34px 0 16px' } }, 'New Testament'));
      for (const [sec, label] of ENGLISH[1][1]) out.push(group(label, SECTIONS[sec].color, BOOKS.map((_, b) => b).filter((b) => BOOKS[b].sec === sec), i++));
    } else {
      for (const [title, secs] of ENGLISH) {
        out.push(h('h2', { style: { fontSize: '26px', margin: `${i ? 34 : 6}px 0 16px` } }, title));
        for (const [sec, label] of secs) out.push(group(label, SECTIONS[sec].color, BOOKS.map((_, b) => b).filter((b) => BOOKS[b].sec === sec), i++));
      }
    }
    body.replaceChildren(...out);
    requestAnimationFrame(() => body.querySelectorAll('[data-reveal]').forEach((x) => x.classList.add('in')));
  };
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.o === settings.canonOrder) return;
    setSetting('canonOrder', b.dataset.o);
    if (document.startViewTransition) document.startViewTransition(render).ready.catch(() => {}); else render();
  });
  render();
  return {
    el: h('div.wrap',
      h('header.page-head', h('div.kicker', 'Library'), h('h1', 'Sixty-six books. One shelf.'),
        h('p','Explore each book’s story, structure and place in history.'),
        h('nav.shelf-paths',{'aria-label':'Explore the library'},
          h('a.btn.btn-soft',{href:'#/explore'},h('i',{html:icon('compass')}),'Connections'),
          h('a.btn.btn-soft',{href:'#/words'},h('i',{html:icon('lang')}),'Word study'),
          h('a.btn.btn-soft',{href:'#/search'},h('i',{html:icon('search')}),'Bible search'))),
      h('div.shelf-entries',galleryLink(),
        h('a.shelf-gallery',{href:'#/guides'},artThumb('logos'),h('span',
          h('div',h('b','Study questions'),h('small','Choose a passage, a question or a word in its original setting.')),
          h('i',{'aria-hidden':'true',html:icon('arrow-r')})))),
      h('div.lib-tools', seg, h('span.spacer'),
        h('span.muted', { style: { fontSize: '13.5px' } }, totalRead ? `${fmt(totalRead)} of 1,189 chapters read` : 'Chapters you read fill in each book’s bar.')),
      body),
    title: 'Library',
  };
}

async function bookPage(b) {
  const book = BOOKS[b], n = chapterCount(b), color = SECTIONS[book.sec].color;
  let intro = null;
  try { intro = (await import('../content/book-intros.js')).INTROS?.[book.id] || null; } catch { /* intros are optional */ }
  const read = bookReadCount(b, n);
  let next = 1; while (next <= n && isRead(b, next)) next++;
  if (next > n) next = 1;
  const verses = book.v.reduce((a, x) => a + x, 0);

  const el = h('div.wrap.book-page', { dataset: { color } });
  el.append(h('nav.crumbs', h('a', { href: '#/library' }, 'Library'), h('span', { html: icon('chev-r') }), h('span', SECTIONS[book.sec].name)));
  el.append(h('section.card.book-hero', { 'data-reveal': '' },
    h('div.kicker', { style: { color: 'var(--accent)' } }, `${book.t === 'ot' ? 'Old Testament' : 'New Testament'} · ${SECTIONS[book.sec].name}`),
    h('h1', book.name),
    intro ? h('p.book-tagline', intro.tagline) : null,
    h('div.book-actions',
      h('a.btn.btn-accent', { href: `#/read/${book.id}/${next}`, html: `${icon('book')}<span>${read ? `Continue at chapter ${next}` : 'Start reading'}</span>` }),
      h('a.btn.btn-ghost',{href:'#/guides?book='+book.id},'Study questions'),
      illustrated.some(p=>p.ref.startsWith(book.id+'-'))?h('a.btn.btn-ghost',{href:'#/gallery/'+book.id+'/'+next},'Chapter gallery'):null,
      h('span.chip', plural(n, 'chapter')), h('span.chip', `${fmt(verses)} verses`),
      h('span.spacer'), ring(Math.round((read / n) * 100), `${Math.round((read / n) * 100)}%`, 52))));

  const left = h('div.grid'), right = h('div.grid');
  if (intro) {
    left.append(h('section.card.book-card', { 'data-reveal': '' }, h('h2', 'What it is'), h('p.serif', intro.summary),
      h('div.themes', { style: { marginTop: '18px' } }, intro.themes.map((t) => h('a.chip.chip-accent', { href: `#/search?q=${encodeURIComponent(t.toLowerCase())}` }, t)))));

    // outline: a proportional bar plus the parts
    const parts = intro.outline.map((p) => { const r = parseRef(p.range); return { ...p, r, w: r ? Math.max(1, (r.ce ?? r.c) - r.c + 1) : 1 }; });
    const bar = h('div.outline-bar', parts.map((p, i) => h('i', { title: `${p.label} · ${p.range}`, style: { '--w': p.w, '--i': i, '--k': parts.length > 1 ? 1 - i / (parts.length - 1) * 0.75 : 1 } })));
    bar.dataset.reveal='';
    left.append(h('section.card.book-card', { 'data-reveal': '' }, h('h2', 'How it’s built'), bar,
      h('div.outline', parts.map((p) => h('a', { href: p.r ? refHref(p.r) : `#/read/${book.id}/1` },
        h('small', p.r ? formatRef(p.r, { short: true }) : p.range), h('div', h('b', p.label), h('span', p.text)))))));

    left.append(h('section.card.book-card', { 'data-reveal': '' }, h('h2', 'Where it fits'), h('p.serif', intro.connects)));

    right.append(h('section.card.book-card', { 'data-reveal': '' }, h('h2', 'When and where'), h('p', intro.setting)));
    const kv = h('section.card.book-card', { 'data-reveal': '' }, h('h2', 'Key verses'));
    for (const ref of intro.keyVerses) {
      const r = parseRef(ref); if (!r) continue;
      const p = h('p.serif.skeleton', ' ');
      kv.append(h('div.key-verse', p, h('a.ref', { href: refHref(r), dataset: { ref: formatRef(r) } }, `${formatRef(r)} · ${localId()}`)));
      getPassage(r).then((vs) => { p.classList.remove('skeleton'); showVerses(p,vs,localId()); }).catch(() => { p.classList.remove('skeleton'); p.textContent = '—'; });
    }
    right.append(kv);
  }
  const chapters = h('div.chapter-grid');
  for (let c = 1; c <= n; c++) chapters.append(h(`a${isRead(b, c) ? '.read' : ''}`, { href: `#/read/${book.id}/${c}`, 'aria-label': `${book.name} ${c}` }, c));
  right.append(h('section.card.book-card', { 'data-reveal': '' }, h('h2', 'Chapters'), chapters));

  el.append(intro ? h('div.book-cols', left, right) : h('div', { style: { marginTop: '18px' } }, right));

  const prev = b > 0 ? BOOKS[b - 1] : null, nxt = b < 65 ? BOOKS[b + 1] : null;
  el.append(h('div.row', { style: { marginTop: '26px', justifyContent: 'space-between' } },
    prev ? h('a.btn.btn-ghost', { href: `#/library/${prev.id}`, html: `${icon('arrow-l')}<span>${esc(prev.name)}</span>` }) : h('span'),
    nxt ? h('a.btn.btn-ghost', { href: `#/library/${nxt.id}`, html: `<span>${esc(nxt.name)}</span>${icon('arrow-r')}` }) : h('span')));

  return { el, title: book.name };
}

export default async function view(ctx) {
  const b = ctx.params[0] ? bookIndex(ctx.params[0]) : -1;
  return b >= 0 ? bookPage(b) : shelf();
}
