// Home: the front door.
import CONFIG from '../../../config.js';
import { h, esc, $, $$, fmt } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { BOOKS, SECTIONS, parseRef, formatRef, refHref } from '../lib/ref.js';
import { getPassage } from '../lib/bible.js';
import { state, lastRead, courseProgress, lessonDone, memoryStats } from '../lib/store.js';
import { mountScene } from '../lib/scenes.js';
import { createArcMap } from '../lib/arcs.js';
import { splitWords, countUp, onVisible, tilt, reveal } from '../lib/motion.js';
import { loadAllCourses, courseMinutes } from '../content/courses/index.js';
import { ring } from '../lib/ui.js';

const DAILY = ['Ps 23:1-3', 'John 1:14', 'Isa 40:31', 'Rom 8:38-39', 'Lam 3:22-23', 'Matt 11:28-30', 'Phil 4:6-7', 'Josh 1:9', 'Prov 3:5-6', 'Ps 46:10', 'John 14:6', 'Mic 6:8', '2 Cor 5:17', 'Isa 53:5', 'Ps 119:105', 'Heb 4:12', 'Gal 2:20', 'Zeph 3:17', 'John 15:5', 'Rom 12:2', 'Ps 19:1', 'Deut 6:4-5', 'Isa 9:6', 'Eph 2:8-10', '1 John 4:19', 'Ps 27:1', 'Matt 5:14-16', 'Col 1:15-17', 'Rev 21:5', 'Gen 1:1', 'Num 6:24-26', 'Jer 29:11', 'Ps 139:13-14', 'John 3:16', 'Rom 5:8', '1 Cor 13:4-7', 'Hab 3:17-18', 'Ps 34:8', 'Isa 43:1-2', 'Luke 24:32', 'Phil 2:5-8', 'Ps 103:1-5', 'Matt 6:33', 'John 11:25-26', 'Rev 22:17'];

// Genesis 1:1, word by word (from the bundled interlinear data).
const DEMO = [
  ['בְּרֵאשִׁית', 'bereshit', 'In the beginning', 'H7225G'], ['בָּרָא', 'bara', 'created', 'H1254A'], ['אֱלֹהִים', 'elohim', 'God', 'H0430G'],
  ['אֵת', 'et', '(object marker)', 'H0853'], ['הַשָּׁמַיִם', 'hashamayim', 'the heavens', 'H8064'], ['וְאֵת', "ve'et", 'and', 'H0853'], ['הָאָרֶץ', "ha'aretz", 'the earth', 'H0776G'],
];

export default async function home() {
  const el = h('div.home');
  const last = lastRead();
  const startHref = last ? refHref({ b: last.b, c: last.c, v: null, ce: last.c, ve: null }) : '#/read/jhn/1';

  // ---------------------------------------------------------------- hero
  const canvas = h('canvas.hero-canvas', { 'aria-hidden': 'true' });
  const h1 = h('h1.hero-title');
  h1.append(splitWords(h('span', 'Open the'), 120), h('br'), splitWords(h('span.shimmer-wrap', 'Scriptures.'), 420));
  const hero = h('section.hero',
    canvas, h('div.hero-veil'),
    h('div.hero-inner',
      h('div.kicker', { 'data-reveal': '', style: { '--i': 0 } }, CONFIG.tagline),
      h1,
      h('p.hero-sub', { 'data-reveal': 'blur', style: { '--i': 6 } },
        'Read five translations side by side. Tap any verse to see its Hebrew or Greek, word by word. Follow 340,000 cross-references. Then take courses that trace one story from Genesis to Revelation.'),
      h('div.hero-cta', { 'data-reveal': '', style: { '--i': 9 } },
        h('a.btn.btn-gold', { href: startHref, html: `${icon('book')}<span>${last ? 'Continue reading' : 'Start reading'}</span>` }),
        h('a.btn.btn-ghost', { href: '#/learn', html: `${icon('cap')}<span>Explore the courses</span>` })),
      h('p.hero-note', { 'data-reveal': '', style: { '--i': 12 } }, 'Free. No account. Works offline. Your notes never leave your device.')),
    h('a.hero-scroll', { href: '#/', 'aria-label': 'Scroll down', onclick: (e) => { e.preventDefault(); $('.home-continue, .home-stats', el)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, html: icon('chev-d') }));
  el.append(hero);

  // ---------------------------------------------------------------- continue
  const cont = h('section.wrap.home-continue');
  el.append(cont);

  // ---------------------------------------------------------------- stats
  const stats = [[31102, 'verses in five translations'], [447444, 'Hebrew & Greek words, each one tappable'], [341421, 'cross-references'], [17002, 'lexicon entries']];
  const statEls = stats.map(([n, label], i) => h('div.stat', { 'data-reveal': '', style: { '--i': i } }, h('b', '0'), h('span', label)));
  const statsSec = h('section.wrap.home-stats', statEls);
  el.append(statsSec);
  onVisible(statsSec, () => statEls.forEach((s, i) => setTimeout(() => countUp(s.firstChild, stats[i][0]), i * 120)));

  // ---------------------------------------------------------------- study tools: Ask Emmaus + Memory cards
  const mem = memoryStats();
  const toolsSec = h('section.wrap.home-tools',
    h('a.card.card-hover.tilt.tool-card', { href: '#/ask', dataset: { color: 'violet' }, 'data-reveal': '', style: { '--i': 0 } },
      h('div.course-glyph', { html: icon('sparkle') }),
      h('h3', 'Ask Emmaus'),
      h('p', 'Your own AI study companion, running locally on Qwen 4 35B A3B — explains any passage, the original languages, and how it all fits together.'),
      h('div.course-meta', h('span.chip.chip-accent', 'Local AI'), h('span.spacer'), h('span.cont-go', { html: icon('arrow-r') }))),
    h('a.card.card-hover.tilt.tool-card', { href: '#/cards', dataset: { color: 'olive' }, 'data-reveal': '', style: { '--i': 1 } },
      h('div.course-glyph', { html: icon('seed') }),
      h('h3', 'Memory cards'),
      h('p', 'Spaced repetition for hidden treasure: add verses as you read, and each one returns right before you would forget it.'),
      h('div.course-meta', h('span.chip.chip-accent', mem.total ? `${fmt(mem.total)} cards · ${mem.due} due` : 'Start a deck'), h('span.spacer'), h('span.cont-go', { html: icon('arrow-r') }))));
  el.append(toolsSec);
  toolsSec.querySelectorAll('.tool-card').forEach((c) => tilt(c, 5));

  // ---------------------------------------------------------------- feature: word by word
  const demoRow = h('div.demo-words', { dir: 'rtl' }, DEMO.map(([w, t, g, id], i) =>
    h('a.demo-word', { href: `#/word/${id}`, dir: 'ltr', style: { '--i': i }, 'data-reveal': 'scale' }, h('span.heb', w), h('em', t), h('small', g))));
  el.append(h('section.wrap.feature',
    h('div.feature-copy', { 'data-reveal': 'left' },
      h('div.kicker', 'Original languages'),
      h('h2', 'Every word, in the language it was written.'),
      h('p', 'Tap a verse and its Hebrew or Greek unfolds beneath it — pronunciation, grammar, meaning, and every other place that word appears. No seminary required.'),
      h('a.btn.btn-ghost.btn-sm', { href: '#/read/gen/1/1', html: `<span>Try it on Genesis 1:1</span>${icon('arrow-r')}` })),
    h('div.feature-demo.card', { 'data-reveal': 'right' },
      h('div.demo-cap', h('span.kicker', 'Genesis 1:1'), h('span.muted', 'Hover or tap a word')),
      demoRow,
      h('p.demo-eng.serif', '“In the beginning God created the heavens and the earth.”'))));

  // ---------------------------------------------------------------- feature: arcs
  const arcCanvas = h('canvas.arc-mini', { 'aria-label': 'Map of cross-references across the Bible' });
  const arcSec = h('section.wrap.feature.feature-rev',
    h('div.feature-demo.card.arc-card', { 'data-reveal': 'left' }, arcCanvas,
      h('div.arc-mini-labels', h('span', 'Genesis'), h('span', 'Psalms'), h('span', 'Isaiah'), h('span', 'Matthew'), h('span', 'Revelation'))),
    h('div.feature-copy', { 'data-reveal': 'right' },
      h('div.kicker', 'Cross-references'),
      h('h2', 'Sixty-six books that never stop talking to each other.'),
      h('p', 'Each arc joins two chapters that quote, echo or answer one another. Open any verse to follow its threads — or explore the whole web at once.'),
      h('a.btn.btn-ghost.btn-sm', { href: '#/explore', html: `<span>Explore the map</span>${icon('arrow-r')}` })));
  el.append(arcSec);
  let arcMap = null;
  onVisible(arcSec, () => { arcMap = createArcMap(arcCanvas, { compact: true }); }, { threshold: 0.15 });

  // ---------------------------------------------------------------- courses
  const rail = h('div.course-rail');
  el.append(h('section.home-courses',
    h('div.wrap.section-title', { 'data-reveal': '' }, h('div', h('div.kicker', 'Courses'), h('h2', 'Learn to read it for yourself.')), h('a', { href: '#/learn' }, 'All courses →')),
    rail));

  // ---------------------------------------------------------------- canon ribbon
  const ribbon = h('div.ribbon');
  const tip = h('div.ribbon-tip', 'Hover a book');
  BOOKS.forEach((bk, i) => {
    const bar = h('a.ribbon-bar', { href: `#/library/${bk.id}`, 'data-color': SECTIONS[bk.sec].color, 'aria-label': bk.name, style: { '--h': `${14 + Math.sqrt(bk.v.length / 150) * 86}%`, '--i': i } });
    bar.addEventListener('pointerenter', () => { tip.innerHTML = `<b>${esc(bk.name)}</b> · ${bk.v.length} chapter${bk.v.length > 1 ? 's' : ''} · ${SECTIONS[bk.sec].name}`; tip.dataset.color = SECTIONS[bk.sec].color; });
    ribbon.append(bar);
  });
  const ribbonSec = h('section.wrap.home-ribbon',
    h('div.section-title', { 'data-reveal': '' }, h('div', h('div.kicker', 'The library'), h('h2', 'One shelf. Sixty-six books.')), h('a', { href: '#/library' }, 'Browse the library →')),
    h('div.card.ribbon-card', { 'data-reveal': 'scale' }, tip, ribbon,
      h('div.ribbon-legend', Object.values(SECTIONS).map((s) => h('span', { 'data-color': s.color }, h('i'), s.name)))));
  el.append(ribbonSec);
  onVisible(ribbon, () => ribbon.classList.add('in'), { threshold: 0.3 });

  // ---------------------------------------------------------------- verse of the day
  const ref = parseRef(DAILY[Math.floor(Date.now() / 864e5) % DAILY.length]);
  const votd = h('blockquote.votd-text.serif', '…');
  el.append(h('section.wrap-narrow.votd', { 'data-reveal': 'blur' },
    h('div.kicker', 'Today'),
    votd,
    h('a.votd-ref', { href: refHref(ref), html: `<span>${esc(formatRef(ref))}</span>${icon('arrow-r')}` })));
  getPassage(ref, 'BSB').then((vs) => { votd.textContent = `“${vs.map((v) => v.text).join(' ').replace(/^[“"]|[”"]$/g, '')}”`; }).catch(() => { votd.textContent = formatRef(ref); });

  // ---------------------------------------------------------------- footer
  el.append(h('footer.footer', h('div.wrap',
    h('span', `${CONFIG.name} — free Bible study for everyone.`),
    h('span', h('a', { href: '#/plans' }, 'Reading plans'), ' · ', h('a', { href: '#/notes' }, 'My notes'), ' · ', h('a', { href: '#/about' }, 'About & credits')))));

  // ---------------------------------------------------------------- async sections
  loadAllCourses().then((courses) => {
    // continue cards
    const cards = [];
    if (last) {
      const r = { b: last.b, c: last.c, v: null, ce: last.c, ve: null };
      cards.push(h('a.card.card-hover.cont-card', { href: refHref(r), 'data-color': SECTIONS[BOOKS[last.b].sec].color },
        h('div.cont-ic', { html: icon('book') }), h('div', h('small', 'Continue reading'), h('b', formatRef(r))), h('span.cont-go', { html: icon('arrow-r') })));
    }
    const active = courses.map((c) => ({ c, p: courseProgress(c) })).filter((x) => x.p.done > 0 && x.p.done < x.p.total)[0];
    if (active) {
      const next = active.c.lessons.find((l) => !lessonDone(active.c.id, l.id));
      cards.push(h('a.card.card-hover.cont-card', { href: `#/learn/${active.c.id}/${next.id}`, 'data-color': active.c.color },
        ring(active.p.pct, `${active.p.pct}%`), h('div', h('small', `Continue · ${active.c.title}`), h('b', next.title)), h('span.cont-go', { html: icon('arrow-r') })));
    }
    if (state.streak.n > 1) {
      cards.push(h('div.card.cont-card', { 'data-color': 'ember' }, h('div.cont-ic', { html: icon('flame') }), h('div', h('small', 'Streak'), h('b', `${state.streak.n} days in a row`))));
    }
    if (cards.length) { cont.append(h('div.cont-grid', cards)); cards.forEach((c, i) => { c.dataset.reveal = ''; c.style.setProperty('--i', i); }); }

    // course rail
    courses.forEach((c, i) => {
      const p = courseProgress(c);
      const card = h('a.card.card-hover.tilt.course-card', { href: `#/learn/${c.id}`, 'data-color': c.color, 'data-reveal': '', style: { '--i': Math.min(i, 6) } },
        h('div.course-glyph', { html: icon(c.glyph) }),
        h('span.chip.chip-accent', c.level),
        h('h3', c.title), h('p', c.subtitle),
        h('div.course-meta', h('span', `${c.lessons.length} lessons`), h('span', `${courseMinutes(c)} min`), p.done ? h('span.done', `${p.pct}%`) : null),
        h('div.bar', { style: { '--p': p.pct } }, h('i')));
      tilt(card, 5);
      rail.append(card);
    });
    reveal(el);
  });

  let scene = null;
  return {
    el,
    mounted() { scene = mountScene(canvas, 'light'); requestAnimationFrame(() => h1.querySelectorAll('.split-target').forEach((s) => s.classList.add('in'))); },
    destroy() { scene?.destroy(); arcMap?.destroy(); },
  };
}
