// Utilitare de „desen de mână”: linii tremurate cu PRNG cu seed fix (nimic din Math.random),
// trasare cu DrawSVG, scris de mână cu clip-path. Totul se adaugă în timeline, deci e căutabil.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const FQ = (window.FQ = window.FQ || {});

  FQ.C = {
    paper: '#F6F1E7', ink: '#1B2F8F', inkDark: '#0B1430', pencil: '#94A3B8', accent: '#2E5BFF',
    indigo: '#6366F1', violet: '#8B5CF6', text: '#0F172A', text2: '#334155', muted: '#56657D',
    skyTop: '#AFC6FF', skyMid: '#C9D6FF', horizonLav: '#E4D9FF', horizonPeach: '#FFDCD2',
    sunCore: '#FFF4E0', sunGlow: '#FFC9B0', cloudWhite: '#FFF3EE', brandLight: '#6FA8FF',
    brandSky: '#5B9BFF', brandPlane: '#3368FF', success: '#0E9F6E', danger: '#D93636',
  };

  // mulberry32: același seed → aceeași linie, la fiecare randare
  function prng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function div(cls, parent, html, style) {
    const e = document.createElement('div');
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (style) Object.assign(e.style, style);
    if (parent) parent.appendChild(e);
    return e;
  }

  const r1 = n => Math.round(n * 10) / 10;

  // Catmull-Rom → curbe Bézier, ca linia să curgă (fără colțuri de poligon)
  function smooth(pts, closed) {
    if (pts.length < 2) return '';
    const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
    let d = `M${r1(p[1][0])} ${r1(p[1][1])}`;
    for (let i = 1; i < p.length - 2; i++) {
      const p0 = p[i - 1], a = p[i], b = p[i + 1], p3 = p[i + 2];
      d += `C${r1(a[0] + (b[0] - p0[0]) / 6)} ${r1(a[1] + (b[1] - p0[1]) / 6)} ${r1(b[0] - (p3[0] - a[0]) / 6)} ${r1(b[1] - (p3[1] - a[1]) / 6)} ${r1(b[0])} ${r1(b[1])}`;
    }
    return closed ? d + 'Z' : d;
  }

  function wave(rand) {
    const ph = [rand() * 6.283, rand() * 6.283, rand() * 6.283];
    return a => Math.sin(a + ph[0]) * 0.5 + Math.sin(2 * a + ph[1]) * 0.3 + Math.sin(3 * a + ph[2]) * 0.2;
  }

  /** Cerc desenat de mână: raza respiră puțin, iar capătul trece peste început (overshoot) */
  function roughCircle(cx, cy, r, o = {}) {
    const rand = prng(o.seed || 1);
    const wob = o.wobble ?? 0.014, over = o.overshoot ?? 0.08, n = o.steps || 40;
    const nz = wave(rand);
    const a0 = o.start ?? rand() * Math.PI * 2;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + Math.PI * 2 * (1 + over) * (i / n);
      const rr = r * (1 + wob * nz(a)) + (i / n) * r * wob * 1.6;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return smooth(pts, false);
  }

  /** Polilinie cu tremur perpendicular mic */
  function roughLine(points, o = {}) {
    const rand = prng(o.seed || 2);
    const j = o.jitter ?? 1.6, step = o.step || 60;
    const pts = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i], [x2, y2] = points[i + 1];
      const segs = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
      const L = Math.hypot(x2 - x1, y2 - y1) || 1;
      for (let s = 0; s < segs; s++) {
        const t = s / segs;
        const off = i === 0 && s === 0 ? 0 : (rand() - 0.5) * 2 * j;
        pts.push([x1 + (x2 - x1) * t - ((y2 - y1) / L) * off, y1 + (y2 - y1) * t + ((x2 - x1) / L) * off]);
      }
    }
    pts.push(points[points.length - 1]);
    return smooth(pts, false);
  }

  /** Curbă pătratică eșantionată (pentru săgeți curbe) */
  function quad(a, c, b, n = 10) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
    return pts;
  }

  /** Ghem încâlcit: bucle care se strâng spre centru */
  function scribble(cx, cy, r, o = {}) {
    const rand = prng(o.seed || 3);
    const n = o.points || 150, turns = o.turns || 6.5;
    const k1 = 2.2 + rand(), k2 = 4.6 + rand() * 1.6, ph = rand() * 6;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 * turns;
      const rr = r * (0.5 + 0.42 * Math.sin(i * 0.33 + ph)) * (1 - 0.25 * (i / n));
      pts.push([cx + Math.cos(a) * rr + Math.cos(a * k1) * r * 0.16, cy + Math.sin(a) * rr * 0.92 + Math.sin(a * k2) * r * 0.11]);
    }
    return smooth(pts, false);
  }

  /** Linie de cerneală în 2 treceri: una plină, una fină ușor decalată */
  function ink(parent, d, o = {}) {
    const g = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const color = o.color || FQ.C.ink, w = o.width || 4;
    const main = el('path', { d, stroke: color, 'stroke-width': w }, g);
    const paths = [main];
    if (o.thin !== false) {
      paths.push(el('path', { d, stroke: color, 'stroke-width': Math.max(1, w * 0.38), opacity: 0.5, transform: 'translate(1.6 -1.2)' }, g));
    }
    return { g, paths, main };
  }

  /** Penița desenează linia: DrawSVG 0% → 100%, a doua trecere puțin în urmă */
  function drawIn(tl, inkObj, at, dur, ease = 'power2.inOut') {
    inkObj.paths.forEach((p, i) => {
      tl.fromTo(p, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: dur, ease }, at + i * dur * 0.1);
    });
    return tl;
  }

  /** Linia se „retrage” de la început spre capăt */
  function drawOut(tl, inkObj, at, dur, ease = 'power2.in') {
    inkObj.paths.forEach(p => tl.to(p, { drawSVG: '100% 100%', duration: dur, ease }, at));
    return tl;
  }

  /** Scris de mână: textul se descoperă de la stânga la dreapta */
  function writeIn(tl, elm, at, dur, ease = 'power1.inOut') {
    tl.fromTo(elm, { clipPath: 'inset(-30% 101% -40% -6%)' }, { clipPath: 'inset(-30% -6% -40% -6%)', duration: dur, ease }, at);
    return tl;
  }

  /** ș/ț nu există în fontul de mână: le compunem din s/t + virgulă desenată */
  function fixRo(text) {
    return text.replace(/[șțȘȚ]/g, ch => `<span class="cb">${{ 'ș': 's', 'ț': 't', 'Ș': 'S', 'Ț': 'T' }[ch]}</span>`);
  }

  const clamp01 = v => Math.min(1, Math.max(0, v));
  const smoothstep = v => { const x = clamp01(v); return x * x * (3 - 2 * x); };

  Object.assign(FQ, { NS, prng, el, div, smooth, roughCircle, roughLine, quad, scribble, ink, drawIn, drawOut, writeIn, fixRo, clamp01, smoothstep });
})();
