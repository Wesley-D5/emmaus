// Some recurring illustrations show a particular time and place. Prefer the
// chapter's own painting, or choose an appropriate detail from a parallel.
import {byChapter} from '../lib/folio.js';
import {BOOKS,parseRef} from '../lib/ref.js';

export const castCovers={
  "moab":"rut-1",
  "wind":"jon-1",
  "watch":"psa-121",
  "night":"psa-134",
  "song":"luk-1",
  "joseph":"mat-1",
  "visitors":"mat-2",
  "tray":"dan-1",
  "joseph-egypt":"gen-45",
  "glean":"rut-2",
  "barley":"rut-3",
  "storm":"mrk-4",
  "bartimaeus":"mrk-10",
  "tree":"luk-19",
  "coin":"luk-15",
  "firelight":"mrk-14",
  "recognition":"gen-27",
  "embrace":"gen-33",
  "flour":"1ki-17",
  "broom":"1ki-19",
  "cloak":"2ki-2",
  "catch":"luk-5",
  "rock":"mat-16",
  "look":"luk-22",
  "beautiful":"act-3",
  "rhoda":"act-12",
  "john-cana":"jhn-2",
  "john-teacher":"jhn-3",
  "john-pool":"jhn-5",
  "john-barley":"jhn-6",
  "john-siloam":"jhn-9",
  "john-sisters":"jhn-11",
  "john-scent":"jhn-12",
  "john-gardener":"jhn-20",
  "david-anoint":"1sa-16",
  "david-question":"1sa-17",
  "david-song":"1sa-18",
  "david-seat":"1sa-20",
  "david-father":"1sa-24",
  "david-abigail":"1sa-25",
  "david-lament":"2sa-1",
  "david-window":"2sa-6",
  "david-house":"2sa-7",
  "david-guest":"2sa-9",
  "david-uriah":"2sa-11",
  "david-lamb":"2sa-12",
  "david-runners":"2sa-18",
  "silence":"jhn-8",
  "simeon":"luk-21",
  "grudge":"gen-45",
  "colt":"mat-21",
  "near":"jhn-8",
  "supper":"feast",
  "morning":"gen-29",
  "obadiah":"field",
  "john-fever":"galilee",
  "john-always":"jhn-6",
  "john-back":"wilderness",
  "john-thomas":"jhn-14",
  "david-ittai":"wilderness"
};
export const journeyCovers={
  "ink":"jer-36",
  "promise":"gen-12",
  "camp":"num-2",
  "crossing":"jos-3",
  "ark":"1sa-6",
  "jonah":"jon-1",
  "child":"mat-2",
  "signs":"jhn-2",
  "witnesses":"act-10",
  "macedonia":"act-16",
  "samuel":"1sa-2",
  "builders":"neh-3",
  "court":"dan-6",
  "hiding":"1sa-24",
  "antioch":"act-11",
  "bethany":"jhn-12",
  "david":"1sa-16",
  "flight":"2sa-15",
  "letter-to-rome":"rom-16",
  "upper-pool":"isa-7",
  "judges":"jdg-4",
  "toward":"luk-9"
};

const still=(map,item)=>byChapter[map[item.id]]?.key||map[item.id]||item.art;
export const castArt=scene=>still(castCovers,scene);
export const journeyArt=journey=>still(journeyCovers,journey);
export const stopArt=passage=>{
  const r=parseRef(passage);
  if(!r)return null;
  const book=BOOKS[r.b],art=byChapter[book.id+'-'+r.c];
  return art&&{...art,title:book.name+' '+r.c};
};
