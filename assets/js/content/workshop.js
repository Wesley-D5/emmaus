// Small authoring helpers. Every call produces the ordinary serializable block
// structure used by the lesson renderer, validators, index and narration tools.
import {byChapter} from '../lib/folio.js';

export const text=(...paragraphs)=>({type:'text',html:paragraphs.map(p=>'<p>'+p+'</p>').join('')});
export const heading=(title,kicker)=>({type:'heading',title,kicker});
export const scripture=(ref,highlight=[],caption)=>({type:'scripture',ref,highlight,caption});
export const callout=(title,html,tone='insight')=>({type:'callout',title,html,tone});
export const word=(strong,note)=>({type:'word',strong,note});
export const practice=(title,ref,task,...reveal)=>({type:'practice',title,ref,task,reveal});
export const observe=(title,ref,task,details,note)=>({type:'observe',title,ref,task,targets:details.map(([phrase,note])=>({phrase,note})),note});
export const decision=(title,task,choices,note)=>({type:'decision',title,task,options:choices.map(([title,ref,note])=>({title,ref,note})),note});
export const arrange=(title,task,events,note)=>({type:'arrange',title,task,items:events.map(([title,ref,text])=>({title,ref,text})),note});
export const journey=(route,step,title,task,note)=>({type:'journey',route,step,title,task,note});
export const seasons=(title,ref,task,pairs,note)=>({type:'seasons',title,ref,task,pairs,note});
export const deed=(title,ref,task,note)=>({type:'deed',title,ref,task,note});
export const ledger=(title,ref,task,note)=>({type:'ledger',title,ref,task,note});
export const measure=(title,ref,task,note)=>({type:'measure',title,ref,task,note});
export const lyre=(title,ref,task,pattern,note)=>({type:'lyre',title,ref,task,pattern,note});
export const gallery=(art,title,alt,caption,spots,note)=>({type:'gallery',art:byChapter[art]?.key||art,title,alt,caption,spots:spots.map(([x,y,title,ref,note])=>({x,y,title,ref,note})),note});
export const steps=(title,items)=>({type:'steps',title,items:items.map(([title,html])=>({title,html}))});
export const thread=(title,stops)=>({type:'thread',title,stops:stops.map(([title,ref,text])=>({title,ref,text}))});
export const compare=(title,left,right,links,note)=>({type:'compare',title,left:{label:left[0],ref:left[1]},right:{label:right[0],ref:right[1]},
  links:links.map(([a,b,note])=>({a,b,note})),note});
export const cards=(title,items)=>({type:'cards',title,items:items.map(([front,back,ref])=>({front,back,ref}))});
export const timeline=(title,events)=>({type:'timeline',title,events:events.map(([date,title,ref,text])=>({date,title,ref,text}))});
export const layers=(title,items,shape='stack',note)=>({type:'layers',title,shape,layers:items.map(([label,ref,text])=>({label,ref,text})),note});
export const quiz=(...questions)=>({type:'quiz',questions:questions.map(([q,options,answer,explain])=>({q,options,answer,explain}))});
export const reflect=prompt=>({type:'reflect',prompt});
export const lesson=(id,title,keyVerse,summary,art,scene,minutes,blocks)=>({id,title,keyVerse,summary,art,scene,minutes,blocks});
export const evidence=(title,ref,task,items,note)=>({type:'evidence',title,ref,task,claims:items.map(([claim,answer,reason])=>({claim,answer,reason})),note});
export const voices=(title,scene,ref,role,task,note)=>({type:'voices',title,scene,ref,role,task,note});
export const trace=(title,ref,strong,task,note)=>({type:'trace',title,ref,strong,task,note});
