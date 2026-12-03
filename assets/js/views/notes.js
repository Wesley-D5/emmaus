// Your notes, highlights, bookmarks and course reflections — all stored on this device.
import { h, plural } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { formatRef, refHref, fromGv } from '../lib/ref.js';
import { getVerseText, localId } from '../lib/bible.js';
import { state, setHighlight, setNote, toggleBookmark, setReflection, exportData, importData, subscribe } from '../lib/store.js';
import { toast } from '../lib/ui.js';
import { COURSE_IDS, loadCourse } from '../content/courses/index.js';

const TABS = [['notes', 'Notes', 'pen'], ['highlights', 'Highlights', 'marker'], ['bookmarks', 'Bookmarks', 'bookmark'], ['reflections', 'Reflections', 'cap']];
const when = (t) => (t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '');

export default async function view(ctx) {
  let tab = TABS.some((t) => t[0] === ctx.query.get('tab')) ? ctx.query.get('tab') : 'notes';
  let filter = '';
  const seg = h('div.seg');
  const list = h('div.note-list');
  const search = h('input', { type: 'search', placeholder: 'Filter…', 'aria-label': 'Filter' });
  search.addEventListener('input', () => { filter = search.value.toLowerCase(); render(); });

  const counts = () => ({ notes: Object.keys(state.notes).length, highlights: Object.keys(state.highlights).length, bookmarks: Object.keys(state.bookmarks).length, reflections: Object.keys(state.reflections).length });

  function verseItem(g, { color, note, t, onDelete }) {
    const r = fromGv(+g);
    const text = h('p.serif.skeleton', ' ');
    getVerseText(+g).then((v) => { text.classList.remove('skeleton'); text.textContent = v; if (filter && !(`${formatRef(r)} ${v} ${note || ''}`.toLowerCase().includes(filter))) item.hidden = true; }).catch(() => { text.textContent = ''; });
    const item = h('article.card.note-item', { style: color ? { '--hl-c': `var(--c-${color})` } : null },
      h('header', h('a', { href: refHref(r) }, formatRef(r)), h('span.muted', localId()), h('time', when(t)),
        h('button.del', { 'aria-label': 'Remove', title: 'Remove', onclick: onDelete, html: icon('trash') })),
      text, note ? h('p.mine', note) : null);
    return item;
  }

  async function render() {
    const c = counts();
    seg.replaceChildren(...TABS.map(([id, label]) => h(`button${id === tab ? '.on' : ''}`, { onclick: () => { tab = id; history.replaceState(null, '', `#/notes?tab=${id}`); render(); } }, `${label}${c[id] ? ` · ${c[id]}` : ''}`)));
    let items = [];
    if (tab === 'notes') items = Object.entries(state.notes).sort((a, b) => b[1].t - a[1].t).map(([g, n]) => verseItem(g, { color: state.highlights[g], note: n.text, t: n.t, onDelete: () => setNote(+g, '') }));
    else if (tab === 'highlights') items = Object.entries(state.highlights).sort((a, b) => a[0] - b[0]).map(([g, color]) => verseItem(g, { color, note: state.notes[g]?.text, onDelete: () => setHighlight(+g, null) }));
    else if (tab === 'bookmarks') items = Object.entries(state.bookmarks).sort((a, b) => b[1] - a[1]).map(([g, t]) => verseItem(g, { t, onDelete: () => toggleBookmark(+g) }));
    else {
      const entries = Object.entries(state.reflections);
      const courses = Object.fromEntries((await Promise.all(COURSE_IDS.map(loadCourse))).filter(Boolean).map((x) => [x.id, x]));
      items = entries.filter(([, text]) => !filter || text.toLowerCase().includes(filter)).map(([key, text]) => {
        const [cid, lid, idx] = key.split('/');
        const course = courses[cid], lesson = course?.lessons.find((l) => l.id === lid);
        const prompt = lesson?.blocks[+idx]?.prompt;
        return h('article.card.note-item', { dataset: { color: course?.color || 'gold' }, style: { '--hl-c': 'var(--accent)' } },
          h('header', h('a', { href: `#/learn/${cid}/${lid}` }, lesson ? `${course.title} · ${lesson.title}` : key),
            h('time', ''), h('button.del', { 'aria-label': 'Remove', onclick: () => { setReflection(key, ''); render(); }, html: icon('trash') })),
          prompt ? h('p.serif', { style: { fontStyle: 'italic' } }, prompt) : null, h('p.mine', text));
      });
    }
    const empty = {
      notes: ['pen', 'No notes yet', 'Select a verse in the reader and choose Note.'],
      highlights: ['marker', 'No highlights yet', 'Select a verse in the reader and pick a colour.'],
      bookmarks: ['bookmark', 'No bookmarks yet', 'Select a verse in the reader and tap the bookmark.'],
      reflections: ['cap', 'No reflections yet', 'Each lesson ends with a question. What you write there appears here.'],
    }[tab];
    list.replaceChildren(...(items.length ? items : [h('div.empty', { html: icon(empty[0]) }, h('h3', empty[1]), h('p', empty[2]))]));
  }

  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    try { importData(await f.text()); toast('Backup restored'); render(); } catch (e) { toast(e.message || 'That file could not be read', 'alert'); }
    file.value = '';
  });
  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `emmaus-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Backup saved');
  };

  const c = counts();
  const el = h('div.wrap',
    h('header.page-head', h('div.kicker', 'Your study'), h('h1', 'Notes & highlights'),
      h('p', `${plural(c.notes, 'note')}, ${plural(c.highlights, 'highlight')}, ${plural(c.bookmarks, 'bookmark')}. Everything here lives only in this browser — save a backup to keep it or move it to another device.`)),
    h('div.lib-tools', seg, h('span.spacer'), h('label.field', { style: { height: '38px', maxWidth: '220px' }, html: icon('search') }, search),
      h('button.btn.btn-soft.btn-sm', { onclick: download, html: `${icon('download')}<span>Back up</span>` }),
      h('button.btn.btn-ghost.btn-sm', { onclick: () => file.click(), html: `${icon('upload')}<span>Restore</span>` }), file),
    list);

  const off = subscribe('marks', () => render());
  await render();
  return { el, title: 'Notes', destroy() { off(); } };
}
