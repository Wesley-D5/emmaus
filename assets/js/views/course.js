// Course overview: what it teaches, and the path of lessons through it.
import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { loadCourse, courseMinutes } from '../content/courses/index.js';
import { mountScene } from '../lib/scenes.js';
import { splitWords } from '../lib/motion.js';
import { lessonDone, courseProgress, state } from '../lib/store.js';
import { ring } from '../lib/ui.js';

export default async function view(ctx) {
  const course = await loadCourse(ctx.params[0]);
  if (!course) {
    return { el: h('div.wrap', h('div.empty', { html: icon('cap') }, h('h3', 'Course not found'), h('p', 'It may still be on its way.'), h('a.btn.btn-soft.btn-sm', { href: '#/learn', style: { marginTop: '14px' } }, 'All courses'))), title: 'Course' };
  }
  const p = courseProgress(course);
  const nextLesson = course.lessons.find((l) => !lessonDone(course.id, l.id)) || course.lessons[0];
  const started = p.done > 0 || !!p.last;
  const quiz = state.courses[course.id]?.quiz || {};

  const canvas = h('canvas.co-canvas');
  const title = splitWords(h('h1', course.title), 100);
  const hero = h('section.co-hero.card', canvas, h('div.co-veil'),
    h('div.co-hero-in',
      h('div.co-glyph', { html: icon(course.glyph) }),
      h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, h('span.chip.chip-accent', course.level), h('span.chip', `${course.lessons.length} lessons`), h('span.chip', `about ${courseMinutes(course)} min`)),
      title,
      h('p.co-sub', course.subtitle),
      h('p.co-desc', course.description),
      h('div.row', { style: { flexWrap: 'wrap', gap: '14px', marginTop: '6px' } },
        h('a.btn.btn-accent', { href: `#/learn/${course.id}/${nextLesson.id}`, html: `${icon('play')}<span>${p.pct === 100 ? 'Review the course' : started ? `Continue: ${nextLesson.title}` : 'Start the course'}</span>` }),
        p.done ? h('div.row', { style: { gap: '10px' } }, ring(p.pct, `${p.pct}%`, 46), h('span.muted', { style: { fontSize: '13.5px' } }, `${p.done} of ${p.total} lessons`)) : null)));

  const fill = p.total ? Math.max(0, Math.min(1, p.done / p.total)) : 0;
  const path = h('ol.co-path', { style: { '--p': 0 } }, course.lessons.map((l, i) => {
    const done = lessonDone(course.id, l.id), here = !done && l.id === nextLesson.id;
    const q = quiz[l.id];
    return h(`li${done ? '.done' : ''}${here ? '.here' : ''}`, { 'data-reveal': '', style: { '--i': Math.min(i, 8) } },
      h('span.co-node', done ? { html: icon('check') } : null, done ? null : i + 1),
      h('a.card.card-hover.co-lesson', { href: `#/learn/${course.id}/${l.id}` },
        h('div', h('small', `Lesson ${i + 1}${here ? ' · up next' : ''}`), h('h3', l.title), h('p', l.summary),
          h('div.course-meta', h('span', `${l.minutes} min`), h('span', `${l.blocks.length} parts`), q ? h('span.done', `Quiz ${q[0]}/${q[1]}`) : null)),
        h('span.cont-go', { html: icon('arrow-r') })));
  }));

  const el = h('div.wrap.course-page', { dataset: { color: course.color } },
    h('nav.crumbs', h('a', { href: '#/learn' }, 'Learn'), h('span', { html: icon('chev-r') }), h('span', course.title)),
    hero,
    h('div.co-cols',
      h('div', h('h2.co-h', 'The path'), path),
      h('aside.card.co-side', { 'data-reveal': '' },
        h('h2', 'By the end, you will be able to'),
        h('ul.co-outcomes', course.outcomes.map((o) => h('li', h('span', { html: icon('check') }), o))),
        h('p.muted', { style: { fontSize: '13.5px', margin: '18px 0 0' } }, 'Every lesson sends you into the text itself. Passages open in the reader, and Hebrew and Greek words open in the word study.'))));

  let scene = null;
  return {
    el, title: course.title,
    mounted() { scene = mountScene(canvas, course.lessons[0].scene); requestAnimationFrame(() => { title.classList.add('in'); path.style.setProperty('--p', fill); }); },
    destroy() { scene?.destroy(); },
  };
}
