// Persistent selections use UTF-16 offsets into each *text*, never layout
// offsets. This survives reflow and excludes verse numbers and parallel text.
// A changed quote cannot silently highlight unrelated words.
import {h,clamp} from './dom.js';
import {icon} from './icons.js';
import {HL_COLORS,state,setExcerpt,subscribe} from './store.js';
import {refHref,formatRef,gv} from './ref.js';
import {toast,copyText} from './ui.js';

const scripture='[data-scripture]';
const paragraph='p,blockquote,figcaption,.scr-text,.prose,.cx-text,.passage-quote,.study-quote,.def-body,.b-quote,.le-speaking,.vv-verse,.doc-quote,.note-verse,.ws-example,.quote-text,.art-caption,.lx-sense,.cx-line,.par-a,.par-b,.ch-text,.ws-definition,.lex-def,.cx-take>li,.prose>li,.prose li,article>li,.intro-prose>li,.b-list li,.read-note,.le-transcript,.gloss-text,.verse-quote,.teaching-copy,.passage-text';
const selector=scripture+','+paragraph;
const skip='header.nav,nav,footer,.sel-bar,.sound-dock,.reader-bar,.chapter .ch-head,.menu,.snippet-bar,.study-head,.toast,.skeleton,[contenteditable=true],textarea,input,select,[inert],[hidden],[aria-hidden=true],button:not(.vv-line),.le-line[data-answer=true]:not([aria-current]),[data-no-select]';
const supported=()=>!!(globalThis.CSS?.highlights&&globalThis.Highlight);
const clean=node=>!!node&&!node.closest(skip)&&!!node.textContent.trim();
const page=()=>location.hash.split('?')[0]||'#/';
const hash=text=>{
  let value=5381;
  for(let i=0;i<text.length;i++)value=(Math.imul(value,33)^text.charCodeAt(i))>>>0;
  return value.toString(36);
};
const groupFor=node=>node.closest('.pv-beside,.cx-surround,.cx-verse-head,.geo-text,.plate-facts,.note-item,.result,.sense-sample,dialog[open],.modal.in,.chapter,.study,.ls-pass-text,.b-scripture,.lesson,.verse-view,.doc-body,.cx-page,.lx-page,.ws-page,article,#view')||document.querySelector('#view');
const keyFor=node=>node.dataset.scripture?'verse/'+node.dataset.scripture:page()+'/'+hash(node.textContent.trim());
function texts(parent,edition,source){
  if(parent.matches(scripture)&&parent===source)return [source];
  const nodes=[...parent.querySelectorAll(edition?scripture:selector)].filter(n=>{
    if(!clean(n))return false;
    if(edition)return n.dataset.scripture.split('.').slice(3).join('.')===edition;
    return !n.querySelector(selector);
  });
  // Several unrelated quotes may be visible on the same page. Keep a
  // scripture selection inside the uninterrupted run the reader tapped.
  if(!edition||!source)return nodes;
  const index=nodes.indexOf(source);
  if(index<0)return [];
  const number=el=>gv(...el.dataset.scripture.split('.').slice(0,3).map(Number));
  let lo=index,hi=index;
  while(lo>0&&number(nodes[lo])-number(nodes[lo-1])===1)lo--;
  while(hi+1<nodes.length&&number(nodes[hi+1])-number(nodes[hi])===1)hi++;
  return nodes.slice(lo,hi+1);
}
const point=(node,offset)=>{
  const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  let at;
  while((at=walk.nextNode())){
    if(offset<=at.length)return [at,offset];
    offset-=at.length;
  }
  return [node,node.childNodes.length];
};
function position(root,node,offset){
  if(!root.contains(node))return null;
  const r=document.createRange();r.selectNodeContents(root);r.setEnd(node,offset);
  return r.toString().length;
}
function buildRange(el,a,z){
  const range=document.createRange();
  range.setStart(...point(el,a));range.setEnd(...point(el,z));
  return range;
}
function segment(el,a=0,z=el.textContent.length){
  const raw=el.textContent;
  a=clamp(a,0,raw.length);z=clamp(z,0,raw.length);
  while(a<z&&/\s/u.test(raw[a]))a++;
  while(z>a&&/\s/u.test(raw[z-1]))z--;
  if(z<=a)return null;
  return {el,key:keyFor(el),a,z,text:raw.slice(a,z)};
}
export function word(el,event){
  const x=event.clientX,y=event.clientY;
  const caret=document.caretPositionFromPoint?.(x,y)||document.caretRangeFromPoint?.(x,y);
  const node=caret?.offsetNode||caret?.startContainer;
  if(!node||!el.contains(node))return segment(el);
  let n=position(el,node,caret.offset??caret.startOffset);
  const raw=el.textContent;
  const matches=[...raw.matchAll(/[^\s]+/gu)];
  const m=matches.find(x=>x.index<=n&&n<=x.index+x[0].length)||matches.find(x=>x.index>=n)||matches.at(-1);
  return m?segment(el,m.index,m.index+m[0].length):segment(el);
}
function between(nodes,left,right){
  let i=nodes.indexOf(left.el),j=nodes.indexOf(right.el);
  if(i<0||j<0)return [];
  if(j<i||i===j&&right.a<left.a)return between(nodes,right,left);
  return nodes.slice(i,j+1).map((el,k)=>segment(el,k?0:left.a,k+i===j?right.z:el.textContent.length)).filter(Boolean);
}
function fromBrowser(nodes,range){
  const selected=[];
  for(const el of nodes){
    if(!range.intersectsNode(el))continue;
    const piece=segment(el,position(el,range.startContainer,range.startOffset)??0,
      position(el,range.endContainer,range.endOffset)??el.textContent.length);
    if(piece)selected.push(piece);
  }
  return selected;
}
function description(parts){
  const first=parts[0]?.el.dataset.scripture,end=parts.at(-1)?.el.dataset.scripture;
  if(first&&end){
    const [b,c,v,...rest]=first.split('.'),[be,ce,ve]=end.split('.');
    const tr=rest.join('.');
    const r={b:+b,c:+c,v:+v,ce:b===be?+ce:+c,ve:b===be?+ve:+v};
    return {label:formatRef(r)+' · '+tr,href:refHref(r)+'?t='+encodeURIComponent(tr)};
  }
  const heading=document.querySelector('.le-stage h1,#view h1');
  const href=location.hash||'#/';
  return {label:heading?.textContent?.trim()||document.title.split(' · ')[0],href:href.startsWith('#/')?href:'#/'};
}
const quote=parts=>parts.map(p=>p.text).join(' ');
const rangesFor=parts=>parts.filter(x=>x.el.isConnected).map(x=>buildRange(x.el,x.a,x.z));
let current=null,paintTimer=0,legacy;
const name=c=>'emmaus-'+c;
function present(colors){
  if(supported()){
    for(const [color,ranges] of colors){
      if(ranges.length){
        const hl=new Highlight(...ranges);
        if(color==='selection')hl.priority=100;
        CSS.highlights.set(name(color),hl);
      }else CSS.highlights.delete(name(color));
    }
    return;
  }
  // Older browsers keep the text and screen-reader tree untouched.
  const parent=document.querySelector('dialog[open]')||document.body;
  legacy?.remove();legacy=null;
  const boxes=[];
  for(const [color,marks] of colors)for(const range of marks){
    if(!parent.contains(range.commonAncestorContainer))continue;
    for(const r of range.getClientRects()){
      if(!r.width||!r.height)continue;
      const x=parent===document.body?scrollX:0,y=parent===document.body?scrollY:0;
      boxes.push(h('i',{style:{left:r.x+x+'px',top:r.y+y+'px',width:r.width+'px',height:r.height+'px',background:'var(--hl-'+(color==='selection'?'gold':color)+')'}}));
    }
  }
  if(boxes.length){legacy=h('div.excerpt-fallback',{'aria-hidden':'true'},boxes);parent.append(legacy)}
}
function repaint(){
  clearTimeout(paintTimer);paintTimer=0;
  if(current&&!current.root.isConnected)end(false);
  const grouped=new Map([...HL_COLORS,'selection'].map(color=>[color,[]]));
  const work=new Map();
  for(const entry of Object.values(state.excerpts)){
    if(!grouped.has(entry.color))continue;
    for(const part of entry.parts){
      if(!work.has(part.key))work.set(part.key,[]);
      work.get(part.key).push({part,color:entry.color});
    }
  }
  if(work.size){
    const live=document.querySelector('dialog[open]')||document.body;
    for(const el of texts(live)){
      const hits=work.get(keyFor(el));if(!hits)continue;
      const text=el.textContent;
      for(const {part,color} of hits){
        let {a,z}=part;
        if(text.slice(a,z)!==part.text){
          a=text.indexOf(part.text);
          if(a<0||text.indexOf(part.text,a+1)>=0)continue;
          z=a+part.text.length;
        }
        grouped.get(color).push(buildRange(el,a,z));
      }
    }
  }
  if(current)grouped.set('selection',rangesFor(current.parts));
  present(grouped);
}
export function refreshExcerpts(){
  if(paintTimer)return;
  paintTimer=setTimeout(repaint,70);
}
function end(commit=false){
  if(!current)return;
  const previous=current;current=null;
  previous.ctl.abort();previous.bar.remove();
  previous.root.classList.remove('choosing-text','excerpt-focus');
  document.body.classList.remove('excerpt-open');
  getSelection()?.removeAllRanges();
  previous.onDone?.(commit);
  refreshExcerpts();
}
export const cancelText=()=>end(false);
function clipButton(label,symbol,handler,show=true){
  return h('button',{type:'button',title:label,'aria-label':label,onclick:handler},
    symbol&&h('i',{html:icon(symbol)}),show&&h('span',label));
}
export function chooseText(source,{text=true,onDone=null,initial=null}={}){
  const first=source[0];
  if(!first)return;
  end();
  const root=groupFor(first);
  const edition=first.dataset.scripture?.split('.').slice(3).join('.');
  const nodes=texts(root,edition,first);
  if(!nodes.includes(first))return;
  const ctl=new AbortController(),{signal}=ctl;
  const bar=h('section.snippet-bar',{'aria-label':'Text selection',role:'toolbar'});
  const s=current={ctl,root,bar,nodes,onDone,parts:initial||source.map(n=>segment(n)).filter(Boolean),mode:text?'words':'block',from:null};
  const label=h('strong.snippet-title'),help=h('span.snippet-help',{'aria-live':'polite'});
  const status=h('div.snippet-status',label,help);
  const echo=h('p.snippet-quote');
  const close=clipButton('Close selection','x',()=>end(),false);
  const outside=edition&&!first.closest('.chapter .verses,.verse-view');
  const openPassage=(selectMore=false)=>{
    const {href}=description(s.parts);
    end();
    location.hash=href+(selectMore?'&pick=1':'');
  };
  const read=clipButton('Read','book',()=>openPassage());
  read.hidden=!outside;read.title='Open this passage in the reader';
  const extend=clipButton(edition?'More verses':'Extend','plus',()=>{
    if(outside&&nodes.length<2){openPassage(true);return}
    s.mode='more';s.from=s.parts[0];getSelection()?.removeAllRanges();draw();
  });
  const select=clipButton('Select text','type',()=>{
    s.mode='words';s.from=null;getSelection()?.removeAllRanges();draw();
  });
  const handles=clipButton('Handles','sliders',()=>{
    const range=document.createRange(),a=s.parts[0],z=s.parts.at(-1);
    range.setStart(...point(a.el,a.a));range.setEnd(...point(z.el,z.z));
    const selected=getSelection();selected.removeAllRanges();selected.addRange(range);
    s.mode='handles';s.from=null;draw();
  });
  const remove=clipButton('Erase highlight','trash',()=>{
    for(const [id,entry] of matches())setExcerpt(id,null);
    end(true);toast('Highlight removed','marker');
  },false);
  const copy=clipButton('Copy','copy',()=>copyText(quote(s.parts)));
  const share=clipButton('Share','share',async()=>{
    const {label}=description(s.parts);
    const text=quote(s.parts)+'\n'+label;
    if(!navigator.share)return copyText(text);
    try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')await copyText(text)}
  },false);
  const choices=h('div.snippet-choices',read,extend,select,handles);
  const swatches=HL_COLORS.map(color=>h('button.dot.dot-'+color,{title:'Highlight '+color,'aria-label':'Highlight '+color,onclick:()=>{
    const {label,href}=description(s.parts);
    const parts=s.parts.map(({key,a,z,text})=>({key,a,z,text}));
    const id='mark-'+hash(JSON.stringify(parts));
    setExcerpt(id,{label,href,parts,color,t:Date.now()});
    end(true);toast('Saved to Highlights','marker');
  }}));
  function matches(){
    return Object.entries(state.excerpts).filter(([,x])=>x.parts.some(p=>s.parts.some(r=>p.key===r.key&&r.a<p.z&&p.a<r.z)));
  }
  function draw(){
    if(!s.parts.length||!s.root.isConnected)return end();
    label.textContent=description(s.parts).label;
    echo.textContent=quote(s.parts);
    help.textContent=s.mode==='more'?'Tap the last '+(edition?'verse':'paragraph'):
      s.mode==='words'?s.from?'Tap the last word':'Tap the first word':
      s.mode==='handles'?'Drag the handles':s.parts.length>1?'Range selected':edition?'Verse selected':'Text selected';
    handles.hidden=s.mode==='block'||s.mode==='more';
    read.hidden=!outside||['words','handles','chosen'].includes(s.mode);
    extend.hidden=(!outside&&nodes.length<2)||s.mode==='words'||s.mode==='handles';
    select.hidden=false;
    select.lastElementChild.textContent=s.mode==='words'?'Start over':'Select text';
    remove.hidden=matches().length!==1;
    bar.dataset.mode=s.mode;
    if(root.matches('.verse-view'))root.classList.toggle('excerpt-focus',true);
    repaint();
  }
  bar.append(h('div.snippet-top',status,copy,share,close),echo,choices,h('div.snippet-inks',swatches,remove));
  bar.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()},{signal});
  (root.closest('dialog')||document.body).append(bar);
  root.classList.add('choosing-text');
  document.body.classList.add('excerpt-open');
  function activate(event){
    if(!current||event.target.closest('.snippet-bar'))return;
    const el=event.target.closest(selector);
    if(!el||!nodes.includes(el)||event.target.closest('input,select,textarea')||!edition&&event.target.closest('a,button:not(.vv-line)'))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(!getSelection()?.isCollapsed)return;
    const piece=['words','handles','chosen'].includes(s.mode)?word(el,event):segment(el);
    if(!piece)return;
    if(s.mode==='more'){
      s.parts=between(nodes,s.from||s.parts[0],piece);s.mode='block';s.from=null;
    }else if(s.mode==='block'){
      s.parts=[piece];
    }else if(!s.from){
      s.parts=[piece];s.from=piece;s.mode='words';
    }else{
      s.parts=between(nodes,s.from,piece);s.from=null;s.mode='chosen';
    }
    draw();
  }
  document.addEventListener('click',activate,{capture:true,signal});
  function change(){
    const selected=getSelection();
    if(!selected?.rangeCount||selected.isCollapsed)return;
    const pieces=fromBrowser(nodes,selected.getRangeAt(0));
    if(!pieces.length)return;
    s.parts=pieces;s.mode='handles';s.from=null;draw();
  }
  document.addEventListener('selectionchange',change,{signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}},{signal,capture:true});
  if(!initial)getSelection()?.removeAllRanges();
  draw();
}
export function attachTextSelection(){
  subscribe('excerpts',refreshExcerpts);
  addEventListener('resize',refreshExcerpts,{passive:true});
  addEventListener('hashchange',cancelText);
  document.addEventListener('click',event=>{
    if(current||event.defaultPrevented||event.target.closest('button,input,select,textarea,.chapter .verses,.sel-bar,.snippet-bar')||
      !getSelection()?.isCollapsed||!matchMedia('(any-pointer:coarse)').matches&&event.pointerType!=='touch')return;
    const node=event.target.closest(selector);
    if(!clean(node)||!node.closest('#view,.modal.in')||node.querySelector(selector))return;
    if(!node.dataset.scripture&&(node.closest('a')||node.textContent.trim().length<4))return;
    if(node.dataset.scripture&&node.closest('a'))event.preventDefault();
    chooseText([node],{text:false});
  });
  document.addEventListener('selectionchange',()=>{
    if(current)return;
    const selected=getSelection();
    if(!selected?.rangeCount||selected.isCollapsed)return;
    const start=selected.getRangeAt(0).startContainer;
    const node=(start.nodeType===1?start:start.parentElement)?.closest(selector);
    if(!clean(node)||!node.closest('#view,.modal.in,.verse-view'))return;
    const owner=groupFor(node),tr=node.dataset.scripture?.split('.').slice(3).join('.');
    const parts=fromBrowser(texts(owner,tr,node),selected.getRangeAt(0));
    if(parts.length)chooseText([node],{initial:parts});
  });
  // Repaint only after a passage or an asynchronously loaded teaching block
  // changes. Playback clocks, ambient canvas frames and progress are ignored.
  const mutations=new MutationObserver(changes=>{
    if(current&&(!current.root.isConnected||!current.parts[0]?.el.isConnected))end();
    if(!Object.keys(state.excerpts).length)return;
    for(const record of changes)if([...record.addedNodes,...record.removedNodes].some(n=>n.nodeType===1&&!n.matches('.snippet-bar,.excerpt-fallback')&&
       (n.matches(selector+',dialog,.modal')||n.querySelector(selector)))){refreshExcerpts();return}
  });
  mutations.observe(document.body,{subtree:true,childList:true});
  if(!supported())document.addEventListener('scroll',refreshExcerpts,{capture:true,passive:true});
  refreshExcerpts();
}
