// Course catalogue.
import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { loadAllCourses, courseMinutes } from '../content/courses/index.js';
import { courseProgress, lessonDone } from '../lib/store.js';
import { tilt, countUp, onVisible } from '../lib/motion.js';

const LEVELS = ['All', 'Foundations', 'Intermediate', 'Deep Dive'];

export default async function view() {
  const courses = await loadAllCourses();
  const lessons = courses.reduce((n, c) => n + c.lessons.length, 0);
  const minutes = courses.reduce((n, c) => n + courseMinutes(c), 0);
  let level = 'All';

  const grid = h('div.course-grid');
  const seg = h('div.seg', LEVELS.map((l) => h(`button${l === level ? '.on' : ''}`, { dataset: { l } }, l)));
  const card = (c, i) => {
    const p = courseProgress(c);
    const el = h('a.card.card-hover.tilt.course-card', { href: `#/learn/${c.id}`, dataset: { color: c.color }, style: { '--n': i } },
      h('div.course-glyph', { html: icon(c.glyph) }),
      h('span.chip.chip-accent', c.level),
      h('h3', c.title), h('p', c.subtitle),
      h('div.course-meta', h('span', `${c.lessons.length} lessons`), h('span', `${courseMinutes(c)} min`), p.done ? h('span.done', p.pct === 100 ? 'Complete' : `${p.pct}%`) : null),
      h('div.bar', { style: { '--p': p.pct } }, h('i')));
    tilt(el, 5);
    return el;
  };
  const render = () => {
    const list = courses.filter((c) => level === 'All' || c.level === level);
    grid.replaceChildren(...list.map(card));
    grid.animate?.([{ opacity: 0.2 }, { opacity: 1 }], { duration: 300 });
  };
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    level = b.dataset.l; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); render();
  });
  render();

  // continue card: the course touched most recently that is not finished
  const active = courses.map((c) => ({ c, p: courseProgress(c) })).filter((x) => (x.p.done || x.p.last) && x.p.pct < 100);
  let resume = null;
  if (active.length) {
    const { c, p } = active[0];
    const l = c.lessons.find((x) => !lessonDone(c.id, x.id)) || c.lessons[0];
    resume = h('a.card.card-hover.cont-card', { href: `#/learn/${c.id}/${l.id}`, dataset: { color: c.color }, 'data-reveal': '', style: { marginBottom: '26px' } },
      h('div.cont-ic', { html: icon(c.glyph) }), h('div', h('small', `Continue · ${c.title} · ${p.done}/${p.total}`), h('b', l.title)), h('span.cont-go', { html: icon('arrow-r') }));
  }

  const nums = [[courses.length, 'courses'], [lessons, 'lessons'], [Math.round(minutes / 60), 'hours of study']];
  const stats = h('div.learn-stats', nums.map(([n, label]) => { const b = h('b', '0'); onVisible(b, () => countUp(b, n, { dur: 1000 })); return h('div', b, h('span', label)); }));

  const el = h('div.wrap.learn-page',
    h('header.page-head', h('div.kicker', 'Learn'), h('h1', 'Courses that teach you to read.'),
      h('p', 'Not summaries to memorise, but skills to practise: how biblical stories, poems and letters work, and how one story runs through all of them. Each lesson is interactive and sends you back into the text.')),
    stats, resume,
    h('div.lib-tools', seg, h('span.spacer'), h('span.muted', { style: { fontSize: '13.5px' } }, 'New here? Start with the first one.')),
    courses.length ? grid : h('div.empty', { html: icon('cap') }, h('h3', 'Courses are loading'), h('p', 'Check your connection and try again.')),
    h('section.learn-path', { 'data-reveal': '' }, h('h2', 'A suggested order'),
      h('ol', courses.map((c, i) => h('li', { dataset: { color: c.color } }, h('a', { href: `#/learn/${c.id}` }, h('b', i + 1), h('span', c.title), h('small', c.level)))))));

  return { el, title: 'Learn' };
}
