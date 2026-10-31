// Cap. 6 — Profil și control (1:34–1:46): profilul, limba, biletele, la aterizare, accesibilitatea
// („Reduce transparența” înainte/după), zona demo (ceas simulat, reia pornirea), ștergerea cu confirmare, versiunea.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s7-profil'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { svg, front, svgTop } = FQ.chapter(root, 's7', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '06 / 08', 'Profil și control');
      FQ.beats(front, tl, [
        { t: T + 0.9, word: 'Al tău.', sub: 'datele rămân doar pe acest telefon' },
        { t: T + 3.5, word: 'Accesibil.', sub: 'reduce transparența, rute fără scări' },
        { t: T + 6.5, word: 'Demo.', sub: 'ceas simulat, reia animația de pornire' },
        { t: T + 9.0, word: 'Tu controlezi.', size: 100, sub: 'ștergi tot, dar numai cu confirmare' },
      ], T + meta.dur - 0.1);

      const p = FQ.phone(front, { cx: 1400, cy: 520, h: 820 });
      p.lightUp(tl, T + 0.05, 'profile-top');
      FQ.paper.revealSky(tl, T + 0.45, 1.2, 1400, 520);

      const [ux, uy] = p.pt(260, 258);
      FQ.underline(svgTop, tl, T + 1.0, ux - 80, ux + 90, uy + 12, { color: C.success });
      const c1 = [
        FQ.callout(front, svgTop, tl, T + 1.1, 'datele rămân pe telefon', 640, 400, [ux - 80, uy + 6], { color: C.success, size: 40 }),
        FQ.callout(front, svgTop, tl, T + 1.5, 'limba · schimbare live', 700, 520, p.pt(90, 688), { size: 40 }),
        FQ.callout(front, svgTop, tl, T + 1.9, 'bilete salvate · Activ', 700, 640, p.pt(90, 990), { size: 40 }),
      ];
      c1.forEach(x => x.out(tl, T + 2.4));
      p.show(tl, T + 2.45, 'profile-mid', { mode: 'up', dur: 0.35 });
      const c2 = FQ.callout(front, svgTop, tl, T + 2.7, 'la aterizare: ora locală, reminder mod avion', 420, 400, p.pt(70, 400), { size: 34 });
      c2.out(tl, T + 3.45);

      // Reduce transparența: ecran împărțit, linie de creion care glisează
      p.show(tl, T + 3.5, 'journey-top-fresh', { dur: 0.3 });
      const op = p.show(tl, T + 3.5, 'journey-opaque', { mode: 'cut' });
      tl.set(op, { clipPath: 'inset(0% 0% 0% 100%)' }, T + 3.5);
      tl.to(op, { clipPath: 'inset(0% 0% 0% 50%)', duration: 0.7, ease: 'power3.inOut' }, T + 3.9);
      const [lx, ly0] = p.pt(540, 0), [, ly1] = p.pt(540, 2400);
      const divider = FQ.ink(svgTop, FQ.roughLine([[lx, ly0 + 10], [lx, ly1 - 10]], { seed: 400, jitter: 1.4 }), { width: 4 });
      const knob = FQ.el('circle', { cx: lx, cy: (ly0 + ly1) / 2, r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 4, opacity: 0 }, svgTop);
      gsap.set([divider.g, knob], { x: p.sw / 2 });
      tl.to([divider.g, knob], { x: 0, duration: 0.7, ease: 'power3.inOut' }, T + 3.9);
      tl.set(knob, { opacity: 1 }, T + 3.9);
      FQ.drawIn(tl, divider, T + 3.75, 0.3);
      const sl = FQ.label(front, tl, T + 4.6, 'sticlă', 1110, 960, { size: 46, rot: -2 });
      const ol = FQ.label(front, tl, T + 4.8, 'opac', 1450, 960, { size: 46, rot: 2 });
      const st = FQ.label(front, tl, T + 5.2, 'rute fără scări → doar lifturi', 600, 560, { size: 38, color: C.accent });
      tl.to([divider.paths, knob, sl, ol, st].flat(), { opacity: 0, duration: 0.25 }, T + 6.35);
      tl.to(op, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.01 }, T + 6.5);

      // Zona demo
      p.show(tl, T + 6.5, 'profile-demo', { dur: 0.3 });
      p.zoom(tl, T + 6.5, 1.3, 540, 1500, 0.5);
      p.tap(tl, T + 6.95, 309, 1541);
      const pip = FQ.div('glass abs', front, null, { left: '120px', top: '420px', width: '520px', height: '220px', borderRadius: '36px', padding: '26px 32px', opacity: 0 });
      FQ.div('', pip, 'PÂNĂ LA ÎMBARCARE', { fontSize: '18px', fontWeight: 700, letterSpacing: '1.6px', color: C.muted });
      const cnt = FQ.div('', pip, '', { fontSize: '86px', fontWeight: 800, letterSpacing: '-2.5px', marginTop: '6px', whiteSpace: 'nowrap' });
      tl.fromTo(pip, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'back.out(1.5)', immediateRender: false }, T + 6.7);
      FQ.counter(tl, T + 7.05, cnt, 67, n => `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, '0')} min`, 0.6, 97);
      const cc = FQ.label(front, tl, T + 7.1, '+30 min pe ceasul simulat', 130, 670, { size: 38 });
      p.tap(tl, T + 7.9, 540, 1699);
      const mini = FQ.el('g', { opacity: 0 }, svg);
      const mg = FQ.el('g', { transform: 'translate(130 735) scale(1.15)' }, mini);
      FQ.flowGradient(FQ.el('defs', {}, mini), 'flowMini');
      ['F', 'l', 'y'].forEach(k => FQ.el('path', { d: FQ.LOGO[k], fill: 'url(#flowMini)' }, mg));
      FQ.el('circle', { cx: 270, cy: 92, r: 56, fill: 'none', stroke: 'url(#flowMini)', 'stroke-width': 14 }, mg);
      FQ.el('path', { d: FQ.LOGO.tail, stroke: 'url(#flowMini)', 'stroke-width': 15, 'stroke-linecap': 'round' }, mg);
      FQ.el('path', { d: FQ.LOGO.plane, fill: C.brandPlane, transform: 'translate(290 72) rotate(-22) scale(.9)' }, mg);
      tl.to(cc, { opacity: 0, duration: 0.2 }, T + 7.85);
      tl.fromTo(mini, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, T + 8.05);
      const rl = FQ.label(front, tl, T + 8.2, 'reia animația de pornire', 140, 940, { size: 38 });
      tl.to([pip, mini, rl], { opacity: 0, duration: 0.25 }, T + 8.85);

      // Ștergerea, cu dialog de confirmare
      p.zoom(tl, T + 8.8, 1, 540, 1200, 0.3);
      p.show(tl, T + 9.0, 'profile-clear-dialog', { dur: 0.25 });
      const [ax, ay] = p.pt(655, 1367);
      FQ.ring(svgTop, tl, T + 9.4, ax, ay, 46, 22);
      const cd = FQ.callout(front, svgTop, tl, T + 9.3, '„Ștergi toate datele?” · Anulează', 480, 600, p.pt(160, 1260), { size: 38 });
      p.tap(tl, T + 10.3, 655, 1367);
      p.show(tl, T + 10.5, 'profile-demo', { dur: 0.25 });
      cd.out(tl, T + 10.5);
      const cv = FQ.callout(front, svgTop, tl, T + 10.7, 'v0.1 · Craiova Hackathon V2.0', 520, 800, p.pt(250, 2029), { size: 38 });
      return tl;
    },
  };
})();
