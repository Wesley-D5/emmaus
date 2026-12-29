import {h} from './dom.js';
import {icon} from './icons.js';
import {BOOKS,SECTIONS,formatRef,refHref} from './ref.js';
import {isRead,state} from './store.js';
import {localId,getPassage} from './bible.js';
import {matchingBooks,passageEntry} from './passage-entry.js';

export function passageBrowser(modal,close,{b:current=0,c:currentChapter,at,onPick,initial=''}){
  modal.classList.add('passage-browser');
  const input=h('input',{placeholder:'Book, chapter or verse','aria-label':'Passage',autocomplete:'off',spellcheck:'false',enterkeyhint:'go',autocapitalize:'words'});
  const body=h('div.modal-body.picker');
  const reset=h('button.passage-clear',{'aria-label':'Clear passage',onclick:()=>{fill('');input.focus({preventScroll:true})}},'Clear');
  const dismiss=h('button.icon-btn',{'aria-label':'Close',html:icon('x'),onclick:close});
  const heading=h('div.modal-head',{html:icon('book')},input,reset,dismiss);
  const pad=h('div.passage-pad',{role:'group','aria-label':'Passage keypad'});
  const instruction=h('div.passage-instruction',{'aria-live':'polite'});
  const action=h('button.passage-open',{onclick:()=>jump()});
  const back=h('button.btn.btn-soft',{'aria-label':'Backspace',onclick:()=>fill(input.value.trimEnd().slice(0,-1))},'⌫');
  const key=h('button.btn.btn-accent',{onclick:()=>{
    if(entry.verse)return jump();
    if(entry.ref)fill(BOOKS[entry.b].name+' '+entry.c+':');
  }},':');
  let entry,serial=0,scope='all',lastStep='';
  const filter=h('div.book-scope',{role:'group','aria-label':'Browse books'});
  const tabs=[['all','All books'],['ot','Old Testament'],['nt','New Testament']];
  const buttons=tabs.map(([key,label],i)=>h('button',{
    'aria-pressed':String(key===scope),
    onclick:()=>{
      if(scope===key){body.scrollTop=0;return}
      scope=key;filter.style.setProperty('--tab',i);
      buttons.forEach((node,n)=>node.setAttribute('aria-pressed',String(n===i)));
      sync();
      buttons[i].focus({preventScroll:true});
    }
  },label));
  filter.append(...buttons);
  const digit=n=>{
    let text=input.value.trimEnd();
    if(!text)text=BOOKS[current].name;
    if(entry.b<0&&entry.filter&&matchingBooks(entry.filter).length===1)
      text=BOOKS[matchingBooks(entry.filter)[0]].name+' '+(entry.digits||'');
    fill(text.replace(/([a-z])$/i,'$1 ')+n);
  };
  const number=n=>h('button.btn.btn-soft',{onclick:()=>digit(n)},String(n));
  pad.append(...[1,2,3,4,5,6,7,8,9].map(number),back,number(0),key);
  const side=h('div.passage-side',h('div.passage-helper',instruction,action),pad);
  modal.append(heading,h('div.passage-main',body,side));
  const pick=(b,c,v=null,ve=v)=>{
    close();
    if(onPick)onPick(b,c,v,ve);
    else location.hash=refHref({b,c,v,ce:c,ve});
  };
  function jump(){
    const r=entry.ref;
    if(r)return pick(r.b,r.c,r.v,r.ve);
    if(entry.b===-1&&entry.filter){
      const hits=matchingBooks(entry.filter);
      if(hits.length===1)selectBook(hits[0],entry.digits);
    }else if(entry.b>=0&&!entry.error&&!entry.c)selectBook(entry.b);
  }
  function fill(s){
    if(matchMedia('(pointer:coarse)').matches)input.blur();
    input.value=s;sync();
  }
  function selectBook(i,digits=''){
    const bk=BOOKS[i];
    fill(bk.name+' '+(digits||(bk.v.length===1?'1:':'')));
  }
  function group(title){body.append(h('div.pal-group',title))}
  function showBooks(){
    const hits=matchingBooks(entry.filter||'');
    if(!entry.filter)body.append(filter);
    if(!entry.filter&&scope==='all'){
      const recent=state.history.filter(r=>BOOKS[r.b]?.v[r.c-1]).slice(0,5);
      if(recent.length){
        group('Recently opened');
        body.append(h('div.passage-recent',recent.map(({b,c})=>h('button',{onclick:()=>pick(b,c)},formatRef({b,c,ce:c})))));
      }
    }
    for(const t of ['ot','nt']){
      if(!entry.filter&&scope!=='all'&&t!==scope)continue;
      const ids=hits.filter(i=>BOOKS[i].t===t);
      if(!ids.length)continue;
      group(t==='ot'?'Old Testament':'New Testament');
      body.append(h('div.picker-books',ids.map(i=>{
        const bk=BOOKS[i];
        return h('button.picker-book'+(i===current?'.cur':''),{'data-color':SECTIONS[bk.sec].color,onclick:()=>selectBook(i,entry.digits)},
          h('b',bk.code.replace(/^(\d)/,'$1 ')),h('span',bk.name));
      })));
    }
    if(!hits.length)body.append(h('div.empty',h('p','Try a book name or abbreviation, like “John” or “Jn”.')));
  }
  function showNumbers(ticket){
    const {b,c,ref,verse}=entry;
    const bk=BOOKS[b],color=SECTIONS[bk.sec].color;
    const selecting=c&&verse;
    const title=bk.name+(selecting&&bk.v.length>1?' '+c:'');
    const line=h('div.passage-crumb',h('button.picker-back',{html:icon('chev-l')+'Books',onclick:()=>fill('')}));
    if(c&&bk.v.length>1)line.append(h('button.picker-back',{onclick:()=>selectBook(b)},'Chapters'));
    if(c)line.append(h('button.passage-whole',{onclick:()=>pick(b,c)},'Open chapter'));
    body.append(line,h('h3.picker-title',{'data-color':color},title));
    if(ref){
      const excerpt=h('button.passage-excerpt',{onclick:()=>jump()},h('b',formatRef(ref)+' · '+localId()),h('span','…'));
      body.append(excerpt);
      const v=ref.v||1;
      getPassage({...ref,v,ve:ref.ve||v}).then(lines=>{
        if(ticket!==serial)return;
        const words=lines.map(x=>x.text).join(' ').trim();
        if(words)excerpt.lastChild.textContent=words;
        else excerpt.lastChild.textContent='No separate text printed for this verse in '+localId()+'.';
      }).catch(()=>{excerpt.hidden=true});
    }
    const count=selecting?bk.v[c-1]:bk.v.length;
    group(selecting?'Verse  ·  1–'+count:'Chapter  ·  1–'+count);
    const grid=h('div.picker-chapters',{'data-color':color,'aria-label':selecting?'Verses':'Chapters'});
    for(let i=1;i<=count;i++){
      const sel=selecting?ref?.v<=i&&i<=ref?.ve:i===c;
      const here=b===current&&(selecting?c===currentChapter&&i===at:i===currentChapter);
      grid.append(h('button'+(sel?'.picked':!selecting&&isRead(b,i)?'.read':''),
        {'aria-label':(selecting?'Verse ':'Chapter ')+i,'aria-current':here?'location':null,onclick:()=>selecting?pick(b,c,i):pick(b,i)},String(i)));
    }
    body.append(grid);
  }
  function sync(){
    const value=input.value.trim();
    entry=passageEntry(value,current);
    const {b,c,ref,verse,error}=entry;
    reset.hidden=back.disabled=!value;
    key.textContent=verse?'↵':':';
    key.setAttribute('aria-label',verse?'Open passage':'Add verse');
    key.disabled=!ref;
    action.hidden=!ref;
    action.textContent=ref?'Open '+formatRef(ref):'';
    instruction.textContent=error||(ref&&!verse?'Tap : to choose a verse':ref?'':b<0?'Type a book or tap numbers for '+BOOKS[current].name:verse?'Enter a verse number':'Enter a chapter number');
    instruction.classList.toggle('invalid',!!error);
    body.replaceChildren();body.scrollTop=0;serial++;
    if(b===-1)showBooks();else showNumbers(serial);
    const step=b<0?(entry.filter?'search':scope):(verse?'verses':'chapters');
    if(step!==lastStep)body.dataset.step=step;
    else delete body.dataset.step;
    lastStep=step;
  }
  input.addEventListener('input',sync);
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();jump()}
  });
  // A hardware keyboard should still work after a book or pad button is tapped.
  modal.addEventListener('keydown',e=>{
    if(e.target===input||e.key==='Enter'&&e.target.closest?.('button')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    if(/^\d$/.test(e.key))digit(e.key);
    else if(e.key===':')key.click();
    else if(e.key==='Backspace')back.click();
    else if(e.key==='Enter'&&entry.ref)jump();
    else return;
    e.preventDefault();
  });
  const viewport=window.visualViewport;
  const fit=()=>{
    if(!viewport)return;
    modal.classList.toggle('compact-pad',viewport.height<620);
    modal.classList.toggle('mini-pad',viewport.height<335);
    modal.style.setProperty('--visible-h',Math.floor(viewport.height)+'px');
    modal.style.setProperty('--visible-top',Math.floor(viewport.offsetTop)+'px');
  };
  viewport?.addEventListener('resize',fit);viewport?.addEventListener('scroll',fit);
  fit();input.value=initial;sync();
  if(at)requestAnimationFrame(()=>{
    const button=body.querySelector('button[aria-current=location]');
    if(!button||!modal.isConnected)return;
    const bounds=button.getBoundingClientRect(),area=body.getBoundingClientRect();
    if(bounds.bottom>area.bottom-9)body.scrollTop+=bounds.top-area.top-area.height*.4;
  });
  return ()=>{serial++;viewport?.removeEventListener('resize',fit);viewport?.removeEventListener('scroll',fit)};
}
