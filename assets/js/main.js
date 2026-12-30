import {attachTextSelection} from './lib/text-marks.js';
import {navPair,trackVisit,labelVisit,installedTravel} from './lib/navigation.js';
import {setupReturnPlaces,saveReturn,getReturn,resumeReturn} from './lib/return-place.js';
import {arrive,containKeys,markCurrent,routeDirection,setupExperience,swipeSheet} from './lib/experience.js';
import {restoreStudyEdition} from './lib/study-url.js';
import { trackToolbars } from './lib/toolbar.js';
// Emmaus — application shell and router.
import CONFIG from '../../config.js';
import {artStatus} from './lib/studio.js';
import {startProgress} from './lib/progress.js';
import { h, $, $$ } from './lib/dom.js';
import { icon, LOGO } from './lib/icons.js';
import { settings, setSetting, subscribe } from './lib/store.js';
import { reveal, endReveals, viewTransition, applyMotionPreference, reduced } from './lib/motion.js';
import { initPopovers, openPalette, openPicker, openShortcuts, hydrateWords, modalOpen, errorBox, toast } from './lib/ui.js';

const view = $('#view');
const app = $('#app');

// ---------------------------------------------------------------- routes
const ROUTES = [
  { re:/^\/guides\/?$/,nav:'library',load:()=>import('./views/guides.js') },
  { re:/^\/gallery(?:\/([a-z0-9]+))?(?:\/(\d+))?\/?$/,nav:'library',load:()=>import('./views/gallery.js') },
  { re: /^\/words(?:\/(alphabet|saved|review))?\/?$/, nav:'read', load:()=>import('./views/words.js') },
  { re: /^\/listen\/sets(?:\/([a-z0-9-]+))?\/?$/, nav:'listen', load:()=>import('./views/playlists.js') },
  { re: /^\/together(?:\/([a-z0-9-]+))?\/?$/, nav:'listen', load:()=>import('./views/together.js') },
  { re: /^\/?$/, nav: 'home', load: () => import('./views/home.js') },
  { re: /^\/read(?:\/([a-z0-9]+))?(?:\/(\d+))?(?:\/(\d+)(?:-(\d+))?)?\/?$/, nav: 'read', load: () => import('./views/reader.js') },
  { re: /^\/listen\/?$/, nav:'listen', load:()=>import('./views/listen.js') },
  { re: /^\/downloads\/?$/, nav:'listen', load:()=>import('./views/downloads.js') },
  { re: /^\/search\/?$/, nav: 'read', load: () => import('./views/search.js') },
  { re: /^\/context\/([a-z0-9]+)\/(\d+)\/(\d+)\/?$/,nav:'read',load:()=>import('./views/context.js') },
  { re: /^\/word\/([HG]\d{1,5}[A-Za-z]?)\/?$/i, nav: 'read', load: () => import('./views/word.js') },
  { re: /^\/library(?:\/([a-z0-9]+))?\/?$/, nav: 'library', load: () => import('./views/library.js') },
  { re: /^\/learn\/?$/, nav: 'learn', load: () => import('./views/learn.js') },
  { re: /^\/learn\/([a-z0-9-]+)\/?$/, nav: 'learn', load: () => import('./views/course.js') },
  { re: /^\/learn\/([a-z0-9-]+)\/journal\/?$/, nav: 'learn', load: () => import('./views/journal.js') },
  { re: /^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/, nav: 'learn', load: () => import('./views/lesson.js') },
  { re: /^\/atlas(?:\/([a-z0-9-]+))?\/?$/, nav: 'atlas', load: () => import('./views/atlas.js') },
  { re: /^\/explore(?:\/([a-z0-9]+))?(?:\/(\d+))?\/?$/, nav: 'atlas', load: () => import('./views/explore.js') },
  { re: /^\/plans(?:\/([a-z0-9-]+))?\/?$/, nav: 'home', load: () => import('./views/plans.js') },
  { re: /^\/notes(?:\/(n[a-z0-9]+))?\/?$/, nav: 'notes', load: () => import('./views/notes.js') },
  { re: /^\/practice(?:\/([a-z0-9-]+))?\/?$/, nav:'cards', load:()=>import('./views/practice.js') },
  { re: /^\/cards\/?$/, nav: 'cards', load: () => import('./views/cards.js') },
  { re: /^\/(settings|about)\/?$/, nav: '', load: () => import('./views/settings.js') },
];
const NAV = [
  { key: 'home', label: 'Home', href: '#/', icon: 'home' },
  { key: 'read', label: 'Read', href: '#/read', icon: 'book' },
  { key: 'listen', label: 'Voices', href: '#/listen', icon: 'headphones' },
  { key: 'learn', label: 'Learn', href: '#/learn', icon: 'cap' },
  { key: 'atlas', label: 'Atlas', href: '#/atlas', icon: 'map' },
  { key: 'cards', label: 'Practice', href: '#/practice', icon: 'target' },
  { key: 'library', label: 'Library', href: '#/library', icon: 'library' },
  { key: 'notes', label: 'Notes', href: '#/notes', icon: 'note' },
];

// On a phone the dock carries the places people actually go. Everything else lives one tap
// away in the More sheet.
const DOCK = [
  { key: 'home', label: 'Home', href: '#/', icon: 'home' },
  { key: 'read', label: 'Read', href: '#/read', icon: 'book' },
  { key: 'learn', label: 'Learn', href: '#/learn', icon: 'cap' },
  { key: 'atlas', label: 'Atlas', href: '#/atlas', icon: 'map' },
];
const SHEET_ITEMS = [
  {key:'listen',label:'Voices',href:'#/listen',icon:'headphones'},
  {key:'words',label:'Word study',href:'#/words',icon:'lang'},
  {key:'library',label:'Library',href:'#/library',icon:'library'},
  {key:'plans',label:'Plans',href:'#/plans',icon:'calendar'},
  {key:'cards',label:'Practice',href:'#/practice',icon:'cards'},
  {key:'notes',label:'Notes',href:'#/notes',icon:'pen'}
];

// ---------------------------------------------------------------- theme
function resolvedTheme() {
  return settings.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : settings.theme;
}
function applyAccent() { document.documentElement.dataset.color = settings.accent || 'gold'; }
function applyTheme() {
  const t = resolvedTheme();
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'light' ? '#f6f0e2' : '#08090f');
  const glyph = icon(t === 'light' ? 'moon' : 'sun');
  const btn = $('#theme-btn');
  if (btn) btn.innerHTML = glyph;
  const tile = $('.sheet [data-dock="theme"]');
  if (tile) tile.innerHTML = glyph;
}
function toggleTheme(origin) {
  const next = resolvedTheme() === 'light' ? 'dark' : 'light';
  const swap = () => { settings.theme = next; setSetting('theme', next); applyTheme(); };
  if (!document.startViewTransition || reduced()) return swap();
  const r = origin?.getBoundingClientRect?.();
  const x = r ? r.left + r.width / 2 : innerWidth - 40, y = r ? r.top + r.height / 2 : 40;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.documentElement.classList.add('theme-switch');
  const vt = document.startViewTransition(swap);
  vt.ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
  }).catch(() => {});
  vt.finished.catch(() => {}).then(() => document.documentElement.classList.remove('theme-switch'));
}
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => { if (settings.theme === 'auto') applyTheme(); });
addEventListener('emmaus:toggle-theme', () => toggleTheme($('#theme-btn')));

// ---------------------------------------------------------------- shell
function buildShell() {
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const links = h('div.nav-links', h('i.nav-pill'), NAV.map((n) => h('a', { href: n.href, 'data-nav': n.key, html: `${icon(n.icon)}<span>${n.label}</span>` })));
  const nav = h('nav.nav', { 'aria-label': 'Main' },
    navPair(),
    h('a.brand', { href: '#/', 'aria-label': `${CONFIG.name} home`, html: `${LOGO}<span>${CONFIG.name}</span>` }),
    links,
    h('div.nav-tools',
      h('button.kbd-btn', { 'aria-label': 'Search and commands', onclick: () => openPalette(), html: `${icon('search')}<span>Search</span><kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd>` }),
      h('button.icon-btn#theme-btn', { 'aria-label': 'Switch theme', onclick: (e) => toggleTheme(e.currentTarget) }),
      h('a.icon-btn', { href: '#/settings', 'aria-label': 'Settings', html: icon('settings') })));
  const tabbar = h('nav.tabbar', { 'aria-label': 'Sections' },
    h('i.tab-pill', { 'aria-hidden': 'true' }),
    DOCK.map((n) => n.hero
      ? h('a.hero-tab', { href: n.href, 'data-dock': n.key },
          h('span.hero-orb', { html: icon(n.icon) }),
          h('span.tab-lbl', n.label))
      : h('a', { href: n.href, 'data-dock': n.key, html: `${icon(n.icon)}<span>${n.label}</span>` })),
    h('button.tab-more', { 'data-dock': 'more', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: (e) => toggleSheet(e.currentTarget), html: `${icon('grid')}<span>More</span>` }));
  const bar = h('div.route-bar');
  app.prepend(h('div.status-shade', { 'aria-hidden': 'true' }), nav);
  app.append(tabbar, bar);
  buildSheet();
  applyTheme(); applyAccent();
}
function setActiveNav(key) {
  $$('[data-nav]').forEach((a) => markCurrent(a,a.dataset.nav === key));
  const pill = $('.nav-pill'); const on = $(`.nav-links [data-nav="${key}"]`);
  if (pill) {
    if (!on||!on.offsetWidth) {pill.style.opacity='0';pill.style.transform='none';pill.style.width='0px'}
    else { pill.style.opacity = '1'; pill.style.width = `${on.offsetWidth}px`; pill.style.transform = `translateX(${on.offsetLeft}px)`; }
  }
  paintDock(key);
}

// ---------------------------------------------------------------- the dock and its More sheet
// Which dock slot owns the current screen: a named place, or “more” for everything else.
function dockKeyOf(key) {
  if (key === 'home') return /^\/plans\b/.test(parseHash().path) ? 'more' : 'home';
  return key === 'read' || key === 'learn' || key === 'atlas' ? key : 'more';
}
function paintDock(key) {
  const dk = dockKeyOf(key);
  $$('.tabbar [data-dock]').forEach((el) => markCurrent(el,el.dataset.dock === dk));
  const page=parseHash().path.split('/')[1];
  $$('.sheet-tile[data-dock]').forEach(el=>markCurrent(el,el.dataset.dock===(page==='practice'?'cards':page)));
  const pill = $('.tab-pill'); const on = $(`.tabbar [data-dock="${dk}"]`);
  if (!pill) return;
  if (!on || !on.offsetWidth) { pill.style.opacity='0';pill.style.transform='none';pill.style.width='0px';return; }
  pill.style.opacity = '1'; pill.style.width = `${on.offsetWidth}px`; pill.style.transform = `translateX(${on.offsetLeft}px)`;
}
let sheet = null, sheetBackdrop = null, sheetLastFocus = null, sheetOrigin = null;
const sheetOpen = () => document.body.classList.contains('sheet-open');
function buildSheet() {
  const grid = h('div.sheet-grid', SHEET_ITEMS.map((it, i) => h(it.href ? 'a' : 'button', {
    class: 'sheet-tile', href: it.href || undefined, 'data-dock': it.key, style: { '--i': i },
    onclick: closeSheet,
  }, h('span.tile-ico', { html: icon(it.icon) }), h('span.tile-lbl', it.label))));
  sheet = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'More places', 'aria-hidden': 'true' },
    h('div.sheet-grab', { 'aria-hidden': 'true' }, h('i')),
    h('div.sheet-head',h('b.sheet-title','More'),
      h('button.icon-btn',{'data-dock':'theme','aria-label':'Switch theme',onclick:e=>toggleTheme(e.currentTarget),html:icon('moon')}),
      h('a.icon-btn',{href:'#/settings','data-dock':'settings','aria-label':'Settings',onclick:closeSheet,html:icon('settings')}),
      h('button.icon-btn',{'aria-label':'Close',onclick:closeSheet,html:icon('x')})),
    h('div.sheet-find',
      h('button',{'data-dock':'search',onclick:()=>{closeSheet();openPalette()}},h('i',{html:icon('search')}),'Search Scripture'),
      h('button',{'data-dock':'passage',onclick:()=>{closeSheet();choosePassage()}},h('i',{html:icon('book')}),'Go to verse')),
    grid);
  sheetBackdrop = h('div.sheet-backdrop', { 'aria-hidden': 'true', onclick: closeSheet });
  document.body.append(sheetBackdrop, sheet);
  swipeSheet(sheet.querySelector('.sheet-grab'),sheet,closeSheet);

}
function toggleSheet(btn) { if (sheetOpen()) closeSheet(); else openSheet(btn); }
function openSheet(btn) {
  if (sheetOpen()) return;
  sheetLastFocus = document.activeElement; sheetOrigin = btn || null;
  sheetOrigin?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('sheet-open');
  sheet?.setAttribute('aria-hidden', 'false');
  sheetBackdrop?.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {if(sheetOpen())sheet?.querySelector('.sheet-find button')?.focus({ preventScroll: true });});
}
function closeSheet() {
  if (!sheetOpen()) return;
  document.body.classList.remove('sheet-open');
  sheet?.setAttribute('aria-hidden', 'true');
  sheetBackdrop?.setAttribute('aria-hidden', 'true');
  sheetOrigin?.setAttribute('aria-expanded', 'false'); sheetOrigin = null;
  if (sheetLastFocus?.isConnected) sheetLastFocus.focus({ preventScroll: true });
  sheetLastFocus = null;
}

// ---------------------------------------------------------------- back
// Installed on a phone's home screen there is no browser Back button, so the app carries its own.
// Each history entry is numbered as it is first shown; `depth` is how far this visit is from where it began.
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
document.documentElement.classList.toggle('standalone', STANDALONE);
let depth = 0, tracked = false;
let stale = false;                    // a newer version has taken over; see “updates” below
function trackEntry() {
  const i = history.state?.i;
  const known=Number.isSafeInteger(i)&&i>=0;
  depth=known?i:tracked?depth+1:0;
  trackVisit(depth,known);
  tracked = true;
}
/** Where "up" leads from a page, for when there is nothing behind it to go back to. */
function parentOf(path) {
  if(path.startsWith('/listen/sets/'))return '#/listen/sets';
  if(path==='/listen/sets')return '#/listen';
  if(/^\/together\//.test(path))return '#/together';
  if(path==='/together')return '#/listen';
  if(path.startsWith('/gallery')||path.startsWith('/guides'))return '#/library';
  if (/^\/learn\/[^/]+\/[^/]+/.test(path)) return `#${path.replace(/\/[^/]+\/?$/, '')}`;
  for (const [re, to] of [[/^\/(practice\/.|cards)/, '#/practice'], [/^\/learn\/./, '#/learn'], [/^\/library\/./, '#/library'], [/^\/notes\/./, '#/notes'], [/^\/plans\/./, '#/plans'], [/^\/(word\/|words\/)/, '#/words'], [/^\/(words|search|context)\b/, '#/read']]) if (re.test(path)) return to;
  return '#/';
}
document.addEventListener('emmaus:up',()=>{
  const parent=parentOf(parseHash().path);
  if(parent!==location.hash)location.hash=parent;
});

const restoreTools = trackToolbars(settings, modalOpen);

// ---------------------------------------------------------------- router
let current = null;   // { route, mod, instance }
let navToken = 0;

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  return { path: path || '/', query: new URLSearchParams(qs), raw };
}

async function navigate() {
  const { path, query, raw } = parseHash();
  const token = ++navToken;
  const priorDepth=depth,historyVisit=typeof history.state?.i==='number';
  if(!departure||departure.visit!==current||departure.depth!==priorDepth||performance.now()-departure.at>1500)saveReturn(view,current,priorDepth);
  departure=null;
  trackEntry(); labelVisit();
  try { localStorage.setItem('emmaus:last', JSON.stringify({ hash: location.hash, t: Date.now() })); } catch { /* private mode */ }
  const route = ROUTES.find((r) => r.re.test(path));
  if (!route) { history.replaceState(history.state, '', '#/'); return navigate(); }
  closeSheet();                                                                        // leaving through a sheet tile puts the sheet away
  if (stale && current && current.route !== route) { location.reload(); return; }      // a new version is waiting: open the next screen on it
  if(current&&current.route!==route)current.instance?.beforeLeave?.();
  const params = route.re.exec(path).slice(1);
  const ctx = { params, query, path, raw };
  const backPlace=getReturn(ctx,depth,historyVisit);
  if(backPlace?.reading)ctx.readerReturn=backPlace.reading;
  if(backPlace?.stage)ctx.stageReturn=backPlace.stage;
  const bar = $('.route-bar'); bar?.classList.add('on');
  restoreTools();
  let loaded = false;
  try {
    const mod = await route.load();
    loaded = true;
    if (token !== navToken) return;
    // same view can update in place (reader chapter changes keep their panel and animate themselves)
    if (current && current.mod === mod && current.instance?.update) {
      const updating=current;
      await updating.instance.update(ctx);
      if(token!==navToken||updating!==current)return;
      current.path=path;
      if(!backPlace?.reading)resumeReturn(view,backPlace);
      labelVisit(current.instance.title);
      setActiveNav(route.nav); document.title = titleOf(current.instance);
      return;
    }
    const instance = await mod.default(ctx);
    if (token !== navToken) { instance?.destroy?.(); return; }
    const old = current;
    // Commit the new view before the animation plays: a navigation that arrives mid-transition
    // must see this view as current, not the one being animated out, or it takes the in-place
    // update path against a detached instance and the screen never changes.
    if(old)routeDirection(old.route.nav,route.nav,depth<priorDepth,old.instance.el,instance.el);
    current = { route, mod, instance, path };
    await viewTransition(() => {
      endReveals();old?.instance?.destroy?.();
      view.replaceChildren(instance.el);
      if(!restoreStudyEdition(view,location.hash)&&!resumeReturn(view,backPlace))window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      labelVisit(instance.title);setActiveNav(route.nav);
    }, !!old&&!STANDALONE);
    if (token !== navToken) return;   // a newer view took over while the animation was playing
    document.title = titleOf(instance);
    instance.mounted?.();
    reveal(view); hydrateWords(view); arrive(view);
    if (!document.startViewTransition||STANDALONE) view.firstElementChild?.classList.add('view-enter');
  } catch (e) {
    console.error(e);
    if (token !== navToken) return;
    // a screen that will not load right after an update is nearly always old and new files meeting: start clean, once
    if ((!loaded || e instanceof SyntaxError) && navigator.serviceWorker?.controller && retryOnce()) { location.reload(); return; }
    current?.instance?.destroy?.(); current = null;
    view.replaceChildren(h('div.wrap', errorBox(e, () => navigate())));
  } finally {
    if (token === navToken) bar?.classList.remove('on');
  }
}
const titleOf = (inst) => (inst?.title ? `${inst.title} · ${CONFIG.name}` : `${CONFIG.name} — Bible study that opens the Scriptures`);

// ---------------------------------------------------------------- keyboard
addEventListener('keydown', (e) => {
  if(document.querySelector('dialog[open]'))return;
  const typing = document.activeElement?.matches('input:not(.rail-input),textarea,select') || document.activeElement?.isContentEditable;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();if(!modalOpen()){closeSheet();openPalette()}return;
  }
  if(sheetOpen()){
    if(e.key==='Escape'){e.preventDefault();closeSheet()}
    else containKeys(sheet,e);
    return;
  }
  if (typing || e.metaKey || e.ctrlKey || e.altKey || modalOpen()) return;
  if (e.key === '?') { e.preventDefault(); openShortcuts(); }
  else if (e.key === '/') { e.preventDefault(); openPalette(); }
  else current?.instance?.key?.(e);
});

// ---------------------------------------------------------------- boot
function choosePassage(){
  const currentBook=view.querySelector('.reader .passage-btn');
  if(currentBook)currentBook.click();else openPicker();
}
function tapAgain(e){
  if(e.button!==0||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
  const link=e.target.closest('a.on[aria-current="page"]');
  if(!link)return;
  if((link.dataset.dock||link.dataset.nav)==='read'&&view.querySelector('.reader .passage-btn')){
    e.preventDefault();choosePassage();
  }else if(link.hash===(location.hash||'#/')){
    e.preventDefault();restoreTools();
    window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
  }
}
buildShell();
attachTextSelection();
applyMotionPreference();
setupExperience();
setupReturnPlaces();
// WebKit may already have reset the vertical position by the time it
// delivers hashchange. Snapshot the departing view before traversal.
let departure=null;
function rememberDeparture(){
  if(!current)return;
  saveReturn(view,current,depth);
  departure={visit:current,depth,at:performance.now()};
}
document.addEventListener('emmaus:leaving',rememberDeparture);
addEventListener('popstate',()=>{
  if(!departure&&current&&typeof history.state?.i==='number'&&history.state.i!==depth)rememberDeparture();
});
addEventListener('pagehide',rememberDeparture);
addEventListener('pageshow',()=>{departure=null});
if(STANDALONE)installedTravel();
for(const nav of $$('.tabbar,.nav-links'))nav.addEventListener('click',tapAgain);
matchMedia('(min-width:861px)').addEventListener?.('change',e=>{if(e.matches)closeSheet()});
initPopovers();
subscribe('storage-failed',()=>toast('Changes could not be saved. Save a backup in Settings before closing.','alert'));
subscribe('settings', (key) => { if (key === 'theme') applyTheme(); if (key === 'accent') applyAccent(); if (key === 'reduceMotion') applyMotionPreference(); });
addEventListener('hashchange', navigate);
// Changes to the mobile address bar and software keyboard only affect height.
let navWidth=innerWidth,navFrame=0;
addEventListener('resize',()=>{
  if(navWidth===innerWidth||navFrame)return;
  navFrame=requestAnimationFrame(()=>{
    navFrame=0;navWidth=innerWidth;setActiveNav(current?.route?.nav||'');
  });
},{passive:true});
document.fonts?.ready.then(() => setActiveNav(current?.route?.nav || ''));
// The home-screen app always launches at its start page, and a phone drops it from memory quickly:
// pick up where the reader was if they were here in the last half hour.
if (STANDALONE && !location.hash.replace(/^#\/?$/, '')) {
  try {
    const last = JSON.parse(localStorage.getItem('emmaus:last') || 'null');
    if (last?.hash && last.hash.length > 2 && Date.now() - last.t < 30 * 60e3) history.replaceState(history.state, '', last.hash);
  } catch { /* ignore */ }
}
subscribe('progress-updated',()=>{
  const {path}=parseHash();
  if(current&&/^(?:\/|\/(?:learn|listen|plans|practice|library|notes)\/?)$/.test(path)&&
      window.scrollY<35&&!document.querySelector('dialog[open],.listening,.modal,.sheet.open')&&
      !document.activeElement?.matches('input,textarea,[contenteditable]'))void navigate();
});
navigate();
startProgress();
artStatus();
// keep what is saved here from being cleared when the device runs low on space
if (STANDALONE) { try { navigator.storage?.persist?.(); } catch { /* optional */ } }

// ---------------------------------------------------------------- updates
// When a new version takes over while this page still runs the old one, files from the two must never be mixed.
// So start again on the new version: at once if the reader is not in the middle of anything, otherwise at the next
// change of screen or when the app goes to the background. Nothing is lost: notes save as they are typed.
function midTask() { return !!$('.listening, .modal') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''); }
function freshen() { if (stale) return; stale = true; if (!midTask() && once('emmaus:fresh')) location.reload(); }
/** True at most once a minute per key, so an automatic reload can never turn into a loop. */
function once(key) {
  try { if (Date.now() - (+sessionStorage.getItem(key) || 0) < 60e3) return false; sessionStorage.setItem(key, String(Date.now())); return true; } catch { return false; }
}
const retryOnce = () => once('emmaus:retry');
document.addEventListener('visibilitychange', () => { if (stale && document.hidden) location.reload(); });

// The first open tab starts loading before the service worker can see it.
// Give the new worker the first passage and visible paintings from the
// browser's HTTP cache without downloading a whole book of illustrations.
if('serviceWorker' in navigator&&!navigator.serviceWorker.controller){
  navigator.serviceWorker.addEventListener('controllerchange',async()=>{
    if(!navigator.serviceWorker.controller||!navigator.onLine)return;
    const base=new URL('./',location.href).href;
    const urls=new Set();
    const remember=url=>{
      if(!url||!url.startsWith(base))return;
      const path=url.slice(base.length);
      if(/^(assets\/art\/[a-z0-9/_-]+\.webp|data\/(text|orig|forms|lex|xref)\/[a-z0-9/_-]+\.json)$/i.test(path))urls.add(url);
    };
    for(const img of document.images){
      if(img.complete&&img.naturalWidth)remember(img.currentSrc);
    }
    const requests=performance.getEntriesByType('resource').reverse();
    for(const request of requests)if(request.initiatorType==='fetch')remember(request.name);
    const queue=[...urls].slice(0,22);
    const fill=async()=>{
      while(queue.length){
        const url=queue.shift();
        try{const r=await fetch(url,{cache:'force-cache',credentials:'same-origin'});await r.arrayBuffer()}catch{}
      }
    };
    await Promise.all([fill(),fill()]);
  },{once:true});
}

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  const updating = !!navigator.serviceWorker.controller;           // false on a first visit, where there is nothing old to mix
  // In a private hosted library, offline storage is a user's explicit choice.
  if(!document.documentElement.hasAttribute('data-source')&&(!CONFIG.online||updating))addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) freshen(); });
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type !== 'emmaus-update') return;
    e.source?.postMessage({ type: 'emmaus-ack' });
    freshen();
  });
}

// ---------------------------------------------------------------- install hint
// A one-time nudge to put Emmaus on the home screen, where it runs full screen and keeps its data.
function installHint(prompt) {
  if (STANDALONE || $('.install-hint')) return;
  if ($('.menu, .modal, .player')) { setTimeout(() => installHint(prompt), 8000); return; }      // never on top of something the reader is using
  try { if (localStorage.getItem('emmaus:install-hint')) return; } catch { return; }
  const close = () => { try { localStorage.setItem('emmaus:install-hint', '1'); } catch { /* ignore */ } box.classList.remove('in'); setTimeout(() => box.remove(), 400); };
  const box = h('div.install-hint', { role: 'note' },
    h('span.ih-icon', { html: LOGO }),
    h('div', h('b', 'Put Emmaus on your home screen'),
      prompt ? h('small', 'It opens full screen and works offline.') : h('small', 'Tap ', h('span.ih-share', { html: icon('share') }), ' Share, then “Add to Home Screen”.')),
    prompt ? h('button.btn.btn-gold.btn-sm', { onclick: async () => { close(); try { await prompt.prompt(); } catch { /* dismissed */ } } }, 'Install') : null,
    h('button.icon-btn', { 'aria-label': 'Dismiss', onclick: close, html: icon('x') }));
  document.body.append(box);
  requestAnimationFrame(() => box.classList.add('in'));
  // A nudge should never sit on top of the app: retire it on its own, and the moment the reader navigates.
  const auto = setTimeout(close, 14000);
  addEventListener('hashchange', () => { clearTimeout(auto); close(); }, { once: true });
}
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (IOS && !STANDALONE && /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|Android|Chrome\//.test(navigator.userAgent)) setTimeout(() => installHint(null), 6000);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); setTimeout(() => installHint(e), 6000); });

// Views call this after they add content later (lazy sections, pagination).
export function refresh(root = view) { reveal(root); hydrateWords(root); }
