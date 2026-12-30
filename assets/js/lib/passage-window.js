import {h} from './dom.js';
import {formatRef,refHref,neighbours} from './ref.js';
import {loadBook} from './bible.js';
import {verseNode} from './passage-text.js';
import {ico} from './word-tools.js';
import {numbering} from './numbering.js';

function fragments(text,ranges){
  const out=[];
  let p=0;
  for(const {start,end} of ranges){
    if(start<p||end<=start||end>text.length)continue;
    out.push(text.slice(p,start),h('mark',text.slice(start,end)));
    p=end;
  }
  out.push(text.slice(p));
  return out;
}
export function passageWindow({reader,tr,ranges=[]}){
  const slot=h('section.wi-passage',{'aria-label':'Surrounding verses','aria-busy':'true'});
  loadBook(tr,reader.b).then(book=>{
    const active={b:reader.b,c:reader.c,v:reader.v,text:book[reader.c-1]?.[reader.v-1]};
    const note=numbering(active,tr);
    function line(row,selected=false){
      const place=formatRef(row);
      const href=refHref(row)+'?t='+tr;
      const tag=row.c===active.c?row.v:row.c+':'+row.v;
      return h('div.wi-sentence',{class:selected?'wi-current':''},
        h('a',{href,title:place,'aria-label':'Read '+place},tag),
        verseNode(row,tr,selected?fragments(row.text,ranges):row.text));
    }
    const prev=neighbours(book,active,-1,4),next=neighbours(book,active,1,4);
    if(!active.text&&!prev.length&&!next.length){slot.remove();return}
    const title=h('div.wi-caption',formatRef(active)+' · '+tr);
    const before=h('div'),after=h('div');
    const button=h('button.wi-extend',{type:'button','aria-expanded':'false',onclick:()=>render(button.getAttribute('aria-expanded')!=='true')});
    function render(more){
      const size=more?4:1;
      before.replaceChildren(...prev.slice(0,size).reverse().map(row=>line(row)));
      after.replaceChildren(...next.slice(0,size).map(row=>line(row)));
      button.setAttribute('aria-expanded',String(more));
      button.replaceChildren(document.createTextNode(more?'Show less':'Read a little further'),ico('chev-d'));
    }
    render(false);
    slot.append(title,before,active.text?line(active,true):h('p.wi-detail','This edition has no separate verse here.'),after);
    if(note)slot.append(h('p.wi-detail',note));
    if(prev.length>1||next.length>1)slot.append(button);
    slot.removeAttribute('aria-busy');
  }).catch(()=>slot.remove());
  return slot;
}
