// The cross-reference atlas: every chapter of the Bible on one line, an arc for every pair of chapters
// that reference one another. Zoom from the whole canon down to single chapters, pan, pinch, pick.
// Everything on the canvas (arcs, bars, labels, minimap) is drawn here so text never clips or overlaps.
import { BOOKS, SECTIONS, CHAPTERS, chapIndex } from './ref.js';
import { loadArcs } from './bible.js';
import { reduced } from './motion.js';

const N = CHAPTERS.length, NB = BOOKS.length;
const SEC_KEYS = Object.keys(SECTIONS);
const SEC_NAMES = {
  law: ['Torah'], history: ['History'], wisdom: ['Poetry & Wisdom', 'Poetry'], major: ['Major Prophets', 'Prophets', 'Major'],
  minor: ['The Twelve', 'Twelve'], gospels: ['Gospels'], acts: ['Acts'], paul: ["Paul's Letters", 'Paul'],
  general: ['General Letters', 'Letters'], apocalypse: ['Revelation', 'Rev'],
};
export const chB = new Uint8Array(N), chSec = new Uint8Array(N);
export const bLo = new Int32Array(NB), bHi = new Int32Array(NB);
CHAPTERS.forEach((ch, i) => { chB[i] = ch.b; chSec[i] = SEC_KEYS.indexOf(BOOKS[ch.b].sec); });
BOOKS.forEach((bk, b) => { bLo[b] = chapIndex(b, 1); bHi[b] = bLo[b] + bk.v.length - 1; });
export const OT_END = bLo[39];
const SEC_RUNS = [];
BOOKS.forEach((bk, b) => { const last = SEC_RUNS[SEC_RUNS.length - 1]; if (last && last.sec === bk.sec) last.hi = bHi[b]; else SEC_RUNS.push({ sec: bk.sec, lo: bLo[b], hi: bHi[b] }); });

const bookCode = (b) => BOOKS[b].code.replace(/^(\d)/, '$1 ');
export const chName = (ci) => { const ch = CHAPTERS[ci], bk = BOOKS[ch.b]; return bk.v.length === 1 ? bk.name : `${bk.id === 'psa' ? 'Psalm' : bk.name} ${ch.c}`; };
export const chShort = (ci) => { const ch = CHAPTERS[ci]; return BOOKS[ch.b].v.length === 1 ? bookCode(ch.b) : `${bookCode(ch.b)} ${ch.c}`; };

export const MODES = {
  all: () => true,
  cross: (a, z) => a < OT_END && z >= OT_END,
  ot: (a, z) => z < OT_END,
  nt: (a) => a >= OT_END,
};

// ---------------------------------------------------------------- data
let dataP = null;
/** Arcs as typed arrays plus an adjacency index. Arcs are sorted strongest first and always have a < z. */
export function loadAtlasData() {
  return (dataP ||= loadArcs().then((flat) => {
    const M = flat.length / 3;
    const A = new Uint16Array(M), Z = new Uint16Array(M), Wt = new Uint16Array(M);
    const chapW = new Float64Array(N), deg = new Int32Array(N);
    for (let i = 0; i < M; i++) {
      const a = flat[i * 3], z = flat[i * 3 + 1], w = flat[i * 3 + 2];
      A[i] = a; Z[i] = z; Wt[i] = w; chapW[a] += w; chapW[z] += w; deg[a]++; deg[z]++;
    }
    const start = new Int32Array(N + 1);
    for (let i = 0; i < N; i++) start[i + 1] = start[i] + deg[i];
    const fill = start.slice(0, N), list = new Int32Array(M * 2);
    for (let i = 0; i < M; i++) { list[fill[A[i]]++] = i; list[fill[Z[i]]++] = i; }
    let maxChapW = 1; for (let i = 0; i < N; i++) if (chapW[i] > maxChapW) maxChapW = chapW[i];
    return { M, A, Z, Wt, chapW, start, list, maxChapW };
  }).catch((e) => { dataP = null; throw e; }));
}
const limitOf = (D, minW) => { let lo = 0, hi = D.M; while (lo < hi) { const mid = (lo + hi) >> 1; if (D.Wt[mid] >= minW) lo = mid + 1; else hi = mid; } return lo; };

/** Chapters linked to one chapter, strongest first: { links: [[chapter, weight]], total } */
export function chapterLinks(D, ci, { mode = 'all', minW = 2 } = {}) {
  const ok = MODES[mode], lim = limitOf(D, minW), links = []; let total = 0;
  for (let j = D.start[ci]; j < D.start[ci + 1]; j++) {
    const i = D.list[j]; if (i >= lim) break;
    const a = D.A[i], z = D.Z[i]; if (!ok(a, z)) continue;
    links.push([a === ci ? z : a, D.Wt[i]]); total += D.Wt[i];
  }
  return { links, total };
}
/** How one book connects: partner books, weight per chapter, totals. */
export function bookLinks(D, b, { mode = 'all', minW = 2 } = {}) {
  const ok = MODES[mode], lim = limitOf(D, minW), lo = bLo[b], hi = bHi[b];
  const per = new Float64Array(NB), chap = new Float64Array(hi - lo + 1); let total = 0, inside = 0;
  for (let c = lo; c <= hi; c++) for (let j = D.start[c]; j < D.start[c + 1]; j++) {
    const i = D.list[j]; if (i >= lim) break;
    const a = D.A[i], z = D.Z[i]; if (!ok(a, z)) continue;
    const o = a === c ? z : a, w = D.Wt[i];
    chap[c - lo] += w;
    if (o >= lo && o <= hi) { if (o > c) inside += w; continue; }
    per[chB[o]] += w; total += w;
  }
  const partners = [...per.entries()].filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]);
  return { total, inside, partners, chap };
}
/** Chapter pairs between two books, strongest first: [[chapter in b1, chapter in b2, weight]] */
export function pairLinks(D, b1, b2, { mode = 'all', minW = 2 } = {}) {
  const ok = MODES[mode], lim = limitOf(D, minW), out = [];
  for (let c = bLo[b1]; c <= bHi[b1]; c++) for (let j = D.start[c]; j < D.start[c + 1]; j++) {
    const i = D.list[j]; if (i >= lim) break;
    const a = D.A[i], z = D.Z[i]; if (!ok(a, z)) continue;
    const o = a === c ? z : a;
    if (chB[o] === b2) out.push([c, o, D.Wt[i]]);
  }
  return out.sort((x, y) => y[2] - x[2]);
}

// ---------------------------------------------------------------- engine
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const MODE_ID = { all: 0, cross: 1, ot: 2, nt: 3 };
const RISE = 0.7;                           // arc height grows with distance^RISE, so zooming is a pure stretch
const RISE_GL = RISE.toFixed(3);

// The arcs are drawn by the graphics chip (WebGL 2): every arc is one instance of a thin ribbon that the vertex
// shader bends into a half-ellipse, so all 42,000 can be redrawn every frame while you pan and pinch. Only the part
// of an arc that is on screen gets vertices, which keeps close-ups smooth. Labels, bars and the minimap stay on the
// 2D canvas above. Without WebGL 2 the older 2D drawing below is used instead.
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aV;      // x: 0..1 along the arc, y: -1 or +1 across it
layout(location=1) in vec2 aAZ;     // the chapter at each end
layout(location=2) in vec4 aCol;    // colour and strength
layout(location=3) in vec2 aWD;     // x: line width in px, y: 0 grows from the left end, 1 from the right
uniform vec4 uView;                 // first chapter, chapters across, left padding, width of the line of chapters
uniform vec4 uGeom;                 // baseline y, tallest arc, canvas width, canvas height
uniform vec4 uOpt;                  // strength multiplier, extra width, how much of the arc is drawn (0..1), filter
uniform float uOtEnd;
uniform vec4 uFrag;
out vec4 vCol; out float vAcross; out float vHalf;
const float PI = 3.141592653589793;
void main() {
  float a = aAZ.x, z = aAZ.y, k = uView.w / uView.y;
  float lo = uView.x - 0.5, hi = uView.x + uView.y - 0.5;
  bool seen = (a >= lo && a <= hi) || (z >= lo && z <= hi);
  int mode = int(uOpt.w + 0.5);
  bool ok = mode == 0 || (mode == 1 && a < uOtEnd && z >= uOtEnd) || (mode == 2 && z < uOtEnd) || (mode == 3 && a >= uOtEnd);
  float x1 = uView.z + (a + 0.5 - uView.x) * k, x2 = uView.z + (z + 0.5 - uView.x) * k;
  float rx = max((x2 - x1) * 0.5, 0.0001), cx = x1 + rx;
  float ry = max(1.5, uGeom.y * pow(rx / (uView.w * 0.5), ${RISE_GL}));
  float t0 = acos(clamp((cx + 4.0) / rx, -1.0, 1.0));
  float t1 = acos(clamp((cx - uGeom.z - 4.0) / rx, -1.0, 1.0));
  if (aWD.y < 0.5) t1 = min(t1, PI * uOpt.z); else t0 = max(t0, PI * (1.0 - uOpt.z));
  if (!seen || !ok || t1 <= t0) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); return; }
  float t = mix(t0, t1, aV.x), sn = sin(t), cs = cos(t);
  vec2 p = vec2(cx - rx * cs, uGeom.x - ry * sn);
  vec2 n = normalize(vec2(ry * cs, rx * sn) + vec2(0.0, 1e-6));
  float halfW = 0.5 * (aWD.x + uOpt.y);
  float edge = halfW + 1.0 / uFrag.y;
  p += n * aV.y * edge;
  gl_Position = vec4(p.x / uGeom.z * 2.0 - 1.0, 1.0 - p.y / uGeom.w * 2.0, 0.0, 1.0);
  vCol = vec4(aCol.rgb, min(1.0, aCol.a * uOpt.x));
  vAcross = aV.y * edge; vHalf = halfW;
}`;
const FS = `#version 300 es
precision highp float;
in vec4 vCol; in float vAcross; in float vHalf;
uniform vec4 uFrag;                 // canvas height, device pixel ratio, how far the top fades out (0..1)
out vec4 o;
void main() {
  float a = vCol.a * clamp((vHalf - abs(vAcross)) * uFrag.y + 0.5, 0.0, 1.0);
  float y = uFrag.x - gl_FragCoord.y / uFrag.y;
  a *= mix(1.0, clamp(y / 44.0, 0.0, 1.0), uFrag.z);
  o = vec4(vCol.rgb * a, a);
}`;
function hsl(hDeg, sat, lit) {
  const f = (n) => { const k = (n + hDeg / 30) % 12; return lit - sat * Math.min(lit, 1 - lit) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const AL = [0.035, 0.07, 0.15, 0.34];      // base arc alpha by strength
const HA = [0.16, 0.3, 0.56, 0.95];        // highlighted arc alpha by strength
const HW = [1, 1.2, 1.6, 2.2];
const strength = (w) => (w >= 30 ? 3 : w >= 10 ? 2 : w >= 4 ? 1 : 0);

/**
 * opts: { onSelect(sel, pair), onHover(target), onView({ zoom, span, x0 }), onHint(kind), wheelZoom() }
 * A selection is { b } (a book) or { b, c } (a chapter).
 */
export function createAtlas(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let D = null, alive = true, raf = 0;
  let W = 0, H = 0, dpr = 1, padX = 16, top = 10, base = 0, barMax = 28, innerW = 1, maxH = 1, row1 = 0, row2 = 0, miniY = 0, small = false;
  const miniH = 14;
  const view = { x0: 0, span: N };
  let sel = null, pair = null, hover = null, hot = null;
  let mode = 'all', minW = 2, Mw = 0, gen = 0;
  let hl = null, hv = null, hlT0 = 0, dimA = 0, kfA = 0, axisAgain = false;
  let cache = null, pending = null, overview = null, strip = null;
  let lastMove = 0, fly = null, firstBuild = true, visCount = 0;
  let pal = null, light = false;
  const pointers = new Map(); let gesture = null, lastTap = null, inertia = 0, gs = null;
  const widths = new Map();
  // WebGL layer under the 2D canvas
  const glc = document.createElement('canvas'); glc.className = 'atlas-gl'; glc.setAttribute('aria-hidden', 'true');
  let G = null, palGen = 0, detail = 1, goodFrames = 0, wasMoving = false, lastFrameT = 0, introT0 = 0;
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  probe.canvas.width = probe.canvas.height = 1;
  const rgbOf = (css) => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = '#000'; probe.fillStyle = css; probe.fillRect(0, 0, 1, 1); const d = probe.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; };

  function initGL() {
    let gl = null;
    try { gl = glc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); } catch { /* no WebGL here */ }
    if (!gl) return null;
    try {
      const shader = (type, src) => { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
      const prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      const u = {}; for (const n of ['uView', 'uGeom', 'uOpt', 'uFrag', 'uOtEnd']) u[n] = gl.getUniformLocation(prog, n);
      const strip = gl.createBuffer();
      const slot = () => {
        const vao = gl.createVertexArray(), buf = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 8); gl.vertexAttribDivisor(2, 1);
        gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 32, 24); gl.vertexAttribDivisor(3, 1);
        gl.bindVertexArray(null);
        return { vao, buf, n: 0, src: null, neutral: null, gen: -1 };
      };
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
      return { gl, prog, u, strip, nv: 0, seg: 0, base: slot(), hl: slot(), hv: slot() };
    } catch (e) { console.warn('Atlas: drawing in 2D instead', e); return null; }
  }
  /** The ribbon every arc is an instance of: more segments on a wide screen, fewer on a phone. */
  function setSegments(n) {
    if (!G || G.seg === n) return;
    const data = new Float32Array((n + 1) * 4);
    for (let i = 0; i <= n; i++) { data[i * 4] = data[i * 4 + 2] = i / n; data[i * 4 + 1] = -1; data[i * 4 + 3] = 1; }
    G.gl.bindBuffer(G.gl.ARRAY_BUFFER, G.strip); G.gl.bufferData(G.gl.ARRAY_BUFFER, data, G.gl.STATIC_DRAW);
    G.seg = n; G.nv = (n + 1) * 2;
  }
  /** Every arc, strongest first, with the colour and strength the 2D drawing used. */
  function fillBase() {
    const data = new Float32Array(D.M * 8);
    for (let i = 0; i < D.M; i++) {
      const a = D.A[i], z = D.Z[i], st = strength(D.Wt[i]), hb = Math.round((42 + ((z - a) / N) * 230) / 10);
      const [r, g, b] = light ? hsl(hb * 10, 0.78, 0.38) : hsl(hb * 10, 0.9, 0.62), o = i * 8;
      data[o] = a; data[o + 1] = z; data[o + 2] = r; data[o + 3] = g; data[o + 4] = b;
      data[o + 5] = AL[st] * (0.34 + 0.66 * Math.min(1, (hb - 4) / 14)) * (light ? 1.5 : 1);
      data[o + 6] = st === 3 ? 1.35 : 1; data[o + 7] = 0;
    }
    G.gl.bindBuffer(G.gl.ARRAY_BUFFER, G.base.buf); G.gl.bufferData(G.gl.ARRAY_BUFFER, data, G.gl.STATIC_DRAW);
    G.base.n = D.M; G.base.gen = palGen;
  }
  /** The arcs of a selection (or of what the pointer is over), coloured by where they land. */
  function fillSet(slot, set, neutral) {
    const { idx, lo, hi } = set, data = new Float32Array(idx.length * 8), wide = idx.length < 400 ? 1.25 : 1;
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], a = D.A[i], z = D.Z[i], fromLeft = a >= lo && a <= hi, st = strength(D.Wt[i]), o = n * 8;
      const c = neutral ? pal.textRGB : pal.secRGB[chSec[fromLeft ? z : a]];
      data[o] = a; data[o + 1] = z; data[o + 2] = c[0]; data[o + 3] = c[1]; data[o + 4] = c[2];
      data[o + 5] = HA[st]; data[o + 6] = HW[st] * wide; data[o + 7] = fromLeft ? 0 : 1;
    }
    G.gl.bindBuffer(G.gl.ARRAY_BUFFER, slot.buf); G.gl.bufferData(G.gl.ARRAY_BUFFER, data, G.gl.DYNAMIC_DRAW);
    slot.n = idx.length; slot.src = set; slot.neutral = neutral; slot.gen = palGen;
  }
  function drawSet(slot, set, neutral, fade, grow) {
    if (!set.idx.length) return;
    if (slot.src !== set || slot.neutral !== neutral || slot.gen !== palGen) fillSet(slot, set, neutral);
    // a big selection piles hundreds of arcs on the same pixels, and here each one adds: thin the ink as the count grows
    const gl = G.gl, n = set.idx.length, kk = clamp(26 / Math.sqrt(n + 1), 0.16, 1.7) * fade * clamp(15 / Math.sqrt(n + 1), 0.14, 1) * (0.55 + 0.45 * clamp(innerW / 800, 0.3, 1));
    gl.uniform4f(G.u.uOpt, kk * (neutral ? 0.45 : 1) * (light ? 1.25 : 1), 0, grow, 0);
    gl.bindVertexArray(slot.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, G.nv, slot.n);
  }
  /** One frame of arcs. Returns true while more frames are wanted. */
  function drawGL(now, boost, baseAlpha, grow, zoomIn) {
    const gl = G.gl; let again = false;
    const moving = pointers.size > 0 || !!fly || !!inertia || now - lastMove < 140;
    // While things move, a slow device draws only its strongest arcs and gets the rest back the moment it stops.
    if (moving && wasMoving) {
      const dt = now - lastFrameT;
      if (dt > 24 && dt < 250) { detail = Math.max(0.1, detail * 0.8); goodFrames = 0; } else if (++goodFrames > 30 && detail < 1) { detail = Math.min(1, detail * 1.15); goodFrames = 0; }
    }
    wasMoving = moving; lastFrameT = now;
    let count = Mw;
    if (moving && detail < 1) { count = Math.min(Mw, Math.max(4000, Math.floor(Mw * detail))); again = true; }
    if (introT0 >= 0) {                                                 // the web draws itself in, strongest threads first
      if (!introT0) introT0 = now;
      const t = reduced() ? 1 : Math.min(1, (now - introT0) / 1100);
      if (t < 1) { count = Math.min(count, Math.ceil(Mw * t * t)); again = true; } else introT0 = -1;
    }
    if (G.base.gen !== palGen) fillBase();
    gl.viewport(0, 0, glc.width, glc.height);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.floor((H - base - 1) * dpr), glc.width, Math.ceil((base + 1) * dpr));
    if (light) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(G.prog);
    gl.uniform4f(G.u.uView, view.x0, view.span, padX, innerW);
    gl.uniform4f(G.u.uGeom, base, maxH, W, H);
    gl.uniform4f(G.u.uFrag, H, dpr, zoomIn, 0);
    gl.uniform1f(G.u.uOtEnd, OT_END);
    gl.uniform4f(G.u.uOpt, boost * density() * baseAlpha * ink(), boost > 2.5 ? 0.35 : 0, 1, MODE_ID[mode]);
    gl.bindVertexArray(G.base.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, G.nv, count);
    if (hl) drawSet(G.hl, hl, false, 1, grow);
    if (hv && !same(sel, hover)) drawSet(G.hv, hv, !!sel, sel ? 1 : 0.6, 1);
    gl.bindVertexArray(null);
    return again;
  }

  // ---- setup
  function palette() {
    const cs = getComputedStyle(document.documentElement), v = (n) => cs.getPropertyValue(n).trim();
    light = document.documentElement.dataset.theme === 'light';
    pal = { text: v('--text') || '#f1eadb', muted: v('--muted') || '#9f998b', faint: v('--faint') || '#6d695f', chip: v('--surface-3') || '#232843', bg: v('--surface') || '#131624',
      line: light ? 'rgba(70,48,12,.22)' : 'rgba(255,244,220,.16)', gold: v('--c-gold') || '#ecbb4f', font: v('--font-ui') || 'system-ui, sans-serif',
      sec: SEC_KEYS.map((k) => v(`--c-${SECTIONS[k].color}`) || '#ecbb4f') };
    pal.secRGB = pal.sec.map(rgbOf); pal.textRGB = rgbOf(pal.text); palGen++;
    widths.clear();
  }
  function measure() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    if (G && !glc.parentNode) canvas.before(glc);
    dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    small = W < 520; padX = small ? 10 : 16; barMax = small ? 20 : 28;
    base = H - (barMax + 58 + miniH); top = 10; maxH = Math.max(40, base - top); innerW = W - padX * 2;
    row1 = base + 3 + barMax + 14; row2 = row1 + 19; miniY = row2 + 15;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    glc.width = canvas.width; glc.height = canvas.height;
    setSegments(W < 620 ? 26 : 40);
    bump(); buildStrip(); clampView();
    return true;
  }
  const free = (c) => { if (c && c !== cache && c !== overview && c !== pending) { c.cv.width = 0; c.cv.height = 0; } };
  function bump() { gen++; const old = [cache, pending, overview]; cache = pending = overview = null; old.forEach(free); }
  const minSpan = () => Math.max(3, innerW / 110);
  function clampView() { view.span = clamp(view.span, Math.min(N, minSpan()), N); view.x0 = clamp(view.x0, 0, N - view.span); }
  const emitView = () => opts.onView?.({ x0: view.x0, span: view.span, zoom: N / view.span });
  const moved = () => { lastMove = performance.now(); emitView(); invalidate(); };
  const rangeOf = (t) => (t.c != null ? [chapIndex(t.b, t.c), chapIndex(t.b, t.c)] : [bLo[t.b], bHi[t.b]]);
  const same = (a, b) => (!a && !b) || (a && b && a.b === b.b && (a.c ?? null) === (b.c ?? null));

  function buildStrip() {
    if (!D) return;
    const w = Math.max(1, Math.round(innerW * dpr)), hh = Math.round(miniH * dpr);
    strip = strip || document.createElement('canvas'); strip.width = w; strip.height = hh;
    const c = strip.getContext('2d');
    for (let x = 0; x < w; x++) {
      const from = Math.floor((x / w) * N), to = Math.max(from + 1, Math.floor(((x + 1) / w) * N));
      let best = from; for (let i = from; i < to && i < N; i++) if (D.chapW[i] > D.chapW[best]) best = i;
      c.globalAlpha = 0.22 + 0.78 * Math.sqrt(D.chapW[best] / D.maxChapW);
      c.fillStyle = pal.sec[chSec[best]]; c.fillRect(x, 0, 1, hh);
    }
  }

  // ---- arcs
  function countVisible() {
    const ok = MODES[mode], loC = view.x0 - 0.5, hiC = view.x0 + view.span - 0.5, A = D.A, Z = D.Z; let n = 0;
    if (view.span >= N - 0.01 && mode === 'all') return Mw;
    for (let i = 0; i < Mw; i++) { const a = A[i], z = Z[i]; if (((a >= loC && a <= hiC) || (z >= loC && z <= hiC)) && ok(a, z)) n++; }
    return n;
  }
  const boostFor = (n) => clamp(Math.sqrt(42000 / Math.max(1, n)) * 0.95, 1, 6);
  const density = () => clamp(innerW / 1000, 0.42, 1);
  // Every GL arc adds its light (the 2D drawing merged each colour into one stroke), and on a narrow screen far more
  // of them share each pixel, so the whole web gets less ink there.
  const ink = () => { const far = clamp(innerW / 800, 0.36, 1), near = clamp(innerW / 520, 0.62, 1), t = clamp((N / view.span - 1) / 3, 0, 1); return (light ? 0.9 : 0.74) * (far + (near - far) * t); };

  function strokeBase(c, from, to, boost) {
    const ok = MODES[mode], A = D.A, Z = D.Z, Wt = D.Wt;
    const k = innerW / view.span, loC = view.x0 - 0.5, hiC = view.x0 + view.span - 0.5, half = innerW / 2, x0 = view.x0;
    const paths = new Array(120);
    for (let i = from; i < to; i++) {
      const a = A[i], z = Z[i];
      const aIn = a >= loC && a <= hiC, zIn = z >= loC && z <= hiC;
      if ((!aIn && !zIn) || !ok(a, z)) continue;
      const x1 = padX + (a + 0.5 - x0) * k, x2 = padX + (z + 0.5 - x0) * k;
      const rx = (x2 - x1) / 2, ry = Math.max(1.5, maxH * Math.pow(rx / half, RISE));
      const key = Math.round((42 + ((z - a) / N) * 230) / 10) * 4 + strength(Wt[i]);
      const p = paths[key] || (paths[key] = new Path2D());
      p.moveTo(x1, base); p.ellipse(x1 + rx, base, rx, ry, 0, Math.PI, 2 * Math.PI);
    }
    c.globalCompositeOperation = light ? 'multiply' : 'lighter';
    const dens = density();
    for (let s = 0; s < 4; s++) for (let hb = 4; hb < 30; hb++) {
      const p = paths[hb * 4 + s]; if (!p) continue;
      // short arcs pile up along the baseline, so they get less ink than the long ones
      const alpha = Math.min(1, AL[s] * boost * dens * (0.34 + 0.66 * Math.min(1, (hb - 4) / 14)) * (light ? 1.5 : 1));
      c.strokeStyle = light ? `hsla(${hb * 10}, 78%, 38%, ${alpha})` : `hsla(${hb * 10}, 90%, 62%, ${alpha})`;
      c.lineWidth = (s === 3 ? 1.35 : 1) + (boost > 2.5 ? 0.35 : 0);
      c.stroke(p);
    }
    c.globalCompositeOperation = 'source-over';
  }

  function collect(t, pb) {
    if (!t || !D) return null;
    const [lo, hi] = rangeOf(t), ok = MODES[mode], out = [];
    for (let c = lo; c <= hi; c++) for (let j = D.start[c]; j < D.start[c + 1]; j++) {
      const i = D.list[j]; if (i >= Mw) break;
      const a = D.A[i], z = D.Z[i]; if (!ok(a, z)) continue;
      const o = a === c ? z : a;
      if (o >= lo && o <= hi && o < c) continue;            // links inside a book are listed from both ends
      if (pb != null && chB[o] !== pb) continue;
      out.push(i);
    }
    out.sort((x, y) => y - x);                               // weakest first, so strong arcs land on top
    return { idx: Int32Array.from(out.length > 7000 ? out.slice(out.length - 7000) : out), lo, hi };
  }

  function strokeHL(set, grow, neutral, fade = 1) {
    const k = innerW / view.span, loC = view.x0 - 0.5, hiC = view.x0 + view.span - 0.5, half = innerW / 2;
    const paths = new Array(40), { idx, lo, hi } = set;
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], a = D.A[i], z = D.Z[i];
      const aIn = a >= loC && a <= hiC, zIn = z >= loC && z <= hiC;
      if (!aIn && !zIn) continue;
      const x1 = padX + (a + 0.5 - view.x0) * k, x2 = padX + (z + 0.5 - view.x0) * k;
      const rx = (x2 - x1) / 2, ry = Math.max(1.5, maxH * Math.pow(rx / half, RISE));
      const fromLeft = a >= lo && a <= hi;
      const key = (neutral ? 0 : chSec[fromLeft ? z : a]) * 4 + strength(D.Wt[i]);
      const p = paths[key] || (paths[key] = new Path2D());
      if (grow >= 1) { p.moveTo(x1, base); p.ellipse(x1 + rx, base, rx, ry, 0, Math.PI, 2 * Math.PI); }
      else if (fromLeft) { p.moveTo(x1, base); p.ellipse(x1 + rx, base, rx, ry, 0, Math.PI, Math.PI * (1 + grow)); }
      else { p.moveTo(x2, base); p.ellipse(x1 + rx, base, rx, ry, 0, 0, -Math.PI * grow, true); }
    }
    const kk = clamp(26 / Math.sqrt(idx.length + 1), 0.16, 1.7) * fade;
    ctx.globalCompositeOperation = light ? 'multiply' : 'lighter';
    for (let s = 0; s < 4; s++) for (let q = 0; q < 10; q++) {
      const p = paths[q * 4 + s]; if (!p) continue;
      ctx.strokeStyle = neutral ? pal.text : pal.sec[q];
      ctx.globalAlpha = Math.min(1, HA[s] * kk * (neutral ? 0.45 : 1) * (light ? 1.25 : 1));
      ctx.lineWidth = HW[s] * (idx.length < 400 ? 1.25 : 1);
      ctx.stroke(p);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  // ---- cache of the full web (too many arcs to redraw every frame until you zoom in)
  function startBuild(boost) {
    const old = pending; pending = null; free(old);
    const cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = Math.round((base + 2) * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round';
    pending = { cv, c, x0: view.x0, span: view.span, gen, i: Mw, boost, h: base + 2 };
  }
  function stepBuild() {
    const slow = firstBuild && !reduced();
    const chunk = slow ? Math.ceil(Mw / 64) : 1500;
    const from = Math.max(0, pending.i - chunk);
    strokeBase(pending.c, from, pending.i, pending.boost);
    pending.i = from;
    if (pending.i === 0) {
      const old = cache, done = pending; pending = null; cache = done; firstBuild = false;
      if (done.span >= N - 0.01) { const o = overview; overview = done; free(o); }
      free(old);
    }
  }
  function drawStretched(c) {
    const a = c.span / view.span, b = padX + ((c.x0 - view.x0) / view.span) * innerW - a * padX;
    const sy = Math.pow(a, RISE), covers = a >= 0.999 && b <= 0.5 && b + W * a >= W - 0.5;
    if (!covers && overview && overview !== c && overview.gen === gen) {
      const oa = N / view.span, ob = padX + ((0 - view.x0) / view.span) * innerW - oa * padX, oy = Math.pow(oa, RISE);
      ctx.drawImage(overview.cv, ob, base * (1 - oy), W * oa, overview.h * oy);
      const l = Math.max(0, b), r = Math.min(W, b + W * a), t = Math.max(0, base * (1 - sy));
      if (r > l) ctx.clearRect(l, t, r - l, base + 2 - t);
    }
    ctx.drawImage(c.cv, b, base * (1 - sy), W * a, c.h * sy);
  }

  // ---- text helpers
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  }
  function tw(text) { const key = ctx.font + text; let w = widths.get(key); if (w == null) widths.set(key, (w = ctx.measureText(text).width)); return w; }
  /** Draw the first name that fits the visible part of [x1, x2]; never clip. */
  function fit(x1, x2, names, y) {
    const a = Math.max(x1, padX), b = Math.min(x2, W - padX);
    if (b - a < 10) return false;
    for (const name of names) if (tw(name) + 5 <= b - a) { ctx.fillText(name, (a + b) / 2, y); return true; }
    return false;
  }

  function drawAxis() {
    const k = innerW / view.span, cx = (c) => padX + (c - view.x0) * k;
    const first = Math.max(0, Math.floor(view.x0) - 1), last = Math.min(N - 1, Math.ceil(view.x0 + view.span));
    const act = sel ? rangeOf(sel) : hover ? rangeOf(hover) : null;
    ctx.save(); ctx.beginPath(); ctx.rect(padX - 2, base, innerW + 4, H - base); ctx.clip();
    ctx.fillStyle = pal.line; ctx.fillRect(padX, base + 0.5, innerW, 1);
    const bw = Math.max(0.7, k - (k > 7 ? 2 : k > 3 ? 1 : 0.15));
    for (let i = first; i <= last; i++) {
      const x = cx(i + 0.5), on = act && i >= act[0] && i <= act[1];
      ctx.globalAlpha = on ? 1 : act ? 0.3 : 0.86;
      ctx.fillStyle = pal.sec[chSec[i]];
      const bh = 3 + Math.sqrt(CHAPTERS[i].n / 176) * (barMax - 3);
      if (bw >= 5) { rr(x - bw / 2, base + 3, bw, bh, Math.min(3, bw / 3)); ctx.fill(); } else ctx.fillRect(x - bw / 2, base + 3, bw, bh);
    }
    ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // 0 = canon view (books + sections), 1 = close view (chapters + books); the two never sit on top of each other
    const want = k >= 2.8 ? 1 : 0;
    kfA += (want - kfA) * (reduced() ? 1 : 0.28); if (Math.abs(want - kfA) < 0.03) kfA = want; else axisAgain = true;
    const kf = kfA;
    const fb = chB[clamp(Math.floor(view.x0), 0, N - 1)], lb = chB[clamp(Math.ceil(view.x0 + view.span) - 1, 0, N - 1)];
    const bookFont = `600 ${small ? 10.5 : 11.5}px ${pal.font}`, secFont = `650 ${small ? 9.5 : 10.5}px ${pal.font}`;
    const line = (x1, x2, y, color) => { const a = Math.max(x1 + 1, padX), b = Math.min(x2 - 1, W - padX); if (b > a) { ctx.fillStyle = color; ctx.fillRect(a, y, b - a, 2); } };

    if (kf < 1) {
      // books under the bars
      ctx.font = bookFont;
      for (let b = fb; b <= lb; b++) {
        const on = act && sel && sel.b === b;
        ctx.globalAlpha = (1 - kf) * (act && !on ? 0.55 : 1); ctx.fillStyle = on ? pal.sec[chSec[bLo[b]]] : pal.muted;
        fit(cx(bLo[b]), cx(bHi[b] + 1), [BOOKS[b].name, bookCode(b)], row1);
      }
      // sections on the second row
      ctx.font = secFont; if ('letterSpacing' in ctx) ctx.letterSpacing = '0.8px';
      let ntShown = false;
      for (const run of SEC_RUNS) {
        const x1 = cx(run.lo), x2 = cx(run.hi + 1); if (x2 < padX || x1 > W - padX) continue;
        const color = pal.sec[SEC_KEYS.indexOf(run.sec)];
        ctx.globalAlpha = (1 - kf) * 0.9; line(x1, x2, row2 - 11, color);
        ctx.fillStyle = color; ctx.globalAlpha = 1 - kf;
        if (fit(x1, x2, SEC_NAMES[run.sec].map((s) => s.toUpperCase()), row2 + 1) && run.lo >= OT_END) ntShown = true;
      }
      if (!ntShown && view.x0 + view.span > OT_END) { ctx.fillStyle = pal.muted; ctx.globalAlpha = 1 - kf; fit(cx(OT_END), cx(N), ['NEW TESTAMENT', 'NT'], row2 + 1); }
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    }
    if (kf > 0) {
      // chapter numbers under the bars
      const step = [1, 2, 5, 10, 25, 50].find((s) => s * k >= 26) || 50;
      const selCi = sel && sel.c != null ? chapIndex(sel.b, sel.c) : -1;
      const taken = [];
      const put = (i) => {
        const x = cx(i + 0.5), t = String(CHAPTERS[i].c);
        if (x < padX + 6 || x > W - padX - 6) return;
        ctx.font = `${i === selCi ? 700 : 500} ${small ? 10 : 10.5}px ${pal.font}`;
        const hw = tw(t) / 2 + 4;
        if (taken.some((p) => x - hw < p[1] && p[0] < x + hw)) return;
        taken.push([x - hw, x + hw]);
        ctx.globalAlpha = kf * (i === selCi ? 1 : 0.9); ctx.fillStyle = i === selCi ? pal.text : pal.faint;
        ctx.fillText(t, x, row1);
      };
      if (selCi >= first && selCi <= last) put(selCi);
      for (let i = first; i <= last; i++) if (CHAPTERS[i].c === 1) put(i);
      for (let i = first; i <= last; i++) if (CHAPTERS[i].c % step === 0) put(i);
      // books on the second row
      ctx.font = bookFont;
      for (let b = fb; b <= lb; b++) {
        const x1 = cx(bLo[b]), x2 = cx(bHi[b] + 1), color = pal.sec[chSec[bLo[b]]];
        ctx.globalAlpha = kf * 0.9; line(x1, x2, row2 - 11, color);
        ctx.globalAlpha = kf; ctx.fillStyle = color;
        fit(x1, x2, [BOOKS[b].name, bookCode(b)], row2 + 1);
      }
    }
    ctx.globalAlpha = 1; ctx.restore();

    // minimap: the whole canon, with a window showing where you are
    if (strip) {
      ctx.save(); rr(padX, miniY, innerW, miniH, 4); ctx.clip();
      ctx.drawImage(strip, padX, miniY, innerW, miniH);
      const wx1 = padX + (view.x0 / N) * innerW, wx2 = padX + ((view.x0 + view.span) / N) * innerW, zoomed = view.span < N - 0.5;
      if (zoomed) { ctx.fillStyle = pal.bg; ctx.globalAlpha = 0.72; ctx.fillRect(padX, miniY, wx1 - padX, miniH); ctx.fillRect(wx2, miniY, W - padX - wx2, miniH); ctx.globalAlpha = 1; }
      ctx.restore();
      if (act) {
        const s1 = padX + (act[0] / N) * innerW, s2 = padX + ((act[1] + 1) / N) * innerW;
        ctx.fillStyle = pal.text; ctx.fillRect(Math.min(s1, W - padX - 2), miniY - 4, Math.max(2, s2 - s1), 2);
      }
      if (zoomed) {
        const ww = Math.max(8, wx2 - wx1), wx = clamp(wx1 - (ww - (wx2 - wx1)) / 2, padX, W - padX - ww);
        ctx.strokeStyle = pal.text; ctx.lineWidth = 1.5; rr(wx, miniY - 1.5, ww, miniH + 3, 4); ctx.stroke();
      }
    }
  }

  function drawChips() {
    const k = innerW / view.span, cx = (ci) => padX + (ci + 0.5 - view.x0) * k, items = [];
    const inView = (x) => x >= padX - 1 && x <= W - padX + 1;
    if (hot) for (const ci of [hot.a, hot.z]) { const x = cx(ci); if (inView(x)) items.push({ x, t: chShort(ci), col: pal.gold, strong: true }); }
    if (sel) {
      const [lo, hi] = rangeOf(sel), col = pal.sec[chSec[lo]];
      if (sel.c != null) { const x = cx(lo); if (inView(x) && !(hot && (hot.a === lo || hot.z === lo))) items.push({ x, t: chName(lo), col, strong: true }); }
      else { const a = Math.max(padX, cx(lo - 0.5)), b = Math.min(W - padX, cx(hi + 0.5)); if (b > a) items.push({ x: (a + b) / 2, t: BOOKS[sel.b].name, col, strong: true, nodot: true }); }
      if (sel.c != null && hl && !hot) {
        // name the strongest places this chapter lands
        for (let n = hl.idx.length - 1, shown = 0; n >= 0 && shown < 5; n--) {
          const i = hl.idx[n], o = D.A[i] === lo ? D.Z[i] : D.A[i], x = cx(o);
          if (inView(x)) { items.push({ x, t: chShort(o), col: pal.sec[chSec[o]] }); shown++; }
        }
      }
    }
    if (hover && !gesture) {
      const [lo, hi] = rangeOf(hover);
      if (!(sel && same(sel, hover))) {
        const x = hover.c != null ? cx(lo) : (Math.max(padX, cx(lo - 0.5)) + Math.min(W - padX, cx(hi + 0.5))) / 2;
        if (inView(x)) items.push({ x, t: hover.c != null ? chName(lo) : BOOKS[hover.b].name, col: pal.sec[chSec[lo]], nodot: hover.c == null, soft: true });
      }
    }
    if (!items.length) return;
    ctx.font = `600 ${small ? 11 : 12}px ${pal.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const placed = [];
    for (const it of items) {
      const w = tw(it.t) + 16, x = clamp(it.x - w / 2, 4, W - 4 - w);
      let level = -1;
      for (let L = 0; L < 4 && level < 0; L++) if (!placed.some((p) => p.L === L && x < p.x + p.w + 4 && p.x < x + w + 4)) level = L;
      if (level < 0) continue;
      placed.push({ x, w, L: level });
      const y = base - 16 - level * 25;
      if (!it.nodot) {
        ctx.strokeStyle = it.col; ctx.globalAlpha = 0.55; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(it.x, base); ctx.lineTo(it.x, y + 10); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = it.col; ctx.beginPath(); ctx.arc(it.x, base, it.strong ? 4 : 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = it.soft ? 0.9 : 0.96; ctx.fillStyle = pal.chip; rr(x, y - 10.5, w, 21, 8); ctx.fill();
      ctx.globalAlpha = it.strong ? 0.9 : 0.5; ctx.strokeStyle = it.col; ctx.lineWidth = 1; ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = pal.text; ctx.fillText(it.t, x + w / 2, y + 0.5);
    }
  }

  function drawHot() {
    const k = innerW / view.span, loC = view.x0 - 0.5, hiC = view.x0 + view.span - 0.5;
    const aIn = hot.a >= loC && hot.a <= hiC, zIn = hot.z >= loC && hot.z <= hiC;
    if (!aIn && !zIn) return;
    const x1 = padX + (hot.a + 0.5 - view.x0) * k, x2 = padX + (hot.z + 0.5 - view.x0) * k;
    const rx = (x2 - x1) / 2, ry = Math.max(1.5, maxH * Math.pow(rx / (innerW / 2), RISE));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base + 1); ctx.clip();
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 3.4; ctx.shadowColor = pal.gold; ctx.shadowBlur = light ? 0 : 16;
    ctx.beginPath(); ctx.ellipse(x1 + rx, base, rx, ry, 0, Math.PI, 2 * Math.PI); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = light ? pal.text : '#fff'; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.9; ctx.stroke();
    ctx.restore();
  }

  /** The same picture without WebGL: slower, so the full web is drawn once into a bitmap and stretched while moving. */
  function draw2D(now, boost, baseAlpha, g, zoomIn) {
    let again = false;
    const live = visCount <= (small ? 700 : 1400);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base + 1); ctx.clip();
    if (live) {
      if (pending) { const p = pending; pending = null; free(p); }
      strokeBase(ctx, 0, Mw, boost * baseAlpha);
      firstBuild = false;
    } else {
      const settled = !pointers.size && !fly && !inertia && (firstBuild || now - lastMove > 110);
      const at = (c) => c && c.gen === gen && c.x0 === view.x0 && c.span === view.span;
      if (pending && !at(pending)) { const p = pending; pending = null; free(p); }
      if (!at(cache) && !pending && settled) startBuild(boost);
      if (pending) stepBuild();
      ctx.globalAlpha = baseAlpha;
      const show = cache && cache.gen === gen ? cache : pending;
      if (show) drawStretched(show);
      ctx.globalAlpha = 1;
      if (pending || !at(cache)) again = true;
    }
    if (hl) strokeHL(hl, g, false);
    if (hv && !same(sel, hover)) strokeHL(hv, 1, !!sel, sel ? 1 : 0.6);
    if (zoomIn > 0) {
      const gr = ctx.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, `rgba(0,0,0,${zoomIn})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 44); ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    return again;
  }

  // ---- frame
  function frame(now) {
    raf = 0;
    if (!alive || !D || !W) return;
    let again = false;
    if (fly) {
      const t = Math.min(1, (now - fly.t0) / fly.dur), e = ease(t);
      view.span = Math.exp(fly.ls0 + (fly.ls1 - fly.ls0) * e); view.x0 = fly.c0 + (fly.c1 - fly.c0) * e - view.span / 2;
      clampView(); lastMove = now; emitView();
      if (t >= 1) fly = null; else again = true;
    }
    if (inertia && !pointers.size) {
      view.x0 -= (inertia / innerW) * view.span; clampView(); inertia *= 0.93; lastMove = now; emitView();
      if (Math.abs(inertia) < 0.4 || view.x0 <= 0 || view.x0 >= N - view.span) inertia = 0; else again = true;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
    visCount = countVisible();
    const boost = boostFor(visCount);
    const wantDim = sel || hover || hot ? 1 : 0;
    dimA += (wantDim - dimA) * (reduced() ? 1 : 0.22); if (Math.abs(wantDim - dimA) > 0.01) again = true; else dimA = wantDim;
    const baseAlpha = 1 - dimA * (sel || hot ? (light ? 0.72 : 0.8) : 0.55);

    const grow = reduced() ? 1 : clamp((now - hlT0) / 620, 0, 1), g = 1 - Math.pow(1 - grow, 3);
    if (grow < 1) again = true;
    const zoomIn = clamp(N / view.span - 1, 0, 1);
    if (G) { if (drawGL(now, boost, baseAlpha, g, zoomIn)) again = true; }
    else if (draw2D(now, boost, baseAlpha, g, zoomIn)) again = true;
    if (hot) drawHot();
    axisAgain = false;
    drawAxis();
    drawChips();
    if (again || axisAgain) invalidate();
  }
  function invalidate() { if (!raf && alive) raf = requestAnimationFrame(frame); }

  // ---- camera
  function zoomAt(px, factor) {
    const f = (px - padX) / innerW, c = view.x0 + f * view.span;
    view.span = clamp(view.span / factor, Math.min(N, minSpan()), N); view.x0 = c - f * view.span;
    clampView(); moved();
  }
  function flyTo(x0, span, dur = 720) {
    span = clamp(span, Math.min(N, minSpan()), N); x0 = clamp(x0, 0, N - span);
    inertia = 0; firstBuild = false;
    if (reduced() || !W) { view.x0 = x0; view.span = span; fly = null; moved(); return; }
    fly = { t0: performance.now(), dur, ls0: Math.log(view.span), ls1: Math.log(span), c0: view.x0 + view.span / 2, c1: x0 + span / 2 };
    invalidate();
  }
  const frame2 = (lo, hi, frac) => { const span = (hi - lo + 1) / frac; flyTo((lo + hi + 1) / 2 - span / 2, span); };
  const targetAt = (px) => {
    const ci = Math.floor(view.x0 + ((px - padX) / innerW) * view.span);
    if (ci < 0 || ci >= N || px < padX - 6 || px > W - padX + 6) return null;
    return innerW / view.span >= 5 ? { b: chB[ci], c: CHAPTERS[ci].c } : { b: chB[ci] };
  };

  function refresh() { hl = collect(sel, pair); hv = hover && !same(sel, hover) ? collect(hover, null) : null; hlT0 = performance.now(); invalidate(); }
  function select(t, o = {}) {
    const next = t ? { b: t.b, c: t.c ?? null } : null;
    const changed = !same(sel, next) || pair != null;
    sel = next; pair = null; if (!o.keepHot) hot = null;
    if (changed) { hl = collect(sel, null); hlT0 = performance.now(); }
    if (sel && o.fly === 'whole') flyTo(0, N);
    else if (sel && o.fly === 'auto' && sel.c == null) { if ((bHi[sel.b] - bLo[sel.b] + 1) * (innerW / view.span) < innerW * 0.3) frame2(bLo[sel.b], bHi[sel.b], 0.42); }
    else if (sel && o.fly === 'show') {
      const [lo, hi] = rangeOf(sel), mid = (lo + hi + 1) / 2;
      if (mid < view.x0 + view.span * 0.06 || mid > view.x0 + view.span * 0.94) flyTo(mid - view.span / 2, view.span, 520);
    }
    invalidate();
    if (!o.silent) opts.onSelect?.(sel, pair);
  }

  // ---- input
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const centerMini = (px) => { view.x0 = ((px - padX) / innerW) * N - view.span / 2; clampView(); moved(); };
  const setHover = (t) => { if (same(hover, t)) return; hover = t; hv = t && !same(sel, t) ? collect(t, null) : null; opts.onHover?.(t); invalidate(); };

  function onDown(e) {
    if (!D || (e.pointerType === 'mouse' && e.button !== 0)) return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    const p = pos(e); pointers.set(e.pointerId, p); fly = null; inertia = 0; firstBuild = false;
    if (pointers.size === 1) {
      gesture = { kind: p.y >= miniY - 8 ? 'mini' : 'pan', x: p.x, sx: p.x, sy: p.y, t: performance.now(), moved: false, v: 0, lt: performance.now() };
      if (gesture.kind === 'mini') { gesture.moved = true; centerMini(p.x); }
      if (e.pointerType !== 'mouse') setHover(null);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      gesture = { kind: 'pinch', d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, moved: true };
    }
    canvas.classList.add('grabbing');
  }
  function onMove(e) {
    const p = pos(e);
    if (!pointers.has(e.pointerId)) { if (e.pointerType === 'mouse' && D) setHover(p.y < miniY - 8 ? targetAt(p.x) : null); return; }
    pointers.set(e.pointerId, p);
    if (!gesture) return;
    if (gesture.kind === 'mini') centerMini(p.x);
    else if (gesture.kind === 'pan' && pointers.size === 1) {
      if (!gesture.moved && Math.abs(p.x - gesture.sx) < 6 && Math.abs(p.y - gesture.sy) < 6) return;
      if (!gesture.moved) { gesture.moved = true; gesture.x = p.x; setHover(null); }
      const dx = p.x - gesture.x, now = performance.now();
      view.x0 -= (dx / innerW) * view.span; clampView();
      gesture.v = gesture.v * 0.6 + (dx / Math.max(1, now - gesture.lt)) * 16 * 0.4; gesture.lt = now; gesture.x = p.x; moved();
    } else if (gesture.kind === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()], d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), mx = (a.x + b.x) / 2;
      view.x0 -= ((mx - gesture.mx) / innerW) * view.span; zoomAt(mx, d / gesture.d);
      gesture.d = d; gesture.mx = mx;
    }
  }
  function onUp(e) {
    if (!pointers.has(e.pointerId)) return;
    const p = pointers.get(e.pointerId); pointers.delete(e.pointerId);
    const g = gesture, now = performance.now();
    if (pointers.size === 1) { const r = [...pointers.values()][0]; gesture = { kind: 'pan', x: r.x, sx: r.x, sy: r.y, t: now, moved: true, v: 0, lt: now }; return; }
    if (pointers.size) return;
    gesture = null; canvas.classList.remove('grabbing');
    if (!g) return;
    if (e.type === 'pointerup' && g.kind === 'pan' && !g.moved && now - g.t < 600) tap(p);
    else if (g.kind === 'pan' && g.moved && e.type === 'pointerup' && now - g.lt < 60 && Math.abs(g.v) > 2) { inertia = clamp(g.v, -60, 60); }
    lastMove = now; invalidate();
  }
  function tap(p) {
    const now = performance.now();
    if (lastTap && now - lastTap.t < 330 && Math.abs(p.x - lastTap.x) < 30) {          // double tap: dive in
      lastTap = null;
      const f = (p.x - padX) / innerW, c = view.x0 + f * view.span, span = Math.max(minSpan(), view.span / 3);
      flyTo(c - f * span, span, 480); return;
    }
    lastTap = { t: now, x: p.x };
    const t = targetAt(p.x);
    if (!t) return select(null);
    if (t.c == null && sel && sel.b === t.b && sel.c == null) return frame2(bLo[t.b], bHi[t.b], 0.7);
    select(t, { fly: 'auto' });
  }
  function onWheel(e) {
    if (!D) return;
    if (e.ctrlKey || e.metaKey || opts.wheelZoom?.()) {
      e.preventDefault(); fly = null; firstBuild = false;
      const unit = e.deltaMode === 1 ? 16 : 1, dy = e.deltaY * unit;
      zoomAt(pos(e).x, Math.exp(-dy * (e.ctrlKey && Math.abs(dy) < 50 ? 0.014 : 0.0024)));
    } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) {
      e.preventDefault(); fly = null; firstBuild = false;
      view.x0 += (e.deltaX / innerW) * view.span; clampView(); moved();
    } else if (Math.abs(e.deltaY) > 3) opts.onHint?.('wheel');
  }
  // desktop Safari reports trackpad pinches as gesture events
  const onGs = (e) => { if (pointers.size) return; e.preventDefault(); gs = { span: view.span, x: pos(e).x }; fly = null; };
  const onGc = (e) => { if (!gs || pointers.size) return; e.preventDefault(); zoomAt(gs.x, view.span / (gs.span / (e.scale || 1))); };
  const onGe = () => { gs = null; };
  const onLeave = (e) => { if (e.pointerType === 'mouse') setHover(null); };
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const kx = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (kx) { flyTo(view.x0 + kx * view.span * 0.2, view.span, 260); }
    else if (e.key === '+' || e.key === '=') api.zoomBy(1.8);
    else if (e.key === '-' || e.key === '_') api.zoomBy(1 / 1.8);
    else if (e.key === '0') api.reset();
    else return;
    e.preventDefault(); e.stopPropagation();
  }
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('gesturestart', onGs); canvas.addEventListener('gesturechange', onGc); canvas.addEventListener('gestureend', onGe);
  canvas.addEventListener('keydown', onKey);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (D && measure()) invalidate(); }) : null;
  // the graphics chip can drop its context (the app was in the background): draw in 2D until it is back
  glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G = null; glc.style.visibility = 'hidden'; bump(); invalidate(); });
  glc.addEventListener('webglcontextrestored', () => { if (!alive) return; G = initGL(); glc.style.visibility = ''; if (G) { G.seg = 0; measure(); } invalidate(); });
  const themeObs = new MutationObserver(() => { if (!D) return; palette(); bump(); buildStrip(); invalidate(); });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const api = {
    ready: loadAtlasData().then((data) => {
      if (!alive) return data;
      D = data; Mw = limitOf(D, minW);
      if (opts.gl !== false) G = initGL();
      palette();
      if (measure()) invalidate();
      ro?.observe(canvas); emitView();
      return data;
    }),
    get selection() { return sel; },
    get pair() { return pair; },
    select,
    /** Show only the links between the selected book and another one. */
    setPair(b2) {
      if (!sel) return;
      sel = { b: sel.b, c: null }; pair = b2; hot = null; hl = collect(sel, pair); hlT0 = performance.now();
      if (b2 != null) frame2(Math.min(bLo[sel.b], bLo[b2]), Math.max(bHi[sel.b], bHi[b2]), 0.9);
      invalidate(); opts.onSelect?.(sel, pair);
    },
    /** Light one arc. With `show`, bring both of its ends into view. */
    setHot(a, z, show) {
      hot = a == null ? null : { a: Math.min(a, z), z: Math.max(a, z) };
      if (hot && show) {
        const lo = view.x0 + view.span * 0.04, hi = view.x0 + view.span * 0.96;
        if (hot.a + 0.5 < lo || hot.z + 0.5 > hi || (hot.z - hot.a) < view.span * 0.08) frame2(hot.a, hot.z, hot.z - hot.a < 4 ? 0.2 : 0.8);
      }
      invalidate();
    },
    setFilter(next) {
      if (next.mode && MODES[next.mode]) mode = next.mode;
      if (next.minW) minW = next.minW;
      if (!D) return;
      Mw = limitOf(D, minW); firstBuild = false; bump(); refresh();
    },
    zoomBy(f) { const span = view.span / f, c = sel ? (rangeOf(sel)[0] + rangeOf(sel)[1] + 1) / 2 : view.x0 + view.span / 2;
      const center = c >= view.x0 && c <= view.x0 + view.span ? c : view.x0 + view.span / 2; const s = clamp(span, Math.min(N, minSpan()), N); flyTo(center - s / 2, s, 380); },
    reset() { flyTo(0, N, 620); },
    frameBook(b, frac = 0.7) { frame2(bLo[b], bHi[b], frac); },
    frameChapter(ci, chapters = 24) { flyTo(ci + 0.5 - chapters / 2, chapters); },
    resize() { if (D && measure()) invalidate(); },
    destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); themeObs.disconnect(); bump(); if (strip) { strip.width = 0; strip.height = 0; } if (G) { G.gl.getExtension('WEBGL_lose_context')?.loseContext(); G = null; } glc.remove(); },
  };
  return api;
}
