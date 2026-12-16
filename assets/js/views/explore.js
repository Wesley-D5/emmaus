import {studyUrl} from '../lib/study-url.js';
// Explore: a zoomable atlas of every cross-reference in the Bible.
// Whole canon → book → chapter → verse, with the map and the panel beside it always in step.
import { h, esc, fmt, plural, clamp } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, CHAPTERS, chapIndex, chapterCount, verseCount, parseRef, formatRef, refHref, fromGv, gv, spanRef, bookIndex } from '../lib/ref.js';
import { getVerseText, loadXrefBook } from '../lib/bible.js';
import { createAtlas, chapterLinks, bookLinks, pairLinks, chName, chShort, chB, bLo, OT_END } from '../lib/atlas.js';
import { refLink, toast } from '../lib/ui.js';
import { reduced } from '../lib/motion.js';

const TOURS = [
  ['isa', 53, 'The suffering servant', 'Isaiah 53, and the cross it is read beside'],
  ['gen', 1, 'In the beginning', 'Genesis 1, echoed from the Psalms to John'],
  ['psa', 22, 'The psalm at the cross', 'Psalm 22 and the four Gospels'],
  ['exo', 12, 'The night of Passover', 'Exodus 12, remembered ever after'],
  ['jer', 31, 'A new covenant', 'Jeremiah 31 and the letter to the Hebrews'],
  ['dan', 7, 'One like a son of man', 'Daniel 7 behind the Gospels and Revelation'],
  ['heb', 11, 'By faith', 'Hebrews 11 walks back through the whole story'],
  ['rev', 21, 'All things new', 'Revelation 21 gathers up the prophets’ hopes'],
];
const FILTERS = [['all', 'All', ' links'], ['cross', 'Old ↔ New', ''], ['ot', 'Old', ' Testament'], ['nt', 'New', ' Testament']];
const secColor = (b) => SECTIONS[BOOKS[b].sec].color;
const readHref = (ci) => `#/read/${BOOKS[CHAPTERS[ci].b].id}/${CHAPTERS[ci].c}`;
const verseRef = (g) => { const r = fromGv(g); return { ...r, ce: r.c, ve: r.v }; };

/** Verse-to-verse links between two chapters, most relevant first. */
async function versePairs(ciA, ciB) {
  const A = CHAPTERS[ciA], B = CHAPTERS[ciB];
  const [xa, xb] = await Promise.all([loadXrefBook(A.b), loadXrefBook(B.b)]);
  const out = new Map();
  const scan = (book, from, to, forward) => (book[from.c - 1] || []).forEach((flat, vi) => {
    for (let i = 0; i < (flat?.length || 0); i += 2) {
      const g = flat[i]; if (g < to.g || g >= to.g + to.n) continue;
      const src = from.g + vi, key = forward ? `${src}-${g}` : `${g}-${src}`, rank = i / 2, cur = out.get(key);
      if (!cur || rank < cur.rank) out.set(key, forward ? { a: src, z: g, zs: flat[i + 1], as: 0, rank } : { a: g, z: src, as: flat[i + 1], zs: 0, rank });
    }
  });
  scan(xa, A, B, true); scan(xb, B, A, false);
  return [...out.values()].sort((x, y) => x.rank - y.rank);
}

export default async function view(ctx) {
  let D = null, atlas = null, sel = null, pair = null, expanded = false, auto = false, placeholder = null, openRow = null, hintTimer = 0;
  // a phone on its side: too short for a page, so the map takes the whole screen with the details beside it
  const sideways = matchMedia('(orientation: landscape) and (max-height: 500px)');
  const filter = { mode: 'all', minW: 2 };
  const coarse = matchMedia('(pointer: coarse)').matches;
  const fromParams = (p) => { const b = p[0] ? bookIndex(p[0]) : -1; if (b < 0) return null; const c = +p[1]; return c >= 1 && c <= chapterCount(b) ? { b, c } : { b }; };

  // ---------------------------------------------------------------- shell
  const canvas = h('canvas.atlas-canvas', { tabindex: '0', role: 'img', 'aria-label': 'Zoomable map of the cross-references between every chapter of the Bible' });
  const crumbs = h('nav.atlas-crumbs', { 'aria-label': 'Where you are on the map' });
  const zoomTag = h('span.atlas-zoom', { 'aria-live': 'off' }, '1×');
  const tool = (ic, label, fn) => h('button.icon-btn', { type: 'button', 'aria-label': label, title: label, onclick: fn, html: icon(ic) });
  const expandBtn = tool('expand', 'Fill the screen', () => toggleExpand());
  const leaveBtn = h('button.icon-btn.atlas-leave', { type: 'button', 'aria-label': 'Back', title: 'Back', html: icon('chev-l'), onclick: () => { if (history.state?.i > 0) history.back(); else location.hash = '#/'; } });
  const tools = h('div.atlas-tools', zoomTag, tool('minus', 'Zoom out', () => atlas?.zoomBy(0.5)), tool('plus', 'Zoom in', () => atlas?.zoomBy(2)),
    tool('fit', 'Show the whole Bible', () => atlas?.reset()), expandBtn);
  const hintText = coarse ? 'Drag to move · pinch to zoom · tap a book, then a chapter · double-tap to dive in'
    : 'Drag to move · pinch or Ctrl + scroll to zoom · click a book, then a chapter · double-click to dive in';
  const hint = h('p.atlas-hint', hintText);
  const panel = h('div.atlas-panel-in', h('div.ap-loading', 'Drawing 42,000 threads…'));

  const search = h('input', { type: 'search', placeholder: 'Jump to… Isaiah 53, Romans, Psalm 22', 'aria-label': 'Jump to a book or chapter', list: 'atlas-books', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'go' });
  const form = h('form.field.atlas-search', { role: 'search', html: icon('search') }, search, h('datalist#atlas-books', BOOKS.map((b) => h('option', { value: b.name }))));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = search.value.trim(); if (!q) return;
    const r = parseRef(q);
    if (!r) { toast(`No book or chapter matches “${q}”`, 'alert'); return; }
    const chapter = /[a-z]\.?\s*\d/i.test(q) || chapterCount(r.b) === 1;
    search.blur(); search.value = '';
    go(chapter ? { b: r.b, c: r.c } : { b: r.b }, chapter ? 'show' : 'auto');
  });
  const seg = h('div.seg.atlas-seg', { role: 'group', 'aria-label': 'Which links to show' }, FILTERS.map(([id, label, rest]) => h(`button${id === filter.mode ? '.on' : ''}`, { type: 'button', dataset: { m: id } }, label, rest ? h('span.lg', rest) : null)));
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.m === filter.mode) return;
    filter.mode = b.dataset.m; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    atlas?.setFilter({ mode: filter.mode }); markFilter(); renderPanel(false);
  });
  const strengthOut = h('output', 'All links');
  const strength = h('input', { type: 'range', min: '2', max: '30', step: '1', value: '2', 'aria-label': 'Only show links at least this strong' });
  let strengthRaf = 0;
  strength.addEventListener('input', () => {
    filter.minW = +strength.value;
    strengthOut.textContent = filter.minW <= 2 ? 'All links' : `${filter.minW}+ shared verses`;
    atlas?.setFilter({ minW: filter.minW }); markFilter();
    cancelAnimationFrame(strengthRaf); strengthRaf = requestAnimationFrame(() => renderPanel(false));
  });

  const filterBtn = h('button.icon-btn.atlas-filter-btn', { type: 'button', 'aria-label': 'Filters', title: 'Filters', 'aria-expanded': 'false', html: icon('sliders') });
  filterBtn.addEventListener('click', () => { const on = stage.classList.toggle('filters-open'); filterBtn.setAttribute('aria-expanded', String(on)); requestAnimationFrame(() => atlas?.resize()); });
  const markFilter = () => filterBtn.classList.toggle('on', filter.mode !== 'all' || filter.minW > 2);
  const stage = h('section.card.atlas', { dataset: { color: 'gold' } },
    h('div.atlas-bar', form, filterBtn, h('div.atlas-filters', seg, h('label.atlas-strength', h('span', 'Strength'), strength, strengthOut))),
    h('div.atlas-main',
      h('div.atlas-map', h('div.atlas-head', leaveBtn, crumbs, tools), h('div.atlas-cv', canvas), hint),
      h('aside.atlas-panel', { 'aria-label': 'Details' }, panel)));
  const ranks = h('div.explore-grid');

  // ?fps in the address shows how long frames take while the map moves (for checking a slow device)
  let meter = null;
  if (/[?&]fps\b/.test(location.search)) {
    const tag = h('span.atlas-fps', '–'); let last = 0, until = 0, on = false, gaps = [];
    const tick = (t) => {
      if (last) gaps.push(t - last); last = t;
      if (t < until) return requestAnimationFrame(tick);
      on = false; last = 0;
      if (gaps.length > 5) { const s = [...gaps].sort((x, y) => x - y); tag.textContent = `${gaps.length}f · avg ${(s.reduce((p, c) => p + c, 0) / s.length).toFixed(1)} · p90 ${s[Math.floor(s.length * 0.9)].toFixed(0)} · max ${s[s.length - 1].toFixed(0)} ms`; }
      gaps = [];
    };
    meter = () => { until = performance.now() + 250; if (!on) { on = true; requestAnimationFrame(tick); } };
    canvas.after(tag);
  }

  // ---------------------------------------------------------------- navigation
  function go(t, fly, scroll) {
    atlas?.select(t, { fly });
    if (scroll && !expanded) stage.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }
  function syncUrl() {
    const hash = `#/explore${sel ? `/${BOOKS[sel.b].id}${sel.c != null ? `/${sel.c}` : ''}` : ''}`;
    if (location.hash !== hash) studyUrl(hash);
  }
  function renderCrumbs() {
    const parts = [h(`button${sel ? '' : '.on'}`, { type: 'button', onclick: () => { atlas.select(null); atlas.reset(); } }, h('span.lg', 'Whole '), 'Bible')];
    const sep = () => h('span.sep', { html: icon('chev-r') });
    if (sel) {
      parts.push(sep(), h(`button${sel.c == null && pair == null ? '.on' : ''}`, { type: 'button', onclick: () => go({ b: sel.b }, 'auto') }, BOOKS[sel.b].name));
      if (pair != null) parts.push(h('span.sep.txt', '↔'), h('button.on', { type: 'button', dataset: { color: secColor(pair) } }, BOOKS[pair].name));
      else if (sel.c != null && chapterCount(sel.b) > 1) parts.push(sep(), h('button.on', { type: 'button' }, h('span.lg', `${BOOKS[sel.b].id === 'psa' ? 'Psalm' : 'Chapter'} `), sel.c));
    }
    crumbs.replaceChildren(...parts); crumbs.scrollLeft = crumbs.scrollWidth;
  }
  function toggleExpand(force) {
    const next = force ?? !expanded;
    if (next === expanded) return;
    if (!next && sideways.matches) return;                  // on its side a phone always shows the full-screen map
    expanded = next; auto = expanded && sideways.matches;
    if (expanded) { placeholder = h('div', { style: { height: `${stage.offsetHeight}px` } }); stage.before(placeholder); document.body.append(stage); }
    else { placeholder?.replaceWith(stage); placeholder = null; }
    stage.classList.toggle('expanded', expanded); document.documentElement.classList.toggle('atlas-lock', expanded);
    expandBtn.innerHTML = icon(expanded ? 'shrink' : 'expand');
    const label = expanded ? 'Back to the page' : 'Fill the screen'; expandBtn.title = label; expandBtn.setAttribute('aria-label', label);
    requestAnimationFrame(() => atlas?.resize());
  }
  /** Turning the phone: sideways fills the screen, upright goes back to the page (unless you had filled the screen yourself). */
  function onTurn() {
    if (sideways.matches) { if (!expanded) toggleExpand(true); }
    else if (expanded && auto) { auto = false; toggleExpand(false); }
    requestAnimationFrame(() => atlas?.resize());
  }

  // ---------------------------------------------------------------- panel pieces
  const section = (title, note, ...kids) => h('section.ap-sec', h('div.ap-sec-head', h('h3', title), note ? h('small', note) : null), ...kids);
  const emptyNote = () => h('p.ap-more', 'No links pass the filters above. Try “All links” or a lower strength.');

  function pairCard(p) {
    const side = (g, span) => {
      const text = h('p.serif.skeleton', ' ');
      getVerseText(g).then((t) => { text.classList.remove('skeleton'); text.textContent = t; }).catch(() => { text.classList.remove('skeleton'); text.textContent = ''; });
      return h('div.vp-side', h('b', { html: refLink(span ? spanRef(g, span) : verseRef(g)) }), text);
    };
    return h('div.vp', side(p.a, p.as), h('span.vp-link', { html: icon('link') }), side(p.z, p.zs));
  }
  async function fillDetail(box, a, z) {
    box.replaceChildren(h('div.ap-loading', 'Finding the verses…'));
    try {
      const pairs = await versePairs(a, z), top = pairs.slice(0, 3);
      box.replaceChildren(...top.map(pairCard),
        pairs.length > top.length ? h('p.ap-more', `and ${plural(pairs.length - top.length, 'more verse link')} between these two chapters`) : null,
        pairs.length ? null : h('p.ap-more', 'These chapters are joined through longer passages rather than single verses.'),
        h('div.ap-actions', h('button.btn.btn-soft.btn-sm', { type: 'button', onclick: () => go({ b: chB[z], c: CHAPTERS[z].c }, 'show') }, `Explore ${chName(z)}`),
          h('a.btn.btn-ghost.btn-sm', { href: readHref(z) }, 'Read it')));
    } catch { box.replaceChildren(h('p.ap-more', 'These verses could not be loaded. Check your connection and try again.')); }
  }
  /** One link (chapter a ↔ chapter z). Hover lights its arc; tap opens the verses behind it. */
  function linkRow(a, z, w, max, label) {
    const detail = h('div.ap-detail', { hidden: true });
    const btn = h('button.ap-row', { type: 'button', 'aria-expanded': 'false', dataset: { color: secColor(chB[z]) } },
      h('span.ap-name', label), h('span.bar', { style: { '--p': Math.max(5, (w / max) * 100) } }, h('i')), h('small', fmt(w)), h('span.ap-chev', { html: icon('chev-d') }));
    const item = h('div.ap-item', btn, detail);
    const close = () => { detail.hidden = true; btn.setAttribute('aria-expanded', 'false'); item.classList.remove('open'); };
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !openRow) atlas.setHot(a, z); });
    btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !openRow) atlas.setHot(null); });
    btn.addEventListener('click', () => {
      if (openRow?.item === item) { close(); openRow = null; atlas.setHot(null); return; }
      openRow?.close(); openRow = { item, close };
      detail.hidden = false; btn.setAttribute('aria-expanded', 'true'); item.classList.add('open');
      atlas.setHot(a, z, true); fillDetail(detail, a, z);
    });
    return item;
  }
  function linkList(rows, first = 8) {
    const list = h('div.ap-list', rows.slice(0, first));
    if (rows.length <= first) return list;
    const more = h('button.ap-all', { type: 'button' }, `Show ${Math.min(rows.length, 40) - first} more`);
    more.onclick = () => { list.append(...rows.slice(first, 40)); more.remove(); };
    return [list, more];
  }

  function verseSection(b, c) {
    const box = h('div.vs', h('div.ap-loading', 'Loading the verses…'));
    loadXrefBook(b).then((book) => {
      const verses = book[c - 1] || [], n = verseCount(b, c);
      const counts = Array.from({ length: n }, (_, i) => (verses[i]?.length || 0) / 2), max = Math.max(1, ...counts);
      let cur = Math.max(0, counts.indexOf(max)), token = 0, down = false;
      const bars = counts.map((k) => h('i', { style: { '--h': `${Math.max(7, (k / max) * 100)}%` } }));
      const strip = h('div.vs-strip', { role: 'slider', tabindex: '0', 'aria-label': 'Verse', 'aria-valuemin': '1', 'aria-valuemax': String(n) }, bars);
      const card = h('div.vs-card');
      const show = (i) => {
        cur = clamp(i, 0, n - 1); bars.forEach((el, j) => el.classList.toggle('on', j === cur)); strip.setAttribute('aria-valuenow', String(cur + 1));
        const v = cur + 1, flat = verses[cur] || [], refs = [], mine = ++token, me = { b, c, v, ce: c, ve: v };
        for (let i2 = 0; i2 < flat.length; i2 += 2) refs.push(spanRef(flat[i2], flat[i2 + 1]));
        const text = h('p.serif', ' ');
        getVerseText(gv(b, c, v)).then((t) => { if (mine === token) text.textContent = t; }).catch(() => {});
        card.replaceChildren(
          h('div.vs-head', h('b', formatRef(me)), h('small', refs.length ? plural(refs.length, 'cross-reference') : 'No cross-references')), text,
          refs.length ? h('div.vs-refs', { html: refs.slice(0, 8).map((r) => refLink(r, esc(formatRef(r, { short: true })))).join('') + (refs.length > 8 ? `<span class="faint">+${refs.length - 8} more</span>` : '') }) : null,
          h('a.vs-open', { href: refHref(me), html: `<span>Open in the reader</span>${icon('arrow-r')}` }));
      };
      const at = (e) => { const r = strip.getBoundingClientRect(); return Math.floor(((e.clientX - r.left) / r.width) * n); };
      strip.addEventListener('pointerdown', (e) => { down = true; try { strip.setPointerCapture(e.pointerId); } catch {} show(at(e)); });
      strip.addEventListener('pointermove', (e) => { if (!down) return; const i = clamp(at(e), 0, n - 1); if (i !== cur) show(i); });
      for (const t of ['pointerup', 'pointercancel']) strip.addEventListener(t, () => { down = false; });
      strip.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); show(cur + d); });
      box.replaceChildren(strip, h('div.vs-scale', h('span', 'verse 1'), h('span', `verse ${n}`)), card);
      show(cur);
    }).catch(() => box.replaceChildren(h('p.ap-more', 'The verse data could not be loaded. Check your connection.')));
    return box;
  }

  // ---------------------------------------------------------------- panel states
  function wholePanel() {
    const surprise = () => { const top = [...D.chapW.keys()].sort((x, y) => D.chapW[y] - D.chapW[x]).slice(0, 240), ci = top[Math.floor(Math.random() * top.length)]; go({ b: chB[ci], c: CHAPTERS[ci].c }, 'whole'); };
    return [
      h('header.ap-head', h('div.kicker', 'Cross-reference atlas'), h('div.ap-title', h('h2', 'The whole Bible')),
        h('p.ap-meta', '341,421 cross-references between verses, gathered into the 42,000 strongest chapter-to-chapter threads.'),
        h('div.ap-actions', h('button.btn.btn-accent.btn-sm', { type: 'button', onclick: surprise, html: `${icon('dice')}<span>Surprise me</span>` }),
          h('button.btn.btn-soft.btn-sm', { type: 'button', onclick: () => { search.focus(); } , html: `${icon('search')}<span>Find a chapter</span>` }))),
      section('Follow a thread', null, h('div.ap-tours', TOURS.map(([id, c, title, sub]) => {
        const b = bookIndex(id);
        return h('button.ap-tour', { type: 'button', dataset: { color: secColor(b) }, onclick: () => go({ b, c }, 'whole') }, h('i'), h('span', h('b', title), h('small', sub)), h('em', { html: icon('arrow-r') }));
      }))),
      section('How to read the map', null, h('ul.ap-legend',
        h('li', h('i.lg-height'), h('span', h('b', 'Height'), ' is distance. Tall arcs cross centuries; low ones stay inside a book.')),
        h('li', h('i.lg-hue'), h('span', h('b', 'Colour'), ' follows height: gold stays close, violet spans the canon.')),
        h('li', h('i.lg-glow'), h('span', h('b', 'Brightness'), ' is strength: the more verses two chapters share, the brighter the thread.')),
        h('li', h('i.lg-bars'), h('span', h('b', 'Bars'), ' are chapters, as tall as they are long, coloured by section.')),
        coarse ? h('li', h('i.lg-touch'), h('span', h('b', 'Touch.'), ' Drag to move, pinch to zoom, tap a book and then a chapter, double-tap to dive in. Turn the phone sideways for a wider map.')) : null)),
    ];
  }
  function bookPanel(b) {
    const info = bookLinks(D, b, filter), n = chapterCount(b), lo = bLo[b];
    const maxC = Math.max(1, ...info.chap), maxP = info.partners[0]?.[1] || 1;
    return [
      h('header.ap-head', h('div.kicker', SECTIONS[BOOKS[b].sec].name), h('div.ap-title', h('h2', BOOKS[b].name)),
        h('p.ap-meta', `${plural(n, 'chapter')} · ${plural(info.total, 'link')} to ${plural(info.partners.length, 'other book')}`),
        h('div.ap-actions', h('button.btn.btn-accent.btn-sm', { type: 'button', onclick: () => atlas.frameBook(b, 0.8), html: `${icon('plus')}<span>Zoom to book</span>` }),
          h('a.btn.btn-soft.btn-sm', { href: `#/library/${BOOKS[b].id}` }, 'About'), h('a.btn.btn-ghost.btn-sm', { href: `#/read/${BOOKS[b].id}/1` }, 'Read'))),
      section(n > 1 ? 'Chapters' : 'Chapter', n > 1 ? 'Brighter means more connected' : null, h('div.ap-heat', Array.from(info.chap, (w, i) =>
        h('button', { type: 'button', style: { '--k': Math.pow(w / maxC, 0.6).toFixed(3) }, title: `${chName(lo + i)} · ${fmt(w)} links`, 'aria-label': `${chName(lo + i)}, ${fmt(w)} links`, onclick: () => go({ b, c: i + 1 }, 'show') }, i + 1)))),
      section('Reaches into', info.partners.length ? 'Tap a book to see only those links' : null, info.partners.length ? h('div.ap-list', info.partners.slice(0, 10).map(([ob, w]) =>
        h('button.ap-row', { type: 'button', dataset: { color: secColor(ob) }, onclick: () => atlas.setPair(ob) },
          h('span.ap-name', BOOKS[ob].name), h('span.bar', { style: { '--p': Math.max(5, (w / maxP) * 100) } }, h('i')), h('small', fmt(w)), h('span.ap-chev', { html: icon('chev-r') })))) : emptyNote()),
    ];
  }
  function pairPanel(b, b2) {
    const list = pairLinks(D, b, b2, filter), total = list.reduce((s, x) => s + x[2], 0), max = list[0]?.[2] || 1;
    return [
      h('header.ap-head', h('button.ap-up', { type: 'button', onclick: () => go({ b }, null), html: `${icon('chev-l')}<span>${esc(BOOKS[b].name)}</span>` }),
        h('div.ap-title', h('h2', BOOKS[b].name, h('span.faint', ' ↔ '), BOOKS[b2].name)),
        h('p.ap-meta', `${plural(total, 'link')} between these two books, across ${plural(list.length, 'pair')} of chapters`),
        h('div.ap-actions', h('button.btn.btn-soft.btn-sm', { type: 'button', onclick: () => go({ b: b2 }, 'auto') }, `Switch to ${BOOKS[b2].name}`),
          h('button.btn.btn-ghost.btn-sm', { type: 'button', onclick: () => go({ b }, null) }, 'Show all links'))),
      section('Strongest chapter pairs', list.length ? 'Tap to read the verses' : null, list.length ? linkList(list.map(([a, z, w]) => linkRow(a, z, w, max, `${chShort(a)} ↔ ${chShort(z)}`))) : emptyNote()),
    ];
  }
  function chapterPanel(b, c) {
    const ci = chapIndex(b, c), { links, total } = chapterLinks(D, ci, filter), max = links[0]?.[1] || 1;
    const step = (d) => { const j = ci + d; if (j >= 0 && j < CHAPTERS.length) go({ b: CHAPTERS[j].b, c: CHAPTERS[j].c }, 'show'); };
    const arrow = (d, label) => h('button.icon-btn', { type: 'button', 'aria-label': label, title: label, disabled: ci + d < 0 || ci + d >= CHAPTERS.length, onclick: () => step(d), html: icon(d < 0 ? 'chev-l' : 'chev-r') });
    return [
      h('header.ap-head', h('button.ap-up', { type: 'button', onclick: () => go({ b }, 'auto'), html: `${icon('chev-l')}<span>${esc(BOOKS[b].name)}</span>` }),
        h('div.ap-title', h('h2', chName(ci)), h('div.ap-step', arrow(-1, 'Previous chapter'), arrow(1, 'Next chapter'))),
        h('p.ap-meta', `${plural(verseCount(b, c), 'verse')} · ${plural(total, 'link')} to ${plural(links.length, 'chapter')}`),
        h('div.ap-actions', h('a.btn.btn-accent.btn-sm', { href: readHref(ci), html: `${icon('book')}<span>Read</span>` }),
          h('button.btn.btn-soft.btn-sm', { type: 'button', onclick: () => atlas.frameChapter(ci, 28), html: `${icon('plus')}<span>Zoom in</span>` }))),
      section('Strongest links', links.length ? 'Tap to read the verses' : null, links.length ? linkList(links.map(([o, w]) => linkRow(ci, o, w, max, chName(o)))) : emptyNote()),
      section('Verse by verse', 'Drag across the bars', verseSection(b, c)),
    ];
  }
  function renderPanel(animate = true) {
    if (!D) return;
    openRow = null;
    const kids = !sel ? wholePanel() : pair != null ? pairPanel(sel.b, pair) : sel.c != null ? chapterPanel(sel.b, sel.c) : bookPanel(sel.b);
    panel.replaceChildren(...kids.flat());
    panel.parentElement.scrollTop = 0; panel.scrollTop = 0;
    // on a phone the map stays pinned while the page scrolls under it: start each new panel at its top
    const map = stage.querySelector('.atlas-map'), main = stage.querySelector('.atlas-main');
    if (!expanded && getComputedStyle(map).position === 'sticky') {
      const pin = parseFloat(getComputedStyle(map).top) || 0, gap = main.getBoundingClientRect().top - pin;
      if (gap < -1) window.scrollBy(0, gap);
    }
    if (animate && !reduced()) panel.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  // ---------------------------------------------------------------- lists under the map
  function renderRanks() {
    const hubs = [...D.chapW.keys()].sort((x, y) => D.chapW[y] - D.chapW[x]).slice(0, 8);
    const cross = [], twins = [];
    for (let i = 0; i < D.M && (cross.length < 8 || twins.length < 8); i++) {
      const a = D.A[i], z = D.Z[i], row = [a, z, D.Wt[i]];
      if (a < OT_END && z >= OT_END && cross.length < 8) cross.push(row);
      if (chB[a] !== chB[z] && twins.length < 8) twins.push(row);
    }
    const one = (ci, w, i) => h('button', { type: 'button', onclick: () => go({ b: chB[ci], c: CHAPTERS[ci].c }, 'whole', true) }, h('i', i + 1), h('span', chName(ci)), h('small', fmt(w)));
    const two = ([a, z, w], i) => h('button', { type: 'button', onclick: () => { go({ b: chB[a], c: CHAPTERS[a].c }, 'whole', true); atlas.setHot(a, z); } },
      h('i', i + 1), h('span', chShort(a), h('span.faint', ' ↔ '), chShort(z)), h('small', fmt(w)));
    const card = (title, text, rows) => h('section.card.explore-card', h('h2', title), h('p', text), h('div.rank', rows));
    ranks.replaceChildren(
      card('The great hubs', 'Chapters the rest of Scripture keeps returning to.', hubs.map((ci, i) => one(ci, D.chapW[ci], i))),
      card('Old meets New', 'The strongest bridges between the two Testaments.', cross.map(two)),
      card('Twin passages', 'Chapters in different books that tell the same story.', twins.map(two)));
  }

  const el = h('div.wrap.explore-page',
    h('header.page-head', h('div.kicker', 'Explore'), h('h1', 'Scripture, talking to itself.'),
      h('p', 'Every chapter of the Bible sits on one line. Each arc joins two chapters that quote, echo or explain one another. Zoom in until you are reading the verses.')),
    stage, ranks);

  return {
    el, title: 'Explore',
    mounted() {
      renderCrumbs();
      atlas = createAtlas(canvas, {
        wheelZoom: () => expanded,
        gl: !/[?&]atlas=2d\b/.test(location.search),             // ?atlas=2d draws without the graphics chip, for comparing
        onSelect: (s, p) => { sel = s; pair = p; stage.dataset.color = s ? secColor(s.b) : 'gold'; renderCrumbs(); renderPanel(); syncUrl(); },
        onHover: (t) => { canvas.style.cursor = t ? 'pointer' : ''; },
        onView: ({ zoom }) => { zoomTag.textContent = `${zoom < 10 ? (Math.round(zoom * 10) / 10) : Math.round(zoom)}×`; meter?.(); },
        onHint: () => {
          if (coarse) return;
          hint.classList.add('flash'); clearTimeout(hintTimer); hintTimer = setTimeout(() => hint.classList.remove('flash'), 1600);
        },
      });
      sideways.addEventListener('change', onTurn); if (sideways.matches) onTurn();
      atlas.ready.then((data) => {
        D = data; renderPanel(); renderRanks();
        const first = fromParams(ctx.params);
        if (first) atlas.select(first, { fly: first.c != null ? null : 'auto' });
      }).catch(() => panel.replaceChildren(h('p.ap-more', 'The map could not be loaded. Check your connection and reload.')));
    },
    update(next) {
      const t = fromParams(next.params);
      if (atlas && D) atlas.select(t, { fly: t && t.c == null ? 'auto' : 'show' });
    },
    key(e) {
      if (e.key !== 'Escape') return;
      if (expanded && !sideways.matches) toggleExpand(false); else if (sel) { atlas.select(null); }
    },
    destroy() {
      clearTimeout(hintTimer); cancelAnimationFrame(strengthRaf); sideways.removeEventListener('change', onTurn);
      if (expanded) { stage.remove(); document.documentElement.classList.remove('atlas-lock'); }
      atlas?.destroy();
    },
  };
}
