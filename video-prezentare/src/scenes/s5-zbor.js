// Cap. 4 — Zbor, offline (0:56–1:22), momentul „wow”: traseul descărcat, semnalul cade, „Sunt în avion”,
// globul 3D real (înregistrat pe emulator), telemetria, GPS vs estimare, „Zbori deasupra” și aterizarea.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};
  const GLOBE_FRAMES = 119; // assets/globe/g001…g119.jpg, 15 fps, din înregistrarea globului

  FQ.scenes['s5-zbor'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { svg, front, svgTop } = FQ.chapter(root, 's5', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '04 / 08', 'Zbor');
      FQ.beats(front, tl, [
        { t: T + 0.9, word: 'Descărcat.', sub: 'traseul e în telefon dinainte de decolare' },
        { t: T + 5.0, word: 'Sunt în avion.', sub: 'după ce se închid ușile' },
        { t: T + 11.0, word: 'Totul în telefon.', size: 100, sub: 'altitudine, viteză, timp și distanță rămasă' },
        { t: T + 16.0, word: 'GPS sau orar.', sub: 'fără GPS, poziția e estimată din orar' },
        { t: T + 19.0, word: 'Zbori deasupra.', size: 100, sub: 'ce e sub tine, explicat pe scurt' },
        { t: T + 21.0, word: 'Ai aterizat.', sub: 'și FlyQ îți spune ce urmează' },
      ], T + meta.dur - 0.1);

      const p = FQ.phone(front, { cx: 1400, cy: 520, h: 820 });
      p.lightUp(tl, T + 0.05, 'flight-ground');
      FQ.paper.revealSky(tl, T + 0.45, 1.2, 1400, 520);

      // --- Zbor pe sol ---
      const [ax, ay] = p.pt(540, 340);
      const r1 = FQ.ring(svgTop, tl, T + 1.1, ax, ay, 175, 40);
      const [bx, by] = p.pt(540, 548);
      const r2 = FQ.ring(svgTop, tl, T + 1.5, bx, by, 170, 26, { color: C.indigo });
      const c1 = FQ.callout(front, svgTop, tl, T + 1.3, '10:40 → 11:50 · 3 h 10 min', 560, 420, [ax - 175, ay], { size: 40 });
      const c2 = FQ.callout(front, svgTop, tl, T + 1.7, '1 975 km · A321neo · loc 14C', 560, 560, [bx - 170, by], { size: 40 });
      const c3 = FQ.callout(front, svgTop, tl, T + 2.1, 'traseu descărcat · offline', 640, 760, p.pt(150, 990), { size: 42, color: C.success });
      [c1, c2, c3].forEach(c => c.out(tl, T + 2.85));
      tl.to([r1.paths, r2.paths].flat(), { opacity: 0, duration: 0.2 }, T + 2.85);

      // --- Liniște: semnalul cade ---
      FQ.paper.hideSky(tl, T + 2.9, 0.5);
      tl.to(p.wrap, { opacity: 0.35, scale: 0.94, duration: 0.5, ease: 'power2.inOut' }, T + 2.9);
      const sig = FQ.el('g', {}, svg);
      const bars = [0, 1, 2, 3].map(i => {
        const x = 200 + i * 70, h = 60 + i * 55;
        const b = FQ.ink(sig, FQ.roughLine([[x, 720], [x, 720 - h]], { seed: 300 + i, jitter: 1 }), { width: 26, thin: false });
        FQ.drawIn(tl, b, T + 2.95 + i * 0.06, 0.2, 'power2.out');
        return b;
      });
      bars.slice().reverse().forEach((b, i) => tl.to(b.main, { opacity: 0.12, duration: 0.15 }, T + 3.4 + i * 0.16));
      const x1 = FQ.ink(sig, FQ.roughLine([[160, 470], [480, 760]], { seed: 310 }), { color: C.danger, width: 10, thin: false });
      const x2 = FQ.ink(sig, FQ.roughLine([[480, 470], [160, 760]], { seed: 311 }), { color: C.danger, width: 10, thin: false });
      FQ.drawIn(tl, x1, T + 4.05, 0.15, 'power2.out');
      FQ.drawIn(tl, x2, T + 4.2, 0.15, 'power2.out');
      FQ.cue(T + 4.05, 'scratch');
      const noSig = FQ.punch(front, tl, T + 3.4, 'Fără semnal.', 560, 520, 150);
      const notUs = FQ.div('whisper abs', front, 'FlyQ nu.', { left: '570px', top: '670px', fontSize: '90px', opacity: 0 });
      tl.to(notUs, { opacity: 1, duration: 0.4, ease: 'power2.out' }, T + 4.4);
      tl.to([sig, noSig, notUs], { opacity: 0, duration: 0.3 }, T + 4.9);

      // --- „Sunt în avion”: comutatorul, cerul saturat ---
      tl.to(p.wrap, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }, T + 4.9);
      p.tap(tl, T + 5.2, 934, 770);
      p.show(tl, T + 5.35, 'flight-inair-a', { dur: 0.3 });
      FQ.paper.revealSky(tl, T + 5.3, 1.0, 1400, 300);
      FQ.paper.airSky(tl, T + 5.4, true, 1.0);
      const ct = FQ.callout(front, svgTop, tl, T + 5.6, 'Sunt în avion', 760, 400, p.pt(860, 243), { size: 44 });
      ct.out(tl, T + 6.4);

      // --- Globul 3D offline ---
      const G0 = T + 6.5;
      const sk = FQ.el('g', {}, svg);
      const gc = [470, 690], gr = 300;
      const gOut = FQ.ink(sk, FQ.roughCircle(gc[0], gc[1], gr, { seed: 320 }), { width: 5 });
      FQ.drawIn(tl, gOut, G0, 0.5);
      // paralele: elipse turtite
      [0.32, 0.7].forEach(s => FQ.drawIn(tl, FQ.ink(sk, `M${gc[0] - gr} ${gc[1]}A${gr} ${gr * s} 0 1 0 ${gc[0] + gr} ${gc[1]}A${gr} ${gr * s} 0 1 0 ${gc[0] - gr} ${gc[1]}`, { color: C.pencil, width: 2 }), G0 + 0.15, 0.4));
      const mer = FQ.ink(sk, `M${gc[0]} ${gc[1] - gr}C${gc[0] - 160} ${gc[1] - 120} ${gc[0] - 160} ${gc[1] + 120} ${gc[0]} ${gc[1] + gr}M${gc[0] - gr} ${gc[1]}C${gc[0] - 100} ${gc[1] + 60} ${gc[0] + 100} ${gc[1] + 60} ${gc[0] + gr} ${gc[1]}`, { color: C.pencil, width: 2.5 });
      FQ.drawIn(tl, mer, G0 + 0.2, 0.4);
      const frame = FQ.div('glass abs', front, null, { left: '150px', top: '360px', width: '640px', height: '640px', borderRadius: '48px', padding: '0', opacity: 0 });
      const frames = [];
      for (let i = 1; i <= GLOBE_FRAMES; i++) {
        const img = document.createElement('img');
        img.src = `../assets/globe/g${String(i).padStart(3, '0')}.jpg`;
        img.style.cssText = 'position:absolute;left:0;top:-72px;width:640px;height:784px;opacity:0';
        frame.appendChild(img);
        frames.push(img);
      }
      tl.fromTo(frame, { opacity: 0, clipPath: 'circle(0% at 50% 52%)' }, { opacity: 1, clipPath: 'circle(75% at 50% 52%)', duration: 0.6, ease: 'power3.out', immediateRender: false }, G0 + 0.6);
      tl.to(sk, { opacity: 0, duration: 0.4 }, G0 + 0.9);
      FQ.cue(G0 + 0.6, 'swell');
      const GV0 = G0 + 0.6, GV1 = T + 11.0;
      let shown = [];
      FQ.renderers.push(t => {
        shown.forEach(im => (im.style.opacity = 0));
        shown = [];
        if (t < GV0 - 0.1 || t > GV1 + 0.4) return;
        const f = Math.min(Math.max((t - GV0) * 15, 0), GLOBE_FRAMES - 1.001);
        const i = Math.floor(f), a = f - i;
        frames[i].style.opacity = 1;
        frames[i + 1].style.opacity = a;
        shown = [frames[i], frames[i + 1]];
      });
      tl.to(frame, { scale: 1.06, duration: 4.4, ease: 'sine.inOut' }, GV0);
      const off = FQ.punch(front, tl, G0 + 0.7, 'Offline.', 830, 240, 120);
      const gl = [
        FQ.callout(front, svgTop, tl, G0 + 1.4, 'arc de cerc mare', 830, 420, [560, 690], { size: 38 }),
        FQ.callout(front, svgTop, tl, G0 + 1.9, 'ore pe pastile', 830, 520, [300, 560], { size: 38, bend: 0.3 }),
        FQ.callout(front, svgTop, tl, G0 + 2.4, 'relief + atmosferă', 830, 620, [640, 420], { size: 38 }),
        FQ.callout(front, svgTop, tl, G0 + 2.9, 'nume în română', 830, 720, [700, 600], { size: 38 }),
      ];
      tl.to(p.wrap, { x: 140, opacity: 0.0, duration: 0.5, ease: 'power2.in' }, G0 + 0.4);
      tl.to(p.wrap, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, T + 11.0);
      gl.forEach(c => c.out(tl, T + 10.6));
      tl.to([frame, off], { opacity: 0, duration: 0.4 }, T + 10.7);

      // --- Telemetrie ---
      p.show(tl, T + 11.0, 'flight-top-gps', { mode: 'cut' });
      const tiles = [
        ['ALTITUDINE', 11294, n => FQ.fmtThousands(n) + ' m', 'FL370'],
        ['VITEZĂ LA SOL', 851, n => n + ' km/h', ''],
        ['TIMP RĂMAS', 132, n => `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, '0')} min`, 'ETA 11:50 ora locală'],
        ['DISTANȚĂ RĂMASĂ', 1371, n => FQ.fmtThousands(n) + ' km', 'din 1 975 km'],
      ].map(([lab, v, fmt, note], i) => {
        const g = FQ.div('glass abs', front, null, { left: 120 + (i % 2) * 400 + 'px', top: 380 + Math.floor(i / 2) * 210 + 'px', width: '370px', height: '185px', borderRadius: '34px', padding: '24px 28px', opacity: 0 });
        FQ.div('', g, lab, { fontSize: '18px', fontWeight: 700, letterSpacing: '1.6px', color: C.text });
        const num = FQ.div('', g, '', { fontSize: '58px', fontWeight: 700, letterSpacing: '-1.5px', color: C.text, marginTop: '8px', whiteSpace: 'nowrap' });
        FQ.div('', g, note, { fontSize: '20px', color: C.muted, marginTop: '2px' });
        tl.fromTo(g, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)', immediateRender: false }, T + 11.2 + i * 0.12);
        FQ.counter(tl, T + 11.3 + i * 0.12, num, v, fmt, 1.1, i === 2 ? 190 : 0);
        return g;
      });
      const pb = FQ.div('glass abs', front, null, { left: '120px', top: '820px', width: '770px', height: '120px', borderRadius: '34px', padding: '22px 30px', opacity: 0 });
      FQ.div('', pb, 'PROGRES ZBOR', { fontSize: '18px', fontWeight: 700, letterSpacing: '1.6px' });
      const track = FQ.div('abs', pb, null, { left: '30px', right: '30px', top: '72px', height: '12px', borderRadius: '6px', background: 'rgba(11,20,48,.10)' });
      const fill = FQ.div('abs', track, null, { left: 0, top: 0, bottom: 0, width: '0%', borderRadius: '6px', background: 'linear-gradient(90deg,#1B2F8F,#2E5BFF,#5B9BFF)' });
      const knob = FQ.div('abs', track, '<svg width="30" height="30" viewBox="-15 -15 30 30"><path transform="rotate(-45) scale(.62)" fill="#fff" d="M22 0C22-2 20-3 17-3H5L-6-18H-11L-4-3H-14L-18-9H-22L-19 0L-22 9H-18L-14 3H-4L-11 18H-6L5 3H17C20 3 22 2 22 0Z"/></svg>',
        { left: '0%', top: '-22px', width: '56px', height: '56px', marginLeft: '-28px', borderRadius: '50%', background: C.accent, border: '4px solid #fff', boxShadow: '0 6px 16px rgba(46,91,255,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
      tl.fromTo(pb, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)', immediateRender: false }, T + 11.7);
      tl.to(fill, { width: '31%', duration: 2.2, ease: 'power2.inOut' }, T + 12.0);
      tl.to(knob, { left: '31%', duration: 2.2, ease: 'power2.inOut' }, T + 12.0);
      tl.to([...tiles, pb], { opacity: 0, y: -20, duration: 0.3, stagger: 0.03 }, T + 15.6);

      // --- GPS vs estimare ---
      p.show(tl, T + 16.0, 'flight-inair-a', { dur: 0.3 });
      const [ex, ey] = p.pt(455, 276);
      const re = FQ.ring(svgTop, tl, T + 16.3, ex, ey, 92, 20, { color: C.warning });
      const ce = FQ.callout(front, svgTop, tl, T + 16.4, '„Apropie-te de geam ca să prindem GPS”', 300, 470, p.pt(70, 480), { size: 34, color: C.warning });
      const halo = FQ.el('circle', { cx: 380, cy: 760, r: 130, fill: 'rgba(184,106,0,.12)', stroke: C.warning, 'stroke-width': 3, 'stroke-dasharray': '6 10', opacity: 0 }, svg);
      const dot = FQ.el('circle', { cx: 380, cy: 760, r: 10, fill: C.accent, opacity: 0 }, svg);
      tl.to([halo, dot], { opacity: 1, duration: 0.3 }, T + 16.5);
      const zl = FQ.label(front, tl, T + 16.7, 'zonă estimată', 530, 700, { size: 40, color: C.warning });
      p.show(tl, T + 17.6, 'flight-top-gps', { dur: 0.3 });
      tl.to([re.paths].flat(), { opacity: 0, duration: 0.2 }, T + 17.5);
      ce.out(tl, T + 17.5);
      tl.to(halo, { attr: { r: 18 }, stroke: C.success, fill: 'rgba(14,159,110,.15)', duration: 0.6, ease: 'power3.inOut' }, T + 17.6);
      tl.to(zl, { opacity: 0, duration: 0.2 }, T + 17.6);
      const [gx, gy] = p.pt(420, 276);
      FQ.ring(svgTop, tl, T + 17.9, gx, gy, 80, 20, { color: C.success });
      const gpl = FQ.label(front, tl, T + 18.0, 'Sursă: GPS · ±15 m', 530, 700, { size: 40, color: C.success });
      tl.to([halo, dot, gpl], { opacity: 0, duration: 0.25 }, T + 18.8);

      // --- Zbori deasupra ---
      p.zoom(tl, T + 19.0, 1.3, 540, 1620, 0.6);
      const cv = FQ.callout(front, svgTop, tl, T + 19.4, 'Viena · Capitala Austriei, pe Dunăre', 360, 560, [1230, 520], { size: 40 });
      cv.out(tl, T + 20.7);
      p.zoom(tl, T + 20.6, 1, 540, 1200, 0.4);

      // --- Aterizare ---
      p.show(tl, T + 21.0, 'landing', { mode: 'up', dur: 0.4 });
      FQ.paper.airSky(tl, T + 21.0, false, 1.0);
      const lc = [
        FQ.callout(front, svgTop, tl, T + 21.5, 'ora locală · fus −2 h', 560, 420, p.pt(80, 770), { size: 40 }),
        FQ.callout(front, svgTop, tl, T + 22.0, 'control la sosire · pașaport', 520, 540, p.pt(70, 1040), { size: 40 }),
        FQ.callout(front, svgTop, tl, T + 22.5, 'poți opri modul avion', 560, 660, p.pt(70, 1235), { size: 40, color: C.success }),
        FQ.callout(front, svgTop, tl, T + 23.0, 'spre Londra · DART', 600, 780, p.pt(70, 1440), { size: 40 }),
      ];
      p.tap(tl, T + 24.4, 540, 1633);
      const cn = FQ.callout(front, svgTop, tl, T + 24.0, 'Zbor nou', 760, 880, p.pt(300, 1633), { size: 44, color: C.accent });
      return tl;
    },
  };
})();
