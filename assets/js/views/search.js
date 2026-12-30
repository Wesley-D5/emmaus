import {arabicText} from '../lib/arabic-key.js';
import {arabicPassages} from '../lib/arabic-passages.js';
import {verseId} from '../lib/passage-text.js';
import {studyUrl} from '../lib/study-url.js';
// Search: every verse of a translation, plus Hebrew/Greek words by meaning, sound or Strong's number.
import { h, esc, fmt, plural, markTerms, debounce } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, parseRef, formatRef, refHref, fromGv, strongLabel } from '../lib/ref.js';
import { search, loadCorpus, searchLexicon, localTranslations, localId } from '../lib/bible.js';
import { loading, errorBox } from '../lib/ui.js';

const PAGE = 40;
const IDEAS = ['steadfast love', '"kingdom of God"', 'shepherd', '"fear not"', 'light -darkness', 'covenant', 'wilderness', 'shalom', 'agape', 'H2617', 'redeem*', 'John 3:16'];
const SCOPES = [['all', 'Whole Bible'], ['ot', 'Old Testament'], ['nt', 'New Testament'], ...Object.entries(SECTIONS).map(([k, s]) => [k, s.name])];

export default async function view(ctx) {
  let q = ctx.query.get('q') || '';
  let tr = localId(ctx.query.get('tr') || undefined);
  let scope = 'all', mode = 'all', bookFilter = -1, run = 0, result = null, shown = 0, text = null;

  const input = h('input', { type: 'search', placeholder: 'Search Scripture, Hebrew, Greek or Arabic…', value: q, autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Search the Bible' });
  const trSel = h('select', { 'aria-label': 'Translation' }, localTranslations().map((t) => h('option', { value: t.id, selected: t.id === tr }, t.id)));
  const scopeSel = h('select', { 'aria-label': 'Where to search' }, SCOPES.map(([v, n]) => h('option', { value: v }, n)));
  const modeSeg = h('div.seg', h('button.on', { dataset: { m: 'all' } }, 'All words'), h('button', { dataset: { m: 'any' } }, 'Any word'));
  const out = h('div.search-out');

  const lexLink=h('a.btn.btn-soft',{href:'#/words'},h('i',{html:icon('lang')}),'Word study');
  const updateLex=()=>lexLink.href='#/words'+(q.trim()?'?q='+encodeURIComponent(q.trim()):'');
  updateLex();
  const el = h('div.wrap.search-page',
    h('header.page-head.lx-line', h('h1', 'Search the Bible'),lexLink),
    h('div.search-box', h('label.field', { html: icon('search') }, input)),
    h('div.search-opts', trSel, scopeSel, modeSeg,
      h('span.muted', { style: { fontSize: '12.5px', marginLeft: 'auto' } }, 'Tips: "exact phrase" · prefix* · -exclude')),
    out);

  const go = debounce(() => {
    const next = `#/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`;
    if (location.hash !== next) studyUrl(next);
    runSearch();
  }, 220);
  input.addEventListener('input', () => { q = input.value; updateLex(); bookFilter = -1; go(); });
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const r = parseRef(q);
    if (r) location.hash = refHref(r);
  });
  trSel.addEventListener('change', () => { tr = trSel.value; runSearch(); });
  scopeSel.addEventListener('change', () => { scope = scopeSel.value; bookFilter = -1; runSearch(); });
  modeSeg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    mode = b.dataset.m; modeSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); runSearch();
  });

  function ideas() {
    out.replaceChildren(h('div', { 'data-reveal': '' },
      h('p.muted', { style: { marginBottom: '12px' } }, 'Try one of these:'),
      h('div.suggest', IDEAS.map((s) => h('button.chip', { onclick: () => { input.value = q = s; go(); input.focus(); } }, s)))));
    requestAnimationFrame(() => out.firstChild?.classList.add('in'));
  }

  async function runSearch() {
    const mine = ++run;
    const query = q.trim();
    const arabic=arabicText(query);
    modeSeg.hidden=arabic;
    el.classList.toggle('search-arabic',arabic);
    input.dir=arabic?'rtl':'auto';
    input.placeholder=arabic?'Arabic word or expression':'Search Scripture, Hebrew, Greek or Arabic…';
    if(arabic){
      result=null;
      out.replaceChildren(arabicPassages(query,tr,scope));
      return;
    }
    if (!query) { result = null; ideas(); return; }
    const top = h('div');
    const ref = parseRef(query);
    if (ref) {
      top.append(h('a.card.card-hover.cont-card', { href: refHref(ref), dataset: { color: SECTIONS[BOOKS[ref.b].sec].color }, style: { marginBottom: '18px' } },
        h('div.cont-ic', { html: icon('book') }), h('div', h('small', 'Go to passage'), h('b', formatRef(ref))), h('span.cont-go', { html: icon('arrow-r') })));
    }
    const words = await searchLexicon(query, 6).catch(() => []);
    if (mine !== run) return;
    if (words.length) {
      top.append(h('div.word-hits', words.map((w) => h('a.word-hit', { href: `#/word/${w.id}` },
        h(`span.o.${w.id[0] === 'G' ? 'grk' : 'heb'}`, w.w),
        h('div', h('em', w.t), h('small', `${w.g} · ${strongLabel(w.id)} · ${fmt(w.n)}×`))))));
    }
    const body = h('div', loading(`Searching ${tr}…`));
    out.replaceChildren(top, body);
    try {
      [result, { text }] = await Promise.all([search(query, { tr, scope, mode }), loadCorpus(tr)]);
    } catch (e) { if (mine === run) body.replaceChildren(errorBox(e, runSearch)); return; }
    if (mine !== run) return;
    renderResults(body);
  }

  function renderResults(body) {
    const { hits, perBook, terms } = result;
    const marks = terms.filter((t) => !t.neg).map((t) => t.raw);
    if (!hits.length) {
      body.replaceChildren(h('div.empty', { html: icon('search') }, h('h3', 'No verses match'), h('p', mode === 'all' && marks.length > 1 ? 'Try “Any word”, or fewer words.' : 'Check the spelling, or try another translation.')));
      return;
    }
    const max = Math.max(...perBook);
    const hist = h('div.search-hist', { role: 'group', 'aria-label': 'Results by book' });
    perBook.forEach((n, b) => hist.append(h(`button${n ? '' : '.zero'}${b === bookFilter ? '.on' : ''}`, { title: `${BOOKS[b].name}: ${n}`, 'aria-label': `${BOOKS[b].name}: ${n}`, dataset: { b, color: SECTIONS[BOOKS[b].sec].color } },
      h('i', { style: { '--h': `${n ? Math.max(6, (n / max) * 100) : 3}%`, '--i': b } }))));
    hist.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !perBook[+b.dataset.b]) return;
      bookFilter = bookFilter === +b.dataset.b ? -1 : +b.dataset.b; renderResults(body);
    });
    const list = bookFilter < 0 ? hits : hits.filter((g) => fromGv(g).b === bookFilter);
    const meta = h('div.search-meta',
      h('span', { html: `<b>${fmt(list.length)}</b> ${list.length === 1 ? 'verse' : 'verses'}${bookFilter >= 0 ? ` in <b>${esc(BOOKS[bookFilter].name)}</b>` : ` in ${plural(perBook.filter(Boolean).length, 'book')}`} · ${esc(tr)}` }),
      bookFilter >= 0 ? h('button.chip', { onclick: () => { bookFilter = -1; renderResults(body); } }, 'Show all books') : h('span', 'Tap a bar to filter by book'));
    const results = h('div.results');
    const more = h('button.btn.btn-ghost', { style: { margin: '18px auto 0', display: 'flex' } }, 'Show more');
    shown = 0;
    const page = () => {
      const slice = list.slice(shown, shown + PAGE); shown += slice.length;
      results.append(...slice.map((g) => {
        const r = fromGv(g);
        return h('a.result', { href: refHref(r), dataset: { color: SECTIONS[BOOKS[r.b].sec].color } }, h('b', formatRef(r)), h('p', { 'data-scripture':verseId(r,tr),html: markTerms(text[g], marks) }));
      }));
      more.hidden = shown >= list.length;
      more.textContent = `Show more (${fmt(list.length - shown)} left)`;
    };
    more.onclick = page; page();
    body.replaceChildren(hist, meta, results, more);
  }

  return {
    el, title: q ? `“${q}” — Search` : 'Search',
    mounted() { runSearch(); if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); },
    update(c) {
      const nq = c.query.get('q') || '';
      if (nq !== q.trim()) { q = nq; input.value = nq; bookFilter = -1; runSearch(); }
    },
    destroy() { run++; },
  };
}
