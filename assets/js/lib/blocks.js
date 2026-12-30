import {activities} from './activities.js';
// Course blocks: each lesson is a list of blocks, and each block type is an interactive component.
import { h, esc, fmt, $ } from './dom.js';
import { icon } from './icons.js';
import { BOOKS, SECTIONS, parseRef, formatRef, refHref, gv, verseCount, strongLabel, TOTAL_VERSES, fromGv } from './ref.js';
import { getPassage, getLex } from './bible.js';
import { lexPos } from './morph.js';
import { rich } from './ui.js';
import { onVisible, countUp, splitWords, burstFrom, reduced } from './motion.js';
import { mountScene } from './scenes.js';
import { state, setReflection, saveQuiz } from './store.js';

const TR = 'BSB';                                   // course phrases are checked against this translation
const LINK_COLORS = ['gold', 'teal', 'rose', 'lapis', 'violet', 'ember', 'olive', 'sky', 'coral', 'magenta'];
const NS = 'http://www.w3.org/2000/svg';
const R = (html) => rich(html || '');                    // fields that hold HTML
const T = (text) => rich(esc(text || ''));                // plain-text fields (tokens still work)
const refA = (ref, label) => {
  const r = parseRef(ref);
  return r ? h('a.ref', { href: refHref(r), dataset: { ref: formatRef(r) } }, label || formatRef(r, { short: true })) : null;
};
const head = (kicker, b, extra) => h('header.blk-head',
  h('div.blk-kicker', { html: `${icon(extra?.icon || 'sparkle')}<span>${esc(kicker)}</span>` }),
  b.title ? h('h3', b.title) : null,
  b.ref && !extra?.noRef ? h('div.blk-ref', refA(b.ref, formatRef(b.ref))) : null,
  b.intro ? h('p.blk-intro', { html: T(b.intro) }) : null);

/** First and last verse index of a reference. */
function span(r) {
  const a = gv(r.b, r.c, r.v || 1);
  const z = gv(r.b, r.ce ?? r.c, r.ve ?? (r.v != null && (r.ce ?? r.c) === r.c ? r.v : verseCount(r.b, r.ce ?? r.c)));
  return [a, Math.max(a, z)];
}

/**
 * Passage HTML with phrases wrapped in <mark data-k="n">. Phrases may cross verse boundaries.
 * classOf(k) picks the mark class; numbers adds verse numbers.
 */
function passageHTML(verses, phrases = [], { numbers = true, cls = 'hl', colors = false, first = false, selectBook = null } = {}) {
  let full = ''; const starts = [];
  verses.forEach((v, i) => { if (i) full += ' '; starts.push(full.length); full += v.text; });
  const low = full.toLowerCase();
  const ranges = [];
  phrases.forEach((p, k) => {
    if (!p) return;
    const lp = String(p).toLowerCase(); let from = 0, idx;
    while ((idx = low.indexOf(lp, from)) >= 0) { ranges.push([idx, idx + lp.length, k]); from = idx + lp.length; if (first) break; }
  });
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const keep = []; let end = -1;
  for (const r of ranges) if (r[0] >= end) { keep.push(r); end = r[1]; }
  const cuts = new Set([0, full.length, ...starts]);
  for (const r of keep) { cuts.add(r[0]); cuts.add(r[1]); }
  const pts = [...cuts].sort((a, b) => a - b);
  let html = '', n = 0;
  const multiChapter = verses.length && verses[0].c !== verses[verses.length - 1].c;
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const vi = starts.indexOf(p);
    if(selectBook!=null&&vi>0)html+='</span>';
    if (numbers && vi >= 0 && verses.length > 1) html += `<sup>${multiChapter ? `${verses[vi].c}:` : ''}${verses[vi].v}</sup>`;
    if(selectBook!=null&&vi>=0)html+='<span data-scripture="'+selectBook+'.'+verses[vi].c+'.'+verses[vi].v+'.'+TR+'">';
    const seg = esc(full.slice(p, q));
    const r = keep.find((x) => x[0] <= p && x[1] >= q);
    html += r ? `<mark class="${cls}" data-k="${r[2]}"${colors ? ` data-color="${LINK_COLORS[r[2] % LINK_COLORS.length]}"` : ''} style="--n:${n++}">${seg}</mark>` : seg;
  }
  return html+(selectBook!=null&&verses.length?'</span>':'');
}

/**
 * Draw SVG connectors between pairs of elements inside `host` (position: relative).
 * pairs(): [{ a, b, k }]. mode: 'auto' (side by side or stacked) | 'bracket' (left-hand brackets).
 */
function connectors(host, pairs, mode = 'auto') {
  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('links-svg'); svg.setAttribute('aria-hidden', 'true');
  host.prepend(svg);
  const draw = () => {
    const box = host.getBoundingClientRect();
    if (!box.width) return;
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    svg.replaceChildren();
    pairs().forEach(({ a, b, k }, i) => {
      if (!a || !b) return;
      const ra = [...a.getClientRects()], rb = [...b.getClientRects()];
      if (!ra.length || !rb.length) return;
      const A = ra[ra.length - 1], B = rb[0];
      let d;
      if (mode === 'bracket') {
        const x1 = A.left - box.left, y1 = A.top + A.height / 2 - box.top, x2 = B.left - box.left, y2 = B.top + B.height / 2 - box.top;
        const x = Math.min(x1, x2) - 12;
        d = `M${x1} ${y1} H${x + 8} Q${x} ${y1} ${x} ${y1 + 8} V${y2 - 8} Q${x} ${y2} ${x + 8} ${y2} H${x2}`;
      } else if (B.left > A.right + 20) {                      // side by side
        const x1 = A.right - box.left + 3, y1 = A.top + A.height / 2 - box.top, x2 = B.left - box.left - 3, y2 = B.top + B.height / 2 - box.top;
        const m = (x2 - x1) * 0.5;
        d = `M${x1} ${y1} C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`;
      } else {                                                // stacked
        const x1 = A.left + A.width / 2 - box.left, y1 = A.bottom - box.top + 2, x2 = B.left + B.width / 2 - box.left, y2 = B.top - box.top - 2;
        const m = Math.max(10, (y2 - y1) * 0.5);
        d = `M${x1} ${y1} C${x1} ${y1 + m} ${x2} ${y2 - m} ${x2} ${y2}`;
      }
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('pathLength', '1'); p.dataset.k = k;
      p.dataset.color = LINK_COLORS[k % LINK_COLORS.length]; p.style.setProperty('--n', i);
      svg.append(p);
    });
  };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => requestAnimationFrame(draw)) : null;
  ro?.observe(host);
  document.fonts?.ready?.then(draw);
  return { draw, destroy: () => ro?.disconnect() };
}
/** Hovering or tapping anything with data-k lights up everything with the same k inside root. */
function linkHover(root, onPick) {
  let sticky = null;
  const set = (k) => {
    root.classList.toggle('focus', k != null);
    root.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', k != null && x.dataset.k === String(k)));
    onPick?.(k);
  };
  root.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const t = e.target.closest('[data-k]'); if (t && root.contains(t)) set(t.dataset.k); });
  root.addEventListener('pointerleave', () => set(sticky));
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-k]'); if (!t || !root.contains(t) || t.closest('a')) return;
    sticky = sticky === t.dataset.k ? null : t.dataset.k; set(sticky);
  });
  return set;
}

// ============================================================================ renderers
const B = { ...activities };

B.text = (b) => h('div.prose', { html: R(b.html) });

B.heading = (b) => {
  const t = splitWords(h('h2', b.title));
  return h('div.b-heading', b.kicker ? h('div.kicker', b.kicker) : null, t, h('i.rule'));
};

B.scripture = (b, env) => {
  const r = parseRef(b.ref);
  const body = h('div.scr-text', h('span.skeleton', ' '.repeat(60)));
  const el = h('figure.b-scripture.card',
    h('div.scr-head', h('span', { html: icon('book') }), refA(b.ref, r ? formatRef(r) : b.ref), h('span.spacer'), h('small', TR)),
    body, b.caption ? h('figcaption', { html: R(b.caption) }) : null);
  if (r) getPassage(r, TR).then((vs) => {
    body.innerHTML = passageHTML(vs, b.highlight || [],{selectBook:r.b});
    env.visible(el, () => el.classList.add('lit'));
  }).catch(() => { body.textContent = 'This passage needs a connection the first time it is opened.'; });
  return el;
};

const TONES = { insight: ['bulb', 'gold', 'Insight'], context: ['clock', 'lapis', 'Background'], question: ['question', 'violet', 'Think about it'], caution: ['alert', 'ember', 'Careful'], key: ['key', 'teal', 'Key idea'] };
B.callout = (b) => {
  const [ic, color, label] = TONES[b.tone] || TONES.insight;
  return h('aside.b-callout', { dataset: { color } }, h('div.co-ic', { html: icon(ic) }),
    h('div', h('div.co-label', label), b.title ? h('h4', b.title) : null, h('div.prose', { html: R(b.html) })));
};

B.word = (b, env) => {
  const greek = b.strong[0] === 'G';
  const lemma = h(`div.w-lemma.${greek ? 'grk' : 'heb'}`, '…');
  const tl = h('div.w-tl'), gloss = h('div.w-gloss'), meta = h('div.w-meta'), dist = h('div.w-dist');
  const el = h('section.b-word.card', { dataset: { color: greek ? 'lapis' : 'gold' } },
    h('div.w-top', lemma, h('div.w-info', h('div.blk-kicker', { html: `${icon('lang')}<span>${greek ? 'Greek' : 'Hebrew'} word</span>` }), tl, gloss, meta)),
    dist, b.note ? h('div.prose', { html: R(b.note) }) : null,
    h('a.w-open', { href: `#/word/${b.strong}`, html: `<span>Open the full word study</span>${icon('arrow-r')}` }));
  getLex(b.strong).then((e) => {
    if (!e) { lemma.textContent = strongLabel(b.strong); return; }
    lemma.textContent = e.w; tl.textContent = e.t; gloss.textContent = e.g;
    const count = h('b', '0');
    meta.append(h('span.chip.chip-accent', strongLabel(e.id)), lexPos(e.m) ? h('span.chip', lexPos(e.m)) : null, h('span.chip', count, ' times in the ', greek ? 'NT' : 'OT'));
    const [from, to] = greek ? [39, 66] : [0, 39];
    const per = new Array(66).fill(0); for (const g of e.verses) per[fromGv(g).b]++;
    const max = Math.max(1, ...per.slice(from, to));
    for (let i = from; i < to; i++) dist.append(h(`i${per[i] ? '' : '.z'}`, { title: `${BOOKS[i].name}: ${per[i]}`, style: { '--h': `${per[i] ? Math.max(8, (per[i] / max) * 100) : 4}%`, '--n': i - from } }));
    env.visible(el, () => { el.classList.add('lit'); countUp(count, e.n || 0, { dur: 1200 }); });
  }).catch(() => { lemma.textContent = strongLabel(b.strong); });
  return el;
};

B.chiasm = (b, env) => {
  const base = (l) => String(l).replace(/[′'’`*]/g, '').trim();
  const order = []; b.lines.forEach((l) => { if (!order.includes(base(l.label))) order.push(base(l.label)); });
  const rows = b.lines.map((l) => {
    const d = order.indexOf(base(l.label));
    return h(`div.ch-line${l.center ? '.center' : ''}`, { dataset: { k: d, color: LINK_COLORS[d % LINK_COLORS.length] }, style: { '--d': d }, tabindex: 0 },
      h('span.ch-label', l.label), h('span.ch-text', { html: T(l.text) }), l.ref ? refA(l.ref) : null);
  });
  const body = h('div.ch-body', rows);
  const el = h('section.b-chiasm', head('Mirror structure', b, { icon: 'layers' }), body, b.note ? h('div.prose.blk-note', { html: R(b.note) }) : null);
  const con = connectors(body, () => order.map((_, k) => { const m = rows.filter((x) => x.dataset.k === String(k)); return m.length === 2 ? { a: m[0], b: m[1], k } : null; }).filter(Boolean), 'bracket');
  env.cleanup(con.destroy);
  const set = linkHover(body);
  env.visible(el, () => {
    con.draw(); body.classList.add('linked');
    if (reduced()) return;
    order.forEach((_, k) => setTimeout(() => { if (el.isConnected && !body.matches(':hover')) set(k); }, 500 + k * 620));
    setTimeout(() => { if (el.isConnected && !body.matches(':hover')) set(null); }, 500 + order.length * 620 + 900);
  });
  return el;
};

const KINDS = { echo: ['=', 'Echo', 'The second line says it again, differently.'], contrast: ['≠', 'Contrast', 'The second line sets an opposite beside it.'], build: ['+', 'Build', 'The second line adds something new.'], intensify: ['↑', 'Intensify', 'The second line turns it up.'] };
B.parallel = (b, env) => {
  const el = h('section.b-parallel', head('Parallel lines', b, { icon: 'quill' }));
  b.lines.forEach((line) => {
    const links = line.links || [];
    const a = h('p.par-a', { html: passageHTML([{ text: line.a }], links.map((l) => (Array.isArray(l) ? l[0] : l.a)), { numbers: false, cls: 'lk', colors: true, first: true }) });
    const z = h('p.par-b', { html: passageHTML([{ text: line.b }], links.map((l) => (Array.isArray(l) ? l[1] : l.b)), { numbers: false, cls: 'lk', colors: true, first: true }) });
    const [sym, name, tip] = KINDS[line.kind] || KINDS.echo;
    const pair = h('div.par-pair.card', a, z, h('div.par-foot', h('span.par-kind', { title: tip }, h('b', sym), name), line.note ? h('span.par-note', { html: T(line.note) }) : null));
    const con = connectors(pair, () => links.map((_, k) => ({ a: a.querySelector(`[data-k="${k}"]`), b: z.querySelector(`[data-k="${k}"]`), k })));
    env.cleanup(con.destroy); linkHover(pair);
    env.visible(pair, () => { con.draw(); pair.classList.add('linked'); });
    el.append(pair);
  });
  return el;
};

B.timeline = (b, env) => {
  const track = h('div.tl-track', b.events.map((e, i) => h('article.tl-ev', { style: { '--n': i } },
    h('div.tl-date', e.date), h('i.tl-dot'), h('h4', e.title), e.text ? h('p', { html: T(e.text) }) : null, e.ref ? refA(e.ref) : null)));
  const fill = h('i');
  const prev = h('button.tl-nav', { 'aria-label': 'Earlier', html: icon('chev-l') }), next = h('button.tl-nav', { 'aria-label': 'Later', html: icon('chev-r') });
  const step = (dir) => track.scrollBy({ left: dir * Math.max(260, track.clientWidth * 0.7), behavior: reduced() ? 'auto' : 'smooth' });
  prev.onclick = () => step(-1); next.onclick = () => step(1);
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    fill.style.width = `${max > 0 ? Math.max(6, (track.scrollLeft / max) * 100) : 100}%`;
    prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft > max - 8;
  };
  track.addEventListener('scroll', sync, { passive: true });
  const el = h('section.b-timeline', head('Timeline', b, { icon: 'clock' }), h('div.tl-wrap', track), h('div.tl-foot', prev, h('div.tl-bar', fill), next));
  env.visible(el, () => { el.classList.add('lit'); sync(); });
  return el;
};

B.thread = (b, env) => {
  const stops = b.stops.map((s) => { const r = parseRef(s.ref); return { ...s, r, g: r ? gv(r.b, r.c, r.v || 1) : 0 }; });
  const pos = (g) => (g / TOTAL_VERSES) * 100;
  const bar = h('div.th-bar', BOOKS.map((bk, i) => h('i', { title: bk.name, dataset: { color: SECTIONS[bk.sec].color }, style: { '--w': bk.v.reduce((a, n) => a + n, 0) } })));
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 1000 120'); svg.setAttribute('preserveAspectRatio', 'none'); svg.classList.add('th-arcs');
  stops.slice(1).forEach((s, i) => {
    const x1 = pos(stops[i].g) * 10, x2 = pos(s.g) * 10, rx = Math.abs(x2 - x1) / 2;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${x1} 120 A${Math.max(rx, 0.5)} ${Math.min(112, 18 + rx * 0.5)} 0 0 1 ${x2} 120`);
    p.setAttribute('pathLength', '1'); p.setAttribute('vector-effect', 'non-scaling-stroke'); p.style.setProperty('--n', i);
    svg.append(p);
  });
  const dots = stops.map((s, i) => h('button.th-dot', { style: { left: `${pos(s.g)}%`, '--n': i }, 'aria-label': `${i + 1}. ${s.title}`, onclick: () => pick(i) }, i + 1));
  const pills = h('div.th-pills', stops.map((s, i) => h('button', { onclick: () => pick(i) }, h('b', i + 1), s.title)));
  const card = h('div.th-card.card');
  let cur = -1;
  function pick(i) {
    cur = (i + stops.length) % stops.length;
    const s = stops[cur];
    dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.classList.toggle('past', k < cur); });
    [...pills.children].forEach((p, k) => p.classList.toggle('on', k === cur));
    [...svg.children].forEach((p, k) => p.classList.toggle('on', k < cur));
    const verse = h('blockquote.th-verse.skeleton', ' ');
    card.replaceChildren(
      h('div.th-step', `${cur + 1} / ${stops.length}`, h('span', { dataset: { color: s.r ? SECTIONS[BOOKS[s.r.b].sec].color : 'gold' } }, s.r ? BOOKS[s.r.b].name : '')),
      h('h4', s.title), verse, h('p', { html: T(s.text) }),
      h('div.th-foot', refA(s.ref, s.r ? `Open ${formatRef(s.r)}` : s.ref), h('span.spacer'),
        h('button.btn.btn-soft.btn-sm', { onclick: () => pick(cur - 1), 'aria-label': 'Previous stop', html: icon('arrow-l') }),
        h('button.btn.btn-soft.btn-sm', { onclick: () => pick(cur + 1), html: `<span>Next</span>${icon('arrow-r')}` })));
    card.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: reduced() ? 1 : 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    card.dispatchEvent(new CustomEvent('emmaus:content', { bubbles: true }));
    if (s.r) getPassage(s.r, TR).then((vs) => { verse.classList.remove('skeleton'); const short = vs.slice(0, 3); verse.innerHTML = passageHTML(short, [], { numbers: false, selectBook: short[0]?.b }) + (vs.length > 3 ? ' …' : ''); }).catch(() => verse.remove());
    else verse.remove();
  }
  const el = h('section.b-thread', head('Trace the thread', b, { icon: 'path' }),
    h('div.th-map', svg, bar, dots, h('div.th-ends', h('span', 'Genesis'), h('span', 'Revelation'))), pills, card);
  pick(0);
  env.visible(el, () => el.classList.add('lit'));
  return el;
};

B.compare = (b, env) => {
  const links = b.links || [];
  const side = (s, which) => {
    const body = h('div.cmp-text', h('span.skeleton', ' '.repeat(40)));
    const r = parseRef(s.ref);
    const col = h('div.cmp-side.card', h('div.cmp-label', s.label || ''), body, h('div.cmp-ref', refA(s.ref, r ? formatRef(r) : s.ref)));
    const done = r ? getPassage(r, TR).then((vs) => { body.innerHTML = passageHTML(vs, links.map((l) => l[which]), { cls: 'lk', colors: true, selectBook:r.b }); }).catch(() => { body.textContent = '—'; }) : Promise.resolve();
    return [col, body, done];
  };
  const [L, lb, ld] = side(b.left, 'a'), [Rr, rb, rd] = side(b.right, 'b');
  const cols = h('div.cmp-cols', L, Rr);
  const notes = h('div.cmp-notes', links.map((l, k) => h('button.cmp-note', { dataset: { k, color: LINK_COLORS[k % LINK_COLORS.length] } },
    h('i'), h('span', h('b', `“${l.a}”`), ' ↔ ', h('b', `“${l.b}”`), l.note ? h('em', { html: ` — ${T(l.note)}` }) : null))));
  const stage = h('div.cmp-stage', cols, notes);
  const el = h('section.b-compare', head('Side by side', b, { icon: 'columns', noRef: true }), stage, b.note ? h('div.prose.blk-note', { html: R(b.note) }) : null);
  const con = connectors(cols, () => links.map((_, k) => ({ a: lb.querySelector(`[data-k="${k}"]`), b: rb.querySelector(`[data-k="${k}"]`), k })));
  env.cleanup(con.destroy); linkHover(stage);
  Promise.all([ld, rd]).then(() => env.visible(el, () => { con.draw(); cols.classList.add('linked'); el.classList.add('lit'); }));
  return el;
};

B.pairs = (b, env) => {
  const cell = (c, side) => h(`div.pr-cell.card.${side}`, h('h4', c.title), c.text ? h('p', { html: T(c.text) }) : null, c.ref ? refA(c.ref) : null);
  const el = h('section.b-pairs', head('Matching pairs', b, { icon: 'columns' }),
    h('div.pr-heads', h('span', b.leftHead), h('span', b.rightHead)),
    b.rows.map((r, i) => h('div.pr-row', { style: { '--n': i } }, cell(r.left, 'l'), h('i.pr-join', { html: icon('link') }), cell(r.right, 'r'),
      r.link ? h('p.pr-link', { html: T(r.link) }) : null)),
    b.note ? h('div.prose.blk-note', { html: R(b.note) }) : null);
  el.querySelectorAll('.pr-row').forEach((row) => env.visible(row, () => row.classList.add('lit'), 0.08));
  return el;
};

B.steps = (b) => {
  let cur = 0;
  const tabs = h('div.st-tabs', b.items.map((s, i) => h('button', { onclick: () => go(i), 'aria-label': s.title }, i + 1)));
  const pane = h('div.st-pane'); const fill = h('i');
  const prev = h('button.btn.btn-soft.btn-sm', { onclick: () => go(cur - 1), html: `${icon('arrow-l')}<span>Back</span>` });
  const next = h('button.btn.btn-accent.btn-sm', { onclick: () => go(cur + 1) });
  function go(i, quiet) {
    if (i < 0 || i >= b.items.length) return;
    const dir = i >= cur ? 1 : -1; cur = i;
    [...tabs.children].forEach((t, k) => { t.classList.toggle('on', k === cur); t.classList.toggle('done', k < cur); });
    fill.style.width = `${b.items.length > 1 ? (cur / (b.items.length - 1)) * 100 : 100}%`;
    pane.replaceChildren(h('h4', b.items[cur].title.replace(/^\d+\s*[·.)-]\s*/, '')), h('div.prose', { html: R(b.items[cur].html) }));
    if (!quiet) pane.animate?.([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: reduced() ? 1 : 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    prev.disabled = cur === 0; next.hidden = cur === b.items.length - 1;
    next.innerHTML = `<span>Next</span>${icon('arrow-r')}`;
    pane.dispatchEvent(new CustomEvent('emmaus:content', { bubbles: true }));
  }
  const el = h('section.b-steps.card', head('Step by step', b, { icon: 'list' }), h('div.st-rail', h('div.st-line', fill), tabs), pane, h('div.st-foot', prev, h('span.spacer'), next));
  go(0, true);
  return el;
};

B.cards = (b) => h('section.b-cards', b.title ? head('Flip the cards', b, { icon: 'layers' }) : h('header.blk-head', h('div.blk-kicker', { html: `${icon('layers')}<span>Flip the cards</span>` })),
  h('div.fc-grid', b.items.map((c, i) => {
    const card = h('button.fc', { style: { '--n': i }, 'aria-label': `${c.front}. Tap to flip.` },
      h('span.fc-in', h('span.fc-front', h('b', c.front), h('small', { html: `${icon('refresh')}<span>Tap to turn</span>` })),
        h('span.fc-back', h('span', { html: T(c.back) }), c.ref ? refA(c.ref) : null)));
    card.addEventListener('click', (e) => { if (!e.target.closest('a')) card.classList.toggle('flip'); });
    return card;
  })));

B.quiz = (b, env) => {
  let cur = 0, submitted = false;
  const qs = b.questions, answers = new Map(), reviewed = new Set();
  const stage = h('div.qz-stage');
  const dots = h('div.qz-dots', qs.map((_, i) => h('button', {
    title:'Question '+(i+1), 'aria-label':'Question '+(i+1), onclick:()=>{cur=i;show();}
  })));
  const el = h('section.b-quiz.card', head('Check yourself', { title: b.title }, { icon: 'question' }), dots, stage);
  function show(playAnswer=false) {
    const q = qs[cur], attempted=answers.has(cur);
    [...dots.children].forEach((d,k)=>{
      d.setAttribute('aria-current',k===cur?'step':'false');
      d.className=[k===cur?'on':'',!answers.has(k)?'':answers.get(k)===qs[k].answer?'ok':'no'].join(' ').trim();
    });
    const after = h('div.qz-after', {'aria-live':'polite'});
    const opts = h('div.qz-opts', q.options.map((o,i) => h('button.qz-opt', { dataset:{i} }, h('b','ABCDEF'[i]),h('span',{html:T(o)}))));
    const explain=(selected,celebrate=false)=>{
      const preview=selected==null, right=selected===q.answer;
      opts.classList.add('done');
      [...opts.children].forEach((btn,i)=>{
        btn.disabled=true;
        if(i===q.answer)btn.classList.add('right');
        if(selected===i && !right)btn.classList.add('wrong');
      });
      if(!preview){
        dots.children[cur].classList.add(right?'ok':'no');
        if(right&&celebrate)burstFrom(opts.children[selected],{count:34,power:.7});
      }
      const all=answers.size===qs.length;
      const forward=cur<qs.length-1;
      const advance=()=> {
        if(forward)cur++;
        else if(all)return finish();
        else cur=qs.findIndex((_,i)=>!answers.has(i));
        show();
        $('.qz-opt:not([disabled])',stage)?.focus({preventScroll:true});
      };
      after.replaceChildren(
        h('div.qz-explain',{class:preview||right?'ok':'no'},h('b',preview?'Listen along.':right?'Yes.':'Not quite.'),h('span',{html:' '+T(q.explain)})),
        h('div.qz-actions',
          preview?h('button.btn.btn-soft.btn-sm',{onclick:()=>show()},'Try it myself'):null,
          h('button.btn.btn-accent.btn-sm',{onclick:advance},h('span',forward?'Next question':all?'See result':'Return to unanswered'),h('i',{html:icon('arrow-r')}))));
      if(celebrate)after.animate?.([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:reduced()?1:380});
      after.dispatchEvent(new CustomEvent('emmaus:content',{bubbles:true}));
    };
    opts.addEventListener('click',e=>{
      const btn=e.target.closest('.qz-opt');
      if(!btn||answers.has(cur)||opts.classList.contains('done'))return;
      answers.set(cur,+btn.dataset.i);
      explain(answers.get(cur),true);
      el.dispatchEvent(new CustomEvent('emmaus:attempt',{bubbles:true,detail:{part:cur}}));
    });
    stage.replaceChildren(h('div.qz-count','Question '+(cur+1)+' of '+qs.length), h('h4.qz-q',{html:T(q.q)}),opts,after);
    if(attempted)explain(answers.get(cur));
    else if(playAnswer){reviewed.add(cur);explain(null);}
    stage.animate?.([{opacity:0,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:reduced()?1:310,easing:'cubic-bezier(.16,1,.3,1)'});
    stage.dispatchEvent(new CustomEvent('emmaus:content',{bubbles:true}));
  }
  function finish() {
    if(answers.size!==qs.length)return;
    const score=qs.reduce((n,q,i)=>n+(answers.get(i)===q.answer?1:0),0);
    if(!submitted)saveQuiz(env.courseId,env.lessonId,score,qs.length);
    submitted=true;
    const all=score===qs.length, num=h('b','0');
    stage.replaceChildren(h('div.qz-result',h('div.qz-score',num,h('span','/ '+qs.length)),
      h('h4',all?'Every one. Well read.':score>=qs.length/2?'Good work.':'Worth another look.'),
      h('p.muted',reviewed.size?'You reviewed '+reviewed.size+' '+(reviewed.size===1?'answer':'answers')+' with the narrator.':'Tap a question above to review its explanation.'),
      h('button.btn.btn-soft.btn-sm',{onclick:()=>{cur=0;answers.clear();reviewed.clear();submitted=false;show();}},h('i',{html:icon('refresh')}),'Try again')));
    countUp(num,score,{dur:700});
    if(all)burstFrom(num,{count:90});
  }
  // Seeking never submits an answer, alters an attempt or awards progress.
  el.addEventListener('emmaus:narrate',({detail})=>{
    if(!Number.isInteger(detail.p)||!qs[detail.p]||submitted)return;
    if(cur===detail.p&&answers.has(cur))return;
    cur=detail.p;show(detail.k==='answer');
  });
  show();
  return el;
};

B.reflect = (b, env) => {
  const key = `${env.courseId}/${env.lessonId}/${env.index}`;
  const saved = h('small.rf-saved', state.reflections[key] ? 'Saved in Reflections' : 'Saved with your notes');
  const ta = h('textarea.area', { rows: 4, dir:'auto', placeholder: 'Write as much or as little as you like…', 'aria-label': 'Your reflection' });
  ta.value = state.reflections[key] || '';
  // The store debounces writes and flushes on pagehide, including when a
  // phone closes the tab mid-sentence. Update memory without a second delay.
  ta.addEventListener('input', () => {
    setReflection(key, ta.value);
    saved.textContent = ta.value.trim() ? 'Saved in Reflections' : 'Saved with your notes';
  });
  const journal=h('a.rf-journal',{href:'#/learn/'+env.courseId+'/journal?lesson='+env.lessonId},'Open course journal',h('i',{html:icon('arrow-r')}));
  return h('section.b-reflect.card', h('div.blk-kicker', { html: `${icon('pen')}<span>Reflect</span>` }), h('p.rf-prompt', { html: T(b.prompt) }), ta, h('div.rf-footer',saved,journal));
};

B.practice = (b) => {
  const r = parseRef(b.ref);
  const list = h('ol.pc-reveal', { hidden: true }, b.reveal.map((x, i) => h('li', { style: { '--n': i }, html: T(x) })));
  const btn = h('button.btn.btn-soft', { html: `${icon('eye')}<span>Show what to notice</span>` });
  btn.onclick = () => {
    list.hidden = !list.hidden;
    btn.querySelector('span').textContent = list.hidden ? 'Show what to notice' : 'Hide the notes';
    list.dispatchEvent(new CustomEvent('emmaus:content', { bubbles: true }));
  };
  return h('section.b-practice.card', h('div.pc-badge', { html: icon('compass') }),
    h('div.blk-kicker', { html: '<span>Your turn</span>' }), h('h3', b.title), h('div.prose', { html: R(b.task) }),
    h('div.pc-actions',
      r ? h('a.btn.btn-accent', { href: refHref(r), target: '_blank', rel: 'noopener', html: `${icon('book')}<span>Open ${esc(formatRef(r))}</span>${icon('external')}` }) : null, btn),
    list);
};

B.structure = (b, env) => {
  const parts = b.parts.map((p) => { const r = parseRef(p.range); const [a, z] = r ? span(r) : [0, 0]; return { ...p, r, w: z - a + 1 }; });
  const total = parts.reduce((a, p) => a + p.w, 0) || 1;
  const info = h('div.sx-info');
  const segs = parts.map((p, i) => h('button.sx-seg', { style: { '--w': p.w, '--n': i, '--k': parts.length > 1 ? i / (parts.length - 1) : 0 }, 'aria-label': p.label, onclick: () => pick(i), onpointerenter: (e) => { if (e.pointerType !== 'touch') pick(i); } }, h('span', i + 1)));
  const rows = parts.map((p, i) => h('button.sx-row', { onclick: () => pick(i), onpointerenter: (e) => { if (e.pointerType !== 'touch') pick(i, true); } },
    h('b', i + 1), h('span', h('strong', p.label), p.text ? h('em', { html: T(p.text) }) : null), h('small', p.r ? formatRef(p.r, { short: true }) : p.range)));
  function pick(i, quiet) {
    segs.forEach((s, k) => s.classList.toggle('on', k === i)); rows.forEach((s, k) => s.classList.toggle('on', k === i));
    const p = parts[i];
    info.replaceChildren(h('b', p.label), h('span', `${Math.round((p.w / total) * 100)}% of the whole · ${fmt(p.w)} ${p.w === 1 ? 'verse' : 'verses'}`), p.r ? refA(p.range, `Read ${formatRef(p.r, { short: true })}`) : null);
    if (!quiet) info.animate?.([{ opacity: 0.3 }, { opacity: 1 }], { duration: 300 });
  }
  const el = h('section.b-structure', head('Drawn to scale', b, { icon: 'grid' }), h('div.sx-bar', segs), info, h('div.sx-rows', rows));
  pick(0, true);
  env.visible(el, () => el.classList.add('lit'));
  return el;
};

B.layers = (b, env) => {
  const n = b.layers.length;
  const detail = h('div.ly-detail.card');
  let els;
  function pick(i) {
    els.forEach((x, k) => x.classList.toggle('on', k === i));
    const l = b.layers[i];
    detail.replaceChildren(h('div.ly-step', `${i + 1} / ${n}`), h('h4', l.label), l.text ? h('p', { html: T(l.text) }) : null, l.ref ? refA(l.ref, formatRef(l.ref)) : null);
    detail.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: reduced() ? 1 : 360 });
    detail.dispatchEvent(new CustomEvent('emmaus:content', { bubbles: true }));
  }
  let fig;
  if (b.shape === 'stack') {
    els = b.layers.map((l, i) => h('button.ly-stair', { style: { '--n': i, '--k': n > 1 ? i / (n - 1) : 0 }, onclick: () => pick(i) }, h('b', i + 1), h('span', l.label)));
    fig = h('div.ly-stack', els);
  } else {
    els = b.layers.map((l, i) => h('button.ly-ring', { style: { '--n': i, '--inset': `${(i / n) * 50}%`, '--k': n > 1 ? i / (n - 1) : 0 }, 'aria-label': l.label, onclick: (e) => { e.stopPropagation(); pick(i); } }, h('span', l.label)));
    fig = h('div.ly-rings', els);
  }
  const el = h(`section.b-layers.${b.shape === 'stack' ? 'stack' : 'rings'}`, head(b.shape === 'stack' ? 'Step by step' : 'Zones within zones', b, { icon: 'rings' }),
    h('div.ly-body', fig, detail), b.note ? h('div.prose.blk-note', { html: R(b.note) }) : null);
  pick(0);
  env.visible(el, () => el.classList.add('lit'));
  return el;
};

B.quote = (b) => h('figure.b-quote', h('span.q-mark', { html: icon('quote') }), splitWords(h('blockquote', b.text)), b.cite ? h('figcaption', b.cite) : null);

B.scene = (b, env) => {
  const canvas = h('canvas');
  const el = h('section.b-scene', canvas, h('div.sc-veil'), h('div.sc-copy', b.title ? splitWords(h('h3', b.title)) : null, b.text ? h('p', { 'data-reveal': '' }, b.text) : null));
  let scene = null;
  env.mounted(() => { scene = mountScene(canvas, b.scene); });
  env.cleanup(() => scene?.destroy());
  return el;
};

B.stats = (b, env) => {
  const el = h('section.b-stats', b.items.map((s, i) => {
    // A learner should see the correct fact even during the entrance.
    const num=h('b',String(s.value));
    env.visible(num,()=>num.classList.add('fact-in'),.32);
    return h('div.sts', { style: { '--n': i } }, num, h('span', s.label), s.note ? h('small', s.note) : null);
  }));
  return el;
};

const WIDE = new Set(['trace','voices','lyre', 'journey', 'gallery', 'compare', 'pairs', 'timeline', 'thread', 'chiasm', 'structure', 'layers', 'cards', 'parallel', 'stats']);
const FULL = new Set(['scene']);

/**
 * Render a lesson's blocks. Returns { el, mounted(), destroy() }.
 * env: { courseId, lessonId, color }
 */
export function renderBlocks(blocks, { courseId, lessonId } = {}) {
  const cleanups = [], mounts = [];
  const el = h('div.blocks');
  blocks.forEach((b, index) => {
    const env = {
      courseId, lessonId, index,
      cleanup: (fn) => cleanups.push(fn),
      mounted: (fn) => mounts.push(fn),
      visible: (node, fn, threshold = 0.2) => cleanups.push(onVisible(node, fn, { threshold })),
    };
    let inner;
    try { inner = (B[b.type] || B.text)(b, env); } catch (e) { console.error('block failed', b.type, e); inner = h('div.prose', h('p.muted', 'This part of the lesson could not be shown.')); }
    el.append(h(`div.blk.blk-${b.type}${WIDE.has(b.type) ? '.blk-wide' : ''}${FULL.has(b.type) ? '.blk-full' : ''}`, { 'data-reveal': '' }, inner));
  });
  return {
    el,
    mounted() { mounts.forEach((fn) => fn()); },
    destroy() { cleanups.forEach((fn) => { try { fn?.(); } catch { /* ignore */ } }); },
  };
}
