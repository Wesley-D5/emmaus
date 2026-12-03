// The cross-reference arc map: every chapter of the Bible along a line, with an arc for each
// pair of chapters that reference one another. Drawn progressively on a canvas.
import { BOOKS, SECTIONS, CHAPTERS, chapIndex } from './ref.js';
import { loadArcs } from './bible.js';
import { reduced } from './motion.js';

const N = CHAPTERS.length;
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * Mount the arc map on a canvas.
 * opts: { onHover(bookIndex|null, chapter|null), onPick(bookIndex, chapter), compact }
 * Returns { ready, focusBook(b|null), destroy }
 */
export function createArcMap(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, base = 0, dpr = 1, arcs = null, cache = null, alive = true, raf = 0, focus = null, light = false;
  const x = (ci) => 14 + ((ci + 0.5) / N) * (W - 28);
  const hueFor = (a, b) => 42 + ((b - a) / N) * 230;          // short = gold … long = violet/blue

  function size() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return false;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; base = H - (opts.compact ? 18 : 46);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    return true;
  }
  function prep(c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineWidth = 1; c.lineCap = 'round'; }

  function strokeArcs(c, from, to, filter, boost = 1) {
    // bucket by hue + strength so we stroke a few hundred paths instead of tens of thousands
    const buckets = new Map();
    const maxR = (W - 28) / 2, ry = (base - 10) / maxR;
    for (let i = from; i < to; i += 3) {
      const a = arcs[i], b = arcs[i + 1], w = arcs[i + 2];
      if (filter && !filter(a, b)) continue;
      const hb = Math.round(hueFor(a, b) / 10) * 10;
      const sb = w >= 30 ? 3 : w >= 10 ? 2 : w >= 4 ? 1 : 0;
      const k = hb * 10 + sb;
      let p = buckets.get(k);
      if (!p) buckets.set(k, (p = { path: new Path2D(), hue: hb, s: sb }));
      const x1 = x(a), x2 = x(b), r = (x2 - x1) / 2;
      p.path.moveTo(x1, base);
      p.path.ellipse(x1 + r, base, r, Math.max(1.5, r * ry), 0, Math.PI, 0);
    }
    c.globalCompositeOperation = light ? 'multiply' : 'lighter';
    for (const p of buckets.values()) {
      // short arcs pile up along the baseline and narrow screens crowd everything, so both get less ink
      const alpha = [0.035, 0.07, 0.15, 0.34][p.s] * boost * Math.min(1, Math.max(0.42, W / 1000)) * (0.34 + 0.66 * Math.min(1, (p.hue - 40) / 140));
      c.strokeStyle = light ? `hsla(${p.hue}, 78%, 38%, ${Math.min(1, alpha * 1.5)})` : `hsla(${p.hue}, 90%, 62%, ${Math.min(1, alpha)})`;
      c.lineWidth = p.s === 3 ? 1.3 : 1;
      c.stroke(p.path);
    }
    c.globalCompositeOperation = 'source-over';
  }

  function drawAxis(c) {
    // chapter bars below the baseline, coloured by section
    const bw = Math.max(0.6, (W - 28) / N - 0.25);
    for (let i = 0; i < N; i++) {
      const ch = CHAPTERS[i];
      c.fillStyle = css(`--c-${SECTIONS[BOOKS[ch.b].sec].color}`) || '#ecbb4f';
      c.globalAlpha = focus == null || focus === ch.b ? 0.9 : 0.25;
      const bh = opts.compact ? 3 + (ch.n / 176) * 10 : 4 + (ch.n / 176) * 30;
      c.fillRect(x(i) - bw / 2, base + 3, bw, bh);
    }
    c.globalAlpha = 1;
  }

  function paint() {
    if (!cache) return;
    prep(ctx);
    ctx.clearRect(0, 0, W, H);
    if (focus == null) {
      ctx.drawImage(cache, 0, 0, W, H);
    } else {
      ctx.globalAlpha = light ? 0.2 : 0.16; ctx.drawImage(cache, 0, 0, W, H); ctx.globalAlpha = 1;
      const lo = chapIndex(focus, 1), hi = lo + BOOKS[focus].v.length - 1;
      strokeArcs(ctx, 0, arcs.length, (a, b) => (a >= lo && a <= hi) || (b >= lo && b <= hi), 2.6);
    }
    drawAxis(ctx);
  }

  function build(animated) {
    cache = document.createElement('canvas'); cache.width = canvas.width; cache.height = canvas.height;
    const cc = cache.getContext('2d'); prep(cc);
    light = document.documentElement.dataset.theme === 'light';
    cancelAnimationFrame(raf);
    if (!animated || reduced()) { strokeArcs(cc, 0, arcs.length); paint(); return; }
    // weakest links first so the strong ones land on top; ~1.4 seconds in total
    const total = arcs.length; let done = total;
    const step = Math.ceil(total / 3 / 80) * 3;
    const tick = () => {
      if (!alive) return;
      const from = Math.max(0, done - step);
      strokeArcs(cc, from, done); done = from;
      paint();
      if (done > 0) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  function bookAt(e) {
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left;
    const ci = Math.round(((px - 14) / (W - 28)) * N - 0.5);
    if (ci < 0 || ci >= N) return null;
    return CHAPTERS[ci];
  }
  const onMove = (e) => {
    const ch = bookAt(e);
    const b = ch ? ch.b : null;
    opts.onHover?.(b, ch ? ch.c : null, e);
    if (b !== focus) { focus = b; paint(); }
  };
  const onLeave = () => { opts.onHover?.(null, null); if (focus != null) { focus = null; paint(); } };
  const onClick = (e) => { const ch = bookAt(e); if (ch) opts.onPick?.(ch.b, ch.c); };
  if (opts.onHover || opts.onPick) {
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
  }

  let first = true;
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (arcs && size()) { build(first); first = false; } }) : null;
  const themeObs = new MutationObserver(() => { if (arcs) build(false); });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const ready = loadArcs().then((data) => {
    if (!alive) return;
    arcs = data;
    if (size()) { build(true); first = false; }
    ro?.observe(canvas);
  });

  return {
    ready,
    focusBook(b) { if (b !== focus) { focus = b; paint(); } },
    destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); themeObs.disconnect(); },
  };
}
