import {paintingVerses} from '../content/art-verses.js';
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
export const storyTitle=(b,c,v)=>{
 // The panorama title follows the chapter's discovery question. A specific
 // word can belong to a different scene, even in the same chapter.
 if(v!=null){
   const row=byChapter[BOOKS[b]?.id+'-'+c];
   if(!row||v<row.start||v>row.end)return '';
 }
 return panorama(b,c)?.[1]||'';
};

// Chapters can hold several scenes. The first number is the first verse in
// that scene. The chapter keeps its own discovery and illustration.
const scenes={
  'gen-15':[[1,'stars'],[9,'gen-15']],'gen-18':[[1,'feast'],[16,'hillside']],
  'gen-21':[[1,'gen-18'],[8,'wilderness'],[22,'well']],'gen-22':[[1,'hillside'],[9,'gen-22'],[20,'scrolls']],
  'gen-25':[[1,'scrolls'],[19,'gen-24'],[27,'stew']],'gen-28':[[1,'wilderness'],[10,'stairway']],
  'gen-32':[[1,'gen-31'],[9,'gen-32'],[13,'gen-33'],[22,'jabbok']],
  'gen-37':[[1,'dreamer'],[12,'shepherd'],[23,'well'],[28,'gen-39'],[31,'gen-37']],
  'gen-44':[[1,'cup'],[14,'gen-43']],'exo-14':[[1,'wilderness'],[15,'crossing']],
  '1sa-16':[[1,'shepherd'],[14,'lyre']],'1ki-17':[[1,'ravens'],[8,'1ki-17'],[11,'1ki-17'],[17,'1ki-17']],
  '1ki-18':[[1,'field'],[17,'hillside'],[30,'1ki-18'],[41,'carmel'],[45,'1ki-18']],
  '1ki-19':[[1,'wilderness'],[9,'horeb'],[19,'field']],
  'rut-1':[[1,'field'],[6,'rut-1'],[19,'harvest']],'rut-2':[[1,'harvest'],[14,'rut-2'],[17,'field']],
  'rut-4':[[1,'gate'],[13,'rut-4'],[18,'scrolls']],'psa-23':[[1,'shepherd'],[5,'banquet']],
  'isa-6':[[1,'temple'],[6,'isa-6'],[8,'temple']],'dan-3':[[1,'dan-2'],[13,'furnace']],
  'mat-2':[[1,'mat-2'],[13,'wilderness'],[19,'galilee']],'mat-6':[[1,'hillside'],[5,'house'],[19,'merchant'],[25,'field']],
  'mat-13':[[1,'sower'],[24,'field'],[31,'orchard'],[36,'field'],[44,'merchant'],[47,'nets'],[53,'house']],
  'mat-14':[[1,'feast'],[13,'mrk-6'],[22,'reach'],[34,'galilee']],
  'mat-25':[[1,'luk-15'],[14,'merchant'],[31,'shepherd']],
  'mat-26':[[1,'luk-21'],[6,'nard'],[14,'feast'],[17,'feast'],[30,'night-watch'],[47,'garden'],[57,'mrk-14']],
  'mrk-1':[[1,'mat-3'],[12,'wilderness'],[14,'nets'],[21,'house'],[35,'hillside']],
  'mrk-4':[[1,'sower'],[21,'luk-15'],[26,'field'],[35,'storm']],
  'mrk-6':[[1,'house'],[7,'galilee'],[14,'feast'],[30,'mrk-6'],[45,'mat-14'],[53,'galilee']],
  'mrk-14':[[1,'luk-21'],[3,'nard'],[10,'feast'],[12,'feast'],[26,'night-watch'],[53,'mrk-14']],
  'mrk-15':[[1,'mrk-15'],[16,'mrk-15'],[21,'crosses'],[22,'crosses'],[42,'luk-23']],
  'mrk-16':[[1,'tomb'],[9,'jhn-20'],[12,'road'],[15,'hillside']],
  'luk-1':[[1,'scribe'],[5,'jhn-8'],[26,'annunciation'],[39,'house'],[57,'scroll']],
  'luk-2':[[1,'house'],[8,'shepherds'],[21,'luk-21']],'luk-10':[[1,'hillside'],[17,'field'],[25,'neighbor'],[38,'house']],
  'luk-15':[[1,'shepherd'],[8,'lamps'],[11,'homecoming'],[25,'feast']],
  'luk-22':[[1,'jhn-8'],[7,'feast'],[39,'night-watch'],[54,'luk-22']],
  'luk-24':[[1,'tomb'],[13,'road'],[28,'bread'],[33,'jhn-14'],[50,'hillside']],
  'jhn-1':[[1,'logos'],[14,'logos'],[19,'mat-3'],[29,'shepherd'],[35,'road'],[43,'orchard']],
  'jhn-2':[[1,'feast'],[13,'jhn-8']],'jhn-3':[[1,'jhn-3'],[22,'mat-3']],
  'jhn-4':[[1,'well'],[31,'harvest'],[39,'well'],[43,'galilee']],
  'jhn-6':[[1,'jhn-6'],[16,'mat-14'],[22,'jhn-6']],'jhn-7':[[1,'galilee'],[14,'jhn-8'],[37,'jhn-7']],
  'jhn-8':[[1,'jhn-8'],[12,'first-light'],[21,'jhn-8']],'jhn-11':[[1,'house'],[17,'jhn-11'],[45,'luk-21']],
  'jhn-12':[[1,'nard'],[12,'mat-21'],[20,'field'],[27,'first-light']],
  'jhn-13':[[1,'basin'],[18,'feast']],
  'jhn-18':[[1,'night-watch'],[12,'jhn-18'],[28,'mrk-15']],
  'jhn-19':[[1,'mrk-15'],[16,'crosses'],[38,'luk-23']],'jhn-20':[[1,'tomb'],[11,'jhn-20'],[19,'jhn-14']],
  'jhn-21':[[1,'nets'],[7,'breakfast'],[15,'shepherd'],[20,'galilee']],
  'act-2':[[1,'pentecost'],[14,'act-2'],[42,'feast']],'act-8':[[1,'luk-21'],[26,'chariot'],[36,'act-8']],
  'act-9':[[1,'first-light'],[10,'house'],[23,'act-9'],[26,'luk-21'],[32,'house']],
  'act-16':[[1,'act-14'],[6,'harbor'],[11,'act-16'],[16,'act-17'],[25,'php-1']],
  'act-27':[[1,'harbor'],[13,'storm'],[27,'seafarer'],[39,'storm']],
  'rev-12':[[1,'dragon'],[13,'rev-12']],
  'rev-21':[[1,'dawn'],[9,'city']],'rev-22':[[1,'river'],[6,'scroll'],[16,'stars']]
};
export const passageArt=r=>{
 const ref=BOOKS[r.b].id+'-'+r.c;
 const list=scenes[ref],art=byChapter[ref];
 const [start,end]=paintingVerses[ref]||[art?.start,art?.end];
 if(list)for(let i=list.length-1;i>=0;i--)if(list[i][0]<=r.v){
   if(art&&list[i][0]<=end&&(list[i+1]?.[0]??999)>start)return art.key;
   const selected=list[i][1];
   return byChapter[selected]?.key||selected;
 }
 return storyArt(r.b,r.c);
};
