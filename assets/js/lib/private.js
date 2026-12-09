// Only used by a private copy of Emmaus (see tools/build-private.mjs): config.js then names a file of your own
// Bibles that sits on the site behind its PIN, and this loads it onto the device so there is nothing to pick.
import CONFIG from '../../../config.js';
import { owned, saveOwn } from './own.js';
import { syncOwned, forgetCorpus } from './bible.js';
import { toast } from './ui.js';

let busy = false;
export async function initPrivate() {
  if (CONFIG.gate && navigator.onLine !== false) {
    // signed out (the cookie ran out, or the PIN was changed): back to the PIN page instead of a half-working app
    try { const r = await fetch('__pin/check', { cache: 'no-store' }); if (r.status === 401) { location.replace('__pin'); return; } } catch { /* offline */ }
  }
  const b = CONFIG.bundle;
  if (!b || busy || b.ids.every((id) => owned()[id])) return;
  busy = true;
  try {
    const res = await fetch(b.file);
    if (!res.ok) throw new Error(`could not be fetched (${res.status})`);
    toast('Loading your Bibles…', 'book');
    const { importBibles } = await import('./import.js');
    const list = await importBibles(new File([await res.blob()], 'bibles.emmausbible'));
    for (const bible of list) { await saveOwn(bible, 'built in'); forgetCorpus(bible.id); }
    syncOwned();
    toast(`Your ${list.length} Bibles are ready`);
  } catch (e) { console.warn('Built-in Bibles:', e); }
  busy = false;
}
