// Motion helpers. Everything here degrades to an instant, static result when the
// visitor prefers reduced motion (system setting or the in-app switch).
import { settings } from './store.js';

const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => settings.reduceMotion || mq.matches;
export function applyMotionPreference() { document.documentElement.classList.toggle('reduce-motion', !!settings.reduceMotion); }

// ---- reveal on scroll -------------------------------------------------------
let io = null;
export function reveal(root = document) {
  const els = root.querySelectorAll('[data-reveal]:not(.in), .split-target:not(.in)');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  io ||= new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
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
  if (reduced()) o.duration = 1;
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
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  fx = { c, ctx, parts: [], running: false };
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
  const step = () => {
    const { ctx, parts } = f;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.16; p.x += p.vx; p.y += p.vy; p.life -= p.decay; p.spin += 0.2;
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
    if (parts.length) requestAnimationFrame(step); else { f.running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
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
