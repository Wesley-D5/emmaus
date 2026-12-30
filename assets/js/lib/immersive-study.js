// Open the same occurrence as the reader without unmounting the scene,
// seeking the recording or losing the viewer's position in a long chapter.
import {h} from './dom.js';
import {ico} from './word-tools.js';
import {wordWindow} from './word-window.js';
import {warmOrder} from './english-order.js';
import {reduced} from './motion.js';

export function immersiveStudy({dialog,port,player,signal,getUnit,selected,freeze,read}){
  let pane=null,arm=null,suppress=false,seq=0,release=0;
  const clear=()=>{clearTimeout(arm?.timer);arm=null};
  function dismiss(resume=true){
    clear();
    if(!pane)return;
    const {el,playing}=pane;
    pane=null;seq++;
    dialog.classList.remove('vv-studying');
    if(el.open)el.close();
    el.remove();
    if(resume&&playing&&dialog.open&&player.state.active&&player.state.paused&&!player.state.embedded)player.toggle();
  }
  const tokenRE=/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu;
  async function open(target){
    if(pane||!dialog.open||!getUnit()||dialog.classList.contains('choosing-text'))return;
    const {b,c,verses,edition,ref}=getUnit();
    const cursor=selected();
    const raw=target||cursor.node;
    const span=raw?.closest?.('.vv-verse>span');
    const verseIndex=span?Number(span.closest('[data-verse]').dataset.verse)-1:cursor.index;
    const verse=verses[verseIndex];
    if(!verse)return;
    const address={b,c,v:verseIndex+1,ce:c,ve:verseIndex+1};
    const playing=player.state.active&&!player.state.paused&&!player.state.embedded;
    const pausedAt=cursor.index;
    freeze();
    if(playing)player.pause();
    warmOrder(edition);
    const leave=h('button.ims-close',{type:'button','aria-label':'Return to Immerse',onclick:()=>dismiss()},ico('x'));
    const header=h('div.ims-head',
      h('button.ims-all',{type:'button',onclick:()=>{dismiss(false);read(verseIndex+1)}},
        ico('book'),h('span',ref+':'+(verseIndex+1)),ico('chev-r')),leave);
    const choices=h('div.ims-choices',{'aria-label':'Choose an English word',role:'group'});
    const targetNode=h('div.ims-result');
    const body=h('div.ims-body',choices,targetNode);
    const el=h('dialog.ims-sheet',{'aria-label':'Explore a word'},header,body);
    pane={el,playing};
    const title=playing?'Continue listening':'Return to Immerse';
    const bottom=h('div.ims-footer',h('button',{type:'button',onclick:()=>dismiss()},
      ico(playing?'play':'arrow-l'),title,pausedAt>=0?h('span',ref+':'+(pausedAt+1)):null));
    el.append(bottom);
    const buttons=[],options=[];
    async function explore(piece){
      const ticket=++seq;
      buttons.forEach((t,i)=>t.setAttribute('aria-pressed',String(options[i]===piece)));
      targetNode.setAttribute('aria-busy','true');
      try{
        const page=await wordWindow({ref:address,tr:edition,verse,selected:piece,onChange:()=>{},onFocus:spans=>{
          if(!pane||seq!==ticket)return;
          buttons.forEach((btn,n)=>{
            const hit=spans.some(s=>options[n].a<s.end&&options[n].z>s.start);
            btn.setAttribute('aria-pressed',String(hit));
          });
        }});
        if(!pane||seq!==ticket)return;
        targetNode.replaceChildren(page);
        page.querySelector('.ww-chip[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
        body.scrollTop=0;
      }catch{
        if(!pane||seq!==ticket)return;
        targetNode.replaceChildren(h('p','The word study is unavailable right now.'),h('button',{onclick:()=>explore(piece)},'Try again'));
      }finally{if(seq===ticket)targetNode.removeAttribute('aria-busy')}
    }
    let pos=0;
    for(const m of verse.matchAll(tokenRE)){
      const opt={a:m.index,z:m.index+m[0].length,text:m[0]};
      const btn=h('button',{type:'button',onclick:()=>explore(opt)},m[0]);
      options.push(opt);buttons.push(btn);
      choices.append(verse.slice(pos,m.index),btn);
      pos=opt.z;
    }
    choices.append(verse.slice(pos));
    let where=-1;
    if(span){
      const range=document.createRange();
      range.setStart(span.parentElement,0);range.setEndBefore(span);
      where=range.toString().length+verse.search(/\S/u);
    }
    const part=options.find(p=>where>=0&&p.a>=where);
    el.addEventListener('cancel',e=>{e.stopPropagation();e.preventDefault();dismiss()});
    el.addEventListener('keydown',e=>e.stopPropagation());
    el.addEventListener('click',e=>{
      if(e.target.closest('a[href^="#/"]'))dismiss(false);
      else if(e.target===el)dismiss();
    });
    dialog.classList.add('vv-studying');
    dialog.append(el);el.showModal();
    leave.focus({preventScroll:true});
    if(!reduced())el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
    await explore(part);
  }
  const on={signal,passive:true};
  port.addEventListener('pointerdown',e=>{
    clear();
    const node=e.target.closest('.vv-verse>span');
    if(!node||e.button!==0||!e.isPrimary||e.ctrlKey||e.shiftKey||!window.getSelection()?.isCollapsed||dialog.matches('.choosing-text,.vv-picture-only'))return;
    const timer=setTimeout(()=>{
      if(!arm||!node.isConnected||!window.getSelection()?.isCollapsed)return clear();
      clear();suppress=true;clearTimeout(release);
      release=setTimeout(()=>{suppress=false},920);
      open(node);
    },540);
    arm={x:e.clientX,y:e.clientY,id:e.pointerId,timer};
  },on);
  port.addEventListener('pointermove',e=>{if(arm&&(e.pointerId!==arm.id||Math.hypot(e.clientX-arm.x,e.clientY-arm.y)>7))clear()},on);
  for(const event of ['pointerup','pointercancel','pointerleave','scroll'])port.addEventListener(event,clear,on);
  port.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},{signal,capture:true});
  signal.addEventListener('abort',()=>{clearTimeout(release);dismiss(false)},{once:true});
  return {open:()=>open(),dismiss};
}
