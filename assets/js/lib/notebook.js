// Shared pieces for the notebook: grouping attached verses, and the "Add to a note" chooser.
import { h, plural } from './dom.js';
import { icon } from './icons.js';
import { openModal, toast } from './ui.js';
import { docList, createDoc, addToDoc } from './store.js';
import { formatRef, fromGv } from './ref.js';

/** Runs of neighbouring verses in one chapter: [{ g, n }] in the order given. */
export function groupVerses(gs) {
  const out = [];
  for (const g of gs) {
    const last = out[out.length - 1];
    if (last && g === last.g + last.n) {
      const a = fromGv(last.g), z = fromGv(g);
      if (a.b === z.b && a.c === z.c) { last.n++; continue; }
    }
    out.push({ g, n: 1 });
  }
  return out;
}
export function groupRef({ g, n }) {
  const a = fromGv(g);
  return { b: a.b, c: a.c, v: a.v, ce: a.c, ve: a.v + n - 1 };
}
export const versesLabel = (gs) => {
  const groups = groupVerses([...gs].sort((a, z) => a - z));
  const first = formatRef(groupRef(groups[0]));
  return groups.length === 1 ? first : `${first} and ${plural(gs.length - groups[0].n, 'more verse')}`;
};
export const docTitle = (d) => (d.title || '').trim() || (d.body || '').trim().split('\n')[0].slice(0, 60) || 'Untitled note';

/** Ask which note the verses go into (or make a new one), then attach them. */
export function addToNote(gs, { onDone } = {}) {
  gs = [...new Set(gs.map(Number))].sort((a, z) => a - z);
  if (!gs.length) return;
  openModal((modal, close) => {
    const put = (id, title, fresh) => {
      const n = fresh ? gs.length : addToDoc(id, gs);
      close();
      toast(n ? `${fresh ? 'New note' : 'Added to'} “${title}”` : `Already in “${title}”`, 'note');
      onDone?.(id);
    };
    const name = h('input', { type: 'text', placeholder: 'New note…', 'aria-label': 'Name for a new note', autocomplete: 'off', enterkeyhint: 'done' });
    const create = () => { const title = name.value.trim() || versesLabel(gs); put(createDoc(title, gs), title, true); };
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } });
    const docs = docList();
    modal.append(
      h('div.modal-head', { html: icon('note-add') }, h('div.pick-head', h('b', 'Add to a note'), h('small', versesLabel(gs)))),
      h('div.modal-body.pick-body',
        h('div.pick-new', h('label.field', name), h('button.btn.btn-gold.btn-sm', { onclick: create, html: `${icon('plus')}<span>Create</span>` })),
        docs.length ? h('div.menu-title', 'Your notes') : h('p.pick-empty', 'You have no notes yet. Name one above, or just tap Create.'),
        ...docs.map((d) => h('button.pal-item', { onclick: () => put(d.id, docTitle(d)) },
          h('span', { html: icon('note') }), h('span.t', docTitle(d)), h('span.s', d.verses.length ? plural(d.verses.length, 'verse') : 'no verses yet')))));
  }, { label: 'Add to a note', focus: !matchMedia('(pointer: coarse)').matches });   // no keyboard popping up over the list on a phone
}
