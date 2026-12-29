// Motion helpers. Everything here degrades to an instant, static result when the
// visitor prefers reduced motion (system setting or the in-app switch).
import { settings } from './store.js';

const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => settings.reduceMotion || mq.matches;
export function applyMotionPreference() { document.documentElement.classList.toggle('reduce-motion', !!settings.reduceMotion); }

// ---- reveal on scroll -------------------------------------------------------
let io = null;
// Drop old route nodes, including items far below the fold that never
// entered the viewport. Incremental lesson reveals keep their observer.
export function endReveals(){io?.disconnect();io=null}
export function reveal(root = document) {
  const els = root.querySelectorAll('[data-reveal]:not(.in), .split-target:not(.in)');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  io ||= new IntersectionObserver((entries,observer) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
  els.forEach((el) => io.observe(el));
}

/** Run fn once when el scrolls into view. */
export function onVisible(el, fn, { threshold = 0.25 } = {}) {
  if (!('IntersectionObserver' in window)) { fn(); return () => {}; }
  const o = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold });
  o.observe(el);
  return () => o.disconnect();
}

/** Split an element's text into words that rise into place. */
export function splitWords(el, delay = 0) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  el.classList.add('split-target');
  words.forEach((w, i) => {
    const outer = document.createElement('span'); outer.className = 'split-word';
    const inner = document.createElement('span'); inner.textContent = w;
    inner.style.setProperty('--w', i); inner.style.setProperty('--d', `${delay}ms`);
    outer.append(inner); el.append(outer, ' ');
  });
  return el;
}

export function animate(el, keyframes, opts) {
  if (!el || !el.animate) return null;
  const o = typeof opts === 'number' ? { duration: opts } : { ...opts };
  if (reduced()) { o.duration=1;o.delay=0;o.iterations=1; }
  o.easing ||= 'cubic-bezier(.16,1,.3,1)'; o.fill ||= 'both';
  return el.animate(keyframes, o);
}
export function stagger(els, keyframes, opts = {}, gap = 40) {
  [...els].forEach((el, i) => animate(el, keyframes, { ...opts, delay: (opts.delay || 0) + Math.min(i, 40) * gap }));
}

export function countUp(el, to, { dur = 1500, format = (n) => Math.round(n).toLocaleString('en-US') } = {}) {
  if (reduced()) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    if(!el.isConnected||reduced()){el.textContent=format(to);return}
    const e = 1 - Math.pow(1 - p, 4);
    el.textContent = format(to * e);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Pointer-driven 3D tilt with a glare that follows the cursor. Element needs class "tilt". */
export function tilt(el, max = 6) {
  if (reduced() || window.matchMedia('(hover: none)').matches) return;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * 2 * max}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 2 * max}deg`);
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--glare', '1');
  });
  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--glare', '0');
  });
}

/** Swap page content inside a view transition when the browser supports it. */
export function viewTransition(update,animate=true) {
  if (animate && !document.hidden && document.startViewTransition && !reduced()) {
    try {
      const vt = document.startViewTransition(update);
      vt.ready.catch(() => {}); // skipped in a background tab
      const events = ['pointerdown', 'wheel', 'keydown', 'touchstart'];
      const skip = () => vt.skipTransition?.();
      const clear = () => events.forEach(name => removeEventListener(name, skip, true));
      events.forEach(name => addEventListener(name, skip, { passive: true, capture: true }));
      vt.finished.then(clear, clear);
      // Mount the new page as soon as it is in the DOM. A reader who starts
      // scrolling or selects a lesson during the fade should never lose a tap.
      return vt.updateCallbackDone || vt.finished;
    } catch { /* fall through */ }
  }
  return Promise.resolve(update());
}

// ---- celebration particles --------------------------------------------------
let fx = null;
function fxCanvas() {
  if (fx) return fx;
  const c = document.createElement('canvas'); c.className = 'fx-canvas';
  document.body.append(c);
  const ctx = c.getContext('2d');
  c.setAttribute('aria-hidden','true');
  function size(){
    // A burst only needs a short-lived surface, even on an ultrawide.
    const d=Math.min(2,devicePixelRatio||1,Math.sqrt(4200000/Math.max(1,innerWidth*innerHeight)));
    c.width=Math.ceil(innerWidth*d);c.height=Math.ceil(innerHeight*d);
    c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';
    ctx.setTransform(d,0,0,d,0,0);
  }
  size();addEventListener('resize',size);
  fx = { c, ctx, parts: [], running:false, release(){
    removeEventListener('resize',size);c.remove();c.width=c.height=1;fx=null;
  }};
  return fx;
}
/** Burst of light particles from a point (viewport coordinates). */
export function burst(x, y, { count = 70, colors = ['#f9df9b', '#ecbb4f', '#ffffff', '#f08454'], power = 1 } = {}) {
  if (reduced()) return;
  const f = fxCanvas();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = (2 + Math.random() * 9) * power;
    f.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3 * power, r: 1.5 + Math.random() * 3.5, life: 1, decay: 0.008 + Math.random() * 0.014, color: colors[i % colors.length], spin: Math.random() * 6, star: Math.random() < 0.35 });
  }
  if (f.running) return;
  f.running = true;
  let previous=performance.now();
  const step = now => {
    const { ctx, parts } = f;
    if(reduced()||document.hidden||now-previous>600)return f.release();
    // Integrate in units of a 60 Hz frame. Gravity, drag and lifespan
    // stay consistent on standard and high-refresh displays.
    const dt=Math.max(0,Math.min(3,(now-previous)*.06)),drag=.975**dt;
    previous=now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vx*=drag;p.vy=p.vy*drag+6.4*(1-drag);
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=p.decay*dt;p.spin+=.2*dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.star) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin);
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.moveTo(0, 0); ctx.quadraticCurveTo(p.r * 0.4, p.r * 0.4, 0, p.r * 2.4); ctx.quadraticCurveTo(-p.r * 0.4, p.r * 0.4, 0, 0); }
        ctx.fill(); ctx.restore();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if(parts.length)requestAnimationFrame(step);else f.release();
  };
  requestAnimationFrame(step);
}
export function burstFrom(el, opts) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, opts);
}

/** Call fn(progress 0..1) as the window scrolls through el. Returns a cleanup function. */
export function scrollProgress(el, fn) {
  let ticking = false;
  const run = () => {
    ticking = false;
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    fn(total <= 0 ? (r.top < 0 ? 1 : 0) : Math.min(1, Math.max(0, -r.top / total)));
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  run();
  return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
}
