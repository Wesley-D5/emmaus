// The gallery and the audio use the same cue map. A cue change updates
// the picture in place, without adding dozens of entries to browser history.
import {h} from './dom.js';
import {BOOKS} from './books.js';
import {settings,setSetting} from './store.js';
import {narrationPlayer,resumePosition} from './player.js';
import {lessonTracks} from './audio.js';
import {galleryAlbum} from './gallery-script.js';
import {viewingArt} from './art-lens.js';
import {paintingNotes} from '../content/art-notes.js';
import {byChapter} from './folio.js';

export function artTour(root,{show,stopQuestion,changeVoice,initialVoice,resuming}){
  let album,b=-1,c=0,active=false,closed=false;
  const explicit=['olive','cedar'].includes(initialVoice);
  let preferred=['olive','cedar'].includes(initialVoice)?initialVoice:settings.lessonVoice;
  const where=h('small'),heading=h('h3'),line=h('p');
  const copy=h('div.plate-speaking',{hidden:true},where,heading,line);
  const legend=h('p.plate-legend');
  const href=(book,n)=>'#/gallery/'+BOOKS[book].id+'/'+n;
  function cueAt(a,i){
    const intro=a.first===1?1:0;
    if(i<intro)return {c:a.first,part:'introduction'};
    const n=i-intro;
    return {c:a.first+Math.floor(n/2),part:n%2?'guide':'painting'};
  }
  const player=narrationPlayer({
    root,lesson:true,gallery:true,
    onChange(s){
      if(closed)return;
      if(s.active&&!active)stopQuestion();
      active=s.active;
      if(!s.active||s.failed){copy.hidden=true;legend.hidden=false}
    },
    onCue(i,follow,force){
      if(closed||!album||i<0)return;
      const pos=cueAt(album,i);
      if(pos.c!==c&&follow&&!viewingArt())show(b,pos.c);
      const key=BOOKS[b].id+'-'+pos.c;
      const intro=pos.part==='introduction';
      const [title,body]=paintingNotes[intro?BOOKS[b].id:key];
      const picture=pos.part==='painting';
      if(!follow&&pos.c!==c){copy.hidden=true;legend.hidden=false;return}
      where.textContent=intro?BOOKS[b].name+' · Introduction':BOOKS[b].name+' '+pos.c+' · '+(picture?'Scene':'Look closer');
      heading.textContent=picture?'':title;
      heading.hidden=picture;
      line.textContent=picture?byChapter[key].alt:body;
      copy.hidden=false;legend.hidden=true;
      if(force&&follow&&root.isConnected&&!viewingArt()){
        const bounds=root.querySelector('.plate-stage').getBoundingClientRect();
        if(bounds.bottom<76)window.scrollTo({top:0,behavior:'instant'});
      }
    },
    onEnd(advance,finished){
      if(closed||!album||viewingArt()||settings.galleryPause)return;
      const more=album.last<BOOKS[b].v.length;
      if(!more&&(!advance||!BOOKS[b+1]))return;
      show(more?b:b+1,more?album.last+1:1);
      if(!closed&&album&&finished.id!=='gallery/'+album.ch)player.start(0,{fresh:true});
    }
  });
  const box=h('div.plate-tour',legend,copy,player.strip,player.dock);

  function visit(item,fromPlayer=false){
    const book=item.book;
    b=item.b;c=item.c;
    const next=galleryAlbum(b,c);
    const changed=next!==album;
    const {active:running,paused}=player.state;
    const start=()=>c===1?0:next.cues[c-next.first].index;
    legend.textContent=item.art.alt;
    if(!fromPlayer){legend.hidden=false;copy.hidden=true}
    if(changed){
      if(running)player.stop();
      album=next;
      const id='gallery/'+album.ch,at=b;
      if(resuming&&!explicit){
        const last=resumePosition(id);
        if(last?.key===album.key&&['olive','cedar'].includes(last.voice))preferred=last.voice;
      }
      resuming=false;
      player.configure({
        id,title:album.label.replace('Chapter gallery · ','')+' · Art tour',key:album.key,category:'gallery',edition:'',lines:album.lines,
        href:href(b,album.first),cueHref:i=>href(at,cueAt(next,i).c),
        tracks:lessonTracks('gallery',album.ch,['olive','cedar']),preferred,
        select:t=>{if(t.kind==='ai'){preferred=t.id;setSetting('lessonVoice',t.id);changeVoice()}},
        cueLabel:i=>{
          const at=cueAt(next,i);
          return at.part==='introduction'?'Introduction':(book.id==='psa'?'Psalm ':'Chapter ')+at.c+' · '+(at.part==='painting'?'Scene':'Guide');
        },
        checkpoints:album.cues.slice(1).map(x=>x.index),hold:viewingArt,
        startAt:()=>{
          const resume=resumePosition(id);
          return resume&&resume.key===next.key&&cueAt(next,resume.cue).c===c?null:start();
        }
      });
    }
    if(!fromPlayer){
      if(running&&!changed&&player.state.loading)player.start(start(),{fresh:true,silent:paused});
      else if(running&&!changed)player.jump(start(),!paused);
      else if(running&&!paused)player.start(start(),{fresh:true});
      else if(!changed)player.refresh();
    }
  }
  function resume(){player.start()}
  function begin(){player.start(c===1?0:album.cues[c-album.first].index,{fresh:true})}
  function replay(){stopQuestion();player.jump(album.cues[c-album.first].index+1)}
  return {box,visit,begin,resume,replay,get voice(){return preferred},stop:()=>player.stop(),
    destroy(){closed=true;player.destroy()}};
}
