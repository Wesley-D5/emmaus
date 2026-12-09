// Adding Bibles from your own files: an EPUB, a Kindle .mobi, or a copy made in Emmaus on another device.
// One place for it, used by Settings and by the reader's translation menu.
import { h, fmt } from './dom.js';
import { saveOwn } from './own.js';
import { syncOwned, forgetCorpus } from './bible.js';

/**
 * Open the file picker (call this straight from a tap), read every file chosen and keep the Bibles on this device.
 * Resolves with one line per result, or null when nothing was chosen.
 */
export function addBibles({ onStatus = () => {}, onProgress = () => {} } = {}) {
  return new Promise((resolve) => {
    const input = h('input', { type: 'file', multiple: true, hidden: true });
    document.body.append(input);
    let done = false;
    const finish = (v) => { if (done) return; done = true; input.remove(); resolve(v); };
    input.addEventListener('cancel', () => finish(null));
    input.addEventListener('change', async () => {
      const files = [...(input.files || [])];
      if (!files.length) return finish(null);
      const added = [];
      try {
        const { importBibles } = await import('./import.js');
        for (const f of files) {
          onProgress(0.02); onStatus(`Reading ${f.name}…`);
          try {
            for (const bible of await importBibles(f, onProgress)) {
              onStatus(`Saving the ${bible.id}…`);
              await saveOwn(bible, f.name);
              forgetCorpus(bible.id);
              added.push(`${bible.id} (${fmt(bible.verses)} verses)`);
            }
            onProgress(1);
          } catch (e) { added.push(`${f.name}: ${e.message || 'could not be read'}`); }
        }
      } catch (e) { added.push(e.message || 'Could not read the files'); }
      syncOwned();
      finish(added);
    });
    input.click();
  });
}
