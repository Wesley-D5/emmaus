import {verseNode} from './passage-text.js';
import {h,clamp,plural} from './dom.js';
import {iconEl} from './icons.js';
import {toast} from './ui.js';
import {refHref} from './ref.js';
import {getPassage} from './bible.js';
import {settings,state,save} from './store.js';
import {journeyScript} from './journey-script.js';
import {lessonTracks,recordingInfo,validTiming} from './audio.js';
import {recordingAddress,staticHost} from './distribution.js';
import {playExcerpt} from './excerpt.js';
import {JOURNEYS,sites,statusLabel,siteName,nameOf,placeMap,routeMap} from './geography.js';
import {artThumb} from './painting.js';
import {openArt} from './art-lens.js';
import {journeyArt,stopArt} from '../content/scene-paintings.js';
import {mapGameHref,mapQuestion,mapHint,letter,rankPin,directionFrom,distanceBetween} from './map-questions.js';
import {newMapRound,validMapRound,markPin,mapScore,tryAgain,advanceMapRound} from './map-progress.js';

export {mapGameHref};
const chip=(symbol,title,onclick,style='')=>h('button.mg-chip',{type:'button',onclick,class:style},iconEl(symbol),title);
const arrow=()=>iconEl('chev-r','geo-arrow');
const overview=()=>h('a.geo-back',{href:mapGameHref()},iconEl('chev-l'),'All games');
const kicker=s=>h('div.geo-kicker',s);
const score=r=>mapScore(r)+' of '+r.order.length+' on the first try';
function progress(j){
  const r=state.mapRounds?.[j.id];
  return validMapRound(r,j.stops.length)?r:null;
}
function describe(j) {
  const r=progress(j),n=j.stops.length;
  const main=!r?n+' stops':r.at===r.order.length?score(r):
    (r.order.length<n?'Review ':'Resume ')+(r.at+1)+' of '+r.order.length;
  return main+(!r||r.best<0?'':' · Best '+r.best+'/'+n);
}
export function playLink(j){
  return h('a.geo-item.mg-play',{href:mapGameHref(j?.id)},iconEl('target'),
    h('span',h('b','Find the place'),h('small',j?describe(j):JOURNEYS.length+' map challenges')),arrow());
}
function card(j) {
  return h('a.geo-card',{href:mapGameHref(j.id)},artThumb(journeyArt(j)),
    h('span',h('small',j.book),h('b',j.title),h('em',describe(j))),arrow());
}
function games(panel,atlas,mode) {
  const current=JOURNEYS.filter(j=>{const r=progress(j);return r&&r.at<r.order.length;})
    .sort((a,b)=>progress(b).t-progress(a).t);
  const first=current[0]||JOURNEYS[0];
  const n=JOURNEYS.filter(j=>progress(j)?.best>=0).length;
  atlas.configure({places:[...new Set(JOURNEYS.map(j=>sites.get(j.stops[0][0])))],
    view:{pts:innerWidth<720?[[33.7,30.6],[36.2,33.3]]:[[26,30],[42,38]]},animate:false,mode});
  panel.append(h('div.geo-intro',kicker('Map practice · '+n+' of '+JOURNEYS.length+' complete'),
    h('h2','Find the place'),h('p','Tap a letter on the map. Use a clue when you need one. Each place opens a reading, a painting and a moment in the story.')),
    kicker(current.length?'Continue playing':'Try three stops'),card(first),
    kicker('Choose a journey'),...JOURNEYS.filter(j=>j!==first).map(card),
    h('a.geo-item',{href:'#/practice'},iconEl('refresh'),h('span',h('b','More practice')),arrow()));
}
const seed=()=>Math.floor(Math.random()*0x100000000);

export function mapGame({trip,atlas,el,surface,panel,toggleFull,mode}){
  if(!trip){games(panel,atlas,mode);return null;}
  const n=trip.stops.length;
  let round=structuredClone(progress(trip))||newMapRound(n,0);
  let q=null,pins=[],choices=[],next=null,playing=null,guide=null,answerSlot=null,info=null,controls=null;
  let voice=settings.lessonVoice==='cedar'?'cedar':'olive';
  const ribbon=h('div.mg-ribbon',{'aria-live':'polite'});
  surface.append(ribbon);
  function remember(){
    (state.mapRounds||={})[trip.id]=structuredClone(round);
    save();
  }
  const expanded=()=>el.classList.contains('geo-expanded');
  function toTop(focus){
    panel.scrollTop=0;
    if(focus){
      (expanded()?ribbon.querySelector('button'):focus).focus({preventScroll:true});
      if(!expanded()&&getComputedStyle(panel).overflowY==='visible'){
        el.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
  }
  function stop(){
    if(!playing)return;
    const old=playing;
    playing=null;
    old.end?.();
    old.paint(false);
  }
  function unavailable(){
    stop();
    toast(staticHost?'Connect to the internet to hear this stop.':'Connect or save this journey in the selected voice.','headphones');
  }
  async function hear(paint,i){
    if(playing){stop();return;}
    const request=playing={paint};
    paint(true);
    const track=lessonTracks('atlas',trip.id,[voice])[0];
    try{
      const [script,meta]=await Promise.all([
        guide||(guide=Promise.all(trip.stops.map(s=>getPassage(s[1],'BSB'))).then(rows=>journeyScript(trip,rows))),
        recordingInfo(track)]);
      if(request!==playing)return;
      if(!script||!validTiming(meta,script.lines.length,script.key,track.id))return unavailable();
      const offset=meta.start||0;
      request.end=playExcerpt({
        src:track.release?recordingAddress(meta):track.src,release:track.release,
        from:offset+meta.m[script.starts[i]],until:offset+(meta.m[script.starts[i+1]]??meta.d),
        rate:clamp(+settings.lessonSpeed||1,.7,2),
        onStop(){if(playing===request)stop()},onError:unavailable
      });
    }catch{guide=null;if(request===playing)unavailable()}
  }
  function story(question,i){
    const {reference,title,reading,target}=question;
    const image=stopArt(reference);
    let print;
    if(image){
      const label='View chapter painting for '+image.title;
      print=h('button.mg-print',{type:'button',title:label,'aria-label':label,onclick:()=>{
        openArt(image.key,{title:image.title+' · Chapter painting',caption:image.alt,seed:trip.id+'-'+i});
      }},artThumb(image.key),iconEl('expand'));
    }
    const hearButton=chip('headphones','Hear this stop',()=>hear(paint,i),'mg-audio');
    function paint(active){
      hearButton.replaceChildren(iconEl(active?'pause':'headphones'),active?'Stop audio':'Hear this stop');
      hearButton.setAttribute('aria-pressed',String(active));
    }
    const select=h('select',{'aria-label':'Narrator',onchange:()=>{stop();voice=select.value;}},
      h('option',{value:'olive'},'Olive'),h('option',{value:'cedar'},'Cedar'));
    select.value=voice;
    const body=h('div.geo-text','Loading the passage…');
    const passage=h('details.geo-passage',h('summary',iconEl('book'),reference,h('small','BSB'),iconEl('chev-d')),
      body,h('div.geo-shift',h('a',{href:refHref(reference)},iconEl('book'),'Read in context')));
    getPassage(reference,'BSB').then(rows=>{
      body.replaceChildren(...rows.map(row=>h('span',h('sup',String(row.v)),verseNode(row,'BSB'),' ')));
    }).catch(()=>{body.textContent='Save the BSB text to read this passage offline.';});
    const places=h('div.mg-reveal',question.pins.map((p,index)=>
      h('a.geo-item',{href:placeMap(p.id)},h('strong',letter(index)),
        h('span',h('b',nameOf(p)),h('small',p===target?[statusLabel(p),siteName(p)].filter(Boolean).join(' · '):
          'About '+distanceBetween(target,p)+' '+directionFrom(target,p)+' of '+nameOf(target))),arrow())));
    const previous=i?sites.get(trip.stops[i-1][0]):null;
    const detail=previous&&previous.point&&previous!==target&&previous.point.some((x,k)=>x!==target.point[k])?
      h('p.mg-route-note',iconEl('compass'),h('span','On this map, '+nameOf(target)+' lies about '+distanceBetween(previous,target)+' '+directionFrom(previous,target)+' of '+nameOf(previous)+' in a straight line.')):null;
    return [h('article.geo-scene.mg-scene',print,h('div.geo-heading',h('h3',title)),h('p',reading),h('div.mg-buttons',hearButton,select),passage),
      h('div.mg-locations',kicker('Compare the pins'),detail,places),h('a.geo-item',{href:routeMap(trip.id,i)},iconEl('path'),h('span',h('b',trip.title),h('small','Open the guided journey')),arrow())];
  }
  function status(i){
    return isRight()&&i===q.answer?'hit':round.misses.includes(i)?'miss':round.hint===i?'given':'';
  }
  function isRight(){return round.answers.length>round.at;}
  function answer(i,hint=false){
    if(!q||!markPin(round,q,i,hint))return;
    remember();
    paintQuestion(true);
  }
  function paintQuestion(move){
    const yes=isRight(),name=nameOf(q.target);
    const idx=round.misses.at(-1);
    const msg=yes?letter(q.answer)+' marks '+name+'.':
      round.hint!==-1?mapHint(q,round.hint):
      idx!==undefined?letter(idx)+' marks '+nameOf(q.pins[idx])+'. Try another pin.':
      'Choose A, B or C on the map.';
    const show=round.hint>=0||idx!==undefined;
    info.classList.toggle('mg-right',yes);
    info.replaceChildren(iconEl(yes?'check':show?'compass':'pin'),h('span',msg));
    for(const [i,{button,place}]of pins.entries()){
      const role=status(i);
      for(const node of [button,choices[i]]){
        node.dataset.result=role;
        const position=rankPin(q.pins,place);
        node.setAttribute('aria-label','Pin '+letter(i)+', '+position+(role||yes?', '+nameOf(place):'')+(role==='hit'?', correct':role==='miss'?', try again':''));
        node.disabled=!!role||yes;
        if(node===button)node.tabIndex=node.disabled?-1:0;
        else node.lastChild.textContent=role||yes?nameOf(place):position;
      }
    }
    const action=()=>yes?chip('arrow-r',round.at+1===round.order.length?'See results':'Next stop',advance,'mg-next'):
      (round.hint<0?chip('compass','Clue',()=>answer(0,true),'mg-clue'):null);
    const fit=()=>chip('target','Fit pins',()=>atlas.home(),'mg-fit');
    next=action();
    controls.replaceChildren(...(yes?[next]:[fit(),...(next?[next]:[])]));
    ribbon.replaceChildren(h('span',h('b',yes?msg:'Find '+name),
      h('small',yes?q.reference:show?msg:statusLabel(q.target))),action()||fit());
    answerSlot.querySelector('.mg-locations').hidden=!yes;
    if(move){
      if(yes)(expanded()?ribbon.querySelector('button'):next).focus({preventScroll:true});
      else if(!document.activeElement||document.activeElement===document.body||document.activeElement.disabled){
        const available=choices.findIndex(b=>!b.disabled);
        if(available>=0)(expanded()?pins[available].button:choices[available]).focus({preventScroll:true});
      }
    }
  }
  function advance(){
    if(!q||!advanceMapRound(round,n))return;
    remember();
    render(true);
  }
  function award(move){
    el.classList.remove('mg-playing');
    q=null;pins=[];choices=[];next=null;
    ribbon.replaceChildren();
    if(expanded())toggleFull(false);
    atlas.configure({places:trip.stops.map(s=>sites.get(s[0])),journey:trip,animate:move,mode});
    const review=tryAgain(round),count=mapScore(round);
    const start=order=>{round=newMapRound(n,seed(),round,order);remember();render(true);};
    const nextTrip=JOURNEYS[(JOURNEYS.indexOf(trip)+1)%JOURNEYS.length];
    const title=h('h2',{tabindex:-1},count===round.order.length?'A perfect round':'You found every stop');
    const route=round.order.map((i,at)=>{
      const [id,ref]=trip.stops[i];
      return h('a.geo-item',{href:routeMap(trip.id,i)},iconEl(['check','compass','refresh'][round.answers[at]]),
        h('span',h('b',nameOf(sites.get(id))),h('small',ref+' · '+['First try','With a clue','Another try'][round.answers[at]])),arrow());
    });
    panel.replaceChildren(h('div.geo-between',overview(),h('span',round.best>=0?'Full journey best '+round.best+'/'+n:'Review')),
      h('div.geo-intro.mg-complete',kicker(trip.title),title,h('p',score(round)+'.')),
      h('div.mg-buttons',review.length?chip('refresh','Review '+plural(review.length,'stop'),()=>start(review),'mg-review'):null,
        chip('target','Play again',()=>start(null),'mg-replay')),
      kicker('Next journey'),card(nextTrip),kicker('Revisit the story'),...route);
    toTop(move?title:null);
  }
  function render(move=false){
    stop();
    if(round.at===round.order.length)return award(move);
    el.classList.add('mg-playing');
    const i=round.order[round.at];
    q=mapQuestion(trip,i,round.seed);
    const pin=(p,j,cls)=>h('button.'+cls,{type:'button',onclick:()=>answer(j)},h('b',letter(j)),
      cls==='mg-choice'?h('small',rankPin(q.pins,p)):null);
    pins=q.pins.map((place,j)=>({place,button:pin(place,j,'mg-pin')}));
    choices=q.pins.map((p,j)=>pin(p,j,'mg-choice'));
    atlas.configure({places:q.pins,pins,mode,view:{pts:q.pins.map(p=>p.point),limit:.16},animate:move});
    const title=h('h2',{tabindex:-1},'Find '+nameOf(q.target));
    const meter=h('div.mg-meter',{'aria-hidden':'true'},round.order.map((_,k)=>h('i',{class:k===round.at?'here':k<round.at?'done':''})));
    const count=(round.order.length<n?'Review ':'Stop ')+(round.at+1)+' of '+round.order.length;
    const heading=h('div.mg-question',kicker(trip.title),title,h('small',[statusLabel(q.target),q.target.area?'One point represents an area':''].filter(Boolean).join(' · ')));
    answerSlot=h('div.mg-answer',story(q,i));
    info=h('div.mg-info',{role:'status'});
    controls=h('div.mg-buttons.mg-actions');
    panel.replaceChildren(h('div.geo-between',overview(),h('span',count)),meter,heading,
      h('div.mg-choices',choices),info,controls,answerSlot);
    paintQuestion(false);
    toTop(move?title:null);
  }
  render();
  return {
    key(e){
      if(e.repeat||!q||e.defaultPrevented)return;
      const k=e.key.toLowerCase();
      if(/^[abc]$/.test(k)){e.preventDefault();answer('abc'.indexOf(k));}
      else if(k==='enter'&&isRight()&&!e.target.closest?.('button,a,summary,select')){
        e.preventDefault();advance();
      }
    },
    destroy(){stop();el.classList.remove('mg-playing');ribbon.remove();}
  };
}
