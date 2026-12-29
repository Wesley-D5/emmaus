// Lesson player: an animated hero, then the lesson's blocks, then completion and what comes next.
import { afterNote } from '../lib/lesson-care.js';
import { studyPath } from '../lib/start-here.js';
import { h } from '../lib/dom.js';
import { expandArt } from '../lib/art-lens.js';
import { icon } from '../lib/icons.js';
import { parseRef, formatRef, refHref } from '../lib/ref.js';
import { loadCourse } from '../content/courses/index.js';
import { renderBlocks } from '../lib/blocks.js';
import { artOf, painting } from '../lib/painting.js';
import { lessonScript,lessonTools } from '../lib/lesson-tools.js';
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
  const el = h('div.lesson', { dataset:{ color:course.color } });
  const art=painting(artOf(course,lesson),{seed:lesson.id});
  const [script,path]=await Promise.all([lessonScript(course,lesson),studyPath(ctx.query,course,lesson)]);
  const bar=h('i');
  const title=splitWords(h('h1',lesson.title),100);
  const summary=h('span',lesson.minutes+' min read');
  const inside=h('div.ls-hero-in',
    h('a.ls-back',{href:'#/learn/'+courseId},h('i',{html:icon('arrow-l')}),h('span',course.title)),
    path?h('a.kicker',{href:'#/learn?tab=start'},'Your path · Lesson '+(path.index+1)+' of '+path.count):h('div.kicker','Lesson '+String(idx+1).padStart(2,'0')+' / '+String(course.lessons.length).padStart(2,'0')),
    title,h('p.ls-sum',lesson.summary),
    h('div.ls-meta',h('span',h('i',{html:icon('clock')}),summary),
      kv?h('a.ref',{href:refHref(kv),dataset:{ref:formatRef(kv)}},h('i',{html:icon('book')}),formatRef(kv)):null,
      lessonDone(courseId,lessonId)?h('span.ls-done',h('i',{html:icon('check')}),'Completed'):null));
  const details=lesson.blocks.find(b=>b.type==='gallery'&&b.art===artOf(course,lesson));
  const hero=h('header.ls-hero',art.el,h('div.ls-veil'),inside,
    expandArt(artOf(course,lesson),{...details,title:lesson.title,seed:lesson.id}));
  const blocks=renderBlocks(lesson.blocks,{courseId,lessonId});
  const tools=lessonTools({el,hero,blocks:blocks.el,course,lesson,next,path,script,title,summary,ctx});
  function choice(l,arriving){
    const note=course.care?.[l?.id];
    if(!note||path)return null;
    const after=afterNote(course,l.id);
    return h('div.ls-care',{class:arriving?'ls-care-next':'ls-care-current'},
      h('strong',(arriving?'Up next · ':'Content note · ')+note),
      after?h('a',{href:'#/learn/'+courseId+'/'+after.id},'Skip to “'+after.title+'” →'):h('a',{href:'#/learn/'+courseId},'Return to course →'));
  }
  const note=choice(lesson,false);
  if(note)inside.append(note);
  inside.append(tools.strip);
  const body=h('div.ls-body',tools.outline,blocks.el,tools.scripture);
  visitLesson(courseId,lessonId);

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
        path ? path.end() : null,
        choice(next,true),
        path && !next ? null : next ? h('a.card.card-hover.ls-next', { href: `#/learn/${courseId}/${next.id}` },
          h('div', h('small', path?'Or keep going in this course':`Next · Lesson ${idx + 2}`), h('b', next.title), h('span', next.summary)), h('span.cont-go', { html: icon('arrow-r') }))
          : h('a.card.card-hover.ls-next', { href: '#/learn' }, h('div', h('small', 'Next'), h('b', 'Choose another course'), h('span', 'Follow another book, theme or question.')), h('span.cont-go', { html: icon('arrow-r') })),
        h('div.row', { style: { justifyContent: 'center', gap: '18px', marginTop: '18px', fontSize: '14px' } },
          prev ? h('a.muted', { href: `#/learn/${courseId}/${prev.id}` }, `← ${prev.title}`) : null,
          h('a.muted', { href: `#/learn/${courseId}` }, 'Course overview'))));
    if (justNow) { end.querySelector('[data-reveal]')?.classList.add('in'); toast(finished ? 'Course complete' : 'Lesson complete'); }
  }
  renderEnd(false);

  el.prepend(h('div.ls-progress',bar),hero,tools.tools,body,end);
  // content swapped in by interactive blocks needs its word chips filled in
  el.addEventListener('emmaus:content', (e) => { hydrateWords(e.target); reveal(e.target); });

  let stop = null;
  return {
    el, key:tools.key,stageSnapshot:tools.stageSnapshot, title: `${lesson.title} · ${course.title}`,
    mounted() {
      art.mount();tools.mount();
      blocks.mounted();
      stop = scrollProgress(el, (p) => { bar.style.transform = `scaleX(${p})`; });
      requestAnimationFrame(() => title.classList.add('in'));
    },
    destroy() { art.destroy();tools.destroy();blocks.destroy(); stop?.(); },
  };
}
