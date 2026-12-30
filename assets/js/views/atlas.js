import {verseNode,showVerses} from '../lib/passage-text.js';
import {readingPlace,renumber} from '../lib/reading-place.js';
import {studyUrl} from '../lib/study-url.js';
import {h,clamp,plural} from '../lib/dom.js';
import {icon,iconEl} from '../lib/icons.js';
import {openModal,copyText,openPicker} from '../lib/ui.js';
import {chapterCount,formatRef,parseRef,refHref,spanRef,BOOKS} from '../lib/ref.js';
import {getPassage,getVerseText,localId} from '../lib/bible.js';
import {settings,setSetting,lastRead} from '../lib/store.js';
import {narrationPlayer} from '../lib/player.js';
import {lessonTracks} from '../lib/audio.js';
import {journeyScript} from '../lib/journey-script.js';
import {mapGame,playLink,mapGameHref} from '../lib/map-game.js';
import {createRelief} from '../lib/atlas-map.js';
import {PLACES,JOURNEYS,sites,journeys,searchPlaces,siteSource,siteName,siteSubtitle,nameOf,
  atlasChapter,chapterMap,chapterJourneys,linksFor,bookPlaces,routeMap,placeMap,nearestPlaces,statusLabel} from '../lib/geography.js';

import {vista} from '../lib/ridge.js';
import {fieldGuide} from '../content/atlas/field-guide.js';
import {artThumb} from '../lib/painting.js';
import {openArt,viewingArt} from '../lib/art-lens.js';
import {journeyArt,stopArt} from '../content/scene-paintings.js';
const button=(ic,label,onclick)=>h('button.icon-btn',{type:'button',title:label,'aria-label':label,onclick,html:icon(ic)});
const tab=(ic,title,href,on)=>h('a',{href,'aria-current':on?'page':null},iconEl(ic),h('span',title));
const label=(title)=>h('div.geo-kicker',title);
const outside=(href,text)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},text,iconEl('external'));
const arrow=()=>iconEl('chev-r','geo-arrow');
function credits() {
  openModal((el,close)=>{
    el.append(h('div.geo-credits',h('div.geo-between',label('Atlas sources'),button('x','Close',close)),
      h('h2','Reading this map'),
      h('p','The line joins scenes in reading order. It does not reconstruct a road or a ship’s course. Terrain and shorelines reflect modern geography. A marker for a river, country or region stands for an area.'),
      h('p','Open circles indicate proposed or disputed sites. A solid pin marks a common identification. These categories summarize the relative support in the source data. Even a familiar location can have several candidates.'),
      h('h3','Places and references'),h('p','Names, verse links, proposed sites and coordinates adapted from ',
        outside('https://github.com/openbibleinfo/Bible-Geocoding-Data','OpenBible.info, Bible Geocoding Data'),', ',
        outside('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'),'. We normalized names and verse numbers, selected representative coordinates and grouped confidence levels. Select a place to inspect the evidence.'),
      h('h3','Land and water'),h('p','3D uses modern elevation samples. Heights are exaggerated to make ridges and valleys legible. Water levels and coastlines in antiquity may have been different. Switch to the overhead view for distances.'),
      h('p','Coastlines and rivers from ',outside('https://www.naturalearthdata.com/','Natural Earth'),
        '. Relief derived from ',outside('https://www.ncei.noaa.gov/products/etopo-global-relief-model','NOAA ETOPO 2022'),', and ',
        outside('https://registry.opendata.aws/terrain-tiles/','Mapzen terrain tiles'),' including data from the U.S. Geological Survey and NOAA. ',
        outside('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Elevation credits'),'.'),
      h('h3','Moving around'),h('p','Drag, pinch, double tap or use the zoom controls. On a keyboard, focus the map and use the arrows, +, − and Home. Use the place list to open a location without touching the map.')));
  },{label:'About the atlas'});
}
function journeyCard(j,i=0) {
  return h('a.geo-card',{href:routeMap(j.id,i)},
    artThumb(journeyArt(j)),
    h('span',h('small',j.book),h('b',j.title),h('em',j.stops.length+' stops')),arrow());
}
function placeItem(p,subtitle=siteSubtitle(p)) {
  return h('a.geo-item',{href:placeMap(p.id)},iconEl(p.point?'pin':'question'),h('span',h('b',nameOf(p)),h('small',subtitle)),arrow());
}
const chapterRef=({b,c,v})=>({b,c,v,ce:c,ve:v});
const pathInLinks=r=>'#/explore'+(r?'/'+BOOKS[r.b].id+'/'+r.c:'');
const share=()=>button('share','Copy atlas link',()=>copyText(location.href,'Atlas link copied'));

export default function view(ctx) {
  let quiz=null,atlas=null,serial=0,chosen=null,step=0,route=null,reading=null,autostart=false;
  let guide=null,filter='all',labels=true,routeSteps=null,stepBody=null;
  let listStart=0,browseMode='',pageTitle='Bible atlas';
  const map=h('div.geo-map');
  const panel=h('div.geo-scroll');
  const tabs=h('div.geo-tabs',{'aria-label':'Atlas views'});
  const aside=h('aside.geo-pane',tabs,panel);
  const search=h('input',{type:'search','aria-label':'Search Bible places, chapters and journeys',autocomplete:'off',autocorrect:'off',
    placeholder:'Find a place or chapter…',spellcheck:'false',enterkeyhint:'go'});
  const results=h('div.geo-results',{hidden:true,'aria-label':'Search results'});
  const form=h('form.geo-find',{role:'search'},iconEl('search'),search,results);
  const tools=h('div.geo-head',h('h1',iconEl('map'),'Bible atlas'),form,
    h('div.geo-actions',button('layers','Map layers',layers),button('info','Sources and symbols',credits),share()));
  const surface=h('div.geo-surface',map);
  const full=button('expand','Expand map',()=>toggleFull());
  full.classList.add('geo-full');
  const badge=h('div.geo-stamp',{hidden:true});
  const caption=h('div.geo-caption',{hidden:true});
  surface.append(full,badge,caption);
  const el=h('section.geo-view',tools,h('div.geo-main',surface,aside));
  const player=narrationPlayer({root:el,lesson:true,journey:true,
    onCue(i,follow,force){
      if(!route||!guide||i<0)return;
      const n=guide.step[i];
      if(n!==step||force)showStop(n,false,true);
      const reading=i===guide.scripture[n];
      stepBody?.classList.toggle('reading-text',reading);
      const passage=stepBody?.querySelector('details');
      if (passage && reading && follow)passage.open=true;
    },
    onEnd(advance){
      if(!route||!advance)return;
      const next=JOURNEYS[JOURNEYS.indexOf(route)+1];
      if(next){autostart=true;location.hash=routeMap(next.id);}
    },
  });
  const closeResults=()=>{results.hidden=true;search.setAttribute('aria-expanded','false');};
  function redrawTabs() {
    const read=lastRead() || {b:41,c:4};
    tabs.replaceChildren(
      tab('path','Journeys','#/atlas?journeys=all',browseMode==='journeys'),
      tab('pin','Places','#/atlas?places=all',browseMode==='places'),
      tab('book','Chapter',chapterMap(read.b,read.c),browseMode==='chapter'),
      tab('target','Play',mapGameHref(),browseMode==='play'));
  }
  function layers(){
    openModal((modal,close)=>{
      const options=[['all','Nearby places','Show other places when space allows'],['known','Common sites','Hide other disputed sites'],['focus','Selected places only','Clear the map around this passage']];
      const group=h('div.geo-mode');
      function fill() {
        group.replaceChildren(...options.map(([id,title,sub])=>h('button.geo-item',{type:'button','aria-pressed':String(id===filter),onclick:()=>{filter=id;atlas?.setFilter(filter);fill();}},
          iconEl(id===filter?'check':'pin'),h('span',h('b',title),h('small',sub)))),
          h('button.geo-item',{type:'button','aria-pressed':String(labels),onclick:()=>{labels=!labels;atlas?.toggleLabels(labels);fill();}},
            iconEl(labels?'check':'type'),h('span',h('b','Place names'),h('small',labels?'Visible':'Selected place only'))));
      }
      fill();
      modal.append(h('div.geo-credits',h('div.geo-between',h('h2','Map layers'),button('x','Close',close)),group));
    },{label:'Choose map layers'});
  }
  function toggleFull(value=!el.classList.contains('geo-expanded')) {
    el.classList.toggle('geo-expanded',value);
    document.body.classList.toggle('viewing-map',value);
    const label=value?'Return to atlas':'Expand map';
    full.title=label;full.setAttribute('aria-label',label);full.setAttribute('aria-expanded',String(value));
    full.innerHTML=icon(value?'shrink':'expand');
    requestAnimationFrame(()=>atlas?.resize());
  }
  function showResults(){
    const q=search.value.trim(), r=parseRef(q);
    const list=[];
    if (r) list.push(h('a.geo-item',{href:chapterMap(r.b,r.c,r.v)},iconEl('book'),h('span',h('b',formatRef(r)),h('small','Show places in this passage')),arrow()));
    if (q.length>1) {
      for(const j of JOURNEYS.filter(j=>[j.title,j.book].join(' ').toLowerCase().includes(q.toLowerCase())).slice(0,3)) list.push(journeyCard(j));
    }
    for(const p of searchPlaces(q,q?22:6))list.push(placeItem(p));
    results.replaceChildren(label(q?'Matches':'Frequently mentioned'),...(list.length?list:[h('p','Try a place like Bethlehem or a reference like Acts 27.')]));
    results.hidden=false;search.setAttribute('aria-expanded','true');results.scrollTop=0;
  }
  search.addEventListener('focus',showResults);search.addEventListener('input',showResults);
  form.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!form.contains(document.activeElement))closeResults();}));
  form.addEventListener('submit',e=>{e.preventDefault();if(results.hidden)showResults();results.querySelector('a')?.click();});
  form.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeResults();search.blur();return;}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    if(results.hidden)showResults();
    const choices=[search,...results.querySelectorAll('a')];
    choices[clamp(choices.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1),0,choices.length-1)].focus();
  });
  results.addEventListener('click',e=>{if(e.target.closest('a')){search.value='';search.blur();closeResults();}});
  function onPick(p) {
    if (route) {
      const positions=route.stops.map((s,i)=>s[0]===p.id?i:-1).filter(i=>i>=0);
      if (positions.length) {showStop(positions.find(i=>i>step)??positions[0],true);return;}
    }
    if (p.proposal || p===chosen && p.alternatives?.length) {selectCandidate(p);return;}
    if(el.classList.contains('geo-expanded'))toggleFull(false);
    if(p===chosen) {atlas?.home();return;}
    location.hash=placeMap(p.id);
  }
  function navRow(title,href,extra) {
    return h('div.geo-between',h('a.geo-back',{href},iconEl('chev-l'),title),extra);
  }
  function head(kicker,title,paragraph) {
    return h('div.geo-intro',label(kicker),h('h2',title),paragraph?h('p',paragraph):null);
  }
  function moreLinks(r) {
    return h('a.geo-item.geo-more',{href:pathInLinks(r)},iconEl('compass'),h('span',h('b','Explore cross-references'),h('small',r?'Follow the links from '+formatRef(r):'See connections across the Bible')),arrow());
  }
  function stamp(text,schematic=false) {
    badge.replaceChildren(iconEl(schematic?'path':'pin'),h('span',text));
    badge.hidden=!text;
  }
  function configure(opts) {
    atlas.configure({...opts,mode:filter,animate:serial>1});
  }
  function directory() {
    pageTitle='Bible atlas';
    const sample=['jerusalem','rome','babylon-1','damascus','antioch-1','ephesus','corinth','nineveh','nazareth','joppa','caesarea','bethlehem-1','tyre','alexandria','egypt'].map(id=>sites.get(id)).filter(p=>p?.point);
    configure({places:sample,view:{pts:innerWidth<720?[[32,30.8],[36.5,34.8]]:[[22.6,29.7],[44,39]]}});
    const feature=journeys.get('rome');
    caption.hidden=false;
    caption.replaceChildren(h('a',{href:routeMap(feature.id)},iconEl('path'),h('span',h('small','Featured journey'),h('b',feature.title)),iconEl('arrow-r')));
    panel.append(head('Guided journeys','Travel the story','Choose a journey. Listen as the map follows the reading, or explore each stop at your own pace.'),
      playLink(),...JOURNEYS.map(j=>journeyCard(j)),moreLinks());
  }
  function allPlaces() {
    pageTitle='All places';
    configure({places:[sites.get('jerusalem'),sites.get('tyre'),sites.get('damascus'),sites.get('samaria-1'),sites.get('bethlehem-1')],view:{pts:[[34.5,31.3],[36.4,33.6]]}});
    const choices=h('div'),alphabet=h('div.geo-alphabet');
    const alpha=PLACES.slice().sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
    const initials=[...new Set(alpha.map(p=>nameOf(p)[0].toUpperCase()))];
    function choose(letter) {
      for(const x of alphabet.children)x.setAttribute('aria-pressed',String(x.dataset.id===letter));
      const list=letter?alpha.filter(p=>nameOf(p)[0].toUpperCase()===letter):PLACES.slice(0,36);
      choices.replaceChildren(label(letter?plural(list.length,'place'):'Frequently mentioned'),...list.map(p=>placeItem(p)));
    }
    for(const l of ['',...initials])alphabet.append(h('button',{type:'button',dataset:{id:l},onclick:()=>choose(l)},l||'Top'));
    choose('');
    panel.append(head('Place index',plural(PLACES.length,'place'),'Choose a letter or search by name to open the passages linked to a place.'),alphabet,choices,moreLinks());
  }
  function candidateList(p) {
    return (p.alternatives||[]).map(([name,x,y],i)=>({id:p.id+'-alt'+i,name,point:[x,y],status:'debated',proposal:true}));
  }
  function selectCandidate(p) {
    atlas.select(p,[p.point],.45);
    panel.querySelectorAll('.geo-candidate').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===p.id)));
  }
  function place(p) {
    pageTitle=nameOf(p);
    const other=candidateList(p);
    configure({places:p.point?[p]:[],selection:p,alternatives:other,view:p.point && !other.length?{pts:[p.point],limit:p.kind==='body of water'&&['sea-of-galilee','dead-sea'].includes(p.id)?.52:p.area?3:.62}:null});
    const status=statusLabel(p);
    stamp(p.point?nameOf(p):'No marker · location unknown');
    const desc=p.point?[siteName(p),status].filter(Boolean).join(' · '):'The location is uncertain. This view gives regional context only.';
    const nearby=nearestPlaces(p);
    const related=JOURNEYS.filter(j=>j.stops.some(s=>s[0]===p.id));
    panel.append(navRow('All places','#/atlas?places=all',outside(siteSource(p),'Source')),
      head(p.kind,nameOf(p),desc));
    const story=fieldGuide[p.id];
    const landmark=h('section.geo-landmark',{'aria-label':'Explore '+p.name});
    const print=h('button.geo-illustration',{type:'button'});
    const article=story&&parseRef(story[0]);
    const slide=()=>{if(!article)return null;return h('div.geo-detail-story',
      h('p',story[1]),h('a',{href:refHref(article)},iconEl('book'),story[0],iconEl('arrow-r')),
      story[2]?outside(story[2],'Textual note'):null)};
    const view=p.point?vista(p):null;
    function updateIllustration(rows,allBooks){
      // Prefer a picture actually set here. The fallback is clearly labeled
      // as an illustration of the passage, even if it depicts another town.
      const candidates=new Map();
      const add=r=>{
        if(!r)return;
        const chapter=BOOKS[r.b].name+' '+r.c;
        if(!candidates.has(chapter))candidates.set(chapter,stopArt(chapter));
      };
      if(allBooks)add(article);
      for(const g of rows)add(spanRef(g));
      const pictures=[...candidates.values()].filter(Boolean);
      const pick=pictures.find(a=>a.alt?.toLowerCase().includes(p.name.toLowerCase()))||pictures[0];
      print.hidden=!pick;if(!pick)return;
      print.replaceChildren(artThumb(pick.key),h('span',h('small','Chapter illustration'),h('strong',pick.title)),iconEl('expand'));
      print.setAttribute('aria-label','Explore the painting for '+pick.title+'. '+pick.alt);
      print.title=pick.alt;
      print.onclick=()=>openArt(pick.key,{title:pick.title+' · Chapter illustration',caption:pick.alt,seed:p.id});
    }
    landmark.append(print);
    if(article)landmark.append(slide());
    if(view)landmark.append(view);
    panel.append(landmark);
    if(p.area)panel.append(h('p.geo-muted','The pin represents a larger area or feature. Its extent may have changed over time.'));
    if(other.length) {
      panel.append(label('Compare proposed sites'),h('div.geo-candidates',[p,...other].map(s=>h('button.geo-candidate',{type:'button','aria-pressed':String(s===p),dataset:{id:s.id},onclick:()=>selectCandidate(s)},iconEl('pin'),s===p?s.site:s.name))));
    }
    const first=h('a.geo-quote',{href:refHref(spanRef(p.refs[0]))});
    const select=h('select',{'aria-label':'Filter references by book'});
    select.append(h('option',{value:''},'All books'));
    const books=[...new Set(p.refs.map(g=>spanRef(g).b))];
    for (const b of books) select.append(h('option',{value:String(b)},BOOKS[b].name));
    const citations=h('div.geo-citations');
    const more=h('button.geo-load',{type:'button',onclick:()=>drawRefs(false)},'More references');
    const count=h('span');
    function drawRefs(reset=true) {
      const rows=select.value===''?p.refs:p.refs.filter(g=>spanRef(g).b===Number(select.value));
      if(reset) {
        listStart=0;citations.replaceChildren();
        updateIllustration(rows,select.value==='');
        const g=rows[0];first.href=refHref(spanRef(g));first.replaceChildren();
        getVerseText(g).then(text=>{
          if (first.getAttribute('href')===refHref(spanRef(g)))
            first.replaceChildren(h('span',text),h('b',formatRef(spanRef(g))+' · '+localId(),iconEl('arrow-r')));
        }).catch(()=>{first.textContent=formatRef(spanRef(g));});
      }
      count.textContent=plural(rows.length,'reference');
      for (const g of rows.slice(listStart,listStart+18))citations.append(h('a',{href:refHref(spanRef(g))},formatRef(spanRef(g))));
      listStart+=18;more.hidden=listStart>=rows.length;
    }
    select.addEventListener('change',()=>drawRefs());
    drawRefs();
    panel.append(first,h('div.geo-between',count,books.length>1?select:null),citations,more);
    if(related.length)panel.append(label('In these journeys'),...related.map(j=>journeyCard(j,j.stops.findIndex(s=>s[0]===p.id))));
    if(nearby.length) panel.append(label('Nearby · straight-line distance'),...nearby.map(([q,d])=>placeItem(q,(d<1?Math.round(d*1000)+' m':d.toFixed(d<10?1:0)+' km')+' · '+statusLabel(q))));
  }
  function chapter(r) {
    const {b,c,v}=r;
    pageTitle=formatRef(chapterRef(r));
    const here=readingPlace();
    const focus=here?.b===b&&here?.c===c&&here.focus?renumber(b,c,here.focus,here.tr,localId()):null;
    const list=linksFor(b,c,v);
    const mapped=list.filter(item=>item.p.point);
    const inVerse=focus?linksFor(b,c,focus).filter(item=>item.p.point):[];
    const nearby=v&&!mapped.length?linksFor(b,c).filter(item=>item.p.point).map(item=>item.p):[];
    const fallback=mapped.length?[]:nearby.length?nearby:bookPlaces(b,6);
    const items=mapped.length?mapped.map(o=>o.p):fallback;
    const selected=!v&&inVerse.length?inVerse[0].p:mapped[0]?.p;
    configure({places:items,selection:selected||null});
    const pick=()=>openPicker({b,c,onPick:(b,c,v)=>{location.hash=chapterMap(b,c,v);}});
    stamp(mapped.length?pageTitle:nearby.length?formatRef(chapterRef({b,c}))+' · chapter context':items.length?BOOKS[b].name+' · book context':'Regional context only');
    panel.append(h('div.geo-between',label(v?'Verse map':'Chapter map'),button('book','Choose another chapter',pick)),
      h('h2.geo-reference',h('button',{onclick:pick},pageTitle,iconEl('chev-d'))),
      h('a.geo-read',{href:focus&&(!v||v===focus)?refHref(chapterRef({b,c})):refHref(chapterRef(r))},iconEl('book'),focus&&(!v||v===focus)?'Return to '+formatRef(chapterRef({b,c,v:focus})):'Read '+pageTitle,iconEl('arrow-r')));
    if(focus&&(!v||v===focus)){
      const edition=localId();
      const text=h('p');
      const origin=h('div.geo-origin',h('div.geo-between',label('From your reading'),h('b',formatRef(chapterRef({b,c,v:focus}))+' · '+edition)),text);
      getPassage(chapterRef({b,c,v:focus}),edition).then(rows=>{showVerses(text,rows.slice(0,1),edition)}).catch(()=>{text.hidden=true});
      if(!v&&inVerse.length)origin.append(h('a',{href:chapterMap(b,c,focus)},iconEl('pin'),'Only places in verse '+focus,iconEl('chev-r')));
      else if(!v&&mapped.length)origin.append(h('small','No mapped place in this verse. The map shows the rest of the chapter.'));
      panel.append(origin);
    }
    const jumps=h('div.geo-shift');
    if(c>1)jumps.append(h('a',{href:chapterMap(b,c-1)},iconEl('chev-l'),'Previous'));
    if(v)jumps.append(h('a',{href:chapterMap(b,c)},'Whole chapter'));
    if(c<chapterCount(b))jumps.append(h('a',{href:chapterMap(b,c+1)},'Next',iconEl('chev-r')));
    if(jumps.children.length)panel.append(jumps);
    const tours=chapterJourneys(b,c);
    if(tours.length)panel.append(label('Follow a journey'),...tours.map(({j,i})=>journeyCard(j,i)));
    if(list.length)panel.append(label(plural(list.length,'place')+' in this passage'));
    for (const {p,refs} of list) {
      panel.append(h('div.geo-chapter-site',placeItem(p,statusLabel(p)),
        h('div.geo-citations',refs.map(g=>h('a',{href:refHref(spanRef(g))},'v. '+spanRef(g).v)))));
    }
    if (!mapped.length)panel.append(h('p.geo-muted',nearby.length?'This verse has no mapped sites. These places appear elsewhere in the chapter.':items.length?'This passage has no mapped sites. The following places occur elsewhere in '+BOOKS[b].name+'.':'This passage has no identifiable places in the map index.'),
      ...fallback.map(p=>placeItem(p)));
    panel.append(moreLinks(chapterRef(r)));
  }
  function showStop(i,user=false,animation=true,overview=false) {
    if (!route || !route.stops[i])return;
    step=i;
    const [id,ref,title,prompt]=route.stops[i],p=sites.get(id);
    stamp('Reading order · '+(i+1)+' of '+route.stops.length,true);
    if (animation)atlas.go(i,{overview});
    if (user || player.state.active) {
      const hash=routeMap(route.id,i);
      if(location.hash!==hash)studyUrl(hash);
    }
    if(user && guide && player.state.active)player.jump(guide.starts[i],!player.state.paused);
    const prev=button('chev-l','Previous stop',()=>showStop(i-1,true));
    const next=button('chev-r','Next stop',()=>showStop(i+1,true));
    prev.disabled=i===0;next.disabled=i===route.stops.length-1;
    const stepper=h('div.geo-stepper',prev,h('div',h('a',{href:placeMap(id)},nameOf(p),iconEl('pin')),h('small',statusLabel(p))),next);
    const open=refHref(ref);
    const passage=h('details.geo-passage',h('summary',iconEl('book'),ref,h('small','BSB'),iconEl('chev-d')));
    const actions=h('div.geo-shift',h('a',{href:open},iconEl('book'),'Open in reader'),h('a',{href:open+'?listen=1'},iconEl('headphones'),'Listen in '+localId()));
    if(reading?.[i])passage.append(h('div.geo-text',reading[i].map(row=>h('span',h('sup',String(row.v)),verseNode(row,'BSB'),' '))),actions);
    else passage.append(actions);
    const image=stopArt(ref),heading=h('div.geo-heading',h('h3',title));
    if(image){
      const label='View chapter painting for '+image.title;
      heading.append(h('button.geo-print',{type:'button',title:label,'aria-label':label,onclick:()=>{
        openArt(image.key,{title:image.title+' · Chapter painting',caption:image.alt,seed:route.id+'-'+i});
      }},artThumb(image.key),iconEl('expand')));
    }
    stepBody.replaceChildren(stepper,heading,h('p',prompt),passage);
    for(const [n,btn] of [...routeSteps.children].entries()) {
      btn.setAttribute('aria-current',n===i?'step':'false');
      btn.classList.toggle('visited',n<i);
    }
    if(user) {
      el.classList.add('geo-touring');
      panel.scrollTop=0;
      if(!el.classList.contains('geo-expanded')){
        stepBody.focus({preventScroll:true});
        if(innerWidth<800&&surface.getBoundingClientRect().bottom<surface.offsetHeight)surface.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    if (!player.state.active && guide) {
      const listening=player.strip.querySelector('.listen-now');
      listening.title=i?'Listen from stop '+(i+1):'Listen to this journey';
    }
  }
  async function journey(j,i,serialAtStart) {
    route=j;pageTitle=j.title;
    step=clamp(i,0,j.stops.length-1);
    configure({journey:j,places:j.stops.map(s=>sites.get(s[0])),selection:sites.get(j.stops[step][0]),index:step});
    const playSlot=h('div.geo-voice');
    routeSteps=h('div.geo-itinerary',j.stops.map(([id,ref,title],n)=>h('button',{type:'button',onclick:()=>showStop(n,true)},h('strong',String(n+1)),
      h('span',h('b',nameOf(sites.get(id))),h('small',title)),h('em',ref))));
    stepBody=h('article.geo-scene',{tabindex:-1,'aria-live':'polite'});
    const next=JOURNEYS[(JOURNEYS.indexOf(j)+1)%JOURNEYS.length];
    panel.append(navRow('All journeys','#/atlas',button('target','Fit all stops',()=>atlas.home())),
      h('div.geo-intro',label(j.book),h('h2',j.title),h('p',j.question)),playSlot,stepBody,playLink(j),label('Itinerary'),routeSteps,
      h('p.geo-muted',j.note||'Lines connect stops in reading order. The actual path between them is unknown.'),
      label('Another journey'),journeyCard(next));
    showStop(step,false,step!==0);
    const playNext=autostart;
    autostart=false;
    try {
      const passages=await Promise.all(j.stops.map(s=>getPassage(s[1],'BSB')));
      if (serialAtStart!==serial)return;
      reading=passages;guide=journeyScript(j,passages);
      showStop(step,false,false);
      player.configure({id:'journeys/'+j.id,title:j.title,edition:'',key:guide.key,lines:guide.lines,
        href:routeMap(j.id),tracks:lessonTracks('atlas',j.id,['olive','cedar']),preferred:settings.lessonVoice,
        select:t=>{if(t.kind==='ai')setSetting('lessonVoice',t.id);},category:'journey',cueLabel:n=>guide.labels[n],
        startAt:()=>step>0?guide.starts[step]:null,
      });
      playSlot.replaceChildren(player.strip);
      if(playNext==='resume')player.start();
      else if(playNext)player.start(null,{fresh:true});
    } catch(e) {
      if (serialAtStart===serial)playSlot.textContent='Download the BSB text to hear this journey offline.';
    }
  }
  function update({query,params}) {
    if(params?.[0]&&!query.has('journey'))query.set('journey',params[0]);
    ++serial;
    quiz?.destroy();quiz=null;
    if (player.state.active)player.stop();
    closeResults();
    el.classList.remove('geo-touring');
    panel.replaceChildren();panel.scrollTop=0;search.value='';caption.hidden=true;badge.hidden=true;
    chosen=null;route=null;reading=null;guide=null;stepBody=null;routeSteps=null;
    const selected=sites.get(query.get('place')),r=atlasChapter(query)||(!query.size&&!params[0]?lastRead():null),j=journeys.get(query.get('journey'));
    browseMode=query.has('game')?'play':r?'chapter':selected||query.has('places')?'places':'journeys';
    redrawTabs();
    if(browseMode!=='play'&&j&&query.has('listen')){
      autostart=query.get('listen');
      const clean=new URLSearchParams(query);
      clean.delete('listen');
      studyUrl('#/atlas?'+clean);
    }
    if(browseMode==='play'){
      const trip=journeys.get(query.get('game'));
      pageTitle='Find the place'+(trip?' · '+trip.title:'');
      autostart=false;
      quiz=mapGame({trip,atlas,el,surface,panel,toggleFull,mode:filter});
    }else if (j)journey(j,Math.max(0,(parseInt(query.get('step'),10)||1)-1),serial);
    else if (selected){chosen=selected;place(selected);}
    else if (r){chapter(r);}
    else if (browseMode==='places')allPlaces();
    else directory();
    if (!j)autostart=false;
    if(!el.classList.contains('geo-expanded') && scrollY>0)window.scrollTo({top:0,behavior:'instant'});
  }
  return {
    el,get title(){return pageTitle;},
    mounted(){atlas=createRelief(map,{onPick});update(ctx);document.title=pageTitle+' · Emmaus';},
    update(next){if(atlas)update(next);else ctx=next;},
    key(e){
      if(viewingArt())return;
      if(e.key==='Escape'&&el.classList.contains('geo-expanded')){toggleFull(false);return;}
      if(quiz){quiz.key(e);return;}
      if (e.target.closest?.('input,select,button,a,canvas,summary')||!route)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showStop(step+(e.key==='ArrowRight'?1:-1),true);}
      if(e.key===' '&&guide){e.preventDefault();player.toggle();}
    },
    destroy(){++serial;quiz?.destroy();atlas?.destroy();player.destroy();document.body.classList.remove('viewing-map');},
  };
}
