// Lesson player: an animated hero, then the lesson's blocks, then completion and what comes next.
import { h, esc } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { parseRef, formatRef, refHref } from '../lib/ref.js';
import { loadCourse } from '../content/courses/index.js';
import { renderBlocks } from '../lib/blocks.js';
import { mountScene } from '../lib/scenes.js';
import { splitWords, scrollProgress, burstFrom, burst } from '../lib/motion.js';
import { lessonDone, completeLesson, visitLesson, courseProgress } from '../lib/store.js';
import { hydrateWords, toast } from '../lib/ui.js';
import { reveal } from '../lib/motion.js';

export default async function view(ctx) {
  const [courseId, lessonId] = ctx.params;
  const course = await loadCourse(courseId);
  const idx = course ? course.lessons.findIndex((l) => l.id === lessonId) : -1;
  if (idx < 0) {
    return { el: h('div.wrap', h('div.empty', { html: icon('cap') }, h('h3', 'Lesson not found'), h('a.btn.btn-soft.btn-sm', { href: course ? `#/learn/${courseId}` : '#/learn', style: { marginTop: '14px' } }, 'Back to courses'))), title: 'Lesson' };
  }
  const lesson = course.lessons[idx];
  const prev = course.lessons[idx - 1], next = course.lessons[idx + 1];
  const kv = parseRef(lesson.keyVerse);
  visitLesson(courseId, lessonId);

  const canvas = h('canvas.ls-canvas');
  const bar = h('i');
  const title = splitWords(h('h1', lesson.title), 150);
  const hero = h('header.ls-hero', canvas, h('div.ls-veil'),
    h('div.ls-hero-in',
      h('a.ls-back', { href: `#/learn/${courseId}`, html: `${icon('arrow-l')}<span>${esc(course.title)}</span>` }),
      h('div.kicker', `Lesson ${idx + 1} of ${course.lessons.length}`),
      title,
      h('p.ls-sum', { 'data-reveal': '', style: { '--i': 3 } }, lesson.summary),
      h('div.ls-meta', { 'data-reveal': '', style: { '--i': 5 } },
        h('span', { html: `${icon('clock')}<span>${lesson.minutes} min</span>` }),
        kv ? h('a.ref', { href: refHref(kv), dataset: { ref: formatRef(kv) }, html: `${icon('book')}<span>${esc(formatRef(kv))}</span>` }) : null,
        lessonDone(courseId, lessonId) ? h('span.ls-done', { html: `${icon('check')}<span>Completed</span>` }) : null)),
    h('a.hero-scroll', { href: '#', 'aria-label': 'Begin', onclick: (e) => { e.preventDefault(); body.scrollIntoView({ behavior: 'smooth' }); }, html: icon('chev-d') }));

  const blocks = renderBlocks(lesson.blocks, { courseId, lessonId });
  const body = h('div.ls-body', blocks.el);

  // ---- ending
  const end = h('section.ls-end');
  function renderEnd(justNow) {
    const done = lessonDone(courseId, lessonId);
    const p = courseProgress(course);
    const finished = p.done === p.total;
    const btn = h('button.btn.btn-accent.ls-complete', { html: `${icon('check')}<span>Mark lesson complete</span>` });
    btn.onclick = () => {
      completeLesson(courseId, lessonId);
      burstFrom(btn, { count: 110, power: 1.2 });
      const after = courseProgress(course);
      if (after.done === after.total) setTimeout(() => { burst(innerWidth * 0.3, innerHeight * 0.4, { count: 90 }); burst(innerWidth * 0.7, innerHeight * 0.35, { count: 90 }); }, 350);
      renderEnd(true);
    };
    const steps = h('div.ls-steps', course.lessons.map((l, i) => h(`a${lessonDone(courseId, l.id) ? '.done' : ''}${i === idx ? '.here' : ''}`, { href: `#/learn/${courseId}/${l.id}`, title: l.title, 'aria-label': `Lesson ${i + 1}: ${l.title}` }, lessonDone(courseId, l.id) ? h('span', { html: icon('check') }) : i + 1)));
    end.replaceChildren(
      h('div.ls-end-in', { 'data-reveal': '' },
        done ? h('div.ls-badge', { html: icon('check') }) : null,
        h('h2', finished && done ? 'Course complete.' : done ? 'Lesson complete.' : 'That’s the lesson.'),
        h('p.muted', finished && done ? `You have finished “${course.title}”. The best next step is to go and read.` : done ? `${p.done} of ${p.total} lessons done in this course.` : 'When you have worked through it, mark it done to track your progress.'),
        steps,
        done ? null : btn,
        next ? h('a.card.card-hover.ls-next', { href: `#/learn/${courseId}/${next.id}` },
          h('div', h('small', `Next · Lesson ${idx + 2}`), h('b', next.title), h('span', next.summary)), h('span.cont-go', { html: icon('arrow-r') }))
          : h('a.card.card-hover.ls-next', { href: '#/learn' }, h('div', h('small', 'Next'), h('b', 'Choose another course'), h('span', 'Every course builds on the same habit: slow, attentive reading.')), h('span.cont-go', { html: icon('arrow-r') })),
        h('div.row', { style: { justifyContent: 'center', gap: '18px', marginTop: '18px', fontSize: '14px' } },
          prev ? h('a.muted', { href: `#/learn/${courseId}/${prev.id}` }, `← ${prev.title}`) : null,
          h('a.muted', { href: `#/learn/${courseId}` }, 'Course overview'))));
    if (justNow) { end.querySelector('[data-reveal]')?.classList.add('in'); toast(finished ? 'Course complete' : 'Lesson complete'); }
  }
  renderEnd(false);

  const el = h('div.lesson', { dataset: { color: course.color } }, h('div.ls-progress', bar), hero, body, end);
  // content swapped in by interactive blocks needs its word chips filled in
  el.addEventListener('emmaus:content', (e) => { hydrateWords(e.target); reveal(e.target); });

  let scene = null, stop = null;
  return {
    el, title: `${lesson.title} · ${course.title}`,
    mounted() {
      scene = mountScene(canvas, lesson.scene);
      blocks.mounted();
      stop = scrollProgress(el, (p) => { bar.style.transform = `scaleX(${p})`; });
      requestAnimationFrame(() => title.classList.add('in'));
    },
    destroy() { scene?.destroy(); blocks.destroy(); stop?.(); },
  };
}
