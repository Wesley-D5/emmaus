import {h} from './dom.js';
import {icon} from './icons.js';
import {openModal,copyText,toast} from './ui.js';
import {verseLabel,verseMessage,verseLink} from './verse-message.js';
import {cardMaker} from './verse-card.js';

export function shareSelection({b,c,tr,verses,list,key}){
  list=list.filter(v=>verses[v-1]?.trim());
  if(!list.length)return toast('No printed text for this selection in '+tr,'info');
  const args={b,c,tr,verses,list,key};
  let cards;
  return openModal((box,close)=>{
    box.classList.add('verse-sharing');
    const ref=verseLabel(b,c,list);
    const preview=h('textarea.share-preview',{rows:7,'aria-label':'Message',spellcheck:false});
    const note=h('input',{type:'text',placeholder:'Add a personal note (optional)','aria-label':'Personal note',oninput:update});
    const format=h('select',{'aria-label':'Verse format',onchange:update},
      ...[['separate','Each verse with its reference'],['lines','Separate paragraphs'],['passage','One passage'],['plain','Text only']]
        .map(([value,name])=>h('option',{value},name)));
    const check=(name,on)=>h('input',{type:'checkbox','aria-label':name,checked:on,onchange:update});
    const include=check('Include links',false),edition=check('Translation name',true),numbers=check('Verse numbers',true);
    const option=(item,name)=>h('label',item,h('span',name));
    const showNumbers=option(numbers,'Verse numbers'),showEdition=option(edition,'Translation name');
    const message=h('section.share-text',format,note,
      h('div.share-prefs',option(include,'Include links'),showEdition,showNumbers),preview);
    const copy=h('button.btn.btn-accent',{onclick:()=>copyText(preview.value,'Message copied')},h('i',{html:icon('copy')}),'Copy message');
    const share=navigator.share?h('button.btn.btn-soft',{onclick:async()=>{
      try{await navigator.share({text:preview.value})}
      catch(e){if(e.name!=='AbortError')await copyText(preview.value,'Message copied')}
    }},h('i',{html:icon('share')}),'Share'):null;
    const link=h('button.btn.btn-soft',{onclick:()=>copyText(verseLink(b,c,list,tr),'Passage link copied')},h('i',{html:icon('link')}),'Copy link');
    message.append(h('div.share-commands',copy,share,link));
    if(list.length>1){
      const pieces=h('div.share-lines');
      for(const v of list){
        const label=verseLabel(b,c,[v]);
        const copyOne=()=>copyText(verseMessage({...args,list:[v],links:include.checked,edition:edition.checked}),label+' copied');
        pieces.append(h('button',{type:'button','aria-label':'Copy '+label,onclick:copyOne},
          h('span',h('strong',label),h('span',verses[v-1])),h('i',{html:icon('copy')})));
      }
      message.append(h('details',h('summary','Copy individual verses'),pieces));
    }
    cards=cardMaker(args);
    const textTab=h('button',{'aria-pressed':'true',onclick:()=>choose(false)},'Message');
    const artTab=h('button',{'aria-pressed':'false',onclick:()=>choose(true)},'Verse cards');
    function choose(art){
      textTab.setAttribute('aria-pressed',String(!art));artTab.setAttribute('aria-pressed',String(art));
      message.hidden=art;cards.root.hidden=!art;
      if(art)cards.render();
      body.scrollTop=0;
    }
    let lastNote='';
    function update(event){
      const prefix=note.value.trim()?note.value.trim()+'\n\n':'';
      if(event?.target===note){
        const body=lastNote&&preview.value.startsWith(lastNote)?preview.value.slice(lastNote.length):preview.value;
        preview.value=prefix+body;lastNote=prefix;return;
      }
      lastNote=prefix;
      showNumbers.hidden=list.length<2||!['passage','lines'].includes(format.value);
      showEdition.hidden=format.value==='plain';
      preview.value=verseMessage({...args,links:include.checked,note:note.value,format:format.value,numbers:numbers.checked,edition:edition.checked});
    }
    update();
    const body=h('div.modal-body.share-body',h('div.share-tabs',{role:'group','aria-label':'Share as'},textTab,artTab),message,cards.root);
    box.append(h('div.modal-head',h('div',h('h2','Share verses'),h('small',ref+' · '+tr)),
      h('button.icon-btn',{'aria-label':'Close',onclick:close,html:icon('x')})),body);
  },{label:'Share verses',onClose:()=>cards?.dispose()});
}
