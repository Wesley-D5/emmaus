// Official publisher links checked against both BibleProject guide catalogues
// and both overview collections. No third-party streams, cookies, or tracking
// are loaded by Emmaus. A person chooses when to visit the publisher.
import {BOOKS} from '../lib/ref.js';
export const CLASSROOM='https://bibleproject.com/classroom/';
export const ONLINE_CLASSES=[
  ['meditation-literature','Reading the Bible as Meditation Literature','Psalms 1–2','psa','poets-craft'],
  ['introduction-to-the-hebrew-bible','Introduction to the Hebrew Bible','Old Testament','gen','ancient-eyes'],
  ['art-of-biblical-words','Art of Biblical Words','Word study','','words'],
  ['heaven-and-earth','Heaven and Earth','Genesis 1','gen','heaven-and-earth'],
  ['adam-to-noah','Adam to Noah','Genesis 2–5','gen','beginnings'],
  ['noah-to-abraham','Noah to Abraham','Genesis 6–11','gen','beginnings'],
  ['abraham','Abraham','Genesis 12–25','gen','covenant'],
  ['jacob','Jacob','Genesis 25–36','gen','jacob'],
  ['joseph','Joseph','Genesis 37–50','gen','joseph'],
  ['exodus-overview-carmen-imes','Exodus Overview','Exodus','exo','exodus'],
  ['ezekiel','Ezekiel','Ezekiel','ezk','exile-and-home'],
  ['jonah','Jonah','Jonah','jon','jonah'],
  ['rise-of-the-messiah','Rise of the Messiah','Matthew','mat','promised-king'],
  ['messianic-torah','The Messianic Torah','Matthew 5–7','mat','sermon'],
  ['1-corinthians-lucy-peppiatt','1 Corinthians','1 Corinthians','1co','corinth'],
  ['ephesians','Ephesians','Ephesians','eph','ephesians'],
].map(([id,title,topic,book,course])=>({id,title,topic,book,course,href:CLASSROOM+id+'/'}));
const links={
  'gen': ["book-of-genesis",["genesis-1-11",1],["genesis-12-50",12]],
  'exo': ["book-of-exodus",["exodus-1-18",1],["exodus-19-40",19]],
  'lev': ["book-of-leviticus",["leviticus",1]],
  'num': ["book-of-numbers",["numbers",1]],
  'deu': ["book-of-deuteronomy",["deuteronomy",1]],
  'jos': ["book-of-joshua",["joshua",1]],
  'jdg': ["book-of-judges",["judges",1]],
  'rut': ["book-of-ruth",["ruth",1]],
  '1sa': ["books-of-samuel",["1-samuel",1]],
  '2sa': ["books-of-samuel",["2-samuel",1]],
  '1ki': ["books-of-kings",["kings",1]],
  '2ki': ["books-of-kings",["kings",1]],
  '1ch': ["books-of-chronicles",["chronicles",1]],
  '2ch': ["books-of-chronicles",["chronicles",1]],
  'ezr': ["book-of-ezra-nehemiah",["ezra-nehemiah",1]],
  'neh': ["book-of-ezra-nehemiah",["ezra-nehemiah",1]],
  'est': ["book-of-esther",["esther",1]],
  'job': ["book-of-job",["job",1]],
  'psa': ["book-of-psalms",["psalms",1]],
  'pro': ["book-of-proverbs",["proverbs",1]],
  'ecc': ["book-of-ecclesiastes",["ecclesiastes",1]],
  'sng': ["book-of-song-of-songs",["song-songs",1]],
  'isa': ["book-of-isaiah",["isaiah-1-39",1],["isaiah-40-66",40]],
  'jer': ["book-of-jeremiah",["jeremiah",1]],
  'lam': ["book-of-lamentations",["lamentations",1]],
  'ezk': ["book-of-ezekiel",["ezekiel-1-33",1],["ezekiel-34-48",34]],
  'dan': ["book-of-daniel",["daniel",1]],
  'hos': ["book-of-hosea",["hosea",1]],
  'jol': ["book-of-joel",["joel",1]],
  'amo': ["book-of-amos",["amos",1]],
  'oba': ["book-of-obadiah",["obadiah",1]],
  'jon': ["book-of-jonah",["jonah",1]],
  'mic': ["book-of-micah",["micah",1]],
  'nam': ["book-of-nahum",["nahum",1]],
  'hab': ["book-of-habakkuk",["habakkuk",1]],
  'zep': ["book-of-zephaniah",["zephaniah",1]],
  'hag': ["book-of-haggai",["haggai",1]],
  'zec': ["book-of-zechariah",["zechariah",1]],
  'mal': ["book-of-malachi",["malachi",1]],
  'mat': ["book-of-matthew",["matthew-1-13",1],["matthew-14-28",14]],
  'mrk': ["book-of-mark",["mark",1]],
  'luk': ["book-of-luke",["luke-1-9",1],["luke-10-24",10]],
  'jhn': ["book-of-john",["john-1-12",1],["john-13-21",13]],
  'act': ["book-of-acts",["acts-1-12",1],["acts-13-28",13]],
  'rom': ["book-of-romans",["romans-1-4",1],["romans-5-16",5]],
  '1co': ["book-of-1-corinthians",["1-corinthians",1]],
  '2co': ["book-of-2-corinthians",["2-corinthians",1]],
  'gal': ["book-of-galatians",["galatians",1]],
  'eph': ["book-of-ephesians",["ephesians",1]],
  'php': ["book-of-philippians",["philippians",1]],
  'col': ["book-of-colossians",["colossians",1]],
  '1th': ["book-of-1-thessalonians",["1-thessalonians",1]],
  '2th': ["book-of-2-thessalonians",["2-thessalonians",1]],
  '1ti': ["book-of-1-timothy",["1-timothy",1]],
  '2ti': ["book-of-2-timothy",["2-timothy",1]],
  'tit': ["book-of-titus",["titus",1]],
  'phm': ["book-of-philemon",["philemon",1]],
  'heb': ["book-of-hebrews",["hebrews",1]],
  'jas': ["book-of-james",["james",1]],
  '1pe': ["book-of-1-peter",["1-peter",1]],
  '2pe': ["book-of-2-peter",["2-peter",1]],
  '1jn': ["books-of-1-3-john",["1-3-john",1]],
  '2jn': ["books-of-1-3-john",["1-3-john",1]],
  '3jn': ["books-of-1-3-john",["1-3-john",1]],
  'jud': ["book-of-jude",["jude",1]],
  'rev': ["book-of-revelation",["revelation-1-11",1],["revelation-12-22",12]],
};
export function bookResources(b,c) {
  const book=BOOKS[b];
  if(!book||!links[book.id])return [];
  const [guide,...videos]=links[book.id];
  const result=[{title:'Study guide',kind:'guide',href:'https://bibleproject.com/guides/'+guide+'/'}];
  for(const [i,[slug,first]] of videos.entries()){
    const end=(videos[i+1]?.[1]||book.v.length+1)-1;
    if(c&&(c<first||c>end))continue;
    result.push({title:'Overview video'+(videos.length>1?' · '+first+'–'+end:''),kind:'video',href:'https://bibleproject.com/videos/'+slug+'/'});
  }
  return result;
}
export const SERIES=[
  ['How to read the Bible','https://bibleproject.com/videos/collections/how-to-read-the-bible/'],
  ['Old Testament overviews','https://bibleproject.com/videos/collections/old-testament/'],
  ['New Testament overviews','https://bibleproject.com/videos/collections/new-testament/'],
];
