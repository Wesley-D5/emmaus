import {h} from '../lib/dom.js';
import {settings,lastRead} from '../lib/store.js';
import {availableTranslations,DATA_BASE,localId} from '../lib/bible.js';
import {BOOKS,bookIndex,parseRef} from '../lib/ref.js';
import {loadAllCourses} from '../content/courses/index.js';
import {castArt,journeyArt,stopArt} from '../content/scene-paintings.js';
import {ensemble} from '../content/ensemble.js';
import {JOURNEYS} from '../content/atlas/journeys.js';
import {routeMap} from '../lib/geography.js';
import {galleryAlbums} from '../lib/gallery-script.js';
import {illustrated,byChapter} from '../lib/folio.js';
import {paintingFiles,themes,themedArt} from '../lib/gallery-sets.js';
import {storyArt} from '../lib/story-art.js';
import {ic,lessonHref} from '../lib/school.js';
import {artOf,artThumb} from '../lib/painting.js';
import {staticHost,releaseRoot,recordingAddress,publicTimings} from '../lib/distribution.js';
import {cedarReady,forgetCedar} from '../lib/cedar.js';
import {bibleTracks} from '../lib/audio.js';
import {toast} from '../lib/ui.js';
import {collection,download,subscribeDownload,currentDownload,cancelDownload,storageInfo,
  inventory,removeTracks,sizeLabel,local,supported} from '../lib/offline.js';

const chapterFiles=ref=>byChapter[ref]?paintingFiles(byChapter[ref].key):[];
const bytes=files=>files.reduce((a,item)=>a+item[1],0);
const select=(label,options,value,change)=>h('label.download-pick',h('span',label),
  h('span.field',h('select',{'aria-label':label,onchange:e=>change(e.target.value)},
    options.map(([id,name])=>h('option',{value:id,selected:id===value},name)))));
const kinds=[['bible','Scripture'],['learn','Courses'],['atlas','Journeys'],['discover','Questions'],['ensemble','Read together'],['study','Study tools'],['art','Illustrations']];
const teachingDir=voice=>'studio/lessons'+(voice==='cedar'?'-cedar':'')+'/';
const idOf=(b,c)=>BOOKS[b].id+'-'+c;
const number=(n,one,many=one+'s')=>n+' '+(n===1?one:many);

export default async function view({query}){
  const [courses,index,packs]=await Promise.all([
    loadAllCourses(),inventory().catch(()=>({})),
    fetch(DATA_BASE+'manifest.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({core:[],translations:{}}))
  ]);
  let localCedar=await cedarReady();
  const all=[...packs.core,...Object.values(packs.translations).flat()];
  const allText=all.filter(([f])=>f.startsWith('text/'));
  const editions=availableTranslations().filter(t=>bibleTracks(t.id,0,1).length);
  const from=lastRead();
  const first=bookIndex(query.get('book')||'!');
  let b=first>=0?first:from?.b??18;
  let tr=editions.find(t=>t.id===query.get('tr'))?.id||editions.find(t=>t.id===localId())?.id||editions[0]?.id||'BSB';
  let course=courses.find(c=>c.id===query.get('course'))||courses[0];
  let kind=kinds.find(([k])=>k===query.get('kind'))?.[0]||(query.has('course')?'learn':'bible');
  let c=0,voice=settings.lessonVoice==='cedar'?'cedar':'olive',human=!['olive','cedar'].includes(settings.narratorBy?.[tr]),route='all',study='core';
  const requestVoice=query.get('voice');
  let theme=themes.find(([key])=>key===query.get('collection'))?.[0]||'';
  let galleryVoice=kind==='art'&&query.has('book')?(['cedar','olive'].includes(requestVoice)?requestVoice:voice):'none';
  let scene=ensemble.find(s=>s.id===query.get('scene'))?.id||'all';
  let saved=new Set(),release=null,sequence=0,ended=false,shown=null,busy=false;
  const status=h('div.download-state',{role:'status',hidden:true});
  const meter=h('small');
  const savedRows=h('div.download-rows');
  const tabs=h('div.download-tabs',{role:'group','aria-label':'What to download'});
  const fields=h('div.download-fields');
  const result=h('div.download-selection');
  const help=h('p.download-tip',
    !supported?'This browser supports offline saving on a secure connection. Use HTTPS or open the local app on your computer.':
    local?'On this computer the Emmaus library already works without internet while the local app is running. Save a second copy here for this browser to use on its own.':
      'Keep this tab open while saving. Your browser can free storage when space runs low. Online videos and publisher players always require a connection.');
  const active=()=>!!currentDownload()?.busy||busy;
  const heading=h('header.pref-head',h('h1','Downloads'),h('div',
    h('a.front-more',{href:'#/listen'},ic('headphones'),'Voices'),h('a.front-more',{href:'#/settings'},ic('settings'),'Settings')));
  const el=h('div.preferences.downloads',heading,h('div.download-grid',
    h('section.card.set-card',h('h2','Save for offline use'),tabs,fields,result,status,help),
    h('section.card.set-card',h('h2','On this device'),meter,savedRows)));

  const extras=releaseRoot+'living-paintings-2026.12.29/Emmaus-';
  const fileLink=(path,title,note)=>h('a.guide-file',{href:extras+path,rel:'noreferrer'},
    ic('download'),h('span',h('strong',title),h('small',note)));
  el.append(h('section.card.set-card.portable-gallery',
    h('a.gallery-window',{href:'#/gallery/psa/137?collection=story&painting=exile',
      'aria-label':'Explore A silent lyre in the gallery'},
      artThumb('exile'),h('span','Psalm 137',ic('arrow-r'))),
    h('div',h('h2','Living paintings'),
      h('p','Open the field guide in your browser to explore 1,272 illustrations, read the full Berean Standard Bible and answer chapter questions offline.'),
      h('div.guide-files',
        fileLink('field-guide.html','Field guide','HTML · 76 MB'),
        fileLink('paintings.csv','Painting index','CSV · 363 KB'),
        fileLink('silent-lyre.mp4','A silent lyre','MP4 · 21 MB · 18s')),
      h('a.front-more.guide-archive',{href:releaseRoot+'living-paintings-2026.12/Emmaus-wildflowers-to-stars.mp4',rel:'noreferrer'},
        'Earlier film · From wildflowers to stars',ic('download'),h('small','76 MB')))));

  function bookFields(){
    fields.append(select('Book',BOOKS.map((book,i)=>[i,book.name]),b,id=>{b=+id;c=0;draw()}),
      select('Chapters',[[0,'Entire book'],...BOOKS[b].v.map((_,i)=>[i+1,'Chapter '+(i+1)])],c,id=>{c=+id;draw()}));
    return c?[c]:BOOKS[b].v.map((_,i)=>i+1);
  }
  function draw(){
    tabs.replaceChildren(...kinds.map(([id,name])=>h('button',{'aria-pressed':String(id===kind),
      onclick:()=>{if(b<0)b=from?.b??0;kind=id;draw();tabs.children[kinds.findIndex(([k])=>k===id)].focus({preventScroll:true})}},name)));
    fields.replaceChildren();
    let title='',note='',art='',paths=[],files=[],href='',galleryLabels=[];
    if(kind==='bible'){
      fields.append(select('Translation',editions.map(t=>[t.id,t.id+' · '+t.name]),tr,id=>{tr=id;human=!['olive','cedar'].includes(settings.narratorBy?.[tr]);draw()}));
      const reader=bibleTracks(tr,b,c||1).find(t=>t.kind==='human'&&!t.remote);
      const usePerson=human&&reader;
      const name=tr==='YLT'?'LibriVox':tr==='KJV'?'Dan Wagner & guests':tr==='ASV'?'Ron Altman & guest':reader?.name;
      const options=staticHost?[['ai','Cedar & Olive · AI']]:reader?[['human',name],['ai','Cedar · AI']]:[['ai','Cedar · AI']];
      fields.append(select('Narrator',options,usePerson?'human':'ai',id=>{human=id==='human';draw()}));
      const chapters=bookFields();
      title=BOOKS[b].name+(c?' '+c:'')+' · '+tr;
      paths=chapters.map(n=>(usePerson?'readers/':'studio/')+tr+'/'+idOf(b,n));
      files=allText.filter(([f])=>f==='text/'+tr+'/'+BOOKS[b].id+'.json');
      const hasText=files.length;
      files.push(...chapters.flatMap(n=>chapterFiles(idOf(b,n))));
      note=(usePerson?name:'Cedar')+' · '+number(paths.length,'chapter')+' · '+(hasText?'Text and audio':'Audio for your imported text');
      art=storyArt(b,c||1);href='#/read/'+BOOKS[b].id+'/'+(c||1)+'?t='+tr;
    }else if(kind==='art'){
      const books=BOOKS.flatMap((book,i)=>illustrated.some(p=>p.ref.startsWith(book.id+'-'))?[[i,book.name]]:[]);
      const available=books.some(([id])=>id===b)?b:-1;
      fields.append(select('Illustrations',[[-1,'All illustrated books'],...themes,...books],theme||available,id=>{
        theme=themes.find(row=>row[0]===id)?.[0]||'';
        if(!theme)b=+id;
        c=0;draw();
      }));
      if(theme){
        const selected=themedArt(theme);
        art=selected[0].art.key;
        files=selected.flatMap(p=>paintingFiles(p.art.key));
        title=themes.find(row=>row[0]===theme)[1];
        note=number(selected.length,'painting')+' · Original art and motion';
        const ref=selected.find(p=>p.art.ref)?.art.ref;
        href='#/gallery'+(ref?'/'+ref.replace('-','/'):'')+'?collection='+theme;
      }else{
        const selected=illustrated.filter(p=>available<0||p.ref.startsWith(BOOKS[available].id+'-'));
        files=selected.flatMap(p=>chapterFiles(p.ref));
        title=available<0?'All chapter paintings':BOOKS[available].name;
        note=number(selected.length,'painting')+' · Full size, preview and motion';
        fields.append(select('Art tour',[['none','Paintings only'],['olive','Olive · AI'],['cedar','Cedar · AI']],galleryVoice,value=>{galleryVoice=value;draw()}));
        if(galleryVoice!=='none'){
          const ids=new Set(selected.map(p=>p.ref.split('-')[0]));
          const albums=BOOKS.filter(book=>ids.has(book.id)).flatMap(galleryAlbums);
          paths=albums.map(a=>teachingDir(galleryVoice)+'gallery-'+a.ch);
          galleryLabels=albums.map(a=>a.label.replace('Chapter gallery · ',''));
          const tr=localId();
          files.push(...allText.filter(([f])=>ids.has(f.split('/').at(-1).split('.')[0])&&f.startsWith('text/'+tr+'/')));
          note+=' · '+(galleryVoice==='olive'?'Olive':'Cedar')+' art tour';
        }
        art=selected[0]?.key||'road';href=selected.length?'#/gallery/'+selected[0].ref.replace('-','/'):'#/gallery';
        if(galleryVoice!=='none')href+='?voice='+galleryVoice;
      }
    }else if(kind==='ensemble'){
      fields.append(select('Scene',[['all','Every scene'],...ensemble.map(s=>[s.id,s.title])],scene,id=>{scene=id;draw()}));
      const stories=scene==='all'?ensemble:ensemble.filter(s=>s.id===scene);
      title=scene==='all'?'Read together':stories[0].title;
      note=number(stories.length,'scene')+' · BSB · AI voices and scripts';
      art=castArt(stories[0]);
      paths=stories.map(s=>'studio/ensemble/play-'+s.id);
      const ids=new Set(stories.map(s=>BOOKS[s.b].id));
      files=allText.filter(([f])=>f.startsWith('text/BSB/')&&ids.has(f.split('/')[2].split('.')[0]));
      const stills=new Set(stories.map(castArt).filter(Boolean));
      files.push(...[...stills].flatMap(paintingFiles));
      if(stills.size)note+=' · '+number(stills.size,'painting');
      href=scene==='all'?'#/together':'#/together/'+scene;
    }else if(kind==='study'){
      fields.append(select('Study material',[['core','Tools and BSB'],['translations','All included Bible texts'],['everything','Texts and tools']],study,id=>{study=id;draw()}));
      title=study==='core'?'Study tools & BSB':study==='translations'?'Bible texts':'Bible texts & tools';
      files=study==='core'?packs.core:study==='translations'?allText:all;
      note=study==='translations'?'All editions supplied with this app. Imported copies are already stored on this device.':'Hebrew and Greek, lexicons, cross-references, commentary on all 66 books and '+(study==='core'?'the BSB.':'the included translations.');
      art='scrolls';href='#/read';
    }else{
      fields.append(select('Teacher',[['olive','Olive · AI'],['cedar','Cedar · AI']],voice,id=>{voice=id;draw()}));
      const root=teachingDir(voice);
      if(kind==='learn'&&course){
        fields.append(select('Course',courses.map(item=>[item.id,item.title]),course.id,id=>{course=courses.find(item=>item.id===id);draw()}));
        title=course.title;note=number(course.lessons.length,'lesson')+' · Includes narration and activity cues';
        art=artOf(course);paths=course.lessons.map(l=>root+course.id+'-'+l.id);
        href='#/learn/'+course.id;
        const lex=new Set();
        for(const {blocks} of course.lessons){
          for(const b of blocks)if(b.type==='trace')lex.add('orig/'+BOOKS[parseRef(b.ref).b].id+'.json');
          for(const [,lang,num] of JSON.stringify(blocks).matchAll(/\b([HG])(\d+)[a-zA-Z]?\b/g)){
            lex.add('lex/'+lang.toLowerCase()+Math.floor(+num/1000)+'.json');
          }
        }
        const scenes=new Set(course.lessons.flatMap(l=>l.blocks.filter(b=>b.type==='voices').map(b=>b.scene)));
        if(scenes.size){
          paths.push(...[...scenes].map(id=>'studio/ensemble/play-'+id));
          note+=' and '+number(scenes.size,'cast reading');
        }
        const translation=localId(settings.lessonTranslation||'BSB');
        files=all.filter(([file])=>file.startsWith('text/BSB/')||file.startsWith('text/'+translation+'/')||lex.has(file));
        // A teacher can point to a specific place in a painting. Cache that
        // exact image with the course, even if the lesson uses another cover.
        const pictures=new Set([art,...ensemble.filter(s=>scenes.has(s.id)).map(castArt),...course.lessons.flatMap(l=>[
          artOf(course,l),...l.blocks.filter(b=>b.type==='gallery').map(b=>b.art)
        ])].filter(Boolean));
        if(pictures.size){
          files.push(...[...pictures].flatMap(paintingFiles));
          note+=' · '+number(pictures.size,'painting');
        }
      }else if(kind==='atlas'){
        fields.append(select('Journey',[['all','Every journey'],...JOURNEYS.map(j=>[j.id,j.title])],route,id=>{route=id;draw()}));
        const journeys=JOURNEYS.filter(j=>route==='all'||j.id===route);
        title=route==='all'?'Atlas journeys':journeys[0].title;
        note=number(journeys.length,'journey')+' · '+number(journeys.reduce((n,j)=>n+j.stops.length,0),'stop');
        art=route==='all'?'harbor':journeyArt(journeys[0]);paths=journeys.map(j=>root+'atlas-'+j.id);
        href=route==='all'?'#/atlas':routeMap(route);
        const edition=localId(),books=new Set(),pictures=new Set([art]);
        for(const j of journeys){
          pictures.add(journeyArt(j));
          for(const [,passage] of j.stops){
            const art=stopArt(passage);
            if(art)pictures.add(art.key);
            books.add(BOOKS[parseRef(passage).b].id);
          }
        }
        files=allText.filter(([file])=>books.has(file.split('/')[2].split('.')[0])&&
          (file.startsWith('text/'+edition+'/')||file.startsWith('text/BSB/')));
        files.push(...[...pictures].flatMap(paintingFiles));
        if(pictures.size)note+=' · '+number(pictures.size,'painting');
      }else{
        const chapters=bookFields();
        title=BOOKS[b].name+(c?' '+c:'')+' · Questions';note=number(chapters.length,'chapter')+' · Close reading and explanations';
        paths=chapters.map(n=>root+'discover-'+idOf(b,n));art=storyArt(b,c||1);href='#/read/'+BOOKS[b].id+'/'+(c||1);
        files=allText.filter(([file])=>file==='text/'+localId()+'/'+BOOKS[b].id+'.json');
        files.push(...chapters.flatMap(n=>chapterFiles(idOf(b,n))));
      }
    }
    let fileDownloads=null,voicePack=null,extraBytes=0;
    if(staticHost&&kind==='bible'){
      paths=[];
      note='Text, art and both on-device voices for this book';
      voicePack={tr,book:BOOKS[b].id};
      extraBytes=localCedar?50000:110000000;
      fileDownloads=h('p.download-tip',localCedar?'The voice model is installed. Saving this book includes its pronunciations.':'The first save installs Cedar and Olive for all translations. Select other books to keep their text and pronunciations on this device.');
    }else if(staticHost&&(['learn','atlas','discover'].includes(kind)||kind==='art'&&paths.length)){
      const narrator=kind==='art'?galleryVoice:voice;
      const tracks=paths.filter(p=>p.startsWith('studio/lessons'));
      paths=paths.filter(p=>!p.startsWith('studio/lessons'));
      note=note.replace('Includes narration and activity cues','Includes activities');
      const links=h('div.download-media');
      const drop=h('details.byline',h('summary','Download '+(narrator==='cedar'?'Cedar':'Olive')+' audio files'),links);
      const named=kind==='art'?galleryLabels:kind==='learn'?course.lessons.map(l=>l.title):kind==='atlas'?JOURNEYS.filter(j=>route==='all'||j.id===route).map(j=>j.title):[BOOKS[b].name+' · All questions'];
      let listed=false;
      drop.addEventListener('toggle',async()=>{
        if(!drop.open||listed)return;
        listed=true;
        links.textContent='Looking up voice tracks…';
        try{
          const paths=kind==='discover'?tracks.slice(0,1):tracks;
          const all=[];
          for(let i=0;i<paths.length;i+=5)all.push(...await Promise.all(paths.slice(i,i+5).map(async path=>{
            const r=await fetch(new URL(path.slice(7)+'.json',publicTimings));
            if(!r.ok)throw Error('Voice index unavailable');
            return r.json();
          })));
          links.replaceChildren(...all.map((info,i)=>h('a.front-more',{href:recordingAddress(info),target:'_blank',rel:'noopener noreferrer'},
            ic('download'),(named[i]||'Track '+(i+1))+' · '+sizeLabel(info.bytes))));
        }catch{
          links.textContent='Connect to get these files, then open this list again.';listed=false;
        }
      });
      fileDownloads=h('div',h('p.download-tip',kind==='art'?'Save paintings here. The tour streams in the app. Download its audio separately to listen offline.':'Save reading materials here. Teacher narration streams in the app. Download the audio files separately for offline listening.'),drop);
    }
    const total=extraBytes+bytes(files)+paths.reduce((n,p)=>n+(index[p]?.[0]||0),0);
    const found=paths.filter(p=>saved.has(p)).length;
    const absent=paths.filter(p=>!index[p]).length;
    const fully=paths.length&&found===paths.length;
    const action=h('button.btn.school-primary',{'aria-label':'Save offline',disabled:!!(absent||!supported||!total||active()),onclick:async()=>{
      try{await download({title,paths,index,files,voicePack,concurrency:paths.length?2:4})}catch(e){toast(e.message,'alert')}
    }},ic(fully?'refresh':'download'),fully?'Refresh':'Save',total?' · '+sizeLabel(total):'');
    result.replaceChildren(
      h('div.download-art',artThumb(art),h('div',h('h3',title),h('p',note))),
      h('div.download-do',action,h('a.front-more',{href},'Open',ic('arrow-r'))),
      ...[fileDownloads,absent?h('p.download-tip',number(absent,'recording')+(absent===1?' is':' are')+' unavailable in this copy.'):
        found?h('p.download-tip',fully?'Already saved on this device.':found+' of '+paths.length+' tracks already saved.'):null,
        !staticHost&&tr==='KJV'&&kind==='bible'&&human?h('a.front-more',{href:'#/about?kjv=1'},'ASI recording notice',ic('arrow-r')):null].filter(Boolean));
  }

  function list(){
    const groups=new Map();
    const add=(label,ref,paths,href)=>{
      const selected=paths.filter(p=>saved.has(p));
      if(selected.length)groups.set(label+' · '+ref,{paths:selected,href:href(paths.indexOf(selected[0]))});
    };
    for(const t of editions)for(const [i,book] of BOOKS.entries()){
      for(const [root,name] of [['readers/','Human'],['studio/','Cedar']]){
        add(book.name+' · '+t.id,name,book.v.map((_,k)=>root+t.id+'/'+idOf(i,k+1)),n=>'#/read/'+book.id+'/'+(n+1)+'?t='+t.id);
      }
    }
    add('Read together','BSB',ensemble.map(s=>'studio/ensemble/play-'+s.id),i=>'#/together/'+ensemble[i].id);
    for(const which of ['Olive','Cedar']){
      const dir=teachingDir(which.toLowerCase());
      for(const item of courses)add(item.title,which,item.lessons.map(l=>dir+item.id+'-'+l.id),n=>lessonHref(item,item.lessons[n]));
      for(const book of BOOKS){
        const albums=galleryAlbums(book);
        add(book.name+' · Art tour',which,albums.map(a=>dir+'gallery-'+a.ch),n=>'#/gallery/'+book.id+'/'+albums[n].first+'?voice='+which.toLowerCase());
      }
      add('Atlas journeys',which,JOURNEYS.map(j=>dir+'atlas-'+j.id),n=>routeMap(JOURNEYS[n].id));
      for(const [i,book] of BOOKS.entries())add(book.name+' · Questions',which,book.v.map((_,k)=>dir+'discover-'+idOf(i,k+1)),n=>'#/read/'+book.id+'/'+(n+1));
    }
    const visible=new Set([...groups.values()].flatMap(row=>row.paths));
    const extra=[...saved].filter(p=>!visible.has(p));
    if(extra.length)groups.set('Other saved audio',{paths:extra,href:'#/listen'});
    const rows=[...groups].map(([label,row])=>{
      const n=row.paths.reduce((a,key)=>a+(index[key]?.[0]||0),0);
      const remove=async()=>{
        if(active()||!confirm('Remove '+label+' from offline storage on this device? Your notes and progress are kept.'))return;
        busy=true;
        try{await removeTracks(row.paths);toast('Removed saved audio')}
        catch{toast('Couldn’t remove all files','alert')}
        finally{busy=false;refresh()}
      };
      return h('div.download-row',h('a',{href:row.href},ic('headphones'),
        h('div',h('b',label),h('small',number(row.paths.length,'track')+(n?' · '+sizeLabel(n):'')))),
        h('button.icon-btn',{'aria-label':'Remove '+label,disabled:active(),onclick:remove},ic('trash')));
    });
    if(localCedar)rows.unshift(h('div.download-row',
      h('div',h('b','Cedar & Olive · AI'),h('small','On-device Bible voices')),
      h('button.btn',{disabled:active(),onclick:async()=>{
        if(!confirm('Remove both voices and saved pronunciations? Text and bookmarks stay on this device.'))return;
        await forgetCedar();localCedar=false;refresh();
      }},'Remove voice')));
    if(!rows.length)rows.push(h('p.download-blank',ic('headphones'),'The audio you save here will appear in this list. Playback positions and study notes are kept separately.'));
    savedRows.replaceChildren(...rows);
  }

  async function refresh(){
    const version=++sequence;
    try{
      const [items,usage]=await Promise.all([collection(),storageInfo()]);
      if(ended||sequence!==version)return;
      saved=items;
      localCedar=await cedarReady();
      meter.textContent=number(saved.size,'audio track')+(usage.usage?' · '+sizeLabel(usage.usage)+' in browser storage':'');
      draw();list();
    }catch{if(!ended)meter.textContent='Storage is unavailable in this browser.'}
  }
  function changed(task){
    if(!task||ended)return;
    status.hidden=false;
    const bar=h('progress',{max:Math.max(1,task.total),value:task.done,'aria-label':'Download progress'});
    const stop=h('button',{hidden:!task.busy,onclick:cancelDownload},'Pause');
    if(task!==shown||!task.busy){
      shown=task;
      status.replaceChildren(h('div',h('b',task.title),stop),bar,h('small',task.message));
      if(task.busy)draw();else refresh();
      for(const button of savedRows.querySelectorAll('button'))button.disabled=task.busy;
    }else{
      status.querySelector('progress').value=task.done;status.querySelector('small').textContent=task.message;
    }
  }
  draw();
  return {title:'Downloads',el,mounted(){release=subscribeDownload(changed);refresh()},destroy(){ended=true;release?.()}};
}
