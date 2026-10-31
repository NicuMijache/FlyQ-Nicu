// Cap. 3 — Hartă și navigație (0:46–0:56). Ruta A*, instrucțiunile, foaia de jos, etajul și recalcularea
// funcționează în aplicație; planul desenat al terminalului, filtrele, centrarea și 2.5D sunt marcate „în curând”.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s4-harta'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { svg, front, svgTop } = FQ.chapter(root, 's4', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '03 / 08', 'Hartă și navigație');
      FQ.beats(front, tl, [
        { t: T + 0.9, word: 'Pas cu pas.', sub: 'ruta A* prin terminal, calculată în telefon' },
        { t: T + 5.4, word: 'Recalculează.', sub: 'dacă ai luat-o pe alt drum' },
        { t: T + 7.5, word: 'În curând.', color: C.danger, sub: 'harta desenată a terminalului (o integrează un coleg)' },
      ], T + meta.dur - 0.1);

      const p = FQ.phone(front, { cx: 1480, cy: 520, h: 820 });
      p.lightUp(tl, T + 0.05, 'map-route');
      FQ.paper.revealSky(tl, T + 0.45, 1.2, 1480, 520);

      // --- Planul terminalului, schițat (în aplicație e încă placeholder) ---
      const plan = FQ.el('g', {}, svg);
      const walls = [
        [[110, 390], [1080, 390], [1080, 940], [110, 940], [110, 391]],
        [[400, 390], [400, 640]], [[400, 760], [400, 940]],
        [[560, 390], [560, 640]], [[560, 760], [560, 940]],
        [[820, 390], [820, 600]], [[820, 720], [820, 940]],
        [[560, 640], [820, 640]],
      ];
      walls.forEach((w, i) => FQ.drawIn(tl, FQ.ink(plan, FQ.roughLine(w, { seed: 200 + i, jitter: 1.2 }), { color: C.pencil, width: 3 }), T + 0.5 + i * 0.07, 0.35));
      [[870, 430], [970, 430], [870, 840], [970, 840]].forEach(([x, y], i) => FQ.drawIn(tl, FQ.ink(plan, FQ.roughLine([[x, y], [x + 70, y], [x + 70, y + 50], [x, y + 50], [x, y + 1]], { seed: 220 + i }), { color: C.pencil, width: 2.5, thin: false }), T + 0.9 + i * 0.05, 0.3));
      const liftD = FQ.roughLine([[680, 800], [730, 800], [730, 870], [680, 870], [680, 801]], { seed: 230 }) + FQ.roughLine([[705, 812], [705, 858]], { seed: 231 });
      FQ.drawIn(tl, FQ.ink(plan, liftD, { color: C.ink, width: 3 }), T + 1.0, 0.3);
      const zoneLabels = [['check-in', 160, 410], ['securitate', 410, 410], ['duty-free', 600, 410], ['porți', 880, 500], ['lift', 690, 880]].map(([t, x, y], i) =>
        FQ.label(front, tl, T + 0.9 + i * 0.08, t, x, y, { size: 30, rot: 0, color: C.muted }));
      const gates = [['1', 893, 438], ['2', 993, 438], ['3', 893, 848], ['4', 993, 848]].map(([t, x, y]) => {
        const e = FQ.div('meta abs', front, t, { left: x + 'px', top: y + 'px', fontSize: '26px', color: C.muted, opacity: 0 });
        tl.to(e, { opacity: 1, duration: 0.2 }, T + 1.1);
        return e;
      });

      // A*: nodurile explorate se aprind în valuri, apoi drumul albastru se trasează
      const explored = FQ.el('g', {}, svg);
      const start = [170, 880];
      const rand = FQ.prng(240);
      for (let gx = 150; gx < 1060; gx += 58) for (let gy = 430; gy < 930; gy += 58) {
        const x = gx + (rand() - 0.5) * 10, y = gy + (rand() - 0.5) * 10;
        const d = Math.hypot(x - start[0], y - start[1]);
        if (d > 760) continue;
        const dot = FQ.el('circle', { cx: x, cy: y, r: 4, fill: C.pencil, opacity: 0 }, explored);
        tl.to(dot, { opacity: 0.75, duration: 0.15 }, T + 1.3 + d / 1300);
      }
      const routePts = [[170, 880], [330, 880], [330, 700], [480, 700], [640, 700], [705, 790], [705, 760], [860, 660], [905, 870]];
      const routeD = FQ.roughLine(routePts, { seed: 250, jitter: 0.6, step: 30 });
      const route = FQ.ink(svg, routeD, { color: C.accent, width: 9, thin: false });
      FQ.drawIn(tl, route, T + 1.9, 1.0, 'power1.inOut');
      tl.to(explored, { opacity: 0.25, duration: 0.4 }, T + 2.4);
      const you = FQ.el('circle', { r: 13, fill: C.accent, stroke: '#fff', 'stroke-width': 5, cx: 0, cy: 0, opacity: 0 }, svg);
      tl.set(you, { opacity: 1 }, T + 2.0);
      tl.to(you, { motionPath: { path: route.main, align: route.main, alignOrigin: [0.5, 0.5] }, duration: 2.6, ease: 'none' }, T + 2.0);
      FQ.cue(T + 1.9, 'route');

      const instr = [
        [T + 2.05, 'În 49 m, la stânga', 'spre Securitate', 180, 760],
        [T + 2.75, 'Așteaptă la Securitate', 'continuăm după control', 300, 560],
        [T + 3.5, 'Urcă la etajul 1', 'cu liftul', 560, 940 - 230],
        [T + 4.25, 'Ai ajuns', 'la Poarta 3', 700, 920 - 130],
      ];
      instr.forEach(([at, a, b, x, y], i) => {
        const pl = FQ.pill(front, `<div>${a}</div><div style="font-weight:400;font-size:22px;color:${C.muted}">${b}</div>`, x, y, { fontSize: '28px', padding: '12px 22px', borderRadius: '22px', borderColor: i === 3 ? 'rgba(14,159,110,.6)' : undefined });
        tl.fromTo(pl, { opacity: 0, y: 14, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.6)', immediateRender: false }, at);
        gsap.set(pl, { opacity: 0 });
        if (i < 3) tl.to(pl, { opacity: 0, duration: 0.2 }, instr[i + 1][0] - 0.05);
        else tl.to(pl, { opacity: 0, duration: 0.2 }, T + 5.4);
        FQ.cue(at, 'pop', 0.4);
      });
      p.show(tl, T + 4.5, 'map-arrived', { dur: 0.3 });

      // --- Etaj, distanță/timp, deviere și recalculare ---
      const c1 = FQ.callout(front, svgTop, tl, T + 4.7, 'etaj 0 ↔ 1', 1200, 70, p.pt(933, 640), { size: 40, rot: 3 });
      const c2 = FQ.callout(front, svgTop, tl, T + 5.0, 'distanță · timp estimat', 1110, 1000 - 30, p.pt(240, 1925), { size: 36, rot: -2 });
      c1.out(tl, T + 7.4);
      c2.out(tl, T + 7.4);
      tl.to(you, { x: '+=-110', y: '+=110', duration: 0.4, ease: 'power2.inOut' }, T + 5.6);
      const warn = FQ.pill(front, 'Ai deviat de la rută · recalculez…', 300, 960 - 70, { background: 'rgba(255,241,220,.95)', color: C.warningText || '#9E5A00', fontSize: '28px', borderColor: 'rgba(184,106,0,.35)' });
      gsap.set(warn, { opacity: 0 });
      tl.fromTo(warn, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: 'back.out(1.6)', immediateRender: false }, T + 5.8);
      FQ.cue(T + 5.8, 'ding', 0.5);
      const reroute = FQ.ink(svg, FQ.roughLine([[795, 770], [705, 790]], { seed: 260 }), { color: C.accent, width: 8, thin: false });
      reroute.main.setAttribute('stroke-dasharray', '2 14');
      FQ.drawIn(tl, reroute, T + 6.3, 0.4);
      tl.to(you, { x: '+=-90', y: '+=20', duration: 0.6, ease: 'power2.inOut' }, T + 6.4);
      tl.to(warn, { opacity: 0, duration: 0.2 }, T + 7.2);
      const lift = FQ.callout(front, svgTop, tl, T + 6.6, 'rute fără scări → lift', 760, 990 - 40, [740, 860], { size: 34, rot: -2 });
      lift.out(tl, T + 7.4);

      // --- Ce nu e gata: ștampila „în curând” ---
      const stamp = FQ.div('abs', front, '<div style="font-size:64px">în curând</div><div style="font-size:24px;letter-spacing:1px;margin-top:4px">harta desenată · filtre · centrare · 2.5D</div>', {
        left: '300px', top: '560px', padding: '14px 30px', border: '5px solid #D93636', borderRadius: '14px', color: '#D93636', fontFamily: 'Shoulders', textTransform: 'uppercase', textAlign: 'center', background: 'rgba(253,227,227,.82)', transform: 'rotate(-8deg)', opacity: 0, lineHeight: 1,
      });
      tl.fromTo(stamp, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.in', immediateRender: false }, T + 7.6);
      FQ.cue(T + 7.85, 'stamp');
      const chips = ['Toalete', 'Porți', 'Magazine', 'Fumat', 'Prize'].map((c, i) => {
        const e = FQ.div('hand abs', front, c, { left: 140 + i * 170 + 'px', top: '820px', fontSize: '30px', padding: '6px 16px', border: '2.5px dashed ' + C.pencil, borderRadius: '30px', color: C.muted, opacity: 0 });
        tl.to(e, { opacity: 1, duration: 0.2 }, T + 8.0 + i * 0.08);
        return e;
      });
      tl.to([plan, route.g, explored, you, reroute.g], { opacity: 0.35, duration: 0.3 }, T + 7.6);
      return tl;
    },
  };
})();
