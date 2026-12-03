// Procedural canvas scenes: light, stars, waters, garden, fire, mountain, city, scroll, dust, dawn.
// Each is a small generative animation — no images, nothing downloaded.
import { reduced } from './motion.js';

const TAU = Math.PI * 2;
const rnd = (a = 1, b) => (b == null ? Math.random() * a : a + Math.random() * (b - a));
const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשתαβγδεζηθικλμνξοπρστυφχψω';

function glow(ctx, x, y, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
}
function sky(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
// smooth pseudo-noise from summed sines, stable per seed
const ridge = (x, seed) => Math.sin(x * 0.9 + seed) * 0.5 + Math.sin(x * 2.3 + seed * 1.7) * 0.28 + Math.sin(x * 5.1 + seed * 0.6) * 0.14 + Math.sin(x * 11.3 + seed * 2.9) * 0.06;

const SCENES = {
  stars: {
    init(s) {
      s.stars = Array.from({ length: Math.round(s.area / 2600) }, () => ({ x: rnd(), y: rnd(), r: rnd(0.3, 1.6), p: rnd(TAU), sp: rnd(0.4, 1.8), hue: Math.random() < 0.2 ? '#ffe3a8' : Math.random() < 0.15 ? '#b9ccff' : '#ffffff' }));
      s.shoot = null; s.next = rnd(2, 5);
    },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#04050c'], [0.6, '#0a0f24'], [1, '#141a38']]);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, w * 0.72, h * 0.25, Math.max(w, h) * 0.55, 'rgba(90,110,220,.22)');
      glow(ctx, w * 0.2, h * 0.9, Math.max(w, h) * 0.5, 'rgba(236,187,79,.12)');
      const drift = t * 0.004;
      for (const st of s.stars) {
        const x = ((st.x + drift * (0.3 + st.r * 0.3)) % 1) * w, y = st.y * h;
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.sp + st.p));
        ctx.globalAlpha = a; ctx.fillStyle = st.hue;
        ctx.beginPath(); ctx.arc(x, y, st.r, 0, TAU); ctx.fill();
        if (st.r > 1.3) glow(ctx, x, y, st.r * 7, 'rgba(255,240,200,.5)', a * 0.5);
      }
      ctx.globalAlpha = 1;
      if (!s.shoot && t > s.next) s.shoot = { x: rnd(0.1, 0.7) * w, y: rnd(0.05, 0.4) * h, life: 1 };
      if (s.shoot) {
        const sh = s.shoot; sh.x += 9; sh.y += 3.4; sh.life -= 0.022;
        const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - 120, sh.y - 45);
        g.addColorStop(0, `rgba(255,245,210,${sh.life})`); g.addColorStop(1, 'rgba(255,245,210,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - 120, sh.y - 45); ctx.stroke();
        if (sh.life <= 0) { s.shoot = null; s.next = t + rnd(4, 9); }
      }
    },
  },
  light: {
    init(s) { s.motes = Array.from({ length: Math.round(s.area / 5200) }, () => ({ a: rnd(TAU), d: rnd(), sp: rnd(0.02, 0.09), r: rnd(0.6, 2.2), p: rnd(TAU) })); },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#05060d'], [1, '#0d0b12']]);
      const cx = w * 0.5, cy = h * 0.56, R = Math.hypot(w, h) * 0.75;
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.85 + 0.15 * Math.sin(t * 0.8);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.03);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU, wd = 0.05 + 0.04 * Math.sin(t * 0.5 + i * 1.7);
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
        g.addColorStop(0, `rgba(255,226,150,${0.2 * pulse})`); g.addColorStop(1, 'rgba(255,226,150,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - wd) * R, Math.sin(a - wd) * R); ctx.lineTo(Math.cos(a + wd) * R, Math.sin(a + wd) * R); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      glow(ctx, cx, cy, R * 0.55, 'rgba(255,205,110,.5)', pulse);
      glow(ctx, cx, cy, R * 0.16, 'rgba(255,250,235,.95)', pulse);
      for (const m of s.motes) {
        m.d += m.sp * 0.012; if (m.d > 1) { m.d = 0; m.a = rnd(TAU); }
        const x = cx + Math.cos(m.a) * m.d * R * 0.8, y = cy + Math.sin(m.a) * m.d * R * 0.8;
        ctx.globalAlpha = Math.sin(m.d * Math.PI) * (0.5 + 0.5 * Math.sin(t * 2 + m.p));
        ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(x, y, m.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },
  waters: {
    init(s) { s.sparks = Array.from({ length: Math.round(s.area / 9000) }, () => ({ x: rnd(), y: rnd(0.45, 1), p: rnd(TAU), sp: rnd(1, 3) })); },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#03060f'], [0.45, '#07142a'], [1, '#04202e']]);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, w * 0.5, h * 0.18, Math.max(w, h) * 0.5, 'rgba(140,180,255,.22)');
      glow(ctx, w * 0.5, h * 0.2, h * 0.09, 'rgba(235,242,255,.85)');
      ctx.globalCompositeOperation = 'source-over';
      const layers = [['#0a2a4a', 0.46, 14, 0.6], ['#0b3558', 0.56, 18, 0.85], ['#0c4468', 0.66, 22, 1.1], ['#0b5676', 0.77, 26, 1.4], ['#0a6a82', 0.88, 30, 1.8]];
      layers.forEach(([c, base, amp, sp], i) => {
        ctx.fillStyle = c; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          const y = h * base + Math.sin(x * 0.008 + t * sp * 0.7 + i) * amp + Math.sin(x * 0.019 - t * sp * 0.45 + i * 2) * amp * 0.45;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      for (const sp of s.sparks) {
        const a = Math.max(0, Math.sin(t * sp.sp + sp.p)) ** 6;
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#dff3ff';
        ctx.fillRect(sp.x * w + Math.sin(t + sp.p) * 6, sp.y * h, 2.2, 1.2);
      }
      ctx.globalAlpha = 1;
    },
  },
  garden: {
    init(s) {
      s.flies = Array.from({ length: Math.round(s.area / 9000) }, () => ({ x: rnd(), y: rnd(), p: rnd(TAU), q: rnd(TAU), sp: rnd(0.2, 0.6), r: rnd(1, 2.4) }));
      s.leaves = Array.from({ length: Math.round(s.area / 26000) }, () => ({ x: rnd(), y: rnd(), sp: rnd(0.02, 0.05), rot: rnd(TAU), rs: rnd(-0.6, 0.6), sz: rnd(4, 9) }));
    },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#030a08'], [0.6, '#071a12'], [1, '#0c2416']]);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.2) + Math.sin(t * 0.1 + i) * 30;
        const g = ctx.createLinearGradient(x, 0, x + w * 0.16, h);
        g.addColorStop(0, 'rgba(210,240,160,.11)'); g.addColorStop(1, 'rgba(210,240,160,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 24, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + w * 0.24, h); ctx.lineTo(x + w * 0.08, h); ctx.closePath(); ctx.fill();
      }
      glow(ctx, w * 0.5, h * 1.05, Math.max(w, h) * 0.6, 'rgba(120,200,110,.22)');
      for (const l of s.leaves) {
        l.y -= l.sp * 0.006; l.rot += l.rs * 0.01; if (l.y < -0.05) { l.y = 1.05; l.x = rnd(); }
        const x = l.x * w + Math.sin(t * 0.5 + l.rot) * 20, y = l.y * h;
        ctx.save(); ctx.translate(x, y); ctx.rotate(l.rot); ctx.globalAlpha = 0.35; ctx.fillStyle = '#9fd67a';
        ctx.beginPath(); ctx.ellipse(0, 0, l.sz, l.sz * 0.42, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      for (const f of s.flies) {
        const x = (f.x + Math.sin(t * f.sp + f.p) * 0.05) * w, y = (f.y + Math.cos(t * f.sp * 0.8 + f.q) * 0.06) * h;
        const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.4 + f.p));
        glow(ctx, x, y, f.r * 9, 'rgba(240,235,140,.7)', a * 0.6);
        ctx.globalAlpha = a; ctx.fillStyle = '#fff8c6'; ctx.beginPath(); ctx.arc(x, y, f.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },
  fire: {
    init(s) { s.embers = Array.from({ length: Math.round(s.area / 4200) }, () => ({ x: rnd(), y: rnd(), sp: rnd(0.05, 0.22), r: rnd(0.6, 2.6), p: rnd(TAU), w: rnd(0.2, 1) })); },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#070406'], [0.6, '#160806'], [1, '#2a0d05']]);
      ctx.globalCompositeOperation = 'lighter';
      const fl = 0.85 + 0.15 * Math.sin(t * 5) * Math.sin(t * 2.3);
      glow(ctx, w * 0.5, h * 1.12, Math.max(w, h) * 0.75, 'rgba(255,110,30,.55)', fl);
      glow(ctx, w * 0.5, h * 1.1, Math.max(w, h) * 0.35, 'rgba(255,210,120,.6)', fl);
      for (const e of s.embers) {
        e.y -= e.sp * 0.008; if (e.y < -0.05) { e.y = 1.05; e.x = rnd(); }
        const x = (e.x + Math.sin(t * e.w + e.p) * 0.03 * (1.2 - e.y)) * w, y = e.y * h;
        const a = Math.min(1, e.y * 1.6) * (0.5 + 0.5 * Math.sin(t * 6 * e.w + e.p));
        ctx.globalAlpha = a; ctx.fillStyle = e.y > 0.55 ? '#ffd58a' : '#ff8a3c';
        ctx.beginPath(); ctx.arc(x, y, e.r, 0, TAU); ctx.fill();
        if (e.r > 1.8) glow(ctx, x, y, e.r * 6, 'rgba(255,150,60,.6)', a * 0.5);
      }
      ctx.globalAlpha = 1;
    },
  },
  mountain: {
    init(s) { s.seed = rnd(10); },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#060714'], [0.5, '#161233'], [0.85, '#3a2347'], [1, '#6b3a4a']]);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, w * 0.62, h * 0.62, Math.max(w, h) * 0.5, 'rgba(255,170,110,.3)');
      glow(ctx, w * 0.62, h * 0.6, h * 0.1, 'rgba(255,236,200,.8)');
      ctx.globalCompositeOperation = 'source-over';
      const layers = [['#2b1f48', 0.5, 0.2, 0.004], ['#221a3c', 0.6, 0.22, 0.008], ['#19142e', 0.7, 0.2, 0.014], ['#100d20', 0.82, 0.16, 0.022], ['#090812', 0.92, 0.1, 0.034]];
      layers.forEach(([c, base, amp, sp], i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) ctx.lineTo(x, h * (base - Math.abs(ridge((x / w) * (3 + i) + t * sp, s.seed + i * 7)) * amp));
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        if (i === 1 || i === 3) {
          ctx.globalCompositeOperation = 'lighter';
          const y = h * (base + 0.02), g = ctx.createLinearGradient(0, y - 30, 0, y + 50);
          g.addColorStop(0, 'rgba(200,190,255,0)'); g.addColorStop(0.5, 'rgba(200,190,255,.09)'); g.addColorStop(1, 'rgba(200,190,255,0)');
          ctx.fillStyle = g; ctx.fillRect(Math.sin(t * 0.1 + i) * 40 - 40, y - 30, w + 80, 80);
          ctx.globalCompositeOperation = 'source-over';
        }
      });
    },
  },
  city: {
    init(s) {
      s.towers = []; let x = -0.02;
      while (x < 1.02) { const wd = rnd(0.018, 0.05); s.towers.push({ x, w: wd, h: rnd(0.12, 0.34) * (1 - Math.abs(x - 0.5) * 0.9) + 0.06, dome: Math.random() < 0.25, p: rnd(TAU) }); x += wd + rnd(0.002, 0.012); }
      s.motes = Array.from({ length: Math.round(s.area / 8000) }, () => ({ x: rnd(), y: rnd(), sp: rnd(0.03, 0.1), r: rnd(0.5, 1.8), p: rnd(TAU) }));
    },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#060612'], [0.55, '#1a1230'], [1, '#40260f']]);
      ctx.globalCompositeOperation = 'lighter';
      const base = h * 0.84, pulse = 0.9 + 0.1 * Math.sin(t * 0.7);
      glow(ctx, w * 0.5, base, Math.max(w, h) * 0.7, 'rgba(255,196,90,.45)', pulse);
      ctx.save(); ctx.translate(w * 0.5, base);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.2 + Math.sin(t * 0.2 + i) * 0.03, R = h * 1.1;
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
        g.addColorStop(0, 'rgba(255,230,160,.2)'); g.addColorStop(1, 'rgba(255,230,160,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.05) * R, Math.sin(a - 0.05) * R); ctx.lineTo(Math.cos(a + 0.05) * R, Math.sin(a + 0.05) * R); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      for (const tw of s.towers) {
        const x = tw.x * w, wd = tw.w * w, ht = tw.h * h;
        const g = ctx.createLinearGradient(0, base - ht, 0, base);
        g.addColorStop(0, '#e9b85a'); g.addColorStop(1, '#7a4a14');
        ctx.fillStyle = g; ctx.fillRect(x, base - ht, wd, ht + h);
        if (tw.dome) { ctx.beginPath(); ctx.arc(x + wd / 2, base - ht, wd / 2, Math.PI, 0); ctx.fill(); }
        ctx.fillStyle = `rgba(255,248,220,${0.5 + 0.4 * Math.sin(t * 1.5 + tw.p)})`;
        for (let wy = base - ht + 10; wy < base - 8; wy += 14) ctx.fillRect(x + wd * 0.38, wy, Math.max(1.5, wd * 0.24), 5);
      }
      ctx.fillStyle = '#1a1006'; ctx.fillRect(0, base, w, h - base);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, w * 0.5, base, w * 0.6, 'rgba(255,214,130,.25)');
      for (const m of s.motes) {
        m.y -= m.sp * 0.006; if (m.y < 0) { m.y = 0.9; m.x = rnd(); }
        ctx.globalAlpha = 0.4 + 0.5 * Math.sin(t * 2 + m.p); ctx.fillStyle = '#ffe9b0';
        ctx.beginPath(); ctx.arc(m.x * w, m.y * h, m.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },
  scroll: {
    init(s) { s.glyphs = Array.from({ length: Math.round(s.area / 11000) }, () => ({ ch: LETTERS[Math.floor(rnd(LETTERS.length))], x: rnd(), y: rnd(), z: rnd(0.3, 1), sp: rnd(0.01, 0.035), p: rnd(TAU) })); },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#07060c'], [1, '#15100a']]);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, w * 0.5, h * 0.55, Math.max(w, h) * 0.6, 'rgba(236,187,79,.2)');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const g of s.glyphs) {
        g.y -= g.sp * 0.004 * g.z; if (g.y < -0.08) { g.y = 1.08; g.x = rnd(); g.ch = LETTERS[Math.floor(rnd(LETTERS.length))]; }
        const fade = Math.sin(Math.min(1, Math.max(0, g.y)) * Math.PI);
        ctx.globalAlpha = fade * g.z * (0.3 + 0.25 * Math.sin(t * 0.8 + g.p));
        ctx.fillStyle = g.z > 0.75 ? '#f9df9b' : '#c79a3c';
        ctx.font = `${Math.round(16 + g.z * 34)}px 'Noto Serif Hebrew', 'Literata', serif`;
        ctx.fillText(g.ch, g.x * w + Math.sin(t * 0.3 + g.p) * 10, g.y * h);
      }
      ctx.globalAlpha = 1;
    },
  },
  dust: {
    init(s) { s.seed = rnd(10); s.motes = Array.from({ length: Math.round(s.area / 4800) }, () => ({ x: rnd(), y: rnd(), sp: rnd(0.01, 0.05), r: rnd(0.4, 1.9), p: rnd(TAU) })); },
    draw(s, ctx, w, h, t) {
      sky(ctx, w, h, [[0, '#0d0a0c'], [0.55, '#2a1a12'], [1, '#4a2c14']]);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(w * 0.75, 0, w * 0.25, h);
      g.addColorStop(0, 'rgba(255,214,150,.28)'); g.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w * 0.62, 0); ctx.lineTo(w * 0.92, 0); ctx.lineTo(w * 0.5, h); ctx.lineTo(w * 0.05, h); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      [['#3a2212', 0.8, 0.07, 0.01], ['#22140a', 0.9, 0.06, 0.02]].forEach(([c, base, amp, sp], i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * (base - (ridge((x / w) * 2 + t * sp, s.seed + i * 5) + 0.5) * amp));
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      });
      ctx.globalCompositeOperation = 'lighter';
      for (const m of s.motes) {
        m.x += m.sp * 0.004; m.y += Math.sin(t * 0.6 + m.p) * 0.0006; if (m.x > 1.02) m.x = -0.02;
        ctx.globalAlpha = 0.25 + 0.6 * Math.max(0, Math.sin(t * 1.2 + m.p)); ctx.fillStyle = '#ffe2b3';
        ctx.beginPath(); ctx.arc(m.x * w, m.y * h, m.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },
  dawn: {
    init(s) { s.seed = rnd(10); s.motes = Array.from({ length: Math.round(s.area / 9000) }, () => ({ x: rnd(), y: rnd(), sp: rnd(0.02, 0.08), r: rnd(0.5, 1.8), p: rnd(TAU) })); },
    draw(s, ctx, w, h, t) {
      const rise = 0.5 + 0.5 * Math.sin(t * 0.12 - 1.2);
      sky(ctx, w, h, [[0, '#070a1c'], [0.5, '#2a1f47'], [0.78, '#a2484a'], [1, '#f0a45a']]);
      ctx.globalCompositeOperation = 'lighter';
      const sy = h * (0.86 - rise * 0.12);
      glow(ctx, w * 0.5, sy, Math.max(w, h) * 0.75, 'rgba(255,170,90,.5)');
      glow(ctx, w * 0.5, sy, h * 0.3, 'rgba(255,225,160,.7)');
      glow(ctx, w * 0.5, sy, h * 0.09, 'rgba(255,252,240,1)');
      ctx.save(); ctx.translate(w * 0.5, sy); ctx.rotate(Math.sin(t * 0.05) * 0.1);
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI + (i / 13) * Math.PI, R = Math.hypot(w, h) * 0.8;
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
        g.addColorStop(0, 'rgba(255,220,150,.16)'); g.addColorStop(1, 'rgba(255,220,150,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.04) * R, Math.sin(a - 0.04) * R); ctx.lineTo(Math.cos(a + 0.04) * R, Math.sin(a + 0.04) * R); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      [['#2a1830', 0.84, 0.07, 0.006], ['#150d1c', 0.92, 0.06, 0.012]].forEach(([c, base, amp, sp], i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * (base - Math.abs(ridge((x / w) * (2.5 + i) + t * sp, s.seed + i * 3)) * amp));
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      });
      ctx.globalCompositeOperation = 'lighter';
      for (const m of s.motes) {
        m.y -= m.sp * 0.004; if (m.y < 0) { m.y = 1; m.x = rnd(); }
        ctx.globalAlpha = 0.3 + 0.5 * Math.sin(t * 2 + m.p); ctx.fillStyle = '#fff0cf';
        ctx.beginPath(); ctx.arc(m.x * w, m.y * h, m.r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },
};

export const SCENE_NAMES = Object.keys(SCENES);

/** Start a scene on a canvas. Returns { destroy }. The canvas should be sized with CSS. */
export function mountScene(canvas, kind = 'stars') {
  const def = SCENES[kind] || SCENES.stars;
  const ctx = canvas.getContext('2d');
  const s = { area: 1 };
  let w = 0, h = 0, raf = 0, visible = true, alive = true, t0 = performance.now();
  const size = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const d = Math.min(1.75, devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    s.area = Math.min(w * h, 1400000);
    def.init(s);
    return true;
  };
  const frame = (now) => {
    raf = 0;
    if (!alive) return;
    if (!w && !size()) { raf = requestAnimationFrame(frame); return; }
    ctx.globalAlpha = 1;
    def.draw(s, ctx, w, h, (now - t0) / 1000);
    ctx.globalCompositeOperation = 'source-over';
    if (visible && !document.hidden && !reduced()) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (size()) kick(); }) : null;
  ro?.observe(canvas);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); }) : null;
  io?.observe(canvas);
  const onVis = () => { if (!document.hidden) kick(); };
  document.addEventListener('visibilitychange', onVis);
  kick();
  return { destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect(); document.removeEventListener('visibilitychange', onVis); } };
}
