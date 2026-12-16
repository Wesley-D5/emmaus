// Preserve vowel points in a displayed form. Fold them for keyboard lookup.
// A search can find a form without choosing a Greek accent or vowel marks.
export const surface=s=>String(s||'').normalize('NFC').replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu,'').trim();
export const plain=s=>String(s||'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase()
  .replace(/ς/g,'σ').replace(/[^\p{L}\p{N}]+/gu,'');
export const lexChunk=id=>id[0].toLowerCase()+Math.floor(parseInt(id.slice(1),10)/1000);
export const normalizeId=id=>String(id||'').trim().replace(/^([hHgG])\s*0*(\d{1,5})([a-z]?)$/i,
  (_,letter,n,suffix)=>letter.toUpperCase()+n.padStart(4,'0')+suffix.toUpperCase());
export const entryLabel=id=>String(id||'').replace(/^([a-z])0+(\d)/i,'$1$2');
