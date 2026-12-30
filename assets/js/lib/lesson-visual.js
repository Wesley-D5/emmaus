import {h} from './dom.js';
import {icon} from './icons.js';
import {getLex} from './bible.js';
import {reduced} from './motion.js';

const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
const t=(node,text)=>{if(node.textContent!==text)node.textContent=text};
const trim=text=>String(text||'').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(_,a,b)=>b||a).replace(/<[^>]+>/g,'').trim();
export function lessonVisual({seek,practice}){
  const chart=h('div.le-diagram');
  const flag=h('span.le-tag'),ref=h('a.le-source'),tryIt=h('button.le-task',{onclick:practice},glyph('target'),'Activity');
  const heading=h('strong.le-idea');
  const head=h('div.le-topic',flag,heading);
  const bar=h('div.le-detail',ref,tryIt);
  const el=h('aside.le-visual',{'aria-label':'Lesson illustration'},head,chart,bar);
  let item=null,map=null,serial=0,track=null;
  let lastWord=0;
  function speaking(at){lastWord=at;track?.(at)}
  async function locate(frame,version){
    const spots=frame.places.filter(m=>m.p.point);
    const first=frame.places[0];
    if(!spots.length){
      chart.replaceChildren(h('a.le-site-link',{href:first.href},glyph('pin'),first.name+' · '+first.label));
      return;
    }
    const {createRelief}=await import('./atlas-map.js');
    if(serial!==version||!el.isConnected)return;
    const place=h('a.le-location',{},glyph('pin'),h('span'),glyph('arrow-r'));
    const box=h('div.le-terrain');
    const locations=spots.map(m=>m.p);
    const wrap=h('div.le-land',box,place);
    chart.replaceChildren(wrap);
    map=createRelief(box,{mini:true,interactive:false,inline:true,relief:true});
    const points=locations.map(p=>p.point);
    map.configure({places:locations,mode:'focus',selection:locations[0],animate:false,
      view:{pts:points,limit:locations[0].area?3:.48}});
    let here;
    track=word=>{
      const spot=spots.findLast(m=>m.at<=word)||spots[0];
      if(here===spot)return;
      const prev=here;
      here=spot;
      place.href=spot.href;
      place.title=spot.name+' · '+spot.label;
      t(place.querySelector('span'),spot.name+(['debated','proposed'].includes(spot.p.status)?' · '+spot.label:''));
      if(prev&&prev.p!==spot.p){
        const km=Math.hypot(spot.p.point[0]-prev.p.point[0],spot.p.point[1]-prev.p.point[1]);
        if(km>5)map.select(spot.p,[spot.p.point],spot.p.area?3.5:1.35);
        else map.select(spot.p,[prev.p.point,spot.p.point],spot.p.area?2:.52);
      }
    };
    speaking(lastWord);
  }
  function ribbon(frame){
    const position=frame.track.findIndex(x=>x.index===frame.i);
    const pane=h('div.le-path',{role:'group','aria-label':frame.tag});
    const original=frame.track;
    const left=Math.max(0,Math.min(original.length-3,position-1));
    const visible=original.slice(left,left+3);
    for(const [j,entry] of visible.entries()){
      const idx=left+j;
      const label=trim(entry.title)||String(idx+1);
      const node=h('button',{title:label,'aria-label':'Hear '+label,onclick:()=>seek(entry.index),
        'aria-current':entry.index===frame.i?'step':null},h('i',String(idx+1)),h('span',label));
      pane.append(node);
      if(j<visible.length-1)pane.append(h('b',{class:idx<position?'lit':''},h('i')));
    }
    if(frame.type==='layers')pane.classList.add('le-layers');
    if(frame.type==='compare')pane.classList.add('le-compare');
    chart.replaceChildren(pane);
  }
  async function showMap(frame,version){
    const {route,step=0}=frame.block;
    const [{journeys,sites,nameOf,routeMap},{createRelief}]=await Promise.all([import('./geography.js'),import('./atlas-map.js')]);
    if(version!==serial||!el.isConnected)return;
    const journey=journeys.get(route);
    if(!journey)return;
    const points=journey.stops.map(s=>sites.get(s[0]));
    if(!points.length||points.some(x=>!x?.point))return;
    const paper=h('div.le-terrain');
    const move=(delta)=>{
      at=Math.max(0,Math.min(points.length-1,at+delta));
      ref.href=routeMap(route,at);
      t(label,nameOf(points[at]));
      prev.disabled=!at;next.disabled=at===points.length-1;
      map?.go(at);
    };
    let at=Math.min(step,points.length-1);
    const prev=h('button',{'aria-label':'Previous stop',onclick:()=>move(-1)},glyph('chev-l')),
      next=h('button',{'aria-label':'Next stop',onclick:()=>move(1)},glyph('chev-r')),label=h('strong');
    chart.replaceChildren(paper,h('div.le-map-nav',prev,label,next));
    map=createRelief(paper,{mini:true,interactive:false,inline:true,relief:true});
    map.configure({places:points,journey,index:at,mode:'focus',selection:points[at],animate:false});
    move(0);
  }
  function update(frame){
    if(!frame||frame===item)return;
    const same=frame.b===item?.b;
    const version=++serial;
    map?.destroy();map=null;track=null;
    item=frame;el.dataset.kind=frame.type;
    const suffix=frame.k==='answer'?' · Explanation':frame.k==='prompt'?' · Your turn':'';
    t(flag,frame.tag+suffix);
    t(heading,trim(frame.heading));
    tryIt.hidden=!frame.activity;
    ref.hidden=!frame.link;
    if(frame.link){
      ref.href=frame.link.href;
      ref.replaceChildren(glyph(frame.block.strong?'lang':frame.type==='journey'?'map':'book'),h('span',frame.link.text),glyph('arrow-r'));
    }else ref.removeAttribute('href');
    chart.replaceChildren();
    if(frame.type==='journey')showMap(frame,version).catch(()=>{});
    else if(frame.block.strong){
      getLex(frame.block.strong).then(entry=>{
        if(!entry||version!==serial)return;
        const heb=entry.id.startsWith('H');
        if(frame.type==='word')t(heading,entry.g||frame.heading);
        chart.replaceChildren(h('a.le-greek',{href:ref.href},h('strong',{lang:heb?'he':'grc',dir:heb?'rtl':'ltr'},entry.w),
          h('span',entry.t||entry.id)));
      }).catch(()=>{});
    }else if(frame.places?.length&&frame.type!=='gallery'&&frame.type!=='quiz'&&frame.k!=='prompt'){
      locate(frame,version).catch(()=>{});
    }else if(frame.track)ribbon(frame);
    else if(frame.type==='stats'&&frame.block.items?.length){
      chart.replaceChildren(h('div.le-numbers',frame.block.items.slice(0,3).map(x=>h('span',h('b',x.value),h('small',x.label)))));
    }else if(frame.type==='gallery'&&frame.block.spots?.length){
      chart.replaceChildren(h('button.le-gallery-open',{onclick:practice},glyph('expand'),'Explore '+frame.block.spots.length+' details'));
    }
    if(!reduced()&&head.animate){
      for(const elem of same?[heading,chart]:[head,chart,bar])elem.animate(
        [{opacity:.2,translate:'0 9px'},{opacity:1,translate:'0 0'}],
        {duration:same?280:505,delay:elem===bar?80:0,fill:'backwards',easing:'cubic-bezier(.16,.79,.19,1)'});
    }
  }
  return {el,update,speaking,destroy(){++serial;map?.destroy();map=null}};
}
