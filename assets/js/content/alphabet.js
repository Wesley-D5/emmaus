// A keyboard for unpointed Hebrew and unaccented Greek. Letter names,
// including transliteration choices, vary between teaching traditions.
function letters(names,lower,upper='',final={}){
  return names.split(' ').map((name,i)=>({name,letter:lower[i],cap:upper[i],last:final[lower[i]]||''}));
}
export const alphabets={
  H:letters('Aleph Bet Gimel Dalet He Vav Zayin Het Tet Yod Kaf Lamed Mem Nun Samekh Ayin Pe Tsadi Qof Resh Shin Tav',
    'אבגדהוזחטיכלמנסעפצקרשת','',{'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'}),
  G:letters('Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho Sigma Tau Upsilon Phi Chi Psi Omega',
    'αβγδεζηθικλμνξοπρστυφχψω','ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',{'σ':'ς'})
};
export const shelves=[
  ['first-light','Daybreak','Look for a first day and the words that give it shape.','H0216 G5457 H3117G G2250 H4325G G5204 H7307G G4151G'],
  ['homecoming','Belonging','How do families speak about closeness and care?','H0001G G3962 H1121A G5207 H3820A G2588 H2617A G0026'],
  ['bread','Bread and peace','Follow a meal from the bread on the table to the blessing.','H3899H G0740 H7965G H7965I G1515 H2580 G5485 H6419 G4336'],
  ['scrolls','Listening','Try a conversation between a voice, a listener and a response.','H1697G G3056 H6963A H8085G G0191 H6030B H6213A G4160G'],
  ['sinai','Promises','Read the vocabulary of a covenant alongside the language of trust.','H1285 G1242 H0530 G4102G H8451 G3551 H6664G G1343'],
  ['road','First words in Hebrew','Begin on the right. Look for each form in its own setting.','H0216 H0776G H2896A H2009 H8085G H7725G H7965I H2617A','read-hebrew'],
  ['harbor','First words in Greek','Read a sentence, compare its endings and see who acts.','G3056 G2098 G2112 G2147 G1021 G5463 G0026 G4100','read-greek']
].map(([art,name,note,ids,course])=>({art,name,note,ids:ids.split(' '),course}));
