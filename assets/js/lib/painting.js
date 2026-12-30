// Full paintings, small prints and the illustrated reader share one set
// of scene coordinates. Keep the original image in place for print, still
// mode, offline fallbacks and browsers without WebGL 2.
import {endTurn} from './scene-turn.js';
import {centers} from '../content/portrait-centers.js';
import {paintingId} from './art-motion.js';
import {storyFiles} from '../content/story-files.js';
import {storyPrints} from '../content/story-prints.js';
import {portrait} from './living/portrait.js';
import {Living} from './living/engine.js';
import {byImage,byChapter,previewKey,illustrated} from './folio.js';
import {COURSE_PAINTINGS} from '../content/course-paintings.js';
import {h,clamp} from './dom.js';
import {reduced} from './motion.js';
import {subscribe} from './store.js';

const sets={
  reach:{center:[.724,.49],sun:[.876,.145],water:[.74,.844,.25,.129],motif:'rescue',tint:'#061725'},
  basin:{center:[.69,.49],sun:[.8,.15],water:[.65,.484,.125,.031],motif:'lamp',tint:'#190f22'},
  carmel: {center:[.731,.509],sun:[.522,.452],water:[.527,.604,.098,.146],motif:'coast',tint:'#071428'},
  ravens: {center:[.724,.573],sun:[.633,.06],motif:'ravine',tint:'#071924'},
  horeb:  {center:[.679,.494],motif:'hush',tint:'#130e24'},
  breakfast:{center:[.677,.544],sun:[.675,.192],water:[.678,.416,.042,.153],motif:'coals',tint:'#081924'},
  stew: {center:[.656,.54],sun:[.876,.123],motif:'simmer',tint:'#240f21'},
  jabbok: {center:[.664,.421],sun:[.87,.155],water:[.712,.87,.48,.13],motif:'ford',tint:'#0e192d'},
  stairway:    {center:[.746,.53],sun:[.897,.078],motif:'stairs',tint:'#07132c'},
  logos:       {center:[.712,.51],sun:[.707,.458],motif:'speech',tint:'#081634'},
  nard:        {center:[.608,.593],sun:[.86,.41],motif:'perfume',tint:'#211025'},
  'night-watch':{center:[.692,.587],motif:'vigil',tint:'#081526',
    torches:[[.537,.398],[.566,.389],[.589,.391],[.605,.359],[.635,.363],[.649,.343],[.669,.356],[.695,.344],[.704,.346],[.724,.345],[.758,.331],[.805,.337],[.829,.365],[.849,.413]]},
  scribe:      {center:[.657,.354],sun:[.868,.706],motif:'lamp',tint:'#111830'},
  annunciation:{center:[.72,.39],sun:[.47,.17],motif:'dust',tint:'#151a34'},
  bread:       {center:[.742,.347],sun:[.918,.763],motif:'lamp',tint:'#2d1e37'},
  whirlwind:   {center:[.772,.47],sun:[.786,.404],motif:'vortex',tint:'#142644'},
  banquet:     {center:[.695,.138],sun:[.54,.17],motif:'dust',tint:'#241729'},
  cup:         {center:[.496,.538],sun:[.855,.19],motif:'silver',tint:'#221831'},
  dreamer:     {center:[.78,.4],sun:[.373,.04],motif:'sheaves',tint:'#101935'},
  mirror:      {center:[.664,.402],sun:[.496,.276],motif:'dust',tint:'#182345'},
  corinth:     {center:[.722,.491],sun:[.58,.12],motif:'dust',tint:'#321821'},
  thirst:      {center:[.675,.566],sun:[.966,.03],motif:'spring',tint:'#13233b'},
  homecoming:  {center:[.721,.502],sun:[.781,.374],motif:'lamp',tint:'#101a37'},
  neighbor:    {center:[.677,.486],sun:[.435,.146],motif:'dust',tint:'#111d39'},
  sower:       {center:[.664,.429],sun:[.662,.049],motif:'sowing',tint:'#132725'},
  courtyard:   {center:[.65,.47],sun:[.76,.06],motif:'leaves',tint:'#102433'},
  pentecost:   {center:[.66,.506],sun:[.536,.116],motif:'pentecost',tint:'#12213a',
                flames:[[.232,.352],[.323,.366],[.438,.431],[.544,.365],[.72,.332],[.856,.331],[.948,.344]]},
  chariot:     {center:[.703,.389],sun:[.411,.072],motif:'dust',tint:'#0a2834'},
  dawn:        {center:[.705,.499],sun:[.569,.386],motif:'morning',tint:'#0c2b3e'},
  lamps:       {center:[.50,.501],motif:'wicks',tint:'#121831',
                flames:[[.267,.434],[.364,.435],[.461,.435],[.568,.415],[.674,.433],[.771,.435],[.868,.435]]},
  lamb:        {center:[.716,.443],sun:[.706,.386],motif:'dust',tint:'#0d2238'},
  gathering:   {center:[.746,.484],sun:[.662,.393],motif:'dawn',tint:'#092735'},
  dragon:      {center:[.656,.46],sun:[.65,.42],motif:'sky',tint:'#101a41'},
  merchant:    {center:[.755,.436],sun:[.479,.113],motif:'dust',tint:'#121f3c'},
  crosses:     {center:[.731,.465],sun:[.713,.585],motif:'dusk',tint:'#241934'},
  nets:        {center:[.505,.437],sun:[.527,.42],water:[.626,.688,.236,.152],motif:'lake',tint:'#092e44'},
  glory:       {center:[.723,.433],sun:[.725,.412],water:[.71,.91,.13,.062],motif:'fire',tint:'#15233a'},
  lion:        {center:[.705,.429],sun:[.837,.073],motif:'dust',tint:'#1f1a36'},
  potter:      {center:[.709,.446],sun:[.561,.102],motif:'dust',tint:'#241d2e'},
  house:       {center:[.686,.424],sun:[.43,.49],motif:'lamp',tint:'#22204a'},
  wings:       {center:[.68,.506],sun:[.902,.168],motif:'leaves',tint:'#171c37'},
  ruins:       {center:[.704,.567],sun:[.772,.151],motif:'dust',tint:'#291e35'},
  loom:        {center:[.694,.612],sun:[.91,.2],motif:'dust',tint:'#221833'},
  cave:        {center:[.711,.57],sun:[.936,.31],motif:'dust',tint:'#112737'},
  gate:        {center:[.725,.57],sun:[.81,.099],motif:'dust',tint:'#102d3a'},
  ark:         {center:[.722,.42],sun:[.934,.238],water:[.81,.731,.225,.21],motif:'dawn',tint:'#0c2239'},
  babel:       {center:[.684,.472],sun:[.735,.076],motif:'dust',tint:'#251c3c'},
  road:        {center:[.706,.54],sun:[.681,.385],motif:'dust',tint:'#132432'},
  galilee:     {center:[.77,.50],water:[.573,.756,.25,.111],motif:'lake',tint:'#093143'},
  'first-light':{center:[.73,.53],sun:[.775,.529],water:[.75,.822,.148,.116],motif:'dawn',tint:'#0b233b'},
  stars:       {center:[.68,.53],motif:'sky',tint:'#111b3c'},
  storm:       {center:[.69,.43],sun:[.975,.05],motif:'rain',tint:'#0d2434'},
  harvest:     {center:[.718,.56],sun:[.93,.155],motif:'chaff',tint:'#132d33'},
  river:       {center:[.705,.48],water:[.415,.613,.118,.15],motif:'river',tint:'#103744'},
  temple:      {center:[.717,.54],sun:[.904,.117],motif:'incense',tint:'#102541'},
  sinai:       {center:[.714,.45],sun:[.748,.201],motif:'fire',tint:'#132c38'},
  exile:       {center:[.563,.49],water:[.784,.638,.353,.128],motif:'dusk',tint:'#322035'},
  harbor:      {center:[.663,.512],water:[.948,.649,.064,.095],motif:'sea',tint:'#113442'},
  garden:      {center:[.68,.47],sun:[.448,.483],motif:'leaves',tint:'#102840'},
  feast:       {center:[.698,.53],sun:[.721,.717],motif:'lamp',tint:'#251f39'},
  scroll:      {center:[.68,.535],sun:[.693,.376],motif:'lamp',tint:'#11282c'},
  shepherd:    {center:[.723,.546],water:[.892,.807,.072,.151],motif:'chaff',tint:'#1b3436'},
  crown:       {center:[.748,.557],sun:[.842,.523],motif:'dust',tint:'#312038'},
  orchard:     {center:[.774,.414],water:[.646,.842,.044,.139],motif:'leaves',tint:'#113c31'},
  city:        {center:[.728,.48],sun:[.73,.519],water:[.731,.626,.093,.26],motif:'dawn',tint:'#172745'},
  hillside:    {center:[.818,.49],sun:[.873,.171],motif:'chaff',tint:'#122e34'},
  lyre:        {center:[.551,.478],sun:[.742,.709],motif:'lamp',tint:'#291d3a'},
  crossing:    {center:[.68,.55],sun:[.761,.493],motif:'fire',tint:'#0a2736'},
  tomb:        {center:[.726,.521],sun:[.885,.153],motif:'leaves',tint:'#102d3a'},
  tabernacle:  {center:[.748,.450],sun:[.736,.366],motif:'fire',tint:'#1c2236'},
  scrolls:     {center:[.729,.548],sun:[.812,.465],motif:'lamp',tint:'#15172e'},
  susa:        {center:[.688,.59],sun:[.53,.38],motif:'dust',tint:'#101d3f'},
  field:       {center:[.746,.418],motif:'chaff',tint:'#1b3436'},
  seafarer:    {center:[.672,.475],water:[.725,.87,.345,.122],motif:'sea',tint:'#0c2736'},
  walls:       {center:[.729,.503],sun:[.741,.516],motif:'lamp',tint:'#171e3c'},
  well:        {center:[.789,.543],water:[.623,.865,.079,.039],motif:'leaves',tint:'#112c37'},
  wilderness:  {center:[.754,.435],sun:[.941,.182],motif:'dust',tint:'#27233b'},
  vineyard:    {center:[.754,.419],sun:[.528,.344],motif:'leaves',tint:'#172c35'},
  furnace:     {center:[.629,.532],sun:[.732,.443],motif:'kiln',tint:'#361736'},
  fire:        {center:[.699,.48],sun:[.67,.465],motif:'fire',tint:'#271b34'},
  palace:      {center:[.638,.478],motif:'dust',tint:'#241733'},
  messenger:   {center:[.683,.49],sun:[.92,.088],motif:'chaff',tint:'#172540'},
  shepherds:   {center:[.593,.553],sun:[.81,.051],motif:'sky',tint:'#101e3e'},
};
for(const picture of illustrated)sets[picture.key]={...picture,tint:sets[picture.fallback]?.tint||'#102032'};
const covers={
  'whole-story':'road','ancient-eyes':'scroll',beginnings:'first-light','heaven-and-earth':'temple',covenant:'stars',
  'poets-craft':'river',words:'scroll','promised-king':'temple','four-portraits':'galilee',jonah:'storm','exile-and-home':'exile',
};
const lessons={
  'whole-story':'scroll first-light exile stars temple road garden',
  'ancient-eyes':'scroll harvest sinai river temple galilee',
  beginnings:'first-light garden garden exile storm stars',
  'heaven-and-earth':'first-light garden sinai temple road river',
  covenant:'scroll storm stars sinai temple feast',
  'poets-craft':'river stars sinai scroll temple harvest',
  words:'scroll garden harvest river harbor first-light',
  'promised-king':'garden stars temple road storm galilee',
  'four-portraits':'scroll galilee sinai road first-light garden',
  jonah:'harbor storm galilee exile sinai first-light',
  'exile-and-home':'garden stars sinai exile temple road',
};
export const artOf=(course,lesson=null)=> {
  const ref=COURSE_PAINTINGS[course.id]?.[lesson?.id||'cover'];
  if(ref&&byChapter[ref])return byChapter[ref].key;
  if(lesson?.art)return lesson.art;
  if(lesson&&lessons[course.id])return lessons[course.id].split(' ')[course.lessons.indexOf(lesson)]||course.art||covers[course.id]||'road';
  return course.art||covers[course.id]||'road';
};
export function artUrl(key,small=false){
  if(!Object.hasOwn(sets,key))key='road';
  const url=new URL('../../art/'+(small?previewKey(key):key)+'.webp',import.meta.url);
  // The installed reader keeps an illustrated index. Use its 520px prints
  // for small cards without downloading every full panorama on a long list.
  if(small&&!byImage[key]&&globalThis.navigator?.serviceWorker?.controller)url.search='?preview';
  else if(storyFiles[key])url.search='?v='+storyFiles[key][0];
  return url.href;
}
export const artDescription=key=>byImage[key]?.alt||storyPrints[key]?.[1]||'';
function showFallback(img,key){
  const e=byImage[key];
  const hide=()=>{
    const panel=img.closest('.illumination');
    if(panel){
      panel.classList.add('art-backup');
      panel.style.background='radial-gradient(ellipse at 70% 24%,#b5774838,transparent 65%),var(--ink,#122130)';
    }
    // Preserve layout and the accessible description if neither size
    // was saved before going offline. Never show a broken-image badge.
    img.style.opacity='0';
  };
  // A phone can switch networks while a panorama is downloading. Retry
  // once, then look for its matching small edition before substituting
  // different artwork or disabling the gallery's full-screen button.
  let retried=false;
  function failed(event){
    const src=img.src;
    if(!retried&&navigator.onLine!==false){
      retried=true;
      event.stopImmediatePropagation();
      setTimeout(()=>{
        // Safari may reuse a failed image response even after reconnecting.
        if(img.src!==src||img.naturalWidth)return;
        const next=new URL(src);next.searchParams.set('recover','1');
        img.src=next.href;
      },285);
      return;
    }
    const logical=new URL(src);
    logical.searchParams.delete('recover');
    if(e&&logical.href===artUrl(key)){
      event.stopImmediatePropagation();
      img.src=artUrl(key,true);
      return;
    }
    img.removeEventListener('error',failed);
    if(!e)return hide();
    img.dataset.substitute='true';
    img.removeAttribute('srcset');
    img.addEventListener('error',hide,{once:true});
    img.src=artUrl(e.fallback);
    if(img.alt)img.alt='';
    img.closest('.illumination')?.classList.add('art-backup');
  }
  img.addEventListener('error',failed);
  return img;
}
export const subjectPoint=key=>centers[paintingId(key)];
export function artCenter(key,portrait=false){
  const center=sets[key]?.center||[.7,.5];
  const subject=portrait&&centers[paintingId(key)];
  return subject?[subject[0]/1000,.5]:center;
}
export const artPosition=key=>(sets[key]?.center[0]||.7)*100+'% '+(sets[key]?.center[1]||.5)*100+'%';
export function artThumb(key,cls=''){
  if(!Object.hasOwn(sets,key))key='road';
  const image=showFallback(h('img',{src:artUrl(key,true),alt:'',decoding:'async',loading:'lazy'}),key);
  return h('emmaus-print',{class:cls,dataset:{art:key},style:{objectPosition:artPosition(key)}},image);
}
const TAU=Math.PI*2;
const mod=(x,m)=>((x%m)+m)%m;
const wave=x=>.5-.5*Math.cos(x*TAU);
function seeded(key) {
  let a=39371;
  for(const l of key)a=(Math.imul(a,101)+l.charCodeAt(0))>>>0;
  return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296;};
}
function particles(key,count) {
  const rng=seeded(key);
  return Array.from({length:count},()=>({x:rng(),y:rng(),v:.45+rng()*.6,w:rng(),r:rng(),p:TAU*rng()}));
}
export function painting(key,{alt='',priority='high',animate=true,seed='',fullHeight=false}={}) {
  if(!Object.hasOwn(sets,key))key='road';
  const state=sets[key];
  const pic=showFallback(h('img',{src:artUrl(key),alt,fetchpriority:priority,decoding:'async',draggable:'false',style:{objectPosition:artPosition(key)}}),key);
  const sky=h('canvas',{'aria-hidden':'true'});
  const el=h('div.illumination',{dataset:{art:key},style:{'--ink':state.tint},'aria-hidden':alt?null:'true'},pic,sky);
  let quiet,raf=0,visible=false,closed=false,last=0,t=0;
  let w=0,height=0,pw=0,ph=0,ox=0,oy=0,dpr=1,ctx=null;
  let io=null,ro=null,unsub=null;
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const {motif,sun,water,center}=state;
  const subject=centers[paintingId(key)];
  const constellation=key==='dragon';
  // Preserve the exact constellation counts and the original story details
  // that follow a specific painted path. Do not double the weather layer.
  const story={speech,stairs,sowing:sow,morning:flock,vortex:whirlwind,ravine};
  const accent=!byImage[key]&&story[motif];
  const living=new Living(el,pic,key,false,()=>run());
  const field=particles(key+seed,135);
  const limit=matchMedia('(pointer:coarse)').matches?24:30;
  function size(){
    if (closed)return;
    w=el.clientWidth;height=el.clientHeight;
    if(!w||!height)return;
    // The panorama is the entire height of a reading header. Wide displays
    // get more negative space on the left without losing the ground plane.
    const fit=fullHeight||el.closest('.ch-paint,.lens-canvas,.tg-art,.ear-cover,.ls-hero,.school-hero,.act-picture');
    const ratio=pic.naturalWidth&&pic.naturalHeight?pic.naturalWidth/pic.naturalHeight:2.4;
    ph=fit?height:Math.min(Math.max(w/ratio,height),height*1.19);
    pw=ph*ratio;
    // At the gallery’s native ratio retain both edges. The source widths vary slightly.
    if(fullHeight&&Math.abs(pw-w)<w*.07)pw=w;
    ox=pw>=w?Math.round((w-pw)*center[0]):w-pw;
    if(pw>w&&el.closest('.vv-art')){
      // Percentage object-position drifts by half a screen in portrait.
      // Put the subject itself at a stable point within the visible frame.
      const full=el.closest('[data-scene=cinema]');
      const place=full?(w/height>1.05?.835:.566):.50;
      const aim=subject?subject[0]/1000:center[0];
      const target=Math.round(w*place-pw*aim);
      ox=clamp(target,w-pw,0);
    }
    oy=(height-ph)*center[1];
    const view=quiet?.size(w,height,ratio);
    if(view)({pw,ph,ox,oy}=view);
    if(pw<w-.01&&!fullHeight){
      pic.style.maskImage='linear-gradient(90deg,transparent,#000 26%)';
      pic.style.webkitMaskImage=pic.style.maskImage;
    } else {pic.style.maskImage='none';pic.style.webkitMaskImage='none';}
    // Only the canvas needs a resize observer for a full panorama. CSS can fit
    // the painting immediately during rotation, split view or a window resize.
    const whole=fullHeight||el.closest('.act-picture');
    Object.assign(pic.style,whole
      ? {left:'0',top:'0',width:'100%',height:'100%',objectFit:'contain',objectPosition:'50% 50%'}
      : {left:ox+'px',top:oy+'px',width:Math.ceil(pw)+'px',height:fit?'100%':Math.ceil(ph)+'px'});
    dpr=Math.min(devicePixelRatio||1,1.8,Math.sqrt(1800000/(w*height)));
    living.resize();
    if(constellation||accent||living.state==='fallback'){
      sky.width=Math.round(w*dpr);sky.height=Math.round(height*dpr);
    }
    if(visible||constellation)run();
  }
  function glow(x,y,size,color,opacity){
    if(opacity<=0||!size)return;
    const light=ctx.createRadialGradient(x,y,0,x,y,size);
    light.addColorStop(0,color);light.addColorStop(1,'rgba(255,185,60,0)');
    ctx.fillStyle=light;ctx.globalAlpha=opacity;
    ctx.fillRect(x-size,y-size,size*2,size*2);
  }
  // Ten points are painted into the sky. Complete the circlet with
  // two lights at its tips, including when motion is disabled.
  const places=key==='dragon'?[[1146,149],[1426,166]].map(([x,y])=>[x/1942,y/809]):[];
  function brightStars(still=false) {

    for(let i=0;i<places.length;i++){
      const [x,y]=places[i];

      const twinkle=still?.5:wave(t*.37+i*.27);
      const r=clamp(ph*(.012+.003*twinkle),1.45,26);
      ctx.save();
      const shift=!still&&living.look&&living.artist?.depth?.sample(x,y)||0;
      ctx.translate(pw*(x+shift*(living.look?.[0]??0)/1942),ph*(y+shift*(living.look?.[1]??0)/809));
      glow(0,0,r*3.8,'#fffad9',.17+twinkle*.17);

      ctx.globalAlpha=.77+.22*twinkle;
      ctx.fillStyle='#fff6b9';
      ctx.beginPath();
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        const radius=r*(j%2?.245:1);
        ctx.lineTo(Math.cos(a)*radius,Math.sin(a)*radius*1.35);
      }
      ctx.closePath();ctx.fill();
      ctx.restore();
    }
  }
  // Flow follows the slope of the clouds. The foreground and lower edge
  // remain still, and the flecks disperse before reaching the seated figure.
  function whirlwind() {
    ctx.save();ctx.translate(.787*pw,.391*ph);
    ctx.rotate(-.27);ctx.lineCap='round';
    for(const f of field){
      const cycle=mod(f.x-t*.062*f.v,1);
      const distance=.155+cycle*.81;
      const velocity=1.13*(.36+f.v)/(1+distance);
      const a=f.p-velocity*t+distance*.65;
      const r=distance*ph,b=.55;
      const dx=r*Math.cos(a),dy=r*b*Math.sin(a);
      const world=.391+(.964*dy-.267*dx)/ph;
      const opacity=wave(cycle)*clamp((.56-world)*10,0,1)*(.4+.5*f.r);
      if(opacity<.02)continue;
      ctx.beginPath();ctx.moveTo(dx,dy);
      const step=(.002+f.w**5*.068)*velocity;
      ctx.quadraticCurveTo(r*Math.cos(a+step/2),r*b*Math.sin(a+step/2),r*Math.cos(a+step),r*b*Math.sin(a+step));
      ctx.lineWidth=Math.max(.6,ph*(.0012+.0022*f.y));
      ctx.strokeStyle=f.y>.55?'#ffca72':'#ffefb4';
      ctx.globalAlpha=opacity*(1-.56*f.w);ctx.stroke();
    }
    ctx.restore();
  }
  function glint() {
    const age=mod(t+.7,7.3);
    if(age>2.8)return;
    const u=age/2.8;
    const s=wave(u);
    const x=pw*(.505+.084*u-.021*Math.sin(u*Math.PI));
    const y=ph*(.324+.343*u-.018*Math.sin(u*TAU));
    const r=clamp(.033*ph,5,33);
    glow(x,y,1.3*r,'#fff6d8',s*.56);
    ctx.save();
    ctx.translate(x,y);ctx.rotate(-.43+.36*u);ctx.scale(r*s,r*s);
    ctx.fillStyle='#fcfffa';ctx.globalAlpha=s;
    ctx.beginPath();ctx.moveTo(0,-1);ctx.quadraticCurveTo(.04,-.06,.8,0);
    ctx.quadraticCurveTo(.04,.06,0,1);ctx.quadraticCurveTo(-.04,.06,-.8,0);
    ctx.quadraticCurveTo(-.04,-.06,0,-1);ctx.fill();ctx.restore();
  }
  function ripples(){
    const [cx,cy,span,deep]=water;
    ctx.strokeStyle=motif==='dusk'?'#ffc99a':'#fffbd4';ctx.lineCap='round';
    for(const f of field.slice(0,98)){
      const z=f.y**1.45;
      const flicker=wave(t*f.v*.59+f.w*1.53);
      const dx=(f.x-.5)*span*(.55+z*.8)+Math.sin(f.p+t*.55)*.006;
      if(motif==='lake'&&dx>.052&&z<.48)continue;
      if(motif==='river' && dx>.018 && z<.5)continue;
      const u=(cx+dx)*pw,v=(cy+z*deep+.004*Math.sin(f.x*17+t*1.45))*ph;
      const length=ph*(.0026+f.r*.015)*(1+z)*(.5+.5*flicker);
      ctx.globalAlpha=flicker**3*(.22+f.w*.65);
      ctx.lineWidth=Math.min(2.3,Math.max(.55,ph*.0029*(.45+z)));
      ctx.beginPath();
      ctx.moveTo(u-length,v);ctx.quadraticCurveTo(u,v+Math.sin(f.p+t*1.6)*.82,u+length,v+.32);
      ctx.stroke();
    }
  }
  // A bead gathers on the muzzle, accelerates as it falls and sends
  // two offset rings across the shallow pool below.
  function spring(){
    const x=.607*pw,level=.795*ph;
    const elapsed=mod(t,2.9);
    ctx.lineCap='round';ctx.fillStyle='#fff5be';ctx.strokeStyle='#fffacb';
    if(elapsed<1.23){
      const age=clamp((elapsed-.97)/.26,0,1);
      const y=ph*(.768+.027*age*age);
      ctx.globalAlpha=Math.min(.94,elapsed*1.45);
      const r=Math.max(.6,ph*.003)*Math.min(1,elapsed*1.35);
      ctx.beginPath();ctx.ellipse(x,y,r*.82,r*(1+age),0,0,TAU);ctx.fill();
    }
    ctx.lineWidth=clamp(ph*.0023,.65,1.5);
    for(let i=0;i<3;i++){
      const age=(elapsed-1.23-i*.18)/1.25;
      if(age<=0||age>=1)continue;
      const r=ph*(.008+.102*(1-(1-age)**1.72));
      ctx.globalAlpha=(1-age)**1.5*(.82-i*.14);
      ctx.beginPath();ctx.ellipse(x-pw*age*.006,level+age*ph*.003,r,r*.148,-.025,.02,TAU-.16);ctx.stroke();
    }
    for(const f of field.slice(0,65)){
      const a=mod(f.p+t*.32*f.v,1);
      const u=(.599-.031*Math.sin(a*Math.PI)-.046*a+.068*(f.x-.5))*pw;
      const v=(.806+.175*a+.015*(f.y-.5))*ph;
      ctx.globalAlpha=wave(a*TAU)*wave(t*f.v*3+f.w*9)**3*.79;
      ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+f.r*ph*.02,v-.7);ctx.stroke();
    }
  }
  // Tiny points move at walking pace along the bend in the hillside road.
  // The city stays fixed while its lamps pulse independently in the distance.
  // Opposing currents trace the painted steps, growing closer near the vanishing point.
  function stairs(){
    const scale=clamp(ph/470,.57,1.95);
    for(const p of field){
      if(p.y<.4){
        const x=(.31+p.x*.44)*pw,y=(p.y*.68)*ph;
        ctx.fillStyle='#f0e9cb';ctx.globalAlpha=.09+.86*wave(t*.081+p.p);
        ctx.beginPath();ctx.arc(x,y,(.38+p.r)*scale,0,TAU);ctx.fill();
        continue;
      }
      const dir=p.y<.72?1:-1;
      const phase=mod(p.x+dir*t*(.022+p.w*.022),1);
      const out=(1-phase)**1.7;
      const span=.005+out*.057;
      const x=(.889-.342*out+span*(dir*.48+.52*(p.w-.5)))*pw;
      const y=(.096+.495*out-.025*Math.sin(phase*3.8)+(p.r-.6)*.021)*ph;
      const fade=Math.min(1,phase*10,(1-phase)*10)*(.52+.48*wave(t*.14+p.p));
      const rad=scale*(.53+out*1.53)*(p.r+.67);
      if(p.w>.51)glow(x,y,rad*7,'#ffe495',.52*fade);
      ctx.fillStyle='#fff9d5';ctx.globalAlpha=.87*fade;
      ctx.beginPath();ctx.arc(x,y,rad,0,TAU);ctx.fill();
    }
    for(const [a,b,len,delay] of [[.535,.561,.103,.04],[.597,.486,.091,.13],[.656,.396,.087,.28],[.704,.339,.083,.38],[.761,.269,.061,.5],[.826,.184,.034,.6]]){
      const lift=wave(t*.085-delay)**5;
      ctx.lineWidth=(.8+1.9*lift)*scale;ctx.strokeStyle='#ffffe5';ctx.globalAlpha=.78*lift;
      ctx.beginPath();ctx.moveTo(a*pw,b*ph);ctx.lineTo((a+len)*pw,(b-.024)*ph);ctx.stroke();
    }
  }
  function ravine(){
    // A narrow band of light travels with the stream. The two short drops
    // use a separate accelerating path followed by a widening patch of foam.
    const stream=[[.747,.636],[.73,.685],[.716,.724],[.705,.76],[.674,.795],[.659,.855],[.634,.879],[.61,.997]];
    for(const p of field.slice(0,91)){
      const u=mod(t*(.154+.082*p.r)+p.p,1)*7;
      const n=Math.floor(u),a=stream[n],b=stream[n+1],drop=n===2||n===4||n===6;
      const local=u-n,fall=drop?local**1.85:local;
      const x=(a[0]+(b[0]-a[0])*fall+(p.w-.5)*(.016+.036*p.r))*pw;
      const y=(a[1]+(b[1]-a[1])*fall+.008*Math.sin(t*4+p.p))*ph;
      ctx.globalAlpha=(.22+.72*wave(t*p.v+p.p))*wave(u/7)**.34;
      ctx.strokeStyle=p.w<.47?'#f9fdd1':'#d9fff7';
      ctx.lineWidth=clamp(ph*.0021,.6,1.8);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+ph*(drop?-.003:.003+p.r*.019),y+ph*(drop?.019*local:0));ctx.stroke();
    }
    for(const p of field.slice(93,130)){
      const u=mod(t*.071*p.v+p.p,1);
      const x=(.52+p.w*.34+.022*Math.sin(5*u+p.p))*pw,y=(.72-.57*u)*ph;
      ctx.fillStyle='#ffe59c';ctx.globalAlpha=wave(u)*wave(.177*t+p.w)*.84;
      ctx.beginPath();ctx.arc(x,y,clamp(ph*.003*p.r,.46,1.6),0,TAU);ctx.fill();
    }
  }
  function mountainBreath(){
    // Quiet, a short gust at the cave mouth, then quiet again.
    const air=mod(.083*t,1);
    const gust=air<.47?wave(air/.47):0;
    for(let i=0;i<64;i++){
      const p=field[i],u=mod(p.p+t*.04*p.v+(air<.47?.64*(air/.47-Math.sin(TAU*air/.47)/TAU):.64)+Math.floor(t*.083)*.64,1);
      const x=(.38+.63*u)*pw;
      const y=(.854-p.w*.214-u*.092+(.009+.031*gust)*Math.sin(u*11+p.p))*ph;
      const r=clamp(ph*.004*p.r,.7,2.8);
      ctx.globalAlpha=wave(u)*(.15+.73*gust)*(.45+.46*wave(t*.36+p.w));
      ctx.fillStyle=p.y<.4?'#ffe8b8':'#ffb24d';
      ctx.beginPath();ctx.ellipse(x,y,r*(.9+1.62*gust),r*.49,Math.sin(u*13+p.p)*.6,0,TAU);ctx.fill();
    }
    glow(.515*pw,.235*ph,.55*ph,'#fff6c8',.076+.15*wave(t*.08));
  }
  function coastWind(){
    const swell=wave(t*.116);
    ctx.lineCap='round';
    for(const p of field.slice(0,86)){
      const x=(.69+p.x*.32)*pw,y=(.952-.194*p.x+.2*p.y)*ph;
      const lean=.4+.19*Math.sin(t*2-p.x*5-p.w)+.75*swell;
      const len=ph*(.05+.133*p.v);
      ctx.globalAlpha=.22+.41*p.r;
      ctx.strokeStyle=p.y>.38?'#ffc94e':'#f9902b';
      ctx.lineWidth=clamp(ph*.0022,.64,1.75);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+len*.18,y-len*.46,x+len*lean,y-len*(1.04-lean*.25));ctx.stroke();
    }
    const u=mod(t/23,1);
    if(u>.62){
      const s=wave((u-.62)/.38);
      const shade=ctx.createLinearGradient(.61*pw,0,.78*pw,ph);
      shade.addColorStop(0,'#1d3557');shade.addColorStop(.72,'#08193155');shade.addColorStop(1,'#0c1e2f00');
      ctx.globalAlpha=s*.55;ctx.fillStyle=shade;ctx.fillRect(0,0,pw,ph);
      for(const p of field){
        const distance=mod(p.p+t*.96*p.v,1);
        const x=mod(p.x+t*.19*p.v,1)*pw,y=distance*ph;
        ctx.globalAlpha=s*p.w*.68*wave(distance);ctx.strokeStyle='#dcf6ff';
        ctx.lineWidth=clamp(ph*.0018,.6,1.8);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ph*.009,y+ph*.033);ctx.stroke();
      }
    }
  }
  function coals(){
    // Small ripples where Peter steps into the shallows, and a few red
    // sparks that rise only from the charcoal, with the morning boat behind.
    for(let i=0;i<3;i++){
      const u=mod(t*.29+i/3,1);
      ctx.strokeStyle='#ffebad';ctx.lineWidth=clamp(ph/428,.75,2.1);
      ctx.globalAlpha=.69*wave(u);
      ctx.beginPath();ctx.ellipse(.756*pw,(.622+.025*u)*ph,(.023+.105*u)*pw,(.008+.031*u)*ph,.009,.26,Math.PI-.13);ctx.stroke();
    }
    glow(.809*pw,.89*ph,.22*ph,'#ff4c09',.28+.19*wave(t*.73)+.09*wave(t*2.49));
    for(const f of field.slice(0,28)){
      const u=mod(t*(.145+.27*f.v)+f.p,1);
      const x=(.809+(f.x-.5)*.145+u*(.041+Math.sin(t*f.v*1.38+f.p)*.037))*pw;
      const y=(.879-u*(.17+f.r*.251))*ph;
      const r=clamp(ph*.0024,.56,1.57);
      glow(x,y,r*3,'#ff9146',.52*wave(u));
      ctx.globalAlpha=wave(u)*(.55+.31*Math.sin(t*6+f.p));ctx.fillStyle='#ffda6a';
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    }
  }
  function simmer(){
    const cream=ctx.createLinearGradient(0,.21*ph,0,.63*ph);
    cream.addColorStop(0,'#fff0d400');cream.addColorStop(.48,'#ffebd4');cream.addColorStop(1,'#ffebd400');
    ctx.strokeStyle=cream;ctx.lineCap='round';
    for(let i=0;i<12;i++){
      const p=field[i],a=t*(.91+.26*p.w)+p.p*4;
      const ox=(.60+p.y*.079)*pw;
      const shape=u=>ox+ph*(.02+u*.031)*Math.sin(a-u*5.8)-u*ph*.026;
      ctx.globalAlpha=(.018+p.r*.042)*wave(a*.18+p.w);
      ctx.lineWidth=ph*(.004+p.r*.021);
      ctx.beginPath();
      for(let j=0;j<=24;j++){const u=j/24;ctx.lineTo(shape(u),(.625-u*.409)*ph)}
      ctx.stroke();
    }
    for(const p of field.slice(20,58)){
      const u=mod(p.p+t*.027,1);
      const x=(.68+.25*u)*pw,y=(.035+p.y*.47+Math.sin(t*.36+p.r*5)*.034)*ph;
      ctx.globalAlpha=.61*wave(u)*wave(t*.23+p.r);
      ctx.fillStyle='#fffbd7';ctx.beginPath();ctx.arc(x,y,clamp(ph/410,.53,1.64)*p.r,0,TAU);ctx.fill();
    }
  }
  function ford(){
    for(const [x,y,shift] of [[.337,.882,.36],[.57,.849,.22],[.717,.876,.65],[.963,.87,.04]]){
      for(let i=0;i<3;i++){
        const u=mod(t*.275+shift+i/3,1);
        const r=(.012+.096*u)*ph;
        ctx.strokeStyle='#ffdf9c';ctx.lineWidth=clamp(ph/500,.75,1.62);
        ctx.globalAlpha=.63*(1-u)*Math.min(1,u*8);
        ctx.beginPath();ctx.ellipse(x*pw,(y+.02*u)*ph,r,r*.166,0,-.24,Math.PI-.18);ctx.stroke();
      }
      for(let i=0;i<14;i++){
        const f=field[i],a=mod(f.p+t*(.74+f.x*.42)+shift,1);
        const dx=(f.y-.46)*ph*.146*(.28+a);
        const dy=ph*((1-a)*a*(-.09-.12*f.r)+.018*a);
        ctx.fillStyle='#ffe8c4';ctx.globalAlpha=.61*wave(a);
        ctx.beginPath();ctx.arc(x*pw+dx,ph*y+dy,(f.r+.26)*clamp(ph/380,.6,2.1),0,TAU);ctx.fill();
      }
    }
  }
  const breakers=[[.417,.75,.72],[.651,.777,.64],[.789,.733,.91],[.956,.766,.75],[.374,.519,.41]];
  function rescue(){
    // Each group of droplets springs from a crest and falls back to the surface.
    ctx.lineCap='round';
    for(let i=0;i<breakers.length;i++){
      const [x,y,k]=breakers[i];
      const current=mod(.59*t+x*6.7,1);
      const curl=Math.sin(current*Math.PI);
      ctx.globalAlpha=.52*curl;
      ctx.lineWidth=clamp(ph/350,.77,2.13);
      ctx.strokeStyle='#fff6e8';ctx.beginPath();
      const edge=pw*x+ph*(.07-current*.165)*k;
      ctx.moveTo(edge+.111*ph*k,y*ph);
      ctx.quadraticCurveTo(edge,(y-k*curl*.053)*ph,edge-.105*ph*k,(y+.026*k)*ph);ctx.stroke();
      for(let j=i*23;j<(i+1)*23;j++){
        const f=field[j],u=mod(current+f.r*.34,1);
        const dx=(f.y-.45)*.169-.11*u;
        const dy=-u*(1-u)*(.083+.49*f.x)+.032*u;
        ctx.globalAlpha=.84*Math.min(u*7,1)*(1-u*u);
        ctx.fillStyle=j%3?'#fff5dd':'#9cdfef';
        ctx.beginPath();ctx.arc(x*pw+ph*dx*k,(y+dy*k)*ph,(.65+f.w)*clamp(ph/334,.56,1.83)*k,0,TAU);ctx.fill();
      }
    }
  }
  function vigil() {
    const moon=ctx.createRadialGradient(.628*pw,.154*ph,ph*.043,.628*pw,.154*ph,.28*ph);
    moon.addColorStop(0,'#fffced');moon.addColorStop(.38,'#cce9ff56');moon.addColorStop(1,'#7aaeff00');
    ctx.globalAlpha=.25+.07*Math.sin(t*.44);ctx.fillStyle=moon;ctx.fillRect(pw*.48,0,.3*pw,.45*ph);
    for(let i=0;i<state.torches.length;i++){
      const [x,y]=state.torches[i],p=field[i];
      const v=wave(t*.22+p.p)*.69+wave(t*p.v+p.x)*.31;
      glow(x*pw,y*ph,ph*(.014+.012*v),'#ffcd6a',.18+.63*v);
    }
    for(let i=0;i<6;i++){
      const u=mod(t*.022-i*.055,1),v=1-u;
      const x=(v*v*.624+2*v*u*.71+u*u*.637)*pw;
      const y=(v*v*.534+2*v*u*.448+u*u*.445)*ph;
      const flicker=.72+.22*Math.sin(i+t*8.6);
      const fade=Math.min(1,u*6,v*6);
      glow(x,y,(.007+.007*v)*ph,'#ffba47',flicker*fade*.86);
      ctx.fillStyle='#ffdfa4';ctx.globalAlpha=fade*flicker;
      ctx.beginPath();ctx.arc(x,y,Math.max(.57,.0026*ph),0,TAU);ctx.fill();
    }
    for(let i=0;i<16;i++){
      const f=field[i],x=(.37+.58*f.x+Math.sin(f.p+t*f.v*.43)*.017)*pw;
      const y=(.62+.36*f.y+.035*Math.cos(t*.51+f.p))*ph;
      glow(x,y,Math.max(1.8,.009*ph),'#eaffb4',.8*Math.pow(wave(f.p+t*.156),6)*f.v);
    }
  }
  function perfume(){
    const radius=ph*.11;
    const flicker=.62+.14*Math.sin(10*t)+.09*Math.sin(15.1*t);
    glow(sun[0]*pw,sun[1]*ph,radius,'#fff09b',flicker);
    // The only flame is in the lamp on the right.
    glow(.464*pw,.824*ph,radius,'#ffca46',.22+.12*Math.cos(t*8));
    for(let i=0;i<3;i++){
      const v=mod(.41*t+i/3,1);
      ctx.beginPath();ctx.ellipse(.439*pw,.786*ph,pw*(.004+.031*v),ph*(.003+.021*v),.016,-.2,Math.PI*1.65);
      ctx.strokeStyle='#fffdb2';ctx.lineWidth=Math.max(.56,ph*.0027);
      ctx.globalAlpha=.65*Math.pow(1-v,1.25);ctx.stroke();
    }
    for(let i=0;i<30;i++){
      const p=field[i],a=mod(t*.082*p.v+p.y,1),x=.955-.242*a-.06*p.x,y=.074+.315*a+.137*p.w;
      ctx.globalAlpha=.83*Math.sin(a*Math.PI)*wave(p.p+t*.29);
      ctx.fillStyle='#fff3c6';ctx.beginPath();ctx.arc(pw*x,ph*y,.4+p.r*1.05,0,TAU);ctx.fill();
    }
  }
  // A curve of starlight flows into the reflected sunlight on the water.
  function speech(){
    const v=clamp(ph/360,.65,1.9);
    for(const f of field){
      const u=mod(f.x+t*.025*f.v,1);
      if(f.w<.46){
        const a=(.06+u*.58)*Math.PI*2,rad=.048+.136*u+.07*f.w;
        const x=(.722+rad*Math.cos(a))*pw,y=(.476-1.81*rad*Math.sin(a))*ph;
        if(y<0||y>ph*.503)continue;
        const light=wave(f.p+t*.21);
        ctx.globalAlpha=light*Math.sin(Math.PI*u)*.98;
        ctx.fillStyle='#fff3b6';ctx.beginPath();ctx.arc(x,y,(.53+f.r)*v,0,TAU);ctx.fill();
        if(f.r>.85)glow(x,y,6*v,'#ffde76',.64*light*Math.sin(Math.PI*u));
      }else{
        const a=f.x**1.6,amp=.014+a*.107;
        const x=(.721-.163*a+amp*(f.y-.5)+.022*Math.sin(a*17+t*.4+f.w*.82))*pw;
        const y=(.527+.45*a+Math.cos(f.p+t*.83)*.004)*ph;
        const shine=wave(t*.33+f.w*6.4);
        ctx.lineCap='round';ctx.lineWidth=(.7+f.r)*v;ctx.globalAlpha=shine**3*.94;ctx.strokeStyle='#fffadc';
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ph*(.009+.023*a)*shine,y-.44*v);ctx.stroke();
      }
    }
  }
  function night() {
    for(const f of field){
      const x=(.21+f.x*.76)*pw, y=f.y*.59*ph;
      const brightness=wave(t*.17+f.p);
      const r=(.35+f.r*.95)*clamp(ph/340,.68,1.22);
      if (f.r>.88)glow(x,y,7*r,'#ffda8c',brightness*.34);
      ctx.fillStyle='#fffbdb';ctx.globalAlpha=.13+brightness*.86;
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
      if(f.r>.88){
        const arm=r*(1.6+brightness*2.6);
        ctx.fillRect(x-.39,y-arm,.78,arm*2);
        ctx.fillRect(x-arm,y-.34,arm*2,.68);
      }
    }
    const pos=mod(t+3,13)/1.28;
    if(pos<1){
      const u=pw*(.83-.16*pos),v=ph*(.1+.235*pos);
      const tail=ctx.createLinearGradient(u,v,u+pw*.057,v-ph*.084);
      tail.addColorStop(0,'#fffcde');tail.addColorStop(1,'rgba(255,240,178,0)');
      ctx.strokeStyle=tail;ctx.globalAlpha=Math.sin(pos*Math.PI)*.82;ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+pw*.057,v-ph*.084);ctx.stroke();
    }
  }
  // Each bowl catches a little of the next one's light. A common draught
  // runs along the row with a lag. The wick itself burns independently.
  function flames(){
    for(const [i,[u,v]] of state.flames.entries()){
      const x=u*pw,y=v*ph;
      const lean=Math.sin(2.4*t-i*.37)*.52+Math.sin(1.08*t-i*.29)*.36;
      const heat=.68+.17*Math.sin(7.4*t+i*1.883)+.11*Math.sin(12.6*t+i*2.643)+.04*Math.cos(22*t+i);
      const h=ph*(.035+.012*heat),w=ph*.007;
      const d=w*(lean+heat*.61);
      glow(x,y,ph*(.095+.021*heat),'#ffd673',.23+heat*.34);
      ctx.fillStyle='#fff9b8';ctx.globalAlpha=.33+.39*heat;
      ctx.beginPath();
      ctx.moveTo(x,y+h*.36);
      ctx.bezierCurveTo(x-w*1.4,y,x+d*.55,y-h*.64,x+d,y-h);
      ctx.bezierCurveTo(x+d*.76,y-h*.3,x+w*1.68,y,x,y+h*.36);
      ctx.fill();
      if(motif!=='wicks')continue;
      const floor=ph*(.71+.09*Math.abs(i-3)/3);
      ctx.save();ctx.translate(x,floor);ctx.scale(.22,1);
      glow(0,0,ph*.118,'#ffb339',.21*heat);
      ctx.restore();
    }
  }
  // Seeds arc out of the sower's hand. Each grain has its own speed
  // and tumble, accelerates toward the soil, then catches one last glint.
  function sow(){
    const ground=.783;
    for(let i=0;i<51;i++){
      const f=field[i],z=mod(t*.71+f.y*1.2,1.83);
      if(z>1)continue;
      const v=.136+f.x*.092;
      const k=ground-.351-.12*f.w+.025*f.r;
      const px=(.591-v*z)*pw;
      const py=(.351+.12*f.w*z+k*z*z)*ph;
      const r=ph*(.0018+.002*f.r);
      const light=wave(t*1.2+f.w);
      const a=Math.min(1,z*8,(1-z)*6);
      ctx.globalAlpha=a*(.64+.36*light);
      ctx.fillStyle=light>.64?'#fffad1':'#ffd478';
      ctx.beginPath();ctx.ellipse(px,py,r,r*(.3+.23*light),f.p+z*5,0,TAU);ctx.fill();
      if(f.r>.78)glow(px,py,6.7*r,'#ffd77a',a*light*.38);
    }
  }
  function flock(){
    const phase=mod(t+2.75,27)*.058;
    if(phase>=1)return;
    const bright=Math.sin(Math.PI*phase);
    ctx.fillStyle='#fff5ca';
    for(let i=0;i<8;i++){
      const f=field[i];
      const h=ph*(.004+f.v*.004);
      const dx=phase*.534+.318+(i-4)*.018;
      const y=.497-phase*.346+Math.abs(i-4)*.014-.039*Math.sin(f.p+phase*4.4);
      const beat=Math.sin(t*9.8+f.p);
      const wing=(.5-.69*beat)*h;
      ctx.globalAlpha=bright*(.66+f.v*.24);
      ctx.save();ctx.translate(dx*pw,y*ph);ctx.rotate(-.24+.08*Math.sin(phase*9));
      ctx.beginPath();ctx.moveTo(-h*1.5,-wing);
      ctx.quadraticCurveTo(-h*.6,-.36*h,0,-h*.06);
      ctx.quadraticCurveTo(.61*h,-.5*h,1.5*h,-wing*.94);
      ctx.quadraticCurveTo(.44*h,-.26*h,.07*h,.39*h);
      ctx.quadraticCurveTo(-.44*h,-.12*h,-1.5*h,-wing);
      ctx.fill();ctx.restore();
    }
  }
  // Trails rise along the two edges of the vaulted opening. A wave of
  // convection moves the bright inner curls, leaving the four silhouettes clear.
  function kiln(){
    for(let i=0;i<27;i++){
      const f=field[i];
      const v=mod(f.y+t*(.27+f.v*.12),1);
      const outer=i%2?1:-1;
      const a=1.16-v*2.24;
      const x=pw*(.63+outer*(.192+.052*f.w)*Math.cos(a));
      const y=ph*(.52+(.41+.12*f.x)*Math.sin(a));
      const heat=wave(v)*(.7+.24*Math.sin(t*4.6+f.p));
      const size=ph*(.02+.082*f.r);
      if(i%3===0)glow(x,y,ph*.15,'#ffae2e',heat*.34);
      ctx.save();ctx.translate(x,y);ctx.rotate(outer*a*1.1);
      ctx.globalAlpha=heat*.52;ctx.fillStyle=i%3===0?'#fff3b1':'#ffc444';
      const drift=.47*Math.sin(6*t+f.p)*size;
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-size*.22,-size*.41,drift,-size*.52,drift,-size);
      ctx.bezierCurveTo(drift+size*.05,-size*.53,size*.21,-size*.3,0,0);
      ctx.fill();ctx.restore();
    }
  }
  function drifting(){
    const rain=motif==='rain',embers=motif==='fire'||motif==='kiln'||motif==='incense'||motif==='lamp';
    const leaves=motif==='leaves'||motif==='chaff';
    const count=rain?128:leaves?28:58;
    for(let i=0;i<count;i++){
      const f=field[i];
      let x,y,phase;
      if(rain){
        phase=mod(f.y+t*f.v*.92,1);
        y=ph*phase;x=mod(f.x*pw-t*ph*f.v*.39,pw);
        ctx.globalAlpha=Math.sin(phase*Math.PI)*(.16+f.r*.37);
        ctx.strokeStyle='#d3e6f8';ctx.lineWidth=f.v;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-ph*.011*f.v,y+ph*.026*f.v);ctx.stroke();
        continue;
      }
      if(embers){
        phase=mod(f.y+t*.084*f.v,1);
        const air=motif==='lamp'?.26:.44;
        x=pw*((sun?.[0]??.72)+(f.x-.5)*air+.012*Math.sin(f.p+phase*6));
        y=ph*((motif==='lamp'?(sun?.[1]??.52)+.1:.93)-phase*(motif==='lamp'?.43:.84));
      } else if(leaves){
        phase=mod(f.w+t*f.v*.066,1);
        x=pw*(.24+phase*.73);
        y=ph*(f.y*.66+phase*.37+.04*Math.sin(f.p+phase*13.5));
      } else {
        phase=mod(f.y+t*.052*f.v,1);
        x=pw*(.16+mod(f.x+t*.009*f.v+.016*Math.sin(f.p+t*.74),.79));
        y=(1-phase*.89)*ph;
      }
      const light=wave(phase)*(.56+.38*Math.sin(t*f.v*2.1+f.p));
      const r=clamp(ph/434,.64,1.6)*(f.r*1.55+.46);
      if(f.r>.73)glow(x,y,r*4,'#ffcb72',light*.38);
      ctx.globalAlpha=light*(embers?.9:.74);ctx.fillStyle=leaves?'#ffd77d':'#ffefb6';
      ctx.beginPath();
      if(leaves)ctx.ellipse(x,y,1.6*r,r*(.19+.38*Math.abs(Math.cos(t*1.5+f.p))),f.p+t*f.v*1.9,0,TAU);
      else ctx.arc(x,y,r*.66,0,TAU);
      ctx.fill();
    }
  }
  function frame(now){
    raf=0;
    if(!visible||closed||document.hidden||reduced()||!animate||!w||!height)return;
    if(now-last>1000/limit-1) {
      t+=Math.min((now-last)/1000,.082);last=now;
      ctx ||= sky.getContext('2d',{alpha:true});
      if(!ctx)return;
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,sky.width,sky.height);
      ctx.setTransform(dpr,0,0,dpr,ox*dpr,oy*dpr);
      ctx.globalCompositeOperation='source-over';
      if(living.state==='playing'){
        if(constellation)brightStars();
        if(accent)accent();
        ctx.globalAlpha=1;
        raf=requestAnimationFrame(frame);
        return;
      }
      if(sun){
        const pulse=motif==='lamp'?.53+.077*Math.sin(t*9.4)+.038*Math.sin(t*14.8):.22+.09*Math.sin(t*.74);
        glow(sun[0]*pw,sun[1]*ph,ph*(motif==='lamp'?.18:.36),'#ffe997',pulse);
      }
      if(water)ripples();
      if(constellation)brightStars();
      if(motif==='silver')glint();
      if(motif==='sky'){if(key!=='dragon')night();}
      else if(motif==='speech')speech();
      else if(motif==='stairs')stairs();
      else if(motif==='simmer')simmer();
      else if(motif==='coals')coals();
      else if(motif==='coast')coastWind();
      else if(motif==='ravine')ravine();
      else if(motif==='hush')mountainBreath();
      else if(motif==='ford')ford();
      else if(motif==='rescue')rescue();
      else if(motif==='vigil')vigil();
      else if(motif==='perfume')perfume();
      else if(motif==='vortex')whirlwind();
      else if(motif==='wicks')flames();
      else if(motif==='sowing')sow();
      else {
        if(motif==='morning')flock();
        if(motif==='spring')spring();
        if(motif==='pentecost')flames();
        if(motif==='kiln')kiln();
        drifting();
      }
      ctx.globalAlpha=1;
    }
    raf=requestAnimationFrame(frame);
  }
  function run() {
    if(raf)cancelAnimationFrame(raf);
    raf=0;
    if(el.dataset.portrait==='clean'||el.dataset.portrait==='waiting')return;
    if(living.state==='paused'&&!closed&&!reduced())return;
    const painted=living.state==='playing'&&(constellation||accent);
    const basic=living.state==='fallback';
    if(!visible||closed||document.hidden||reduced()||!animate||(!painted&&!basic)){
      if(constellation&&!closed&&w&&height){
        ctx ||= sky.getContext('2d',{alpha:true});
        if(ctx){ctx.resetTransform();ctx.clearRect(0,0,sky.width,sky.height);ctx.setTransform(dpr,0,0,dpr,ox*dpr,oy*dpr);brightStars(true);}
      }else if(ctx){ctx.resetTransform();ctx.clearRect(0,0,sky.width,sky.height);}
      return;
    }
    if(sky.width!==Math.round(w*dpr)||sky.height!==Math.round(height*dpr)){
      sky.width=Math.round(w*dpr);sky.height=Math.round(height*dpr);
    }
    last=performance.now();raf=requestAnimationFrame(frame);
  }
  return {el,living,resize:size,
    mount(){
      if(closed||ro)return;
      pic.addEventListener('load',size);
      quiet=portrait(el,key,living);
      ro=new ResizeObserver(size);ro.observe(el);
      if(quiet&&el.closest('.verse-view'))ro.observe(el.closest('.verse-view'));
      if(animate){
        living.mount();
        io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;run();});
        io.observe(el);mq.addEventListener('change',run);
        unsub=subscribe('settings',k=>{if(k==='reduceMotion')run();});
        document.addEventListener('visibilitychange',run);
      }
      size();
    },
    destroy(){
      closed=true;quiet?.close();endTurn(el);living.destroy();run();pic.removeEventListener('load',size);ro?.disconnect();io?.disconnect();unsub?.();
      mq.removeEventListener('change',run);document.removeEventListener('visibilitychange',run);
      sky.width=sky.height=0;
    },
  };
}
