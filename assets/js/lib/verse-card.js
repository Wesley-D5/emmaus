import {h} from './dom.js';
import {artUrl} from './painting.js';
import {icon} from './icons.js';
import {verseLabel,fileStem} from './verse-message.js';
import {toast} from './ui.js';

const palettes={
  illustrated:['#0e1b29','#fff8e9','#f4c77e','#abc1cd'],
  paper:['#f6ebd6','#2b241b','#965522','#685844'],
  night:['#111c2d','#fff7e5','#ebc681','#abc3d2']
};
function wrap(ctx,text,max){
  const lines=[];let row='';
  for(const word of text.replace(/\s+/g,' ').trim().split(' ')){
    const next=row?row+' '+word:word;
    if(row&&ctx.measureText(next).width>max){lines.push(row);row=word}
    else row=next;
    while(ctx.measureText(row).width>max){
      let end=1;
      while(end<row.length&&ctx.measureText(row.slice(0,end+1)).width<=max)end++;
      lines.push(row.slice(0,end));row=row.slice(end);
    }
  }
  if(row)lines.push(row);
  return lines;
}
function typeset(ctx,text,top){
  let size=70,lines;
  for(;size>=34;size-=2){
    ctx.font='440 '+size+'px Literata, Georgia, serif';
    lines=wrap(ctx,text,898);
    if(lines.length*size*1.48<1150-top||size===34)break;
  }
  return {size,lines,step:size*1.48,font:ctx.font};
}
function divider(ctx,cy,color){
  ctx.fillStyle=color;
  ctx.save();
  ctx.translate(540,cy);
  for(const dir of [-1,1]){
    const fade=ctx.createLinearGradient(0,0,dir*210,0);
    fade.addColorStop(0,color);fade.addColorStop(1,color+'00');
    ctx.fillStyle=fade;ctx.fillRect(dir*28,-1,dir*188,2);
  }
  ctx.rotate(Math.PI/4);ctx.fillStyle=color;ctx.fillRect(-8,-8,16,16);ctx.restore();
}
function compose(canvas,text,ref,tr,palette,picture){
  const [back,ink,accent,muted]=palettes[palette];
  const ctx=canvas.getContext('2d',{alpha:false});
  const top=picture?505:170;
  const {lines,font,size,step}=typeset(ctx,text,top);
  const height=Math.max(1350,Math.ceil(top+lines.length*step+210));
  canvas.width=1080;canvas.height=height;
  ctx.fillStyle=back;ctx.fillRect(0,0,1080,height);
  if(picture){
    const h=Math.round(picture.naturalHeight*1080/picture.naturalWidth);
    ctx.drawImage(picture,0,0,1080,h);
    const fade=ctx.createLinearGradient(0,h*.84,0,h+1);
    fade.addColorStop(0,back+'00');fade.addColorStop(1,back);
    ctx.fillStyle=fade;ctx.fillRect(0,h*.84,1080,h*.16+2);
  }else{
    ctx.strokeStyle=accent+'63';ctx.lineWidth=2;ctx.strokeRect(42,42,996,height-84);
    ctx.strokeStyle=accent+'3b';ctx.strokeRect(51,51,978,height-102);
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='600 27px Inter, system-ui, sans-serif';ctx.fillStyle=accent;
  ctx.fillText('E  M  M  A  U  S',540,top-30);
  const y=top+Math.max(step*.56,(height-186-top-step*(lines.length-1))/2);
  ctx.font=font;ctx.fillStyle=ink;
  lines.forEach((s,i)=>ctx.fillText(s,540,Math.round(y+i*step)));
  divider(ctx,height-182,accent);
  ctx.fillStyle=ink;ctx.font='600 41px Literata, Georgia, serif';ctx.fillText(ref,540,height-122,900);
  ctx.fillStyle=muted;ctx.font='600 25px Inter, system-ui, sans-serif';ctx.fillText(tr,540,height-75);
  canvas.setAttribute('aria-label',ref+' ('+tr+'). '+text);
  return {lines,size,height};
}
export function cardMaker({b,c,list,tr,verses,key}){
  let photo,index=0,serial=0,file=null,stopped=false;
  const canvas=h('canvas',{role:'img',width:1080,height:1350});
  const label=h('strong',{'aria-live':'polite'});
  const move=dir=>{index=(index+dir+list.length)%list.length;render()};
  const arrow=(dir,name)=>h('button.icon-btn',{type:'button','aria-label':name,html:icon(dir<0?'chev-l':'chev-r'),onclick:()=>move(dir)});
  const pages=h('div.share-page',list.length>1?arrow(-1,'Previous verse card'):null,label,list.length>1?arrow(1,'Next verse card'):null);
  const status=h('small.share-status',{role:'status'});
  const style=h('select',{'aria-label':'Card style',onchange:render},
    h('option',{value:'illustrated'},'Chapter illustration'),h('option',{value:'paper'},'Warm paper'),h('option',{value:'night'},'Midnight'));
  const save=h('button.btn.btn-accent',{onclick:()=>{
    if(!file)return;
    const url=URL.createObjectURL(file),a=h('a',{href:url,download:file.name});
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }},h('i',{html:icon('download')}),'Save image');
  const send=h('button.btn.btn-soft',{hidden:true,onclick:async()=>{
    if(!file)return;
    try{await navigator.share({files:[file]})}
    catch(e){if(e.name!=='AbortError')toast('Save this card to send it as an image','info')}
  }},h('i',{html:icon('share')}),'Share image');
  const root=h('section.share-art',{hidden:true},style,pages,h('div.share-paper',canvas),status,h('div.share-commands',save,send));
  async function render(){
    const ticket=++serial;
    const current=()=>!stopped&&serial===ticket;
    const v=list[index],ref=verseLabel(b,c,[v]),design=style.value;
    label.textContent=ref+(list.length>1?'  ·  '+(index+1)+' / '+list.length:'');
    file=null;save.disabled=true;send.hidden=true;status.textContent='Preparing card…';
    canvas.style.opacity='.48';
    try{
      let art=null;
      if(design==='illustrated'){
        if(!photo){photo=new Image();photo.src=artUrl(key)}
        try{await photo.decode();art=photo}catch{photo=null}
      }
      if(document.fonts)await Promise.allSettled([document.fonts.load('440 60px Literata'),document.fonts.load('600 27px Inter')]);
      if(!current())return;
      compose(canvas,verses[v-1],ref,tr,design,art);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!current())return;
      if(!blob)throw Error();
      file=new File([blob],fileStem(b,c,v,tr)+'.png',{type:blob.type});
      save.disabled=false;
      send.hidden=!navigator.canShare?.({files:[file]});
      status.textContent=design==='illustrated'&&!art?'Illustration unavailable. Using a text card.':list.length>1?'One image per verse. Use the arrows to choose.':'';
    }catch{
      if(current())status.textContent='Could not create this card. Try the paper style or share the text.';
    }finally{if(current())canvas.style.opacity='1'}
  }
  return {root,render,dispose(){stopped=true;photo=file=null;canvas.width=canvas.height=1}};
}
