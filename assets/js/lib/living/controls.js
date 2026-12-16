import {h} from '../dom.js';
import {icon} from '../icons.js';
const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
function button(label,mark,text,onclick){
  return h('button',{type:'button','aria-label':label,title:label,onclick},glyph(mark),text?h('span',text):null);
}

// Artwork playback is independent of the narrated tour and audio reader.
export function motionControls(art,expanded=false,onSky=null){
  const {el,living:live}=art;
  let original=false;
  const focusSky=live.flags.includes('n');
  const wind=live.flags.includes('a')||live.flags.includes('f')||live.flags.includes('w');
  const play=button('Pause painting','pause',null,()=>{
    live.pause();
    update();
  });
  const compare=expanded?button('Show original painting','eye','Original',()=>{
    original=!original;
    live.original(original);
    if(original){
      compare.wasPaused=live.paused;
      live.pause(true);
    }else live.pause(compare.wasPaused);
    update();
  }):null;
  const sky=focusSky?button('Watch for a shooting star','meteor','Watch sky',()=>{
    live.star(onSky?.());flash(sky,2150);
  }):null;
  const breeze=wind&&(!sky||expanded)?button('Send a breeze through the painting','wind','Breeze',()=>{
    live.breeze(.62);flash(breeze,1800);
  }):null;
  const group=h('div.living-controls',{role:'group','aria-label':'Painting motion',hidden:true},sky,breeze,play,compare);
  function flash(b,time){
    b.classList.add('in-flight');
    clearTimeout(b.timer);
    b.timer=setTimeout(()=>b.classList.remove('in-flight'),time);
  }
  function update(){
    group.hidden=live.state!=='playing'&&live.state!=='paused';
    const paused=live.paused;
    const label=paused?'Resume painting':'Pause painting';
    play.title=label;play.setAttribute('aria-label',label);play.disabled=original;
    play.replaceChildren(glyph(paused?'play':'pause'));
    if(sky)sky.disabled=paused;
    if(breeze)breeze.disabled=paused;
    if(compare){
      compare.setAttribute('aria-pressed',String(original));
      compare.title=original?'Return to living painting':'Show original painting';
      compare.setAttribute('aria-label',compare.title);
      compare.lastChild.textContent=original?'Back':'Original';
    }
  }
  el.addEventListener('paintingstate',update);
  update();
  return group;
}
