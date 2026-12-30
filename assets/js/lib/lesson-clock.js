// One clock follows the actual recording across lesson, sheet and immersive
// views. Never split the student's text into spans or alter a saved selection.
import {cadence} from '../content/cadence.js';
import {archive} from '../content/editions-art.js';
import {reduced} from './motion.js';
const cached=new Map();
async function timings(course){
  const version=cadence[course];
  if(!version||!archive||!/^[-a-z0-9]+$/.test(course))return;
  if(cached.has(course))return cached.get(course);
  const [tag,size]=version;
  const url='https://raw.githubusercontent.com/Wesley-D5/emmaus/'+archive+'/cadence/'+course+'.json';
  const valid=async response=>{
    if(!response?.ok)return;
    const b=await response.arrayBuffer();
    if(b.byteLength!==size||size>500000)return;
    if(globalThis.crypto?.subtle){
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',b));
      if(Array.from(digest.slice(0,9),n=>n.toString(16).padStart(2,'0')).join('')!==tag)return;
    }
    return JSON.parse(new TextDecoder().decode(b));
  };
  const request=(async()=>{
    const cache=await globalThis.caches?.open('emmaus-cadence-v1').catch(()=>{});
    const key=new URL(url);key.searchParams.set('v',tag);
    // Reuse unchanged timing files after an art-only deployment.
    const id=new URL('./_read-along/'+tag,location.href).href;
    const previous=cache&&await cache.match(id).catch(()=>{});
    const data=await valid(previous);
    if(data)return data;
    const reply=await fetch(key,{credentials:'omit',referrerPolicy:'no-referrer',mode:'cors',priority:'low'});
    const hold=reply.clone();
    const checked=await valid(reply);
    if(checked&&cache)cache.put(id,hold).catch(()=>{});
    return checked;
  })().catch(()=>{});
  cached.set(course,request);
  const result=await request;
  if(!result)cached.delete(course);
  return result;
}
export function unpackCadence(encoded,lines){
  const data=atob(encoded);
  let i=0;
  const map=lines.map(line=>{
    const a=[0];
    const count=line.trim().split(/\s+/u).length;
    while(a.length<count){
      let step=0,p=1,b;
      do{
        if(i>=data.length||p>1e6)throw Error('Invalid word timing');
        b=data.charCodeAt(i++);step+=p*(b&127);p*=128;
      }while(b&128);
      if(!step)throw Error('Missing word timing');
      a.push(a.at(-1)+step);
    }
    return a;
  });
  if(i!==data.length)throw Error('Extra word timing');
  return map;
}
const fold=word=>word.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const words=text=>text.trim().split(/\s+/u);
function estimate(tokens){
  let w=0;
  const marks=tokens.map(t=>{
    const val=w;
    w+=.4+Math.min(2,fold(t).length*.114)+(/[?!….,;:]([”'’"])?$/.test(t)?.74:0);
    return val;
  });
  return marks.map(m=>m/(w+.6));
}
function indexAt(marks,p){
  let a=0,z=marks.length;
  while(a<z){const m=(a+z)>>1;if(marks[m]<=p)a=m+1;else z=m}
  return Math.max(0,a-1);
}
function ranges(root){
  const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const tokens=[];
  let node;
  while((node=nodes.nextNode())){
    if(!node.data.trim()||node.parentElement.closest('svg,style,script,[hidden],[aria-hidden=true],.ls-section-play,.ls-sites,button.ls-action,sup,.ls-sub-title'))continue;
    for(const match of node.data.matchAll(/\S+/gu)){
      tokens.push({node,start:match.index,end:match.index+match[0].length,key:fold(match[0])});
    }
  }
  return tokens;
}
// Match visible printed words in order. A spoken description, quiz prompt or
// expanded verse number can differ from what's printed. Keep those in captions.
export function alignWords(a,b){
  const n=a.length,m=b.length,seq=new Array(n);
  if(n===m&&a.every((v,i)=>v===b[i].key))return b;
  if(m*n>240000||!m)return seq;
  const stride=m+1;
  const cost=new Uint16Array((n+1)*stride);
  for(let i=n-1;i>=0;--i)for(let j=m-1;j>=0;--j){
    const k=i*stride+j;
    cost[k]=a[i]&&a[i]===b[j].key?cost[k+stride+1]+1:Math.max(cost[k+stride],cost[k+1]);
  }
  let hits=0;
  for(let i=0,j=0;i<n&&j<m;){
    if(a[i]&&a[i]===b[j].key){seq[i++]=b[j++];hits++}
    else if(cost[(i+1)*stride+j]>cost[i*stride+j+1])i++;
    else j++;
  }
  // Discard accidental matches to isolated articles and conjunctions.
  if(hits<n*.2)return new Array(n);
  if(hits<n*.72)for(let i=0;i<n;i++){
    if(seq[i]&&!seq[i-1]&&!seq[i+1]&&a[i].length<5)seq[i]=null;
  }
  return seq;
}
function makeRange(token){
  if(!token?.node.isConnected||token.end>token.node.length)return;
  const range=document.createRange();
  range.setStart(token.node,token.start);range.setEnd(token.node,token.end);
  return range;
}
function display(range){
  const api=globalThis.CSS?.highlights;
  if(!range){api?.delete('voice-word');return}
  if(typeof globalThis.Highlight==='function'&&api){
    const lit=new Highlight(range);lit.priority=12;api.set('voice-word',lit);
  }
}
function scrollWord(range,view,dock,caption,instant,move){
  const r=range.getBoundingClientRect();
  if(!r.height||!r.width)return;
  const {port,tools}=view;
  const bounds=port?.getBoundingClientRect();
  // The tool row is in document flow above the first block. Only subtract
  // its sticky height. Measuring the hero as a fixed header causes oscillation.
  let top=bounds?.top??Math.min(innerHeight*.32,(parseFloat(getComputedStyle(tools).top)||0)+tools.offsetHeight+8);
  let bottom=bounds?.bottom??Math.min(innerHeight,dock.getBoundingClientRect().top-10);
  if(!port&&!caption.hidden)bottom=Math.min(bottom,caption.getBoundingClientRect().top-8);
  const visual=window.visualViewport;
  if(visual){
    top=Math.max(top,visual.offsetTop);
    bottom=Math.min(bottom,visual.offsetTop+visual.height);
  }
  const h=bottom-top;
  if(h<r.height*.9)return;
  const y=r.top+r.height/2-top;
  const low=Math.max(h*.23,r.height*.63);
  const high=Math.min(h*.63,h-Math.min(r.height*1.1,h*.2));
  if(y>=low&&y<=high)return;
  const goal=Math.round(y-h*.422);
  const cut=instant||r.top<top||r.bottom>bottom||reduced()||Math.abs(goal)>h*.71;
  if(Math.abs(goal)>2)move(port||window,goal,cut);
}
function phrase(tokens,index){
  let start=0,end=0;
  while(end<=index&&end<tokens.length){
    start=end;
    while(end<tokens.length&&end-start<6){
      const token=tokens[end++];
      if((end-start>=3&&/[.;:?!][”"’]?$/.test(token))||tokens.slice(start,end).join(' ').length>40)break;
    }
  }
  return [start,end];
}
export function lessonClock({course,script,player,view,transcript}){
  if(!script)return;
  const {dock}=player;
  const cap=document.createElement('button');
  cap.type='button';cap.className='ls-caption';cap.hidden=true;
  cap.title='Open the scrolling transcript';cap.onclick=transcript;
  dock.append(cap);
  const stencil=document.createElement('i');
  stencil.className='ls-word-fallback';stencil.setAttribute('aria-hidden','true');
  let frame=0,dead=false,last=0,source,index=-1,point=-1,prevRoot,prevWord,clock,capStart=-1,mark,range,voice,hash;
  let queued=0,lastFollow=0,muteUntil=0,lit=false,following=false;
  const fallback=!globalThis.CSS?.highlights||typeof globalThis.Highlight!=='function';
  let travel=0,recheck=0;
  function move(scope,distance,immediate){
    cancelAnimationFrame(travel);
    // WKWebView can continue a superseded smooth scroll after a seek. One
    // cancellable motion owns each view and yields immediately to touch.
    const start=performance.now();
    const origin=scope===window?scrollY:scope.scrollTop;
    function tick(now){
      if(dead||!following||now<muteUntil&&scope===window)return;
      const v=immediate?1:Math.min(1,Math.max(0,(now-start)/235));
      scope.scrollTo({top:origin+distance*v*v*(3-2*v),behavior:'instant'});
      if(v<1)travel=requestAnimationFrame(tick);
    }
    tick(start);
  }
  function reset(){
    cancelAnimationFrame(travel);
    display();stencil.remove();cap.hidden=true;capStart=-1;mark=null;prevRoot=null;
    point=-1;index=-1;range=null;prevWord=null;lit=false;
    delete dock.dataset.word;delete dock.dataset.clock;
  }
  function wake(force=false){
    if(dead)return;
    if(force){last=0;prevRoot=null;muteUntil=0}
    if(!frame)frame=requestAnimationFrame(run);
  }
  function onCue(force=false){
    // The player changes the passage, scroll port and map in the same
    // task. Move the highlight before the browser paints the new passage.
    if(force)muteUntil=0;
    queueMicrotask(()=>{
      if(dead)return;
      last=0;prevRoot=null;
      cancelAnimationFrame(frame);
      run(performance.now());
    });
  }
  function beat(s){
    if(!source||!s.track)return;
    const n=s.track.id==='cedar'?1:s.track.id==='olive'?0:-1;
    if(n<0||s.hash&&!s.hash.startsWith(source[n+2]))return;
    try{return unpackCadence(source[n],script.lines)}catch{return}
  }
  function run(t){
    frame=0;
    if(dead||document.hidden)return;
    const state=player.state;
    if(!state.active||state.failed){if(lit)reset();return}
    if(!state.paused)wake();
    if(t-last<36&&!state.paused&&last)return;
    last=t;
    if(state.loading||state.index<0)return;
    const i=state.index;
    const place=player.cueProgress(i);
    if(place&&(place.elapsed<-.24||place.elapsed>place.span+.18))return;
    const v=view(i);
    if(!place||!v?.root?.isConnected){
      if(lit)reset();
      return;
    }
    const fresh=prevRoot!==v.root||index!==i||!mark||prevWord&&!prevWord.node.isConnected;
    const changed=voice!==state.track?.id||hash!==place.hash;
    if(changed){
      voice=state.track?.id;hash=place.hash;
      clock=beat({track:state.track,hash});
    }
    if(fresh){
      reset();lit=true;prevRoot=v.root;index=i;
      const tokens=words(script.lines[i]);
      const printed=ranges(v.root);
      const map=v.literal&&printed.length===tokens.length?printed:alignWords(tokens.map(fold),printed);
      mark={tokens,map,estimate:estimate(tokens),sparse:map.filter(Boolean).length<tokens.length*.7};
    }
    const timing=clock?.[i];
    const at=indexAt(timing||mark.estimate,timing?place.elapsed*100+3:place.fraction);
    const follow=v.follow&&!document.body.classList.contains('excerpt-open')&&!player.menuOpen&&
      !document.querySelector('.verse-view.choosing-text')&&(v.port||t>=muteUntil);
    const resumed=follow&&!following;
    following=!!follow;
    const jump=point>=0&&Math.abs(point-at)>4;
    if(fresh||changed||point!==at||resumed||t>queued+260){
      queued=t;point=at;
      v.speaking?.(at);
      const token=mark.map[at];
      const match=makeRange(token);
      if(match&&(!match.getClientRects().length||!match.getBoundingClientRect().width))range=null;
      else range=match;
      dock.dataset.word=String(at);dock.dataset.clock=timing?'recording':'estimate';
      if(!v.literal&&(!range||mark.sparse)){
        const [from,to]=phrase(mark.tokens,at);
        if(capStart!==from){
          capStart=from;
          cap.replaceChildren(...mark.tokens.slice(from,to).map(word=>{
            const text=document.createElement('span');text.textContent=word+' ';return text;
          }));
        }
        cap.hidden=false;
        cap.querySelector('.saying')?.classList.remove('saying');
        cap.children[at-from].classList.add('saying');
      }else cap.hidden=true;
      if(!range||!token||token!==prevWord)display(range);
      prevWord=token;
      if(!range&&fallback)stencil.remove();
    }
    // Timing callbacks can be late on an iPhone. Recheck the geometry of
    // the same word while it is being spoken, including after a late font,
    // toolbar or terrain resize. A seek must supersede an in-flight scroll.
    if(follow&&range&&(fresh||resumed||jump||state.paused||t>recheck)){
      recheck=t+92;
      const immediate=fresh||resumed||jump||state.paused;
      if(immediate)cancelAnimationFrame(travel);
      scrollWord(range,v,dock,cap,immediate,(port,distance,cut)=>{
        if(!cut&&t-lastFollow<240)return;
        lastFollow=t;
        move(port,distance,cut);
      });
    }
    if(range&&fallback){
      const container=v.root.closest('dialog')||document.body;
      if(stencil.parentNode!==container)container.append(stencil);
      const pos=range.getBoundingClientRect();
      Object.assign(stencil.style,{top:pos.top+'px',left:pos.left+'px',width:pos.width+'px',height:pos.height+'px'});
    }
  }
  const events=new AbortController(),options={signal:events.signal,passive:true};
  function browse(){cancelAnimationFrame(travel);muteUntil=performance.now()+2800}
  addEventListener('wheel',browse,options);
  addEventListener('touchmove',browse,options);
  addEventListener('resize',()=>wake(true),options);
  document.addEventListener('visibilitychange',()=>wake(true),options);
  timings(course.id).then(data=>{
    if(dead||!data?.[script.key])return;
    source=data[script.key];voice=null;wake();
  });
  return {wake,onCue,destroy(){dead=true;reset();cancelAnimationFrame(frame);events.abort();cap.remove()}};
}
