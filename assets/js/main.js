// Emmaus — application shell and router.
import CONFIG from '../../config.js';
import { h, $, $$ } from './lib/dom.js';
import { icon, LOGO } from './lib/icons.js';
import { settings, setSetting, subscribe } from './lib/store.js';
import { reveal, viewTransition, applyMotionPreference, reduced } from './lib/motion.js';
import { initPopovers, openPalette, hydrateWords, modalOpen, errorBox } from './lib/ui.js';

const view = $('#view');
const app = $('#app');

// ---------------------------------------------------------------- routes
const ROUTES = [
  { re: /^\/?$/, nav: 'home', load: () => import('./views/home.js') },
  { re: /^\/read(?:\/([a-z0-9]+))?(?:\/(\d+))?(?:\/(\d+)(?:-(\d+))?)?\/?$/, nav: 'read', load: () => import('./views/reader.js') },
  { re: /^\/search\/?$/, nav: 'read', load: () => import('./views/search.js') },
  { re: /^\/word\/([HG]\d+[A-Za-z]?)\/?$/, nav: 'read', load: () => import('./views/word.js') },
  { re: /^\/library(?:\/([a-z0-9]+))?\/?$/, nav: 'library', load: () => import('./views/library.js') },
  { re: /^\/learn\/?$/, nav: 'learn', load: () => import('./views/learn.js') },
  { re: /^\/learn\/([a-z0-9-]+)\/?$/, nav: 'learn', load: () => import('./views/course.js') },
  { re: /^\/learn\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/, nav: 'learn', load: () => import('./views/lesson.js') },
  { re: /^\/explore(?:\/([a-z0-9]+))?(?:\/(\d+))?\/?$/, nav: 'explore', load: () => import('./views/explore.js') },
  { re: /^\/plans(?:\/([a-z0-9-]+))?\/?$/, nav: 'home', load: () => import('./views/plans.js') },
  { re: /^\/notes\/?$/, nav: 'home', load: () => import('./views/notes.js') },
  { re: /^\/(settings|about)\/?$/, nav: '', load: () => import('./views/settings.js') },
];
const NAV = [
  { key: 'home', label: 'Home', href: '#/', icon: 'home' },
  { key: 'read', label: 'Read', href: '#/read', icon: 'book' },
  { key: 'learn', label: 'Learn', href: '#/learn', icon: 'cap' },
  { key: 'library', label: 'Library', href: '#/library', icon: 'library' },
  { key: 'explore', label: 'Explore', href: '#/explore', icon: 'compass' },
];

// ---------------------------------------------------------------- theme
function resolvedTheme() {
  return settings.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : settings.theme;
}
function applyTheme() {
  const t = resolvedTheme();
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'light' ? '#f6f0e2' : '#08090f');
  const btn = $('#theme-btn');
  if (btn) btn.innerHTML = icon(t === 'light' ? 'moon' : 'sun');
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
    h('a.brand', { href: '#/', 'aria-label': `${CONFIG.name} home`, html: `${LOGO}<span>${CONFIG.name}</span>` }),
    links,
    h('div.nav-tools',
      h('button.kbd-btn', { 'aria-label': 'Search and commands', onclick: () => openPalette(), html: `${icon('search')}<span>Search</span><kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd>` }),
      h('button.icon-btn#theme-btn', { 'aria-label': 'Switch theme', onclick: (e) => toggleTheme(e.currentTarget) }),
      h('a.icon-btn', { href: '#/settings', 'aria-label': 'Settings', html: icon('settings') })));
  const tabbar = h('nav.tabbar', { 'aria-label': 'Sections' }, NAV.map((n) => h('a', { href: n.href, 'data-nav': n.key, html: `${icon(n.icon)}<span>${n.label}</span>` })));
  const bar = h('div.route-bar');
  app.prepend(nav);
  app.append(tabbar, bar);
  applyTheme();
}
function setActiveNav(key) {
  $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === key));
  const pill = $('.nav-pill'); const on = $(`.nav-links [data-nav="${key}"]`);
  if (!pill) return;
  if (!on) { pill.style.opacity = '0'; return; }
  pill.style.opacity = '1'; pill.style.width = `${on.offsetWidth}px`; pill.style.transform = `translateX(${on.offsetLeft}px)`;
}

// hide the top bar while reading down the page, bring it back on the way up
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - lastY) < 8) return;
  document.body.classList.toggle('nav-hidden', y > lastY && y > 260 && !modalOpen());
  lastY = y;
}, { passive: true });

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
  const route = ROUTES.find((r) => r.re.test(path));
  if (!route) { location.replace('#/'); return; }
  const params = route.re.exec(path).slice(1);
  const ctx = { params, query, path, raw };
  const bar = $('.route-bar'); bar?.classList.add('on');
  document.body.classList.remove('nav-hidden');
  try {
    const mod = await route.load();
    if (token !== navToken) return;
    // same view can update in place (reader chapter changes keep their panel and animate themselves)
    if (current && current.mod === mod && current.instance?.update) {
      await current.instance.update(ctx);
      setActiveNav(route.nav); document.title = titleOf(current.instance);
      return;
    }
    const instance = await mod.default(ctx);
    if (token !== navToken) { instance?.destroy?.(); return; }
    const old = current;
    await viewTransition(() => {
      old?.instance?.destroy?.();
      view.replaceChildren(instance.el);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      setActiveNav(route.nav);
    });
    current = { route, mod, instance };
    document.title = titleOf(instance);
    instance.mounted?.();
    reveal(view); hydrateWords(view);
    if (!document.startViewTransition) view.firstElementChild?.classList.add('view-enter');
  } catch (e) {
    console.error(e);
    if (token !== navToken) return;
    current?.instance?.destroy?.(); current = null;
    view.replaceChildren(h('div.wrap', errorBox(e, () => navigate())));
  } finally {
    if (token === navToken) bar?.classList.remove('on');
  }
}
const titleOf = (inst) => (inst?.title ? `${inst.title} · ${CONFIG.name}` : `${CONFIG.name} — Bible study that opens the Scriptures`);

// ---------------------------------------------------------------- keyboard
addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey || modalOpen()) return;
  if (e.key === '/') { e.preventDefault(); openPalette(); }
  else current?.instance?.key?.(e);
});

// ---------------------------------------------------------------- boot
buildShell();
applyMotionPreference();
initPopovers();
subscribe('settings', (key) => { if (key === 'theme') applyTheme(); if (key === 'reduceMotion') applyMotionPreference(); });
addEventListener('hashchange', navigate);
addEventListener('resize', () => setActiveNav(current?.route?.nav || ''));
document.fonts?.ready.then(() => setActiveNav(current?.route?.nav || ''));
navigate();

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// Views call this after they add content later (lazy sections, pagination).
export function refresh(root = view) { reveal(root); hydrateWords(root); }
