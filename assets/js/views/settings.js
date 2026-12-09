// Settings, offline downloads, backup, and the About / credits page.
import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import CONFIG from '../../../config.js';
import { settings, setSetting, exportData, importData, wipe, state } from '../lib/store.js';
import { TRANSLATIONS, availableTranslations, getChapter, syncOwned, forgetCorpus, DATA_BASE, DATA_CACHE } from '../lib/bible.js';
import { owned, saveOwn, removeOwn, ownAll } from '../lib/own.js';
import { fmt } from '../lib/dom.js';
import { toast } from '../lib/ui.js';

const row = (title, sub, control) => h('div.set-row', h('div', h('b', title), sub ? h('small', sub) : null), control);
function seg(options, value, onPick) {
  const el = h('div.seg', options.map(([id, label]) => h(`button${id === value ? '.on' : ''}`, { dataset: { id } }, label)));
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    el.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); onPick(b.dataset.id);
  });
  return el;
}
function toggle(key, label) {
  const sw = h(`button.switch${settings[key] ? '.on' : ''}`, { role: 'switch', 'aria-checked': String(!!settings[key]), 'aria-label': label });
  sw.onclick = () => { setSetting(key, !settings[key]); sw.classList.toggle('on', settings[key]); sw.setAttribute('aria-checked', String(settings[key])); };
  return sw;
}

function appearance() {
  const size = h('input', { type: 'range', min: '15', max: '28', step: '1', value: String(settings.fontSize), 'aria-label': 'Reading text size', style: { width: '180px' } });
  const sample = h('span.serif', { style: { fontSize: `${settings.fontSize}px` } }, 'In the beginning');
  size.addEventListener('input', () => { setSetting('fontSize', +size.value); sample.style.fontSize = `${size.value}px`; });
  const tr = h('select', { 'aria-label': 'Default translation' }, availableTranslations().map((t) => h('option', { value: t.id, selected: t.id === settings.translation }, `${t.id} — ${t.name}`)));
  tr.addEventListener('change', () => setSetting('translation', tr.value));
  return h('section.card.set-card', { 'data-reveal': '' }, h('h2', 'Reading & appearance'), h('p', 'These are remembered on this device.'),
    row('Theme', 'Ink at night, parchment by day.', seg([['dark', 'Dark'], ['light', 'Light'], ['auto', 'Match system']], settings.theme, (v) => setSetting('theme', v))),
    row('Default translation', 'Used by the reader, search and verse previews.', h('label.field', { style: { maxWidth: '340px' } }, tr)),
    row('Reading size', null, h('div.row', size, sample)),
    row('Layout', 'Flowing paragraphs, or one verse per line.', seg([['paragraph', 'Paragraphs'], ['lines', 'Verse per line']], settings.layout, (v) => setSetting('layout', v))),
    row('Verse numbers', null, toggle('verseNumbers', 'Verse numbers')),
    row('Reduce motion', 'Turns off animation everywhere. Your system setting is respected automatically.', toggle('reduceMotion', 'Reduce motion')));
}

/** Bibles added from the reader's own e-book files. Read and stored on this device only. */
function ownBibles(refresh, note = '') {
  const bar = h('i');
  const line = h('div.progress-line', { hidden: true }, bar);
  const status = h('small', { style: { display: 'block', marginTop: '8px' } }, note);
  const file = h('input', { type: 'file', multiple: true, hidden: true });
  let busy = false;
  file.addEventListener('change', async () => {
    const files = [...(file.files || [])];
    file.value = '';
    if (!files.length || busy) return;
    busy = true; line.hidden = false;
    const { importBible } = await import('../lib/import.js');
    const added = [];
    for (const f of files) {
      bar.style.width = '2%'; status.textContent = `Reading ${f.name}…`;
      try {
        const bible = await importBible(f, (p) => { bar.style.width = `${Math.max(2, p * 92)}%`; });
        status.textContent = `Saving the ${bible.id} on this device…`;
        await saveOwn(bible, f.name);
        forgetCorpus(bible.id);
        bar.style.width = '100%';
        added.push(`${bible.id} (${fmt(bible.verses)} verses${bible.missing.length > 12 ? `, ${bible.missing.length} chapters look incomplete` : ''})`);
      } catch (e) { added.push(`${f.name}: ${e.message || 'could not be read'}`); }
    }
    busy = false;
    syncOwned();
    toast(added.length === 1 ? `Added ${added[0]}` : 'Finished adding Bibles');
    refresh(`Added: ${added.join(' · ')}`);
  });
  const sendCopy = async (id, btn) => {
    btn.disabled = true;
    try {
      const { makePack } = await import('../lib/import.js');
      const blob = await makePack({ id, name: owned()[id].name, books: await ownAll(id) });
      const name = `${id}.emmausbible`;
      const shareFile = new File([blob], name, { type: 'application/octet-stream' });
      if (navigator.canShare?.({ files: [shareFile] })) { try { await navigator.share({ files: [shareFile], title: `${id} for Emmaus` }); btn.disabled = false; return; } catch (e) { if (e?.name === 'AbortError') { btn.disabled = false; return; } } }
      const a = h('a', { href: URL.createObjectURL(blob), download: name });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Copy saved — open it in Emmaus on your other device');
    } catch (e) { toast(e.message || 'Could not make a copy', 'alert'); }
    btn.disabled = false;
  };
  const list = Object.entries(owned()).sort((a, z) => a[0].localeCompare(z[0])).map(([id, o]) => row(`${id} — ${o.name}`, `${fmt(o.verses || 0)} verses · on this device · works offline`,
    h('div.row', h('button.btn.btn-soft.btn-sm', { title: 'Make a small file you can open in Emmaus on another device', onclick: (e) => sendCopy(id, e.currentTarget), html: `${icon('share')}<span>Copy to another device</span>` }),
      h('button.btn.btn-ghost.btn-sm', { 'aria-label': `Remove the ${id}`, onclick: async () => { if (!confirm(`Remove your copy of the ${id} from this device?`)) return; await removeOwn(id); forgetCorpus(id); syncOwned(); if (settings.translation === id) setSetting('translation', 'BSB'); if (settings.parallel === id) setSetting('parallel', ''); refresh(`Removed the ${id}.`); }, html: `${icon('trash')}<span>Remove</span>` }))));
  return h('section.card.set-card#bibles', { 'data-reveal': '' }, h('h2', 'Your Bibles'),
    h('p', 'Add a Bible you own as an e-book — NIV, ESV, NASB, CSB, NLT, NRSV and others — and read it here with search, notes and offline access. Emmaus opens the file on this device and keeps the text here. Nothing is uploaded, and it never becomes part of the Emmaus website.'),
    ...list,
    row('Add a Bible', 'EPUB or Kindle (.mobi) files without copy protection, or a copy made on another device.',
      h('button.btn.btn-gold.btn-sm', { onclick: () => file.click(), html: `${icon('plus')}<span>Choose file</span>` })),
    line, status, file,
    h('p.muted', { style: { fontSize: '13px', margin: '14px 0 0' } }, 'On an iPhone: send the file to the phone (AirDrop or iCloud Drive), then choose it here from Files. Quicker still, add it on your laptop, tap “Copy to another device”, and open that small file here on the phone.'));
}

function licensed() {
  const field = (id, key, where, url) => {
    const input = h('input', { type: 'text', value: settings[key] || '', placeholder: CONFIG[key] ? 'A site-wide key is already set' : 'Paste your key', autocomplete: 'off', spellcheck: 'false', 'aria-label': `${id} API key` });
    const status = h('small', { style: { display: 'block', marginTop: '6px' } });
    const test = h('button.btn.btn-soft.btn-sm', 'Save & test');
    test.onclick = async () => {
      setSetting(key, input.value.trim());
      if (!input.value.trim() && !CONFIG[key]) { status.textContent = 'Key removed.'; return; }
      status.textContent = 'Checking…';
      try { const v = await getChapter(id, 42, 3); status.textContent = `Working: “${(v[15] || '').slice(0, 70)}…”`; toast(`${id} is ready`); }
      catch (e) { status.textContent = e.message || 'That key did not work.'; }
    };
    return row(`${id} key`, null, h('div', { style: { flex: '1 1 320px' } }, h('div.row', h('label.field', input), test),
      h('small', { style: { display: 'block', marginTop: '6px' } }, 'Free for personal use from ', h('a', { href: url, target: '_blank', rel: 'noopener', style: { color: 'var(--gold)' } }, where), '.'), status));
  };
  return h('section.card.set-card', { 'data-reveal': '' }, h('h2', 'ESV and NLT online'),
    h('p', 'If you have not added your own copy above, Emmaus can show these two live from their publishers once you add a free key. Keys stay on this device and are never included in backups.'),
    field('ESV', 'esvKey', 'api.esv.org', 'https://api.esv.org/'),
    field('NLT', 'nltKey', 'api.nlt.to', 'https://api.nlt.to/'),
    h('p.muted', { style: { fontSize: '13px', margin: '14px 0 0' } }, 'With a key, ESV and NLT need a connection each time and appear in the reader and compare panel only. A copy you add yourself also works offline and in search.'));
}

function offline() {
  const bar = h('i'); const status = h('small', { style: { display: 'block', marginTop: '8px' } }, '');
  const line = h('div.progress-line', { hidden: true }, bar);
  const supported = 'caches' in window;
  let busy = false;
  async function grab(pick, label) {
    if (busy) return; busy = true; line.hidden = false; bar.style.width = '0%';
    try {
      const packs = await (await fetch(`${DATA_BASE}manifest.json`, { cache: 'no-cache' })).json();
      const files = pick(packs);
      const total = files.reduce((a, f) => a + f[1], 0);
      const cache = await caches.open(DATA_CACHE);
      let done = 0, failed = 0, i = 0;
      const worker = async () => {
        while (i < files.length) {
          const [f, n] = files[i++]; const url = DATA_BASE + f;
          try { if (!(await cache.match(url))) await cache.add(url); } catch { failed++; }
          done += n; bar.style.width = `${(done / total) * 100}%`;
          status.textContent = `${label}: ${Math.round(done / 1048576)} of ${Math.round(total / 1048576)} MB`;
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      status.textContent = failed ? `${label}: finished, but ${failed} files did not download. Try again on a better connection.` : `${label} is saved on this device.`;
      if (!failed) toast('Saved for offline use');
      navigator.storage?.persist?.();
    } catch (e) { status.textContent = e.message || 'Download failed.'; }
    busy = false; usage();
  }
  const use = h('small');
  const usage = async () => {
    try { const e = await navigator.storage.estimate(); use.textContent = `Emmaus is using ${Math.round((e.usage || 0) / 1048576)} MB on this device.`; } catch { /* not supported */ }
  };
  usage();
  const live = !!navigator.serviceWorker?.controller;
  // Installed on a home screen there is no reload button, so offer one that also fetches the newest version.
  const update = async (e) => {
    const btn = e.currentTarget; btn.disabled = true; status.textContent = 'Checking for a newer version…';
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await reg.update();
        const sw = reg.installing || reg.waiting;
        if (sw) await new Promise((res) => { const t = setTimeout(res, 12000); sw.addEventListener('statechange', () => { if (sw.state === 'activated' || sw.state === 'redundant') { clearTimeout(t); res(); } }); });
      }
    } catch { /* offline: just reload what is saved */ }
    location.reload();
  };
  return h('section.card.set-card', { 'data-reveal': '' }, h('h2', 'Offline'),
    h('p', live ? 'Offline mode is on. The app itself is already saved; anything you open is kept for next time.' : 'Once you open Emmaus from its web address, the app saves itself and everything you open is kept for next time.'),
    supported ? row('Study pack', 'Berean Standard Bible, Hebrew and Greek, lexicon and cross-references. About 42 MB.',
      h('button.btn.btn-soft.btn-sm', { onclick: () => grab((p) => p.core, 'Study pack'), html: `${icon('download')}<span>Download</span>` })) : null,
    supported ? row('Other translations', 'KJV, ASV, YLT and NHEB. About 16 MB.',
      h('button.btn.btn-soft.btn-sm', { onclick: () => grab((p) => Object.values(p.translations).flat(), 'Translations'), html: `${icon('download')}<span>Download</span>` })) : null,
    row('Update', 'Get the newest version of Emmaus and reload. Your notes and Bibles are kept.',
      h('button.btn.btn-soft.btn-sm', { onclick: update, html: `${icon('refresh')}<span>Check for updates</span>` })),
    supported ? null : h('p.muted', 'This browser does not support offline storage.'),
    line, status, h('div', { style: { marginTop: '10px' } }, use),
    h('p.muted', { style: { fontSize: '13px', margin: '14px 0 0' } }, 'On an iPhone: open Emmaus in Safari, tap Share, then “Add to Home Screen”. It then opens full screen like an app, and what you save on the phone is kept there.'));
}

function data() {
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    try { importData(await f.text()); toast('Backup restored'); } catch (e) { toast(e.message || 'That file could not be read', 'alert'); }
    file.value = '';
  });
  const download = () => {
    const a = h('a', { href: URL.createObjectURL(new Blob([exportData()], { type: 'application/json' })), download: `emmaus-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup saved');
  };
  const n = Object.keys(state.docs).length + Object.keys(state.notes).length + Object.keys(state.highlights).length + Object.keys(state.bookmarks).length;
  return h('section.card.set-card', { 'data-reveal': '' }, h('h2', 'Your data'),
    h('p', 'There are no accounts and nothing is sent anywhere. Notes, highlights, reading history and course progress live only in this browser.'),
    row('Back up', `${n} notes, highlights and bookmarks, plus your progress.`, h('button.btn.btn-soft.btn-sm', { onclick: download, html: `${icon('download')}<span>Save a backup file</span>` })),
    row('Restore', 'Merge a backup file into this device.', h('button.btn.btn-soft.btn-sm', { onclick: () => file.click(), html: `${icon('upload')}<span>Choose file</span>` })),
    row('Start over', 'Erase notes, highlights, history and progress on this device. Settings are kept.',
      h('button.btn.btn-ghost.btn-sm', { onclick: () => { if (confirm('Erase all notes, highlights, reading history and course progress on this device? This cannot be undone.')) { wipe(); toast('Everything cleared'); } }, html: `${icon('trash')}<span>Erase</span>` })),
    file);
}

const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
function about() {
  return h('section.card.set-card#about', { 'data-reveal': '' }, h('h2', `About ${CONFIG.name}`),
    h('p', 'On the road to Emmaus two travellers had the Scriptures opened to them and found their hearts burning. This app exists for that moment: careful tools, and courses that teach you to read for yourself. It is free, has no ads or accounts, and works without a connection.'),
    h('div.credit', h('b', 'Bible text. '), 'Berean Standard Bible, King James Version, American Standard Version, Young’s Literal Translation and New Heart English Bible are in the public domain. Text files come from the ', link('https://github.com/scrollmapper/bible_databases', 'scrollmapper Bible databases'), '.'),
    h('div.credit', h('b', 'Hebrew, Greek and lexicons. '), 'Tagged Hebrew Old Testament (TAHOT), tagged Greek New Testament (TAGNT) and the brief lexicons (TBESH, TBESG) are from ', link('https://github.com/STEPBible/STEPBible-Data', 'STEPBible Data'), ', created by Tyndale House, Cambridge (', link('https://www.stepbible.org', 'STEPBible.org'), '), licensed ', link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), '. The data has been reformatted for this app.'),
    h('div.credit', h('b', 'Cross-references. '), 'From ', link('https://www.openbible.info/labs/cross-references/', 'OpenBible.info'), ', licensed CC BY. Emmaus keeps the most-agreed references for each verse.'),
    ...TRANSLATIONS.filter((t) => t.notice).map((t) => h('div.credit', h('b', `${t.id}. `), t.notice, ' Not included with Emmaus: shown only from a copy or key you add yourself.')),
    h('div.credit', h('b', 'Narration. '), 'The Berean Standard Bible is read by Bob Souer, Barry Hays and Jordan Gilbert; their recordings are dedicated to the public domain and streamed from ', link('https://openbible.com/audio/', 'openbible.com'), '. Parts of the King James, American Standard and Young’s Literal versions are read by ', link('https://librivox.org', 'LibriVox'), ' volunteers; those recordings are in the public domain and streamed from the ', link('https://archive.org', 'Internet Archive'), '. The ESV is read by David Cochran Heath and streamed from Crossway’s esv.org only for readers who have added their own ESV key. Recordings of the NIV, NLT, CSB and NASB belong to their publishers, so Emmaus links to the publishers’ own free players instead of playing them.'),
    h('div.credit', h('b', 'Typefaces. '), 'Fraunces, Literata, Inter and Noto Serif Hebrew, each under the SIL Open Font License.'),
    h('div.credit', h('b', 'Courses and introductions. '), 'Written for Emmaus. They draw on widely shared scholarship about how biblical literature works, and they will contain mistakes: test everything against the text itself.'),
    h('div.credit', h('b', 'Independence. '), 'Emmaus is an independent project. It is not affiliated with, endorsed by, or derived from the materials of BibleProject, Logos Bible Software (Faithlife), Crossway or Tyndale House Publishers.'),
    h('div.credit', h('b', 'Keyboard. '), '⌘K or / opens search and commands. In the reader, ← and → change chapter.'));
}

export default async function view(ctx) {
  const isAbout = ctx.params[0] === 'about';
  const body = h('div.settings');
  const render = (note) => {
    body.replaceChildren(...(isAbout ? [about(), offline(), data()] : [appearance(), ownBibles(render, note), licensed(), offline(), data(), about()]));
    if (note != null) body.querySelectorAll('[data-reveal]').forEach((n) => n.removeAttribute('data-reveal'));    // a redraw in place: nothing to animate in
  };
  render();
  const el = h('div.wrap-narrow',
    h('header.page-head', h('div.kicker', isAbout ? 'About' : 'Settings'), h('h1', isAbout ? 'What this is, and who to thank.' : 'Make it yours.')), body);
  return { el, title: isAbout ? 'About' : 'Settings', mounted() { if (ctx.query?.has('bibles')) setTimeout(() => body.querySelector('#bibles')?.scrollIntoView({ block: 'center' }), 60); } };
}
