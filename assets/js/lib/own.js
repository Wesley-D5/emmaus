// Bibles you added from your own files. The text is kept in this browser's IndexedDB,
// on this device only: it is never uploaded and is not part of the Emmaus site.
import { settings, setSetting } from './store.js';
import { BOOKS } from './books.js';

const DB = 'emmaus-own', STORE = 'books';
let dbp = null;
function open() {
  return (dbp ||= new Promise((res, rej) => {
    if (!('indexedDB' in window)) { rej(new Error('This browser cannot store Bibles on the device.')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => { dbp = null; rej(r.error || new Error('Storage is unavailable.')); };
  }));
}
const done = (tx) => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error || new Error('Could not save to this device.')); });
const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const range = (id) => IDBKeyRange.bound(`${id}/`, `${id}/￿`);

/** { ID: { name, verses, t, file } } for every Bible added on this device. */
export const owned = () => settings.own || {};
export const isOwned = (id) => !!owned()[id];

const mem = new Map();
/** One book of an added Bible: [chapter][verse] strings. */
export function ownBook(id, b) {
  const k = `${id}/${b}`;
  if (!mem.has(k)) {
    mem.set(k, open().then((db) => req(db.transaction(STORE).objectStore(STORE).get(k))).then((book) => {
      if (!book) throw new Error(`Your copy of the ${id} is no longer stored on this device. Add the file again in Settings.`);
      return book;
    }).catch((e) => { mem.delete(k); throw e; }));
  }
  return mem.get(k);
}
export async function ownAll(id) { return Promise.all(BOOKS.map((_, b) => ownBook(id, b))); }

/** Save an imported Bible ({ id, name, books, verses }) on this device. */
export async function saveOwn(bible, file = '') {
  const db = await open();
  const tx = db.transaction(STORE, 'readwrite');
  const store = tx.objectStore(STORE);
  store.delete(range(bible.id));
  bible.books.forEach((book, b) => store.put(book, `${bible.id}/${b}`));
  await done(tx);
  for (const k of [...mem.keys()]) if (k.startsWith(`${bible.id}/`)) mem.delete(k);
  setSetting('own', { ...owned(), [bible.id]: { name: bible.name, verses: bible.verses, t: Date.now(), file } });
  try { navigator.storage?.persist?.(); } catch { /* optional */ }
}
export async function removeOwn(id) {
  const db = await open();
  const tx = db.transaction(STORE, 'readwrite');
  tx.objectStore(STORE).delete(range(id));
  await done(tx);
  for (const k of [...mem.keys()]) if (k.startsWith(`${id}/`)) mem.delete(k);
  const rest = { ...owned() };
  delete rest[id];
  setSetting('own', rest);
}
