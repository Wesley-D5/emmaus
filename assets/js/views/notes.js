import {verseId} from '../lib/passage-text.js';
import {reduced} from '../lib/motion.js';
// Notes: your own notebook pages (with any verses you attach), plus verse notes, highlights,
// bookmarks and course reflections. Everything is stored on this device.
import { h, plural, debounce } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { formatRef, refHref, fromGv, gv, parseRef, expandRef } from '../lib/ref.js';
import { getVerseText, localId } from '../lib/bible.js';
import { state, setExcerpt, setHighlight, setNote, toggleBookmark, setReflection, exportData, importData, subscribe,
  docList, createDoc, updateDoc, deleteDoc, addToDoc, removeFromDoc } from '../lib/store.js';
import { toast, openModal, copyText } from '../lib/ui.js';
import { addToNote, groupVerses, groupRef, docTitle } from '../lib/notebook.js';
import { COURSE_IDS, loadCourse } from '../content/courses/index.js';

const TABS = [['mine', 'My notes'], ['notes', 'Verse notes'], ['highlights', 'Highlights'], ['bookmarks', 'Bookmarks'], ['reflections', 'Reflections']];
const when = (t) => (t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '');
const groupText = async ({ g, n }) => (await Promise.all(Array.from({ length: n }, (_, i) => getVerseText(g + i)))).join(' ');

function download() {
  const blob = new Blob([exportData()], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `emmaus-backup-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Backup saved');
}

// ------------------------------------------------------------------ one note
function editor(id) {
  const doc = () => state.docs[id];
  if (!doc()) {
    return { el: h('div.wrap-narrow', h('div.empty', { html: icon('note') }, h('h3', 'That note is not on this device'), h('p', 'It may have been deleted.'), h('a.btn.btn-soft', { href: '#/notes', style: { marginTop: '16px' } }, 'All notes'))), title: 'Notes', destroy() {} };
  }
  const saved = h('span.doc-saved', '');
  const stamp = () => { saved.textContent = `Saved on this device · ${when(doc().t)}`; };
  const flash = debounce(stamp, 500);
  const title = h('input.doc-title', { type: 'text', value: doc().title, placeholder: 'Title', 'aria-label': 'Note title', autocomplete: 'off', enterkeyhint: 'next' });
  const body = h('textarea.doc-body', { placeholder: 'Write anything: what you see, questions, a prayer, an outline…', 'aria-label': 'Note', rows: '6' });
  body.value = doc().body;
  const grow = () => { body.style.height = 'auto'; body.style.height = `${Math.max(160, body.scrollHeight + 2)}px`; };
  title.addEventListener('input', () => { updateDoc(id, { title: title.value }, true); saved.textContent = 'Saving…'; flash(); });
  title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); body.focus(); } });
  body.addEventListener('input', () => { updateDoc(id, { body: body.value }, true); grow(); saved.textContent = 'Saving…'; flash(); });

  const verses = h('div.doc-verses');
  const count = h('span.muted');
  function renderVerses() {
    const d = doc(); if (!d) return;
    const groups = groupVerses(d.verses);
    count.textContent = d.verses.length ? plural(d.verses.length, 'verse') : '';
    verses.replaceChildren(...(groups.length ? groups.map((grp) => {
      const r = groupRef(grp);
      const text = h('p.serif.skeleton', ' ');
      groupText(grp).then((t) => { text.classList.remove('skeleton'); text.textContent = t; }).catch(() => { text.classList.remove('skeleton'); text.textContent = ''; });
      const color = state.highlights[grp.g];
      return h('article.card.note-item', { style: color ? { '--hl-c': `var(--c-${color})` } : null },
        h('header', h('a', { href: refHref(r) }, formatRef(r)), h('span.muted', localId()), h('time', ''),
          h('button.del', { 'aria-label': `Take ${formatRef(r)} out of this note`, title: 'Take out of this note', html: icon('x'), onclick: () => removeFromDoc(id, Array.from({ length: grp.n }, (_, i) => grp.g + i)) })),
        text);
    }) : [h('p.doc-hint', 'No verses yet. Type a reference below, or select verses while reading and tap ', h('span', { html: icon('note-add') }), ' to send them here.')]));
  }

  const ref = h('input', { type: 'text', placeholder: 'Add a verse — e.g. John 3:16-18', 'aria-label': 'Add a verse by reference', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done' });
  const addRef = () => {
    const r = parseRef(ref.value);
    if (!r) { toast('Try a reference like “Romans 8:28”', 'alert'); return; }
    const list = expandRef(r, 200).map((x) => gv(x.b, x.c, x.v));
    const n = addToDoc(id, list);
    toast(n ? `Added ${formatRef(r)}` : 'Already in this note', 'note');
    ref.value = '';
  };
  ref.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addRef(); } });

  const fromHighlights = () => {
    const all = Object.keys(state.highlights).map(Number).sort((a, z) => a - z);
    if (!all.length) { toast('No highlights yet — highlight a verse in the reader first', 'marker'); return; }
    openModal((modal, close) => {
      const picked = new Set();
      const add = h('button.btn.btn-gold.btn-sm', { disabled: true }, 'Add');
      const sync = () => { add.disabled = !picked.size; add.textContent = picked.size ? `Add ${plural(picked.size, 'verse')}` : 'Add'; };
      add.onclick = () => { addToDoc(id, [...picked].sort((a, z) => a - z)); close(); toast('Added to this note', 'note'); };
      modal.append(
        h('div.modal-head', { html: icon('marker') }, h('div.pick-head', h('b', 'Your highlights'), h('small', 'Tap the ones to add')), add),
        h('div.modal-body.pick-body', ...groupVerses(all).map((grp) => {
          const gs = Array.from({ length: grp.n }, (_, i) => grp.g + i);
          const has = gs.every((g) => doc().verses.includes(g));
          const text = h('small', ' ');
          groupText(grp).then((t) => { text.textContent = t; }).catch(() => {});
          const row = h(`button.pick-verse${has ? '.has' : ''}`, { style: { '--hl-c': `var(--c-${state.highlights[grp.g]})` }, 'aria-pressed': 'false' },
            h('i.pick-box', { html: icon('check') }), h('span', h('b', formatRef(groupRef(grp)), has ? h('em', ' · already here') : null), text));
          row.onclick = () => { const on = !row.classList.contains('on'); row.classList.toggle('on', on); row.setAttribute('aria-pressed', String(on)); gs.forEach((g) => (on ? picked.add(g) : picked.delete(g))); sync(); };
          return row;
        })));
    }, { label: 'Add from your highlights', focus: false });
  };

  const asText = async () => {
    const d = doc();
    const parts = [docTitle(d), d.body.trim()];
    for (const grp of groupVerses(d.verses)) parts.push(`${formatRef(groupRef(grp))} (${localId()})\n${await groupText(grp)}`);
    return parts.filter(Boolean).join('\n\n');
  };
  const share = async () => {
    const text = await asText();
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: docTitle(doc()), text }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    copyText(text, 'Note copied');
  };
  const remove = () => {
    if (!confirm(`Delete “${docTitle(doc())}”? This cannot be undone.`)) return;
    deleteDoc(id); toast('Note deleted', 'trash'); location.hash = '#/notes';
  };

  const el = h('div.wrap-narrow.doc',
    h('div.doc-top', h('a.btn.btn-ghost.btn-sm', { href: '#/notes', html: `${icon('chev-l')}<span>All notes</span>` }), h('span.spacer'),
      h('button.btn.btn-soft.btn-sm', { onclick: share, html: `${icon('share')}<span>Share</span>` }),
      h('button.btn.btn-ghost.btn-sm.doc-del', { onclick: remove, 'aria-label': 'Delete this note', html: `${icon('trash')}<span>Delete</span>` })),
    title, saved, body,
    h('div.doc-vhead', h('h2', 'Verses'), count),
    verses,
    h('div.doc-add', h('label.field', { html: icon('plus') }, ref), h('button.btn.btn-soft.btn-sm', { onclick: addRef }, 'Add'),
      h('button.btn.btn-ghost.btn-sm', { onclick: fromHighlights, html: `${icon('marker')}<span>From highlights</span>` })));

  stamp(); renderVerses();
  const offDocs = subscribe('docs', (changed) => { if (!doc()) return; if (!changed || changed === id) { renderVerses(); stamp(); } });
  const offMarks = subscribe('marks', renderVerses);
  return {
    el, title: docTitle(doc()),
    mounted() { grow(); if (!doc().title && !doc().body && !matchMedia('(pointer: coarse)').matches) title.focus({ preventScroll: true }); },
    destroy() {
      offDocs(); offMarks();
      const d = doc();
      if (d && !d.title.trim() && !d.body.trim() && !d.verses.length) deleteDoc(id);      // an untouched blank note leaves nothing behind
    },
  };
}

// ------------------------------------------------------------------ the lists
function lists(ctx) {
  let tab = TABS.some((t) => t[0] === ctx.query.get('tab')) ? ctx.query.get('tab') : 'mine';
  let filter = '';
  let ticket=0,previous='';
  const names=['Notes','Verses','Highlights','Saved','Lessons'];
  const symbols=['note','pen','marker','bookmark','cap'];
  const folders=TABS.map(([id,label],i)=>h('button',{
    'aria-label':label,title:label,
    onclick:()=>choose(id)
  },h('i',{html:icon(symbols[i])}),h('span.folder-wide',label),h('span.folder-short',names[i]),h('small')));
  const seg=h('div.note-folders',{role:'group','aria-label':'Notebook folders'},folders);
  function choose(id){
    if(id===tab)return;
    tab=id;filter='';search.value='';
    history.replaceState(history.state,'','#/notes?tab='+id);
    render();
  }
  const list=h('div.note-list'),noMatch=h('div.note-no-match',{hidden:true},
    h('p','No matching entries.'),h('button.btn.btn-soft.btn-sm',{onclick:()=>{
      search.value='';filter='';render();search.focus({preventScroll:true});
    }},'Clear filter'));
  const search = h('input', { type: 'search', placeholder: 'Filter…', 'aria-label': 'Filter' });
  search.addEventListener('input', () => { filter = search.value.toLowerCase(); render(); });
  const counts = () => ({ mine: Object.keys(state.docs).length, notes: Object.keys(state.notes).length, highlights: Object.keys(state.highlights).length+Object.keys(state.excerpts).length, bookmarks: Object.keys(state.bookmarks).length, reflections: Object.keys(state.reflections).length });
  const newNote = () => { location.hash = `#/notes/${createDoc('')}`; };

  function verseItem(g, { color, note, t, onDelete }) {
    const r = fromGv(+g);
    const text = h('p.serif.skeleton',{'data-scripture':verseId(r,localId())},' ');
    const turn=ticket;
    getVerseText(+g).then(v=>{
      text.classList.remove('skeleton');text.textContent=v;
      if(turn!==ticket||!filter)return;
      item.hidden=!((formatRef(r)+' '+v+' '+(note||'')).toLowerCase().includes(filter));
      noMatch.hidden=!!list.querySelector('.note-item:not([hidden])');
    }).catch(()=>{text.classList.remove('skeleton');text.textContent='Open passage to read this verse.'});
    const item = h('article.card.note-item', { style: color ? { '--hl-c': `var(--c-${color})` } : null },
      h('header', h('a', { href: refHref(r) }, formatRef(r)), h('span.muted', localId()), h('time', when(t)),
        h('button.del.add', { 'aria-label': `Add ${formatRef(r)} to a note`, title: 'Add to a note', onclick: () => addToNote([+g]), html: icon('note-add') }),
        h('button.del', { 'aria-label': 'Remove', title: 'Remove', onclick: onDelete, html: icon('trash') })),
      text, note ? h('p.mine', note) : null);
    return item;
  }
  function docCard(d) {
    const snippet = (d.body || '').trim().replace(/\s+/g, ' ').slice(0, 180);
    const refs = groupVerses(d.verses).slice(0, 3).map((grp) => formatRef(groupRef(grp), { short: true }));
    return h('a.card.doc-card', { href: `#/notes/${d.id}` },
      h('h3', docTitle(d)),
      snippet ? h('p', snippet) : null,
      h('footer', d.verses.length ? h('span.doc-refs', { html: icon('book') }, `${refs.join(' · ')}${groupVerses(d.verses).length > 3 ? ' …' : ''}`) : h('span.muted', 'No verses yet'), h('time', when(d.t))));
  }

  async function render() {
    const turn=++ticket;
    const c=counts();
    noMatch.hidden=true;
    for(const [i,button] of folders.entries()){
      const [id,label]=TABS[i],count=c[id];
      button.lastChild.textContent=count>99?'99+':String(count);
      button.lastChild.hidden=!count;
      button.setAttribute('aria-label',label+(count?', '+count:''));
      button.setAttribute('aria-pressed',String(id===tab));
    }
    search.placeholder='Filter '+TABS.find(([id])=>id===tab)[1].toLowerCase();
    list.classList.toggle('doc-grid', tab === 'mine');
    let items = [];
    if (tab === 'mine') {
      const docs = docList().filter((d) => !filter || `${d.title} ${d.body}`.toLowerCase().includes(filter));
      items=docs.map(docCard);
    } else if (tab === 'notes') items = Object.entries(state.notes).sort((a, b) => b[1].t - a[1].t).map(([g, n]) => verseItem(g, { color: state.highlights[g], note: n.text, t: n.t, onDelete: () => setNote(+g, '') }));
    else if (tab === 'highlights') {
      const clips=Object.entries(state.excerpts).sort((a,b)=>b[1].t-a[1].t)
        .filter(([,x])=>!filter||[x.label,...x.parts.map(p=>p.text)].join(' ').toLowerCase().includes(filter));
      const quotes=clips.map(([id,x])=>h('article.card.note-item.excerpt-item',{style:{'--hl-c':'var(--c-'+x.color+')'}},
        h('header',h('a',{href:x.href},x.label),h('time',when(x.t)),
          h('button.del',{'aria-label':'Remove text highlight',title:'Remove text highlight',onclick:()=>setExcerpt(id,null),html:icon('trash')})),
        h('p.serif',x.parts.map(p=>p.text).join(' '))));
      items=quotes.concat(Object.entries(state.highlights).sort((a,b)=>a[0]-b[0]).map(([g,color])=>
        verseItem(g,{color,note:state.notes[g]?.text,onDelete:()=>setHighlight(+g,null)})));
    }
    else if (tab === 'bookmarks') items = Object.entries(state.bookmarks).sort((a, b) => b[1] - a[1]).map(([g, t]) => verseItem(g, { t, onDelete: () => toggleBookmark(+g) }));
    else {
      const entries = Object.entries(state.reflections);
      const ids=[...new Set(entries.map(([key])=>key.split('/')[0]))].filter(id=>COURSE_IDS.includes(id));
      const courses = Object.fromEntries((await Promise.all(ids.map(loadCourse))).filter(Boolean).map((x) => [x.id, x]));
      if(turn!==ticket)return;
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
      mine: ['note', 'Start your first note', 'Give it any name, write whatever you like, and collect the verses that belong with it.'],
      notes: ['pen', 'No verse notes yet', 'Select a verse in the reader and choose Note.'],
      highlights: ['marker', 'No highlights yet', 'Select a verse in the reader and pick a colour.'],
      bookmarks: ['bookmark', 'No bookmarks yet', 'Select a verse in the reader and tap the bookmark.'],
      reflections: ['cap', 'No reflections yet', 'Each lesson ends with a question. What you write there appears here.'],
    }[tab];
    list.replaceChildren(...items);
    if(!items.length){
      if(filter)noMatch.hidden=false;
      else list.append(h('div.empty.folder-empty',{html:icon(empty[0])},h('h3',empty[1]),h('p',empty[2]),
        tab==='mine'?null:h('a.btn.btn-soft.btn-sm',{href:tab==='reflections'?'#/learn':'#/read'},
          tab==='reflections'?'Explore lessons':'Open reader')));
    }
    if(previous!==tab&&previous&&list.isConnected&&!reduced()&&list.animate){
      const index=id=>TABS.findIndex(([name])=>id===name);
      list.animate([{translate:(index(tab)>index(previous)?13:-13)+'px 0',opacity:.3},
        {translate:'0 0',opacity:1}],{duration:305,easing:'cubic-bezier(.2,.82,.22,1)'});
    }
    previous=tab;
  }

  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    try { toast(importData(await f.text())); render(); } catch (e) { toast(e.message || 'That file could not be read', 'alert'); }
    file.value = '';
  });

  const el=h('div.wrap.notebook',
    h('header.notebook-head',h('h1','Notes'),
      h('button.btn.btn-gold',{onclick:newNote,html:icon('plus')},h('span','New note'))),
    seg,
    h('div.notebook-tools',
      h('label.field',{html:icon('search')},search),
      h('span.spacer'),
      h('button.btn.btn-soft.btn-sm',{onclick:download,html:icon('download'),'aria-label':'Back up notes',title:'Back up notes'},h('span','Back up')),
      h('button.btn.btn-ghost.btn-sm',{onclick:()=>file.click(),html:icon('upload'),'aria-label':'Restore backup',title:'Restore backup'},h('span','Restore')),file),
    list,noMatch,
    h('div.note-storage',{html:icon('check')},h('span','Available offline on this device. Back up to keep a separate copy.')));

  const offs = [subscribe('marks', () => render()),subscribe('excerpts', () => render()), subscribe('docs', () => render())];
  return { el, title: 'Notes', ready: render(), select:choose, destroy() { ticket++;offs.forEach((off) => off()); } };
}

export default async function view(ctx) {
  const el = h('div.notes-view');
  let cur = null, shown;
  async function show(c) {
    const id = c.params[0] || '';
    if(cur&&id===shown&&!id){
      const name=c.query.get('tab');
      cur.select(TABS.some(([id])=>id===name)?name:'mine');
      return;
    }
    cur?.destroy();
    cur = id ? editor(id) : lists(c);
    shown = id;
    await cur.ready;
    el.replaceChildren(cur.el);
    api.title = cur.title;
    cur.mounted?.();
  }
  const api = {
    el, title: 'Notes',
    async update(c) { await show(c); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); },
    destroy() { cur?.destroy(); },
  };
  await show(ctx);
  return api;
}
