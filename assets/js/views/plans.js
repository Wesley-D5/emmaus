// Reading plans. Most are generated from the canon itself, so they are always complete and balanced.
import { h, fmt, plural } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, CHAPTERS, bookIndex, parseRef, chapterCount } from '../lib/ref.js';
import { planState, startPlan, leavePlan, togglePlanDay, isRead, aiPlanList, deleteAiPlan } from '../lib/store.js';
import { ring, toast } from '../lib/ui.js';
import { burstFrom, reveal } from '../lib/motion.js';

const range = (from, to) => { const a = bookIndex(from), z = bookIndex(to); return CHAPTERS.filter((ch) => ch.b >= a && ch.b <= z); };
/** Split a run of chapters into `days` readings of roughly equal length (by verse count). */
function split(chapters, days) {
  const total = chapters.reduce((a, c) => a + c.n, 0);
  const out = []; let acc = 0, cur = [];
  chapters.forEach((ch, i) => {
    cur.push(ch); acc += ch.n;
    const left = chapters.length - i - 1, need = days - out.length - 1;
    if (out.length < days - 1 && (acc >= (total * (out.length + 1)) / days || left <= need)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}
/** Chapter list from references such as "Gen 1-2" or "John 20". */
const chaptersOf = (refs) => refs.flatMap((s) => { const r = parseRef(s); const out = []; for (let c = r.c; c <= r.ce; c++) out.push(CHAPTERS.find((x) => x.b === r.b && x.c === c)); return out; });

const STORY = [
  'Gen 1-2', 'Gen 3', 'Gen 6-7', 'Gen 8-9', 'Gen 11-12', 'Gen 15', 'Gen 22', 'Gen 37', 'Gen 45', 'Exod 3',
  'Exod 12', 'Exod 14', 'Exod 19-20', 'Exod 32-34', 'Deut 6', 'Josh 1', 'Judg 2', 'Ruth 1-4', '1 Sam 16-17', '2 Sam 7',
  '1 Kgs 8', '1 Kgs 18', '2 Kgs 25', 'Ps 1-2', 'Ps 22-23', 'Isa 40', 'Isa 52-53', 'Jer 31', 'Ezek 37', 'Dan 7',
  'Luke 1-2', 'Mark 1', 'Matt 5-7', 'John 1', 'Luke 15', 'Mark 14-15', 'John 20', 'Acts 2', 'Rom 8', 'Rev 21-22',
];

export const PLANS = [
  { id: 'story-40', title: 'The Story in 40 Days', color: 'gold', glyph: 'path', text: 'Forty landmark readings from Genesis to Revelation. The quickest way to see how the whole Bible hangs together.', days: () => STORY.map((s) => chaptersOf([s])) },
  { id: 'gospels-30', title: 'Four Gospels in 30 Days', color: 'lapis', glyph: 'crown', text: 'Matthew, Mark, Luke and John, about three chapters a day.', days: () => split(range('mat', 'jhn'), 30) },
  { id: 'nt-90', title: 'New Testament in 90 Days', color: 'teal', glyph: 'dove', text: 'All 27 books in three months, around ten minutes a day.', days: () => split(range('mat', 'rev'), 90) },
  { id: 'psalms-60', title: 'Psalms & Proverbs in 60 Days', color: 'violet', glyph: 'harp', text: 'Israel’s prayer book and its book of wisdom, side by side.', days: () => { const ps = split(range('psa', 'psa'), 60), pr = split(range('pro', 'pro'), 60); return ps.map((d, i) => [...d, ...(pr[i] || [])]); } },
  { id: 'torah-60', title: 'The Torah in 60 Days', color: 'ember', glyph: 'scroll', text: 'Genesis to Deuteronomy: the foundation everything else stands on.', days: () => split(range('gen', 'deu'), 60) },
  { id: 'year', title: 'The Whole Bible in a Year', color: 'rose', glyph: 'tree', text: 'Every chapter, in order, in 365 balanced readings of about fifteen minutes.', days: () => split(CHAPTERS, 365) },
];

/** [{ b, from, to }] — consecutive chapters of one book merged into a range. */
function ranges(chapters) {
  const out = [];
  for (const ch of chapters) {
    const last = out[out.length - 1];
    if (last && last.b === ch.b && last.to === ch.c - 1) last.to = ch.c; else out.push({ b: ch.b, from: ch.c, to: ch.c });
  }
  return out;
}
const label = (r) => (chapterCount(r.b) === 1 ? BOOKS[r.b].name : `${BOOKS[r.b].name} ${r.from}${r.to > r.from ? `–${r.to}` : ''}`);

/** Built-in plans compute their days; AI-built plans store them. */
const daysOf = (p) => (typeof p.days === 'function' ? p.days() : (p.days || []));
function list() {
  const grid = h('div.plan-grid');
  const paint = () => {
    const builtin = PLANS.map((p, i) => {
      const days = daysOf(p); const st = planState(p.id);
      const done = st ? Object.keys(st.done).length : 0, pct = Math.round((done / days.length) * 100);
      return h('a.card.card-hover.plan-card', { href: `#/plans/${p.id}`, dataset: { color: p.color }, 'data-reveal': '', style: { '--i': i } },
        h('div.course-glyph', { html: icon(p.glyph) }), h('h3', p.title), h('p', p.text),
        h('div.row', h('span', plural(days.length, 'day')), h('span.spacer'), st ? h('span', { style: { color: 'var(--accent)' } }, `${pct}% done`) : h('span', 'Not started')),
        h('div.bar', { style: { '--p': pct } }, h('i')));
    });
    const ai = aiPlanList().map((p, i) => {
      const days = daysOf(p); const st = planState(p.id);
      const done = st ? Object.keys(st.done).length : 0, pct = days.length ? Math.round((done / days.length) * 100) : 0;
      return h('a.card.card-hover.plan-card', { href: `#/plans/${p.id}`, dataset: { color: 'violet' }, 'data-reveal': '', style: { '--i': PLANS.length + i } },
        h('div.course-glyph', { html: icon('sparkle') }), h('h3', p.title), h('p', p.text || 'Built to order by Ask Emmaus.'),
        h('div.row', h('span', plural(days.length, 'day')), h('span.chip.chip-accent', 'AI-built'), h('span.spacer'),
          h('button.icon-btn', { 'aria-label': 'Delete this AI plan', title: 'Delete this AI plan', html: icon('trash'), onclick: (e) => { e.preventDefault(); e.stopPropagation(); if (confirm(`Delete the plan “${p.title}”?`)) { deleteAiPlan(p.id); paint(); } } })),
        h('div.bar', { style: { '--p': pct } }, h('i')));
    });
    grid.replaceChildren(...builtin, ...ai);
    reveal(grid);
  };
  paint();
  return {
    el: h('div.wrap', h('header.page-head', h('div.kicker', 'Reading plans'), h('h1', 'A little, every day.'),
      h('p', 'Pick a plan and tick off each day as you go. Chapters you finish in the reader are ticked for you. Plans built to order by Ask Emmaus live here too. Nothing is tracked anywhere but this device.')),
      grid),
    title: 'Reading plans',
  };
}

function detail(p) {
  const days = daysOf(p);
  const el = h('div.wrap', { dataset: { color: p.color } });
  const render = () => {
    const st = planState(p.id);
    const done = st ? Object.keys(st.done).length : 0, pct = Math.round((done / days.length) * 100);
    let today = st ? days.findIndex((_, i) => !st.done[i]) : -1;
    const rows = days.map((chs, i) => {
      const isDone = !!st?.done[i];
      const check = h(`button.check${isDone ? '.on' : ''}`, { 'aria-label': `Day ${i + 1} ${isDone ? 'done' : 'not done'}`, 'aria-pressed': String(isDone), disabled: !st, html: icon('check') });
      check.onclick = () => {
        togglePlanDay(p.id, i);
        if (!isDone) { burstFrom(check, { count: 26, power: 0.6 }); if (Object.keys(planState(p.id).done).length === days.length) toast('Plan complete'); }
        render();
      };
      return h(`div.plan-day${isDone ? '.done' : ''}${i === today ? '.today' : ''}`, { id: `day-${i}` }, check, h('small', `Day ${i + 1}`),
        h('div.reads', ranges(chs).map((r) => h('a.ref', { href: `#/read/${BOOKS[r.b].id}/${r.from}` }, label(r)))),
        h('span.muted', { style: { fontSize: '12px' } }, `${fmt(chs.reduce((a, c) => a + c.n, 0))} v.`));
    });
    el.replaceChildren(
      h('nav.crumbs', h('a', { href: '#/plans' }, 'Plans'), h('span', { html: icon('chev-r') }), h('span', p.title)),
      h('section.card.book-hero', h('div.kicker', { style: { color: 'var(--accent)' } }, plural(days.length, 'day')), h('h1', { style: { fontSize: 'clamp(36px, 6vw, 68px)' } }, p.title), h('p.book-tagline', p.text),
        h('div.book-actions',
          st ? (today >= 0 ? h('a.btn.btn-accent', { href: `#/read/${BOOKS[days[today][0].b].id}/${days[today][0].c}`, html: `${icon('book')}<span>Read day ${today + 1}</span>` }) : h('span.chip.chip-accent', 'Finished'))
            : h('button.btn.btn-accent', { onclick: () => { startPlan(p.id); render(); toast('Plan started'); }, html: `${icon('play')}<span>Start this plan</span>` }),
          st && today > 3 ? h('button.btn.btn-ghost', { onclick: () => el.querySelector(`#day-${today}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, 'Jump to today') : null,
          st ? h('button.btn.btn-ghost', { onclick: () => { if (confirm('Leave this plan and clear its progress?')) { leavePlan(p.id); render(); } } }, 'Leave plan') : null,
          h('span.spacer'), st ? ring(pct, `${pct}%`, 52) : null)),
      st ? null : h('p.muted', { style: { margin: '18px 4px 0' } }, 'Start the plan to tick days off. You can still open any reading below.'),
      h('div.plan-days', rows));
  };
  // chapters finished in the reader tick their day automatically
  const st0 = planState(p.id);
  if (st0) days.forEach((chs, i) => { if (!st0.done[i] && chs.every((c) => isRead(c.b, c.c))) togglePlanDay(p.id, i); });
  render();
  return { el, title: p.title };
}

export default async function view(ctx) {
  const p = PLANS.find((x) => x.id === ctx.params[0]) || aiPlanList().find((x) => x.id === ctx.params[0]);
  return p ? detail(p) : list();
}
