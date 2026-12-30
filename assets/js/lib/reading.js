// Responsive typesetting. Preserve one semantic, selectable copy of every verse.
import { h, $, $$, clamp } from './dom.js';
import { settings, setSetting } from './store.js';
import { restoringReading } from './reading-place.js';
import { icon } from './icons.js';

export const READING = {
  fontSize: 19, readerFace: 'book', readWeight: 370, readHeight: 1.78, readSpacing: 0,
  readWidth: 96, readColumns: 'auto', readPaper: 'auto', layout: 'paragraph',
  guideWords:true, verseSeek:true, verseScene:'cinema', verseAlign:'start', verseShade:53, verseTone:'gold',
  verseNumbers: true, compactBars: true, readerFocus: false, readGuide: false, readerArt: true,
  scaleText: true, artStrength: 'natural', shootingStars: true, reduceMotion: false,
};
const faces = { book: 'var(--font-read)', clear: '"Atkinson Hyperlegible Next", Arial, sans-serif', sans: 'var(--font-ui)' };
const num = (name, low, high) => clamp(Number.isFinite(+settings[name]) ? +settings[name] : READING[name],low,high);

export function applyReading(el) {
  const size = num('fontSize',14,38);
  el.style.setProperty('--read-size', settings.scaleText ? 'calc('+size+'px + clamp(0px, .23vw - 3px, 7px))' : size+'px');
  el.style.setProperty('--text-face', faces[settings.readerFace] || faces.book);
  el.style.setProperty('--read-lh', num('readHeight',1.3,2.4));
  el.style.setProperty('--text-weight', num('readWeight',330,690));
  el.style.setProperty('--text-spacing', num('readSpacing',0,.12)+'em');
  el.style.setProperty('--page-width', num('readWidth',40,100)+'%');
  el.dataset.paper = settings.readPaper;
  el.classList.toggle('reading-focus', !!settings.readerFocus);
  el.classList.toggle('reading-guide', !!settings.readGuide);
  el.classList.toggle('plain-heading', !settings.readerArt);
  const verses = $('.verses',el);
  if (verses) {
    verses.dataset.layout = settings.layout;
    verses.classList.toggle('no-nums', !settings.verseNumbers);
  }
}

// Partition contiguous verses into short columns. The reading order runs down
// the left column, then down its neighbours, then across the next row. A tall
// chapter never requires returning from the bottom of the page to the top.
function partition(lengths, parts) {
  const total=lengths.reduce((a,b)=>a+b,0);
  const ends=[];
  let start=0, remain=total;
  for(let n=parts;n>1;n--) {
    const target=remain/n;
    let sum=lengths[start], end=start+1;
    while(end<lengths.length-(n-1) && Math.abs(sum+lengths[end]-target)<Math.abs(sum-target)) {
      sum+=lengths[end++];
    }
    ends.push(end);
    start=end;
    remain-=sum;
  }
  return [...ends,lengths.length];
}

export function readingLayout(root) {
  const canvas=document.createElement('canvas');
  const pen=canvas.getContext('2d');
  let frame=0, last='', oldBody=null, observer=null, closed=false, lastH=innerHeight;
  function typeset() {
    frame=0;
    if (closed || !root.isConnected) return;
    const body=$('.verses',root);
    if (!body || body.classList.contains('parallel') || body.classList.contains('interlinear')) return;
    const width=body.clientWidth;
    if (width<1) return;
    const style=getComputedStyle(body);
    const size=parseFloat(style.fontSize);
    const lh=parseFloat(style.lineHeight);
    const gap=clamp(size*2,24,64);
    const key=[width, size, lh, style.fontFamily, style.fontWeight, style.letterSpacing, settings.readColumns,
      settings.layout,settings.verseNumbers,Math.round(lastH/80)].join('/');
    if (body===oldBody && key===last) return;
    const nodes=$$('.v',body);
    if(!nodes.length) return;
    const focus=document.activeElement;
    const note=$('.numbering-note',body);
    const anchor=!restoringReading() && body===oldBody && !root.classList.contains('preview-sheet') && body.getBoundingClientRect().top<0 ?
      nodes.find(v=>v.dataset.v===root.dataset.place&&v.getBoundingClientRect().bottom>=0&&v.getBoundingClientRect().top<=innerHeight)
        ||nodes.find(v=>v.getBoundingClientRect().bottom>innerHeight*.34) : null;
    const y=anchor?.getBoundingClientRect().top;
    oldBody=body; last=key;
    const auto=settings.readColumns==='auto';
    const max=clamp(Math.floor((width+gap)/(size*(auto?23.8:17)+gap)),1,6);
    const count=Math.min(auto ? max : clamp(+settings.readColumns||1,1,max),nodes.length);
    body.dataset.columns=count;
    body.style.setProperty('--column-gap',gap+'px');
    if(count===1){
      if(body.firstElementChild!==nodes[0])body.replaceChildren(...(note?[note]:[]),...nodes);
    } else {
      const col=(width-(count-1)*gap)/count;
      pen.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      const lines=settings.layout==='lines';
      const lengths=nodes.map(v=>{
        const str=$('.vt',v).textContent;
        const w=pen.measureText(str).width + str.length*(parseFloat(style.letterSpacing)||0) + (settings.verseNumbers ? size*1.3 : 0);
        const rows=w/Math.max((col-(lines?size*2:0))*.94,1);
        return lines ? Math.ceil(rows)+.55 : rows;
      });
      const lineBudget=Math.max(6,Math.floor((lastH*.70-44)/lh));
      const total=lengths.reduce((a,b)=>a+b,0);
      const rows=clamp(Math.ceil(total/(count*lineBudget)-.09),1,Math.max(1,Math.floor(nodes.length/count)));
      const breaks=partition(lengths,rows*count);
      const group=document.createDocumentFragment();
      let start=0,row;
      breaks.forEach((end,i)=>{
        if(i%count===0) {
          row=h('div.verse-spread',{style:{'--columns':count}});
          group.append(row);
        }
        const range=nodes[start].dataset.v+(end>start+1?'–'+nodes[end-1].dataset.v:'');
        const column=h('div.verse-column',{dataset:{range}},nodes.slice(start,end));
        row.append(column);
        start=end;
      });
      body.replaceChildren(...(note?[note]:[]),group);
    }
    if (focus && body.contains(focus)) focus.focus({preventScroll:true});
    if (anchor && !document.body.classList.contains('resizing-study')) {
      const diff=anchor.getBoundingClientRect().top-y;
      if(Math.abs(diff)>1)window.scrollBy({top:diff,behavior:'instant'});
    }
  }
  const schedule=()=>{if(!frame&&!closed)frame=requestAnimationFrame(typeset)};
  const resize=()=>{if(Math.abs(innerHeight-lastH)>100 || !matchMedia('(pointer:coarse)').matches)lastH=innerHeight; schedule()};
  if('ResizeObserver' in window){
    observer=new ResizeObserver(schedule);
    observer.observe(root);
  }
  addEventListener('resize',resize,{passive:true});
  const font=()=>{last=''; schedule()};
  document.fonts?.addEventListener?.('loadingdone',font);
  schedule();
  return {schedule, destroy(){
    closed=true;
    observer?.disconnect();
    cancelAnimationFrame(frame);
    removeEventListener('resize',resize);
    document.fonts?.removeEventListener?.('loadingdone',font);
  }};
}

export function readingControls(change, compact=true, mode="bible") {
  const lesson=mode!=="bible";
  const group=h('div.read-controls');
  let previous=null;
  const styles=[
    ['Book',{readerFace:'book',fontSize:19,readHeight:1.78,readWeight:370,readSpacing:0,layout:'paragraph'}],
    ['Study',{readerFace:'sans',fontSize:19,readHeight:1.66,readWeight:430,readSpacing:.01,layout:'lines'}],
    ['Large print',{readerFace:'clear',fontSize:26,readHeight:1.82,readWeight:470,readSpacing:.02,layout:'lines'}]
  ];
  function styleValues(values){
    return Object.entries(values).filter(([key])=>!lesson||key!=='layout');
  }
  function paintStyles(){
    $$('.rc-style',group).forEach((el,i)=>{
      const selected=styleValues(styles[i][1]).every(([key,n])=>settings[key]===n);
      el.setAttribute('aria-pressed',String(selected));
    });
  }
  function applyStyle(values,index){
    const entries=styleValues(values);
    previous=index<0?null:Object.fromEntries(entries.map(([key])=>[key,settings[key]]));
    for(const [key,value] of entries)if(settings[key]!==value)setSetting(key,value);
    change('preset');
    render();
    const next=$$('.rc-style',group)[Math.max(0,index)];
    next?.focus({preventScroll:true});
  }
  function styleSwitch(){
    return h('div.rc-styles',{role:'group','aria-label':'Reading styles'},styles.map(([name,values],i)=>
      h('button.rc-style',{'aria-label':name,onclick:()=>applyStyle(values,i)},
        h('b',{style:{fontFamily:faces[values.readerFace]},'aria-hidden':'true'},'Aa'),
        h('span',name))));
  }
  function set(k,v) {
    setSetting(k,v);
    if (k==='compactBars' && !v) document.body.classList.remove('nav-hidden');
    change(k);paintStyles();
  }
  const section=t=>h('div.menu-title',t);
  const choice=(label,key,items)=>{
    const choices=h('div.rc-choices',{role:'group','aria-label':label});
    for(const [value,name] of items) {
      const button=h('button',{'aria-pressed':String(settings[key]===value),dataset:{value},onclick:()=>{
        set(key,value);
        $$('button',choices).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      }},name);
      if(key==='readerFace')button.style.fontFamily=faces[value];
      choices.append(button);
    }
    return h('div.rc-field',h('div.rc-label',label),choices);
  };
  const scale=(label,key,min,max,step,format=String)=>{
    const output=h('output',format(settings[key]));
    const field=h('input',{type:'range',min,max,step,value:settings[key],'aria-label':label});
    field.addEventListener('input',()=>{
      output.textContent=format(+field.value);
      set(key,+field.value);
    });
    const adjust=(amount,ic)=>h('button.rc-step',{'aria-label':(amount<0?'Decrease ':'Increase ')+label.toLowerCase(),
      html:icon(ic),onclick:()=>{amount>0?field.stepUp():field.stepDown();field.dispatchEvent(new Event('input'));}});
    return h('div.rc-field',h('div.rc-label',label,output),
      h('div.rc-range',adjust(-1,'minus'),field,adjust(1,'plus')));
  };
  const toggle=(label,key,hint)=>h('button.rc-toggle',{role:'switch','aria-checked':String(!!settings[key]),
    'aria-label':label,onclick:e=>{
      set(key,!settings[key]);
      e.currentTarget.setAttribute('aria-checked',String(!!settings[key]));
      $('.switch',e.currentTarget).classList.toggle('on',!!settings[key]);
    }},h('span',label,hint?h('small',hint):null),h('span.switch',{class:settings[key]?'on':''}));
  function render(){
    group.replaceChildren(...[
      h('div.rc-head',h('strong',compact?'Reading comfort':'Customize the reader'),
        h('span.rc-actions',previous?h('button',{onclick:()=>applyStyle(previous,-1)},'Undo style'):null,
          h('button',{onclick:()=>{previous=null;for(const [key,value] of Object.entries(READING))setSetting(key,value);change('reset');render();}},'Reset'))),
      styleSwitch(),
      choice('Typeface','readerFace',[['book','Literata'],['clear','Atkinson'],['sans','Inter']]),
      scale('Text size','fontSize',14,38,1,v=>v+' px'),
      mode==='verse' && choice('View','verseScene',[['cinema','Full picture'],['split','Side by side']]),
      mode==='verse' && toggle('Highlight each word','guideWords','Follow the voice. Timing is estimated where only verse times are available.'),
      (mode==='verse'||mode==='immersiveLesson') && toggle('Scroll to play','verseSeek','Move the narration to the line where you stop scrolling.'),
      (mode==='verse'||mode==='immersiveLesson') && choice('Text position','verseAlign',[['start','Left'],['center','Center']]),
      (mode==='verse'||mode==='immersiveLesson') && scale('Background shade','verseShade',20,90,1,v=>v+'%'),
      (mode==='verse'||mode==='immersiveLesson') && choice('Follow color','verseTone',[['gold','Gold'],['pearl','Pearl'],['mint','Mint']]),
      !lesson && choice('Page','readPaper',[['auto','Theme'],['parchment','Paper'],['contrast','Contrast'],['night','Night']]),
      !lesson && choice('Layout','layout',[['paragraph','Paragraphs'],['lines','Verse per line']]),
      !lesson && choice('Columns','readColumns',[['auto','Auto'],['1','1'],['2','2'],['3','3'],['4','4']]),
      !lesson && scale('Page width','readWidth',40,100,2,v=>v+'%'),
      !lesson && h('p.rc-hint','Auto fits columns to your screen. Small screens keep one readable column.'),
      section('Typography'),
      scale('Line height','readHeight',1.3,2.4,.02,v=>Number(v).toFixed(2)),
      scale('Letter spacing','readSpacing',0,.12,.01,v=>Math.round(+v*100)+'%'),
      scale('Weight','readWeight',330,690,10),
      toggle('Scale on large screens','scaleText','Increase type gently as the window widens.'),
      !lesson && toggle('Verse numbers','verseNumbers'),
      section('Reading aids'),
      !lesson && toggle('Verse guide','readGuide','Follow the current verse with a soft highlight.'),
      !lesson && toggle('Focus mode','readerFocus','Hide chapter art and the side panel. Press F to toggle.'),
      !lesson && toggle('Chapter illustrations','readerArt'),
      (mode==="lesson"||mode==="immersiveLesson") && toggle('Pause for activities','lessonPause','Pause before the answer to a practice question.'),
      (mode==="lesson"||mode==="immersiveLesson") && toggle('Play the next lesson','lessonContinue'),
      toggle('Shrink bars on scroll','compactBars','Scroll up to bring the tools back.'),
      !lesson && choice('Painting motion','artStrength',[['soft','Gentle'],['natural','Natural'],['strong','Lively']]),
      !lesson && toggle('Occasional shooting stars','shootingStars','Turn off for twinkling stars only. You can still send one by hand.'),
      toggle('Reduce motion','reduceMotion')
    ].filter(Boolean));
    paintStyles();
  }
  render();
  return group;
}

// Keep the side panel useful at many sizes. A keyboard user can resize it
// with the arrow keys, or restore the flexible width with Home.
export function studyDivider(el,pinPage) {
  let restore=null;
  let dragging=false, left=0, start=0, max=700;
  const grid=$('.reader-grid',el);
  const handle=h('button.study-divider',{role:'separator', 'aria-label':'Resize study panel',
    'aria-orientation':'vertical', 'aria-valuemin':'324', 'aria-valuemax':'900',title:'Drag to resize the study panel. Double-click to reset.'});
  const update=(v,persist=false)=>{
    const width=v ? clamp(Math.round(v),324,900) : 0;
    if(width)el.style.setProperty('--study-width',width+'px');
    else el.style.removeProperty('--study-width');
    if(persist)setSetting('studyWidth',width);
    handle.setAttribute('aria-valuenow',String(width||Math.round(clamp(innerWidth*.255,345,540))));
  };
  const reset=()=>{const done=pinPage();update(0,true);done()};
  const size=()=>$('.study',el).getBoundingClientRect().width;
  update(+settings.studyWidth||0);
  handle.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    restore=pinPage();dragging=true;
    start=size(); left=e.clientX; max=grid.clientWidth*.46;
    document.body.classList.add('resizing-study');
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove',e=>{if(dragging)update(Math.min(max,start+left-e.clientX));});
  handle.addEventListener('lostpointercapture',()=>{
    dragging=false;document.body.classList.remove('resizing-study');update(size(),true);
    restore?.();restore=null;
  });
  handle.addEventListener('dblclick',reset);
  handle.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','Enter'].includes(e.key))return;
    e.stopPropagation();e.preventDefault();
    if(e.key==='Home'||e.key==='Enter')reset();
    else {const done=pinPage();update(Math.min(grid.clientWidth*.46,size()+(e.key==='ArrowLeft'?24:-24)),true);done()}
  });
  grid.insertBefore(handle,$('.study',grid));
}
