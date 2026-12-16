// Export clean chapter arrays for the local speech renderer. No network calls.
import { readFileSync } from 'node:fs';
import { BOOKS, TRANSLATIONS } from '../../assets/js/lib/books.js';
import { cleanBook, editionKey } from '../../assets/js/lib/edition-text.js';

for (const tr of process.argv.slice(2).length ? process.argv.slice(2) : TRANSLATIONS) {
  if (!TRANSLATIONS.includes(tr)) throw new Error('Unknown translation ' + tr);
  for (const { id, name, v } of BOOKS) {
    const source = JSON.parse(readFileSync(new URL('../../data/text/' + tr + '/' + id + '.json', import.meta.url)));
    cleanBook(tr, id, source).forEach((lines, idx) => {
      if (!lines.some(Boolean) || lines.length !== v[idx]) throw new Error(tr + ' ' + id + ' ' + (idx + 1));
      const ch = idx + 1;
      const book = (id === 'psa' ? 'Psalm' : name).replace(/^[123]/, n => ['', 'First', 'Second', 'Third'][n]);
      const title = book + (v.length > 1 ? (id === 'psa' ? ' ' : ', chapter ') + ch : '') + '.';
      console.log(JSON.stringify({ tr, id, ch, title, lines, key: editionKey(lines) }));
    });
  }
}
