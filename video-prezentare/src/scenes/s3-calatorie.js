// Cap. 2 — Călătorie (0:28–0:46): cât mai ai, cronologia pașilor, „Pregătește”, acțiunile pe pas,
// „Grăbește-te”, „Ești la poartă” și „Poarta s-a închis”.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s3-calatorie'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { svg, front, svgTop } = FQ.chapter(root, 's3', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '02 / 08', 'Călătorie');
      FQ.beats(front, tl, [
        { t: T + 0.9, word: 'Cât mai ai.', sub: 'până la îmbarcare, numărat la minut' },
        { t: T + 3.0, word: 'Fiecare pas.', sub: 'de la ușa aeroportului până la poartă' },
        { t: T + 8.0, word: 'Pregătește.', sub: 'ce scoți la control, înainte să ajungi' },
        { t: T + 11.0, word: 'Bifezi.', sub: 'și treci la pasul următor' },
        { t: T + 13.2, word: 'Te grăbește.', sub: 'când timpul de mers se strânge' },
        { t: T + 14.4, word: 'Zbor plăcut.', sub: 'ești la poartă; poți lua pașii de la capăt' },
        { t: T + 15.8, word: 'Poarta s-a închis.', size: 92, sub: 'îți spune și asta, clar', color: C.danger },
      ], T + meta.dur - 0.1);

      const p = FQ.phone(front, { cx: 1400, cy: 520, h: 820 });
      p.lightUp(tl, T + 0.05, 'journey-top');
      FQ.paper.revealSky(tl, T + 0.45, 1.2, 1400, 520);

      // --- Cât mai ai ---
      p.zoom(tl, T + 1.0, 1.35, 440, 620, 0.7);
      const c1 = FQ.callout(front, svgTop, tl, T + 1.5, 'poarta se închide la 10:20', 640, 420, [1300, 300], { size: 42 });
      const c2 = FQ.callout(front, svgTop, tl, T + 2.0, 'loc · poartă · îmbarcare', 680, 640, [1250, 640], { size: 42 });
      c1.out(tl, T + 2.85);
      c2.out(tl, T + 2.85);

      // --- Cronologia: schița din stânga oglindește pașii din ecran ---
      p.zoom(tl, T + 3.0, 1.25, 470, 1350, 0.7);
      const steps = [
        ['Ajungi la aeroport', 'done'], ['Check-in · Sărit', 'skip'], ['Securitate · acum ~10 min', 'now'],
        ['Control pașapoarte · Non-Schengen', 'next'], ['Poarta 3', 'next'], ['Îmbarcare · 10:00', 'next'],
      ];
      const tlg = FQ.el('g', {}, svg);
      const X = 150, Y0 = 410, DY = 96;
      const sketchEls = [];
      steps.forEach(([txt, st], i) => {
        const y = Y0 + i * DY, at = T + 3.2 + i * 0.55;
        if (i > 0) {
          const seg = FQ.ink(tlg, FQ.roughLine([[X, y - DY + 24], [X, y - 24]], { seed: 80 + i, jitter: 0.8 }), { color: i <= 2 ? C.success : C.pencil, width: 4, thin: false });
          if (i > 2) seg.main.setAttribute('stroke-dasharray', '3 11');
          FQ.drawIn(tl, seg, at - 0.2, 0.25, 'none');
        }
        const node = FQ.ink(tlg, FQ.roughCircle(X, y, 20, { seed: 90 + i }), { color: st === 'done' ? C.success : st === 'now' ? C.accent : C.pencil, width: st === 'now' ? 6 : 4 });
        FQ.drawIn(tl, node, at, 0.3, 'power2.out');
        if (st === 'done') FQ.tick(tlg, tl, at + 0.2, X, y, 22);
        if (st === 'now') {
          const dot = FQ.el('circle', { cx: X, cy: y, r: 11, fill: C.accent, opacity: 0 }, tlg);
          tl.to(dot, { opacity: 1, duration: 0.2 }, at + 0.2);
          for (let k = 0; k < 2; k++) {
            const ring = FQ.el('circle', { cx: X, cy: y, r: 20, fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }, tlg);
            tl.fromTo(ring, { attr: { r: 20 }, opacity: 0.7 }, { attr: { r: 52 }, opacity: 0, duration: 1.1, repeat: 3, ease: 'power1.out', immediateRender: false }, at + 0.3 + k * 0.55);
          }
          // același inel peste nodul din ecran
          const sr = p.add('', 130 - 60, 1309 - 60, { width: '120px', height: '120px', borderRadius: '50%', border: '6px solid rgba(46,91,255,.8)', opacity: 0 });
          tl.fromTo(sr, { scale: 0.6, opacity: 0.9 }, { scale: 1.5, opacity: 0, duration: 1.1, repeat: 3, ease: 'power1.out', immediateRender: false }, at + 0.3);
        }
        const lab = FQ.label(front, tl, at + 0.1, txt, X + 44, y - 30, { size: st === 'now' ? 44 : 38, rot: 0, color: st === 'now' ? C.accent : st === 'done' ? C.ink : C.muted });
        sketchEls.push(lab);
      });
      tl.to([tlg, ...sketchEls], { opacity: 0, x: -30, duration: 0.3, ease: 'power2.in' }, T + 7.7);

      // --- Pregătește: listele contextuale, ca iconițe schițate ---
      p.zoom(tl, T + 8.0, 1.4, 600, 1600, 0.6);
      const icons = FQ.el('g', {}, svg);
      const items = [
        ['lichide 100 ml · pungă 1 L', 'bag'], ['laptop în tavă', 'laptop'], ['pașaport sau CI', 'pass'],
        ['biletul deschis', 'phone'], ['bagaj de cală · 20 kg', 'case'], ['toaleta · zbor lung', 'wc'],
      ];
      const icoLabels = items.map(([txt, kind], i) => {
        const cx = 170 + (i % 2) * 300, cy = 450 + Math.floor(i / 2) * 175, at = T + 8.3 + i * 0.32;
        const g = FQ.el('g', {}, icons);
        const d = iconPath(kind, cx, cy);
        const ink = FQ.ink(g, d, { width: 3.6, color: C.ink });
        FQ.drawIn(tl, ink, at, 0.4);
        return FQ.label(front, tl, at + 0.15, txt, cx + 62, cy - 22, { size: 30, rot: 0 });
      });
      const ctx = FQ.label(front, tl, T + 10.2, 'lista se schimbă la fiecare pas', 120, 960, { size: 34, color: C.accent, rot: -1 });
      tl.to([icons, ...icoLabels, ctx], { opacity: 0, duration: 0.3 }, T + 10.75);

      // --- Acțiuni pe pas ---
      p.zoom(tl, T + 10.8, 1, 540, 1200, 0.4);
      p.tap(tl, T + 11.15, 599, 1915);
      const ca = FQ.callout(front, svgTop, tl, T + 11.0, 'Arată pe hartă', 760, 760, p.pt(240, 1915));
      p.show(tl, T + 11.3, 'map-route', { mode: 'slide', dur: 0.3 });
      p.show(tl, T + 11.85, 'journey-top', { mode: 'cut' });
      ca.out(tl, T + 11.9);
      p.tap(tl, T + 12.05, 599, 1768);
      const cg = FQ.callout(front, svgTop, tl, T + 11.95, 'Gata, am trecut', 760, 650, p.pt(240, 1768), { color: C.success });
      p.show(tl, T + 12.25, 'journey-step2', { dur: 0.25 });
      cg.out(tl, T + 13.0);

      // Grăbește-te (ceas simulat avansat)
      p.show(tl, T + 13.2, 'journey-hurry', { dur: 0.25 });
      const [hx, hy] = p.pt(540, 685);
      FQ.ring(svgTop, tl, T + 13.45, hx, hy, 165, 24, { color: C.warning });
      const hl = FQ.label(front, tl, T + 13.55, '„Grăbește-te: mai ai ~12 min de mers”', 560, 760, { size: 36, color: C.warning, rot: -1 });
      tl.to(hl, { opacity: 0, duration: 0.2 }, T + 14.3);

      // Ești la poartă + Ia pașii de la capăt
      p.show(tl, T + 14.4, 'journey-done', { dur: 0.3 });
      const [dx, dy] = p.pt(540, 1540);
      const rd = FQ.ring(svgTop, tl, T + 14.7, dx, dy, 150, 26, { color: C.success });
      p.tap(tl, T + 15.3, 540, 1690);
      const cr = FQ.callout(front, svgTop, tl, T + 15.05, 'Ia pașii de la capăt', 720, 820, p.pt(300, 1690), { size: 40 });
      cr.out(tl, T + 15.7);
      tl.to(rd.paths, { opacity: 0, duration: 0.2 }, T + 15.7);

      // Poarta s-a închis
      p.show(tl, T + 15.8, 'journey-closed', { dur: 0.25 });
      const [gx, gy] = p.pt(240, 444);
      FQ.ring(svgTop, tl, T + 16.1, gx, gy, 90, 22, { color: C.danger });
      return tl;
    },
  };

  // Iconițe simple, desenate de mână, în jurul centrului (cx, cy)
  function iconPath(kind, cx, cy) {
    const L = (pts, seed) => FQ.roughLine(pts, { seed, jitter: 1, step: 25 });
    const r = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 1]];
    switch (kind) {
      case 'bag': return L(r(cx - 30, cy - 40, 60, 78), 11) + L([[cx - 30, cy - 26], [cx + 30, cy - 26]], 12) + FQ.roughCircle(cx, cy + 10, 12, { seed: 13 });
      case 'laptop': return L(r(cx - 34, cy - 34, 68, 46), 14) + L([[cx - 46, cy + 22], [cx + 46, cy + 22], [cx + 38, cy + 32], [cx - 38, cy + 32], [cx - 46, cy + 22]], 15);
      case 'pass': return L(r(cx - 28, cy - 40, 56, 80), 16) + FQ.roughCircle(cx, cy - 6, 14, { seed: 17 }) + L([[cx - 16, cy + 24], [cx + 16, cy + 24]], 18);
      case 'phone': return L(r(cx - 24, cy - 42, 48, 84), 19) + L([[cx - 14, cy - 16], [cx + 14, cy - 16]], 20) + L([[cx - 14, cy], [cx + 14, cy]], 21) + L([[cx - 14, cy + 16], [cx + 6, cy + 16]], 22);
      case 'case': return L(r(cx - 34, cy - 26, 68, 62), 23) + L([[cx - 12, cy - 26], [cx - 12, cy - 40], [cx + 12, cy - 40], [cx + 12, cy - 26]], 24) + L([[cx - 18, cy - 12], [cx - 18, cy + 28]], 25) + L([[cx + 18, cy - 12], [cx + 18, cy + 28]], 26);
      default: return FQ.roughCircle(cx - 18, cy - 28, 8, { seed: 27 }) + L([[cx - 18, cy - 16], [cx - 18, cy + 10], [cx - 26, cy + 38]], 28) + L([[cx - 18, cy + 10], [cx - 10, cy + 38]], 29) + FQ.roughCircle(cx + 18, cy - 28, 8, { seed: 30 }) + L([[cx + 18, cy - 16], [cx + 8, cy + 18], [cx + 28, cy + 18], [cx + 18, cy - 16]], 31) + L([[cx + 14, cy + 18], [cx + 14, cy + 38]], 32) + L([[cx + 22, cy + 18], [cx + 22, cy + 38]], 33);
    }
  }
})();
