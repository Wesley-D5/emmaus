import {h} from './dom.js';
import {glyph,entryHref,ico} from './word-tools.js';
import {wordsToPair,selectPairs,deal} from './word-pairs.js';
import {burstFrom,reduced} from './motion.js';

// This is local to a sentence. Don't affect saved words or study scores.
export function wordGame(d,language){
  const pool=wordsToPair(d.words),at=d.ix[d.start];
  let round=0,rows=selectPairs(pool,at),selected=rows.find(x=>x.token===at);
  if(!selected)return null;
  const english=h('div.pair-grid',{'aria-label':'Short English meanings',role:'group'});
  const source=h('div.pair-grid',{'aria-label':language+' words',role:'group'});
  const feedback=h('div.pair-tip',{role:'status','aria-atomic':'true'});
  const score=h('small');
  const hint=h('button.lx-go',{onclick:reveal},ico('eye'),'Show one');
  const again=h('button.lx-go',{onclick:restart},ico('refresh'),'Play again');
  const label=h('div.cx-label',ico('target'),'Try it · '+d.ref);
  const help=h('p.cx-help','Choose a word, then its short English meaning in this verse. These labels come from STEPBible. A translation may group the words differently.');
  if(selected.traditional)help.append(' A star marks a word tagged in the traditional Greek text. It may be absent in your edition.');
  const meter=h('div.pair-tail',score,h('div',hint,again));
  const panel=h('section.cx-box.pair-game',label,h('h2','Match the words'),help,
    h('div.pair-table',source,english),feedback,meter);
  const found=new Set();
  let buttons=new Map(),choices=new Map(),assisted=0;
  function progress(){
    score.textContent=found.size===rows.length?'All matched':found.size+' of '+rows.length+' matched';
    hint.hidden=found.size===rows.length;
    again.hidden=!hint.hidden;
  }
  function select(row){
    if(found.has(row))return;
    selected=row;
    for(const [r,btn] of buttons)btn.setAttribute('aria-pressed',String(r===row));
    for(const btn of choices.values())btn.removeAttribute('data-miss');
    feedback.replaceChildren(h('span','Find the meaning of ',h('b',row.name),'.'));
  }
  function reveal(){choose(selected,true)}
  function choose(row,shown=false){
    if(!row||found.has(row)||!selected)return;
    if(row!==selected){
      choices.get(row).dataset.miss='1';
      feedback.replaceChildren(h('span','“'+row.label+'” goes with a different word. Try another meaning for ',h('b',selected.name),'.'));
      return;
    }
    const original=buttons.get(row),definition=choices.get(row);
    found.add(row);
    if(shown)assisted++;
    for(const el of [original,definition]){
      el.dataset.matched='yes';el.disabled=true;
      el.append(ico('check'));
      el.setAttribute('aria-label',row.name+' · '+row.label+' · matched');
    }
    original.setAttribute('aria-pressed','false');
    if(!reduced()){
      definition.animate?.([{opacity:.35,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:250});
    }
    // Bring this pair together. Reorder only the unmatched English labels.
    const before=new Map([...english.children].map(el=>[el,el.getBoundingClientRect()]));
    const slot=rows.indexOf(row),order=[...english.children],from=order.indexOf(definition);
    [order[slot],order[from]]=[definition,order[slot]];
    english.replaceChildren(...order);
    if(!reduced()&&slot!==from){
      for(const el of order){
        const old=before.get(el),box=el.getBoundingClientRect();
        if(old.x!==box.x||old.y!==box.y)el.animate?.([
          {transform:'translate('+(old.x-box.x)+'px,'+(old.y-box.y)+'px)'},
          {transform:'translate(0,0)'}],{duration:350,easing:'cubic-bezier(.21,.8,.22,1)'});
      }
    }
    progress();
    if(found.size===rows.length){
      selected=null;
      if(!assisted&&!reduced())burstFrom(score,{count:21,power:.43});
      feedback.replaceChildren(h('b','Read the pairs together'),
        h('span','Open a word to see it in '+d.ref+'.'),
        h('div.pair-links',rows.map(r=>h('a',{href:entryHref(r.id,d.studyAddress||d.ref,d.tr,r.token)},
          glyph(r.text,r.id),h('span',r.name+' · '+r.label),ico('arrow-r')))));
      again.focus({preventScroll:true});
    }else{
      select(rows.find(r=>!found.has(r)));
      feedback.prepend(h('span.pair-win',row.name+' · '+row.label+'. '));
      buttons.get(selected).focus({preventScroll:true});
    }
  }
  function restart(){
    round++;
    rows=selectPairs(pool,at,round);
    render();
    buttons.get(selected).focus({preventScroll:true});
  }
  function render(){
    found.clear();assisted=0;
    buttons=new Map(rows.map(row=>[row,h('button',{type:'button',onclick:()=>select(row)},
      glyph(row.text,row.id),h('span.pair-read',row.name,row.traditional?h('sup',{'aria-label':'Traditional text'},'✶'):null))]));
    choices=new Map(deal(rows,d.g+at+round).map(row=>[row,h('button',{type:'button',onclick:()=>choose(row)},row.label)]));
    const n=rows.length;
    source.replaceChildren(...buttons.values());
    english.replaceChildren(...choices.values());
    panel.style.setProperty('--pair-cols',n);
    select(rows.find(r=>r.token===at));
    progress();
  }
  render();
  return panel;
}
