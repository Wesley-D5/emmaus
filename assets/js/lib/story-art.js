import {byChapter} from './folio.js';
import {BOOKS} from './ref.js';
import {PANORAMAS} from '../content/chapter-index.js';
const byBook={
 gen:'stars',exo:'crossing',lev:'tabernacle',num:'sinai',deu:'river',jos:'river',jdg:'harvest',rut:'harvest',
 '1sa':'harvest','2sa':'temple','1ki':'temple','2ki':'exile','1ch':'scroll','2ch':'temple',
 ezr:'temple',neh:'temple',est:'feast',job:'storm',psa:'river',pro:'scroll',ecc:'harvest',sng:'garden',
 isa:'stars',jer:'exile',lam:'exile',ezk:'river',dan:'exile',hos:'harvest',jol:'harvest',amo:'harvest',
 oba:'sinai',jon:'storm',mic:'road',nam:'exile',hab:'stars',zep:'fire',hag:'temple',zec:'temple',mal:'temple',
 mat:'galilee',mrk:'galilee',luk:'road',jhn:'galilee',act:'harbor',rom:'harbor','1co':'harbor','2co':'harbor',
 gal:'road',eph:'harbor',php:'harbor',col:'scroll','1th':'harbor','2th':'harbor','1ti':'scroll','2ti':'scroll',
 tit:'harbor',phm:'feast',heb:'tabernacle',jas:'harvest','1pe':'road','2pe':'stars','1jn':'first-light',
 '2jn':'scroll','3jn':'scroll',jud:'stars',rev:'stars'
};
const single={
 'gen-1':'first-light','gen-2':'garden','gen-3':'garden','gen-4':'harvest','gen-6':'storm','gen-7':'storm',
 'gen-8':'river','gen-12':'road','gen-28':'stars','exo-2':'river','exo-3':'fire','exo-4':'fire',
 'exo-12':'feast','exo-19':'sinai','exo-20':'sinai','exo-40':'tabernacle',
 'psa-1':'river','psa-8':'stars','psa-19':'first-light','psa-23':'shepherd','psa-80':'shepherd','psa-100':'shepherd','1sa-16':'shepherd','ezk-34':'shepherd','luk-15':'shepherd','jhn-10':'shepherd','psa-46':'river','psa-137':'exile',
 'mat-2':'stars','mat-3':'river','mat-4':'sinai','mat-5':'hillside','mat-6':'hillside','mat-7':'hillside','luk-6':'hillside','mat-8':'storm','mat-14':'galilee','mat-26':'feast',
 'mrk-1':'river','mrk-4':'storm','mrk-14':'feast','luk-2':'stars','luk-5':'galilee','luk-8':'storm',
 'luk-22':'feast','luk-24':'road','jhn-1':'first-light','jhn-2':'feast','jhn-13':'feast',
 'jhn-18':'garden','jhn-20':'garden','act-2':'fire','act-27':'storm','rev-22':'river'
};
export const panorama=(b,c)=>PANORAMAS[BOOKS[b]?.id]?.[c-1];
export const storyArt=(b,c)=>byChapter[BOOKS[b].id+'-'+c]?.key||panorama(b,c)?.[0]||single[BOOKS[b]?.id+'-'+c]||byBook[BOOKS[b]?.id]||'road';
export const storyTitle=(b,c)=>panorama(b,c)?.[1]||'';

// Chapters can hold several scenes. The first number is the first verse in
// that scene. The chapter keeps its own discovery and illustration.
const scenes={
  'gen-15':[[1,'stars'],[9,'fire']],'gen-18':[[1,'feast'],[16,'hillside']],
  'gen-21':[[1,'house'],[8,'thirst'],[22,'well']],'gen-22':[[1,'hillside'],[9,'lamb'],[20,'scrolls']],
  'gen-25':[[1,'scrolls'],[19,'house'],[27,'stew']],'gen-28':[[1,'road'],[10,'stairway']],
  'gen-32':[[1,'road'],[9,'stars'],[13,'river'],[22,'jabbok']],
  'gen-37':[[1,'dreamer'],[12,'shepherd'],[23,'well'],[28,'merchant']],
  'gen-44':[[1,'cup'],[14,'palace']],'exo-14':[[1,'wilderness'],[15,'crossing']],
  '1sa-16':[[1,'shepherd'],[14,'lyre']],'1ki-17':[[1,'ravens'],[8,'gate'],[11,'bread'],[17,'house']],
  '1ki-18':[[1,'road'],[17,'hillside'],[30,'fire'],[41,'carmel'],[45,'storm']],
  '1ki-19':[[1,'wilderness'],[9,'horeb'],[19,'field']],
  'rut-1':[[1,'house'],[6,'road'],[19,'harvest']],'rut-2':[[1,'harvest'],[14,'bread'],[17,'field']],
  'rut-4':[[1,'gate'],[13,'house'],[18,'scrolls']],'psa-23':[[1,'shepherd'],[5,'feast']],
  'isa-6':[[1,'glory'],[6,'fire'],[8,'temple']],'dan-3':[[1,'palace'],[13,'furnace']],
  'mat-2':[[1,'stars'],[13,'road'],[19,'city']],'mat-6':[[1,'hillside'],[5,'house'],[19,'merchant'],[25,'field']],
  'mat-13':[[1,'sower'],[24,'field'],[31,'orchard'],[36,'field'],[44,'merchant'],[47,'nets'],[53,'house']],
  'mat-14':[[1,'banquet'],[13,'bread'],[22,'reach'],[34,'galilee']],
  'mat-25':[[1,'lamps'],[14,'merchant'],[31,'shepherd']],
  'mat-26':[[1,'city'],[6,'nard'],[14,'cup'],[17,'feast'],[30,'night-watch'],[57,'courtyard']],
  'mrk-1':[[1,'river'],[12,'wilderness'],[14,'nets'],[21,'house'],[35,'hillside']],
  'mrk-4':[[1,'sower'],[21,'lamps'],[26,'field'],[35,'storm']],
  'mrk-6':[[1,'house'],[7,'road'],[14,'banquet'],[30,'bread'],[45,'storm'],[53,'galilee']],
  'mrk-14':[[1,'city'],[3,'nard'],[10,'cup'],[12,'feast'],[26,'night-watch'],[53,'courtyard']],
  'mrk-15':[[1,'palace'],[16,'crown'],[21,'crosses'],[42,'cave']],
  'mrk-16':[[1,'tomb'],[9,'road'],[15,'hillside']],
  'luk-1':[[1,'scribe'],[5,'temple'],[26,'annunciation'],[39,'house']],
  'luk-2':[[1,'house'],[8,'shepherds'],[21,'temple']],'luk-10':[[1,'road'],[17,'gathering'],[25,'neighbor'],[38,'house']],
  'luk-15':[[1,'shepherd'],[8,'lamps'],[11,'homecoming'],[25,'feast']],
  'luk-22':[[1,'city'],[7,'feast'],[39,'night-watch'],[54,'courtyard']],
  'luk-24':[[1,'tomb'],[13,'road'],[28,'bread'],[33,'house'],[50,'hillside']],
  'jhn-1':[[1,'logos'],[14,'glory'],[19,'river'],[29,'lamb'],[35,'road'],[43,'orchard']],
  'jhn-2':[[1,'potter'],[13,'temple']],'jhn-3':[[1,'stars'],[22,'river']],
  'jhn-4':[[1,'well'],[31,'harvest'],[39,'well'],[43,'house']],
  'jhn-6':[[1,'bread'],[16,'storm'],[22,'bread']],'jhn-7':[[1,'road'],[14,'temple'],[37,'river']],
  'jhn-8':[[1,'temple'],[12,'first-light'],[21,'courtyard']],'jhn-11':[[1,'house'],[17,'cave'],[45,'temple']],
  'jhn-12':[[1,'nard'],[12,'city'],[20,'field'],[27,'first-light']],
  'jhn-13':[[1,'basin'],[18,'feast']],
  'jhn-18':[[1,'night-watch'],[12,'courtyard'],[28,'palace']],
  'jhn-19':[[1,'crown'],[16,'crosses'],[38,'cave']],'jhn-20':[[1,'tomb'],[11,'garden'],[19,'house']],
  'jhn-21':[[1,'nets'],[7,'breakfast'],[15,'shepherd'],[20,'galilee']],
  'act-2':[[1,'pentecost'],[14,'gathering'],[42,'bread']],'act-8':[[1,'city'],[26,'chariot'],[36,'river']],
  'act-9':[[1,'first-light'],[10,'house'],[23,'walls'],[26,'city'],[32,'house']],
  'act-16':[[1,'road'],[6,'harbor'],[11,'river'],[16,'city'],[25,'lamps']],
  'act-27':[[1,'harbor'],[13,'storm'],[27,'seafarer'],[39,'storm']],
  'rev-21':[[1,'dawn'],[9,'city']],'rev-22':[[1,'river'],[6,'scroll'],[16,'stars']]
};
export const passageArt=r=>{
 const ref=BOOKS[r.b].id+'-'+r.c;
 const list=scenes[ref],art=byChapter[ref];
 if(list)for(let i=list.length-1;i>=0;i--)if(list[i][0]<=r.v){
   if(art&&list[i][0]<=art.end&&(list[i+1]?.[0]??999)>art.start)return art.key;
   return list[i][1];
 }
 return storyArt(r.b,r.c);
};
