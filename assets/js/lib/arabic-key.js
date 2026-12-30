// Spelling search. Harakat and ornamental elongations do not distinguish
// entries. Keep hamza, ta marbuta, and the spelling of the final vowel.
export const arabicText=s=>/\p{Script=Arabic}/u.test(s);
export function arabicKey(s){
  return s.normalize('NFC').replace(/ٱ/g,'ا').replace(/[\p{M}ـ]/gu,'')
    .replace(/\P{L}+/gu,' ').trim().replace(/ +/g,' ');
}
export function arabicShard(text){
  // Bucket by spelling. The server receives only an index file number.
  let n=text.length;
  for(let i=0;i<text.length;i++)n=(n*37+text.charCodeAt(i))%41;
  return n;
}
export const arabicKeys=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهويءآأإؤئةى'].map((letter,i)=>({
  letter,name:['Alif','Ba','Ta','Tha','Jim','Ha (ḥ)','Kha','Dal','Dhal','Ra','Zay','Sin','Shin','Sad','Dad','Ta (ṭ)','Za (ẓ)','Ayn','Ghayn','Fa','Qaf','Kaf','Lam','Mim','Nun','Ha','Waw','Ya','Hamza','Alif with madda','Alif with hamza above','Alif with hamza below','Waw with hamza','Ya with hamza','Ta marbuta','Alif maqsura'][i]
}));
