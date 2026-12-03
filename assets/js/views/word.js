// Word study: one Hebrew or Greek word — meaning, how it is translated, where it appears.
import { h, esc, fmt, plural, markTerms } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, parseRef, formatRef, refHref, fromGv, strongLabel, strongLang } from '../lib/ref.js';
import { getLex, getVerseText, getOrig, localId } from '../lib/bible.js';
import { lexPos } from '../lib/morph.js';
import { onVisible, countUp } from '../lib/motion.js';
import { errorBox, copyText } from '../lib/ui.js';

const PAGE = 30;

/** Lexicon HTML → safe, linked HTML. */
function definition(e) {
  let d = (e.d || '').replace(/&lt;\/?[a-z]+&gt;/gi, ' ');
  // scripture links inside the Greek lexicon: data-ref="Jhn.13.35"
  d = d.replace(/<a data-ref="([^"]*)">([\s\S]*?)<\/a>/g, (_, r, label) => {
    const p = r.split(/[;,]/)[0].replace(/\.$/, '').split('.');
    const ref = parseRef(`${p[0]} ${p[1] || ''}${p[2] ? ':' + p[2] : ''}`);
    return ref ? `<a class="ref" data-ref="${esc(formatRef(ref))}" href="${refHref(ref)}">${label}</a>` : label;
  });
  if (/^\s*\d+[a-z]?\d*\)/.test(d)) {
    // Hebrew outline: "1) … <br>1a) … <br>1a1) …"
    return d.split(/<br\s*\/?>/).map((line) => {
      const m = /^\s*(\d+)([a-z]?)(\d*)\)\s*(.*)$/.exec(line);
      if (!m) return line.trim() ? `<div>${line}</div>` : '';
      const depth = m[3] ? 2 : m[2] ? 1 : 0;
      return `<div style="padding-left:${depth * 18}px;${depth ? '' : 'margin-top:8px'}"><b>${m[1]}${m[2]}${m[3]}</b>&ensp;${depth ? m[4] : `<b>${m[4]}</b>`}</div>`;
    }).join('');
  }
  return d;
}
const linkStrongs = (s) => esc(s).replace(/\b([HG]\d{4,5}[A-Za-z]?)\b/g, (id) => `<a href="#/word/${id}">${strongLabel(id)}</a>`);

export default async function view(ctx) {
  const id = ctx.params[0];
  let e;
  try { e = await getLex(id); } catch (err) { return { el: h('div.wrap', errorBox(err, () => location.reload())), title: 'Word study' }; }
  if (!e) {
    return { el: h('div.wrap', h('div.empty', { html: icon('search') }, h('h3', 'No such word'), h('p', `${id} isn’t in the lexicon.`), h('a.btn.btn-soft.btn-sm', { href: '#/search', style: { marginTop: '14px' } }, 'Search instead'))), title: 'Word study' };
  }
  const greek = e.id[0] === 'G';
  const accent = greek ? 'lapis' : 'gold';
  const tr = localId();

  // per-book counts
  const perBook = new Array(66).fill(0);
  for (const g of e.verses) perBook[fromGv(g).b]++;
  const booksWith = perBook.filter(Boolean).length;
  const max = Math.max(1, ...perBook);
  const range = greek ? [39, 66] : [0, 39];

  const el = h('div.wrap.word-page', { dataset: { color: accent } });
  el.append(h('nav.crumbs', h('a', { href: '#/read' }, 'Read'), h('span', { html: icon('chev-r') }), h('span', 'Word study')));

  // ---- hero
  const letters = [...(e.w || '')];
  const lemma = h(`div.word-lemma.${greek ? 'grk' : 'heb'}`, { lang: greek ? 'grc' : 'he', dir: greek ? 'ltr' : 'rtl' });
  if (greek) letters.forEach((ch, i) => lemma.append(h('span', { style: { '--i': i } }, ch === ' ' ? ' ' : ch)));
  else lemma.append(h('span', { style: { '--i': 0 } }, e.w));            // keep Hebrew joined so its vowel points sit correctly
  const pos = lexPos(e.m);
  el.append(h('section.card.word-hero', { 'data-reveal': '' },
    lemma,
    h('div.word-meta',
      h('h1', e.t || strongLabel(e.id)),
      h('p.word-gloss', e.g || ''),
      h('div.word-chips',
        h('span.chip.chip-accent', strongLabel(e.id)),
        h('span.chip', strongLang(e.id)),
        pos ? h('span.chip', pos) : null,
        h('span.chip', plural(e.n || 0, 'occurrence')),
        h('button.chip', { onclick: () => copyText(`${e.w} (${e.t}) — ${e.g} · ${strongLabel(e.id)}`), html: `${icon('copy')}<span>Copy</span>` })))));

  // ---- meaning + translations
  const def = definition(e);
  const meaning = h('section.card.word-card', { 'data-reveal': '' }, h('h2', 'Meaning'),
    def ? h('div.lex-def', { html: def }) : h('p.muted', 'This form shares its definition with the entries below.'),
    e.r ? h('p.muted', { style: { marginTop: '14px', fontSize: '14px' }, html: `This entry is ${linkStrongs(e.r)}.` }) : null,
    e.siblings?.length ? h('div.sibs', h('span.muted', { style: { fontSize: '13px', alignSelf: 'center' } }, 'Related senses:'),
      e.siblings.slice(0, 12).map((s) => h('a.chip', { href: `#/word/${s.id}` }, `${s.g || strongLabel(s.id)} · ${fmt(s.n)}`))) : null);

  const top = (e.x || []).slice(0, 8);
  const topMax = Math.max(1, ...top.map((x) => x[1]));
  const nBox = h('b', '0'), vBox = h('b', '0'), bBox = h('b', '0');
  const usage = h('section.card.word-card', { 'data-reveal': '' }, h('h2', 'How it’s translated'),
    h('div.stat-row',
      h('div.stat-box', nBox, h('span', 'times')),
      h('div.stat-box', vBox, h('span', 'verses')),
      h('div.stat-box', bBox, h('span', 'books'))),
    top.length ? h('div.gloss-list', top.map(([gl, n]) => {
      const bar = h('div.bar', h('i'));
      requestAnimationFrame(() => requestAnimationFrame(() => (bar.firstChild.style.width = `${(n / topMax) * 100}%`)));
      return h('div.gloss', h('span', gl), bar, h('small', fmt(n)));
    })) : h('p.muted', 'No tagged occurrences.'),
    h('p.muted', { style: { fontSize: '12.5px', marginTop: '14px' } }, 'Glosses are word-level tags from the STEPBible data, not any one translation.'));
  onVisible(usage, () => { countUp(nBox, e.n || 0, { dur: 1100 }); countUp(vBox, e.verses.length, { dur: 1100 }); countUp(bBox, booksWith, { dur: 900 }); });
  el.append(h('div.word-grid', meaning, usage));

  // ---- distribution
  let filter = -1, shown = 0, list = [];
  const tip = h('div.dist-tip', 'Tap a book to see only its verses.');
  const dist = h('div.dist');
  for (let b = range[0]; b < range[1]; b++) {
    const n = perBook[b];
    const bar = h(`button.dist-bar${n ? '' : '.zero'}`, { 'aria-label': `${BOOKS[b].name}: ${n}`, dataset: { b, color: SECTIONS[BOOKS[b].sec].color }, style: { '--i': b - range[0] } },
      h('i', { style: { '--h': `${Math.max(3, (n / max) * 100)}%` } }));
    dist.append(bar);
  }
  dist.addEventListener('pointerover', (ev) => {
    const bar = ev.target.closest('.dist-bar'); if (!bar) return;
    const b = +bar.dataset.b; tip.innerHTML = `<b>${esc(BOOKS[b].name)}</b> · ${plural(perBook[b], 'verse')}`;
  });
  dist.addEventListener('click', (ev) => {
    const bar = ev.target.closest('.dist-bar'); if (!bar) return;
    const b = +bar.dataset.b; if (!perBook[b]) return;
    setFilter(filter === b ? -1 : b);
  });
  onVisible(dist, () => dist.classList.add('in'), { threshold: 0.1 });
  el.append(h('section.card.word-card', { 'data-reveal': '', style: { marginTop: '18px' } },
    h('h2', `Where it appears in the ${greek ? 'New' : 'Old'} Testament`), dist, tip));

  // ---- occurrences
  const head = h('h2', { style: { fontSize: 'clamp(24px, 3vw, 32px)' } }, 'Every occurrence');
  const clear = h('button.btn.btn-soft.btn-sm', { hidden: true, onclick: () => setFilter(-1) }, 'Show all books');
  const occ = h('div.occ-list');
  const more = h('button.btn.btn-ghost', { style: { margin: '18px auto 0', display: 'flex' }, onclick: () => page() }, 'Show more');
  el.append(h('div.occ-head', head, h('div.row', h('span.muted', { style: { fontSize: '13px' } }, `Text: ${tr}`), clear)), occ, more);

  const marks = (e.n || 0) < 4000 ? (e.x || []).slice(0, 6).map((x) => x[0].replace(/[‹›[\]]/g, '').trim()).filter((s) => s.length > 2 && !/^(the|and|of|to|in)$/.test(s)) : [];
  const stem = e.id.replace(/[A-Za-z]$/, '');

  function setFilter(b) {
    filter = b;
    dist.querySelectorAll('.dist-bar').forEach((x) => x.classList.toggle('on', +x.dataset.b === b));
    clear.hidden = b < 0;
    head.textContent = b < 0 ? 'Every occurrence' : `In ${BOOKS[b].name}`;
    list = b < 0 ? e.verses : e.verses.filter((g) => fromGv(g).b === b);
    shown = 0; occ.replaceChildren(); page();
    if (b >= 0) head.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  async function page() {
    const slice = list.slice(shown, shown + PAGE);
    shown += slice.length;
    more.hidden = shown >= list.length;
    more.textContent = `Show more (${fmt(list.length - shown)} left)`;
    const rows = slice.map((g) => {
      const r = fromGv(g);
      const text = h('p', { class: 'skeleton' }, ' ');
      const form = h(`span.form.${greek ? 'grk' : 'heb'}`);
      const row = h('a.occ', { href: refHref(r) }, h('b', formatRef(r, { short: true })), text, form);
      getVerseText(g, tr).then((t) => { text.classList.remove('skeleton'); text.innerHTML = markTerms(t || '—', marks); }).catch(() => { text.classList.remove('skeleton'); text.textContent = 'Unavailable offline'; });
      getOrig(r.b, r.c, r.v).then((words) => {
        const w = words.find((x) => x[3] === e.id) || words.find((x) => (x[3] || '').replace(/[A-Za-z]$/, '') === stem);
        if (w) { form.textContent = w[0]; form.title = w[2] || ''; }
      }).catch(() => {});
      return row;
    });
    occ.append(...rows);
  }
  list = e.verses;
  if (list.length) page(); else { more.hidden = true; occ.append(h('div.empty', h('p', 'This entry has no tagged occurrences in the text.'))); }

  return { el, title: `${e.t || strongLabel(e.id)} — ${e.g}` };
}
