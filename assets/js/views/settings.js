import {h} from '../lib/dom.js';
import CONFIG from '../../../config.js';
import {watchProgress,syncProgress,pauseProgress} from '../lib/progress.js';
import {icon} from '../lib/icons.js';
import {settings,setSetting,exportData,importData,wipe,state,subscribe} from '../lib/store.js';
import {availableTranslations,getChapter,localId} from '../lib/bible.js';
import {toast} from '../lib/ui.js';
import {bookIndex} from '../lib/ref.js';
import {readingControls,readingLayout,applyReading,READING} from '../lib/reading.js';
import {aboutPage,more} from '../lib/credits.js';
import {painting} from '../lib/painting.js';

const row=(title,sub,control)=>h('div.set-row',h('div',h('b',title),sub?h('small',sub):null),control);
const accents=['gold','ember','rose','violet','lapis','teal','olive','sky','coral','magenta'];
const styles={
  'Book':{},
  'Easy read':{readerFace:'clear',fontSize:22,readWeight:460,readHeight:1.9,readSpacing:.02,layout:'lines',readGuide:true},
  'Large print':{readerFace:'sans',fontSize:29,readWeight:510,readHeight:1.72,readPaper:'contrast',readerArt:false},
  'Night reading':{fontSize:21,readWeight:420,readPaper:'night',readerArt:false}
};
const choices=(key,items,make,label)=>{
  const group=h('div',{role:'group','aria-label':label},items.map(([id,name])=>{
    const el=make(id,name);
    el.dataset.value=id;
    el.onclick=()=>setSetting(key,id);
    return el;
  }));
  const refresh=()=>[...group.children].forEach(b=>{
    const on=b.dataset.value===settings[key];
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
  });
  refresh();
  return {el:group,refresh};
};

function appearance(){
  const theme=choices('theme',[['dark','Dark'],['light','Light'],['auto','System']],(id,name)=>h('button',name),'App theme');
  theme.el.className='rc-choices';
  const accent=choices('accent',accents.map(id=>[id,id]),id=>h('button.swatch',{'aria-label':id+' accent',title:id,style:{'--sw':'var(--c-'+id+')'}}),'Accent');
  accent.el.className='accent-swatches';
  const tr=h('select',{'aria-label':'Default translation',onchange:()=>setSetting('translation',tr.value)},
    availableTranslations().map(t=>h('option',{value:t.id,selected:t.id===localId()},t.id+' · '+t.name)));
  const page=h('div.verses');
  const preview=h('div.reader.preview-sheet',h('div.preview-sample',page));
  const open=more('#/read/luk/24/13','Open chapter');
  const ref=h('b');
  const art=painting('road');
  const poster=h('div.preview-hero',art.el);
  const sample=h('aside.preview-card.card',{'aria-label':'Live reading preview'},
    poster,h('div.preview-top',ref,open),
    h('div.preview-window',{tabindex:0,'aria-label':'Preview verses'},preview));
  let layout=null,release=null,serial=0;
  const apply=()=>{
    applyReading(preview);
    poster.hidden=!settings.readerArt||settings.readerFocus;
    layout?.schedule();
  };
  const refresh=async()=>{
    const id=++serial,edition=localId();
    ref.textContent='Luke 24 · '+edition;
    open.href='#/read/luk/24/13?t='+encodeURIComponent(edition);
    try{
      const lines=await getChapter(edition,bookIndex('luk'),24);
      if(id!==serial)return;
      page.replaceChildren(...lines.slice(12,36).map((text,i)=>h('span.v',{dataset:{v:13+i}},
        h('sup.vn',13+i),h('span.vt',text),' ')));
      apply();
    }catch{if(id===serial)page.textContent='Open Luke 24 in this translation to load a preview.'}
  };
  const controls=h('div');
  const resetControls=()=>controls.replaceChildren(readingControls(apply,false));
  resetControls();
  let previous=null;
  const revert=h('button',{hidden:true,onclick:()=>{
    if(!previous)return;
    for(const [k,v] of Object.entries(previous))setSetting(k,v);
    previous=null;revert.hidden=true;resetControls();apply();
    toast('Restored your reading settings');
  }},'Undo');
  const presets=Object.entries(styles).map(([name,style])=>h('button',{onclick:()=>{
    const {compactBars,...values}=READING;
    previous=Object.fromEntries(Object.keys(values).map(k=>[k,settings[k]]));
    for(const [k,v] of Object.entries({...values,...style}))setSetting(k,v);
    revert.hidden=false;resetControls();apply();toast(name+' applied');
  }},name));
  const panel=h('div.card.set-card.pref-reader',
    h('h2','Reading'),
    h('p','Changes are saved on this device. You can adjust them again in any chapter.'),
    h('div.pref-styles',h('div.rc-label','Start with a style',revert),h('div',presets)),controls);
  const global=h('section.card.set-card.pref-theme',h('h2','Appearance'),
    row('Theme',null,theme.el),row('Accent',null,accent.el),row('Default translation','For reading and search',h('label.field',tr)));
  const el=h('section.pref-grid',h('div.set-stack',global,panel),sample);
  apply();refresh();
  return {el,mount(){
    layout=readingLayout(preview);art.mount();
    release=subscribe('settings',key=>{
      if(key==='theme')theme.refresh();
      if(key==='accent')accent.refresh();
      if(key==='translation')refresh();
    });
  },destroy(){serial++;art.destroy();layout?.destroy();release?.()}};
}

function offline() {
  const status = h('small',{role:'status'});
  const supported='caches' in window&&'serviceWorker' in navigator;
  const use = h('small');
  const usage = async () => {
    try { const e = await navigator.storage.estimate(); use.textContent = `Emmaus is using ${Math.round((e.usage || 0) / 1048576)} MB on this device.`; } catch { /* not supported */ }
  };
  usage();
  const live = !!navigator.serviceWorker?.controller;
  // Installed on a home screen there is no reload button, so offer one that also fetches the newest version.
  const update = async (e) => {
    const btn = e.currentTarget; btn.disabled = true; status.textContent = 'Checking for a newer version…';
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await reg.update();
        const sw = reg.installing || reg.waiting;
        if (sw) await new Promise((res) => { const t = setTimeout(res, 12000); sw.addEventListener('statechange', () => { if (sw.state === 'activated' || sw.state === 'redundant') { clearTimeout(t); res(); } }); });
      }
    } catch { /* offline: just reload what is saved */ }
    location.reload();
  };
  return h('section.card.set-card#storage', h('h2', 'Offline'),
    h('p',live?'Offline support is active. Save the books, voices and study tools you want available without a connection.':'Choose books, voices and study tools for offline reading and listening.'),
    row('Downloads','Manage the recordings saved in this browser.',h('a.btn.btn-soft.btn-sm',{href:'#/downloads',html:icon('download')+'<span>Downloads</span>'})),
    row('Update', 'Get the newest version of Emmaus and reload. Your notes and Bibles are kept.',
      h('button.btn.btn-soft.btn-sm', { onclick: update, html: `${icon('refresh')}<span>Check for updates</span>` })),
    supported ? null : h('p.muted', 'This browser does not support offline storage.'),
    status, h('div', { style: { marginTop: '10px' } }, use),
    h('p.muted', { style: { fontSize: '13px', margin: '14px 0 0' } }, 'On iPhone or iPad, open Emmaus in Safari, tap Share and choose “Add to Home Screen”. Open it from the Home Screen before saving downloads.'));
}

function syncCard(){
  const status=h('p.sync-line',{role:'status'}),time=h('small.sync-time');
  const primary=h('button.btn.btn-accent.btn-sm');
  const stop=h('button.btn.btn-soft.btn-sm',{onclick:()=>pauseProgress()},'Turn off here');
  const reset=h('button.btn.btn-ghost.btn-sm',{onclick:()=>{
    if(confirm('Remove the private study copy and stop sync on other devices? Each device keeps its local notes and progress.'))void syncProgress('clear');
  }},'Remove private copy');
  const copies=h('a.lx-go',{href:'#/notes'},'See saved versions in My notes');
  const details=h('details.sync-options',h('summary','Manage sync'),h('p','Turning off sync keeps the private copy. Removing it stops sync everywhere until you choose to turn it on again.'),h('div.sync-controls',stop,reset));
  const el=h('section.card.set-card.sync-box#sync',
    h('div.sync-copy',h('h2','Pick up on another device'),
      h('p','Turn on sync in each browser where you use Emmaus. Your private site combines notes, highlights, study progress, saved words, playlists and listening positions for this account.'),
      h('small','Reading preferences and downloads stay on this device. Offline changes sync when you reconnect.')),
    h('div.sync-control',h('div.sync-controls',primary,time),status,copies,details));
  let enabled;
  const clean=watchProgress(s=>{
    el.dataset.active=String(s.enabled);
    if(enabled!==s.enabled){
      enabled=s.enabled;
      primary.replaceChildren(h('span',{html:icon('refresh')}),h('span',enabled?'Sync now':'Turn on sync'));
      primary.onclick=()=>syncProgress(enabled?'sync':'link');
    }
    details.hidden=!enabled;
    primary.disabled=s.active||s.offline;stop.disabled=reset.disabled=s.active;
    copies.hidden=!s.copies;
    status.textContent=s.offline?(enabled?'Offline · Changes will sync when connected.':'Connect to turn on sync.'):s.trouble||s.status||(enabled?'Sync is on':'Sync is off. Your study data stays in this browser.');
    time.textContent=enabled&&s.time?'Last sync '+new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(s.time):'';
    status.classList.toggle('problem',!!s.trouble);
  });
  return {el,clean};
}
function data(render) {
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    try { const message=importData(await f.text()); render(); toast(message); } catch (e) { toast(e.message || 'That file could not be read', 'alert'); }
    file.value = '';
  });
  const download = () => {
    const a = h('a', { href: URL.createObjectURL(new Blob([exportData()], { type: 'application/json' })), download: `emmaus-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup saved');
  };
  const n = Object.keys(state.docs).length + Object.keys(state.notes).length + Object.keys(state.highlights).length + Object.keys(state.excerpts).length + Object.keys(state.bookmarks).length;
  return h('section.card.set-card#backup', h('h2', 'Your data'),
    h('p', CONFIG.online?'A backup saves your notes, highlights, reading history and progress in a file you control. It leaves downloads on this device.':'Notes, highlights, reading history and course progress live in this browser. A backup keeps a copy of your study data. Downloaded media and imported Bibles stay on this device.'),
    row('Back up', `${n} notes, highlights and bookmarks, plus your progress.`, h('button.btn.btn-soft.btn-sm', { onclick: download, html: `${icon('download')}<span>Save a backup file</span>` })),
    row('Restore', 'Merge study progress and listening positions. Alternate versions of notes go to My notes. This device keeps its settings.', h('button.btn.btn-soft.btn-sm', { onclick: () => file.click(), html: `${icon('upload')}<span>Choose file</span>` })),
    row('Start over', 'Erase notes, highlights, history and progress on this device. Settings are kept.'+(CONFIG.online?' This turns off sync here and leaves your private copy intact.':''),
      h('button.btn.btn-ghost.btn-sm', { onclick: () => { if (confirm('Erase all notes, highlights, reading history and course progress on this device? This cannot be undone.')) { try{wipe();render();toast('Study data cleared')}catch(e){toast(e.message,'alert')} } }, html: `${icon('trash')}<span>Erase</span>` })),
    file);
}

export default async function view(ctx){
  if(ctx.params[0]==='about')return aboutPage(ctx);
  let prefs,installed=false,clean=null;
  const body=h('div.settings');
  function render(note){
    prefs?.destroy();clean?.();
    prefs=appearance();
    const extra=[];
    if(CONFIG.online){const widget=syncCard();extra.push(widget.el);clean=widget.clean}
    const storage=offline();
    const backup=data(render);
    body.replaceChildren(prefs.el,h('div.pref-utilities',extra,storage,backup));
    if(installed)prefs.mount();
  }
  render();
  const el=h('div.preferences',h('header.pref-head',h('h1','Settings'),
    h('div',CONFIG.online?more('#/settings?sync','Sync','refresh'):null,more('#/listen','Voices','headphones'),more('#/about','Credits'))),body);
  return {el,title:'Settings',mounted(){
    installed=true;prefs.mount();
    const anchor=ctx.query.has('sync')?'#sync':ctx.query.has('bibles')?'#bibles':ctx.query.has('offline')?'#storage':ctx.query.has('backup')?'#backup':'';
    if(anchor)requestAnimationFrame(()=>body.querySelector(anchor)?.scrollIntoView({block:'start'}));
  },destroy(){installed=false;prefs.destroy();clean?.()}};
}
