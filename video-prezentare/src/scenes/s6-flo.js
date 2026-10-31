// Cap. 5 — Flo (1:22–1:34): asistentul offline, întrebările rapide, conversația, RO ⇄ EN.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s6-flo'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { front, svgTop } = FQ.chapter(root, 's6', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '05 / 08', 'Asistentul Flo');
      FQ.beats(front, tl, [
        { t: T + 0.9, word: 'Flo.', sub: 'asistentul tău de călătorie, pe telefon' },
        { t: T + 4.0, word: 'Întreabă.', sub: 'despre loc, îmbarcare, telefon, turbulență' },
        { t: T + 9.0, word: 'RO ⇄ EN.', sub: 'aceeași conversație, fără internet' },
      ], T + meta.dur - 0.1);

      const p = FQ.phone(front, { cx: 1400, cy: 520, h: 820 });
      p.lightUp(tl, T + 0.05, 'flo-top');
      FQ.paper.revealSky(tl, T + 0.45, 1.2, 1400, 520);

      const c = [
        FQ.callout(front, svgTop, tl, T + 1.0, 'Offline · pe telefon', 700, 420, p.pt(210, 339), { color: C.success }),
        FQ.callout(front, svgTop, tl, T + 1.4, 'știe zborul tău', 760, 560, p.pt(60, 640)),
        FQ.callout(front, svgTop, tl, T + 1.8, 'limba', 1640, 120, p.pt(1000, 262), { size: 40, rot: 4 }),
      ];
      c.forEach(x => x.out(tl, T + 2.4));

      // Întrebările rapide, ca abțibilduri
      const qs = ['Ce loc am?', 'La ce oră e îmbarcarea?', 'Cât durează securitatea?', 'Când aterizăm?', 'Ce înseamnă turbulența?', 'Pot folosi telefonul?'];
      const stickers = qs.map((q, i) => {
        const e = FQ.pill(front, q, 110 + (i % 2) * 470, 400 + Math.floor(i / 2) * 120, { fontSize: '30px', transform: `rotate(${[-3, 2, 1.5, -2, -1, 3][i]}deg)` });
        tl.fromTo(e, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', immediateRender: false }, T + 2.2 + i * 0.13);
        gsap.set(e, { opacity: 0 });
        FQ.cue(T + 2.2 + i * 0.13, 'pop', 0.35);
        return e;
      });
      tl.to(stickers.filter((_, i) => i !== 5), { opacity: 0, y: -16, duration: 0.25, stagger: 0.03 }, T + 3.9);
      tl.to(stickers[5], { x: 900, y: -40, scale: 0.7, opacity: 0, duration: 0.45, ease: 'power3.in' }, T + 4.0);

      // Conversația (răspunsuri generate local, capturate pe emulator)
      p.show(tl, T + 4.0, 'flo-chips-2', { dur: 0.25 });
      p.tap(tl, T + 4.35, 815, 1778);
      p.show(tl, T + 4.55, 'flo-typing', { mode: 'cut' });
      p.show(tl, T + 5.3, 'flo-answer-phone', { dur: 0.3 });
      p.zoom(tl, T + 4.6, 1.3, 540, 1480, 0.6);
      const cl = FQ.callout(front, svgTop, tl, T + 5.8, 'răspuns generat local', 640, 560, [1230, 610], { size: 42 });
      cl.out(tl, T + 6.9);
      p.show(tl, T + 7.0, 'flo2-turb', { dur: 0.3 });
      // bula utilizatorului, cu textul întrebării rapide (pe emulator a fost tastată fără diacritice)
      const fix = p.add('Ce înseamnă turbulența?', 506, 1174, { width: '532px', height: '116px', borderRadius: '58px 58px 18px 58px', background: 'linear-gradient(90deg,#3B63FF,#6366F1 60%,#8B5CF6)', color: '#fff', fontSize: '40px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0 });
      tl.set(fix, { opacity: 1 }, T + 7.0);
      p.zoom(tl, T + 7.0, 1.3, 540, 1350, 0.5);
      const ct = FQ.callout(front, svgTop, tl, T + 7.6, 'turbulența, explicată calm', 600, 600, [1230, 640], { size: 42 });
      ct.out(tl, T + 8.85);

      // RO ⇄ EN
      p.zoom(tl, T + 8.9, 1, 540, 1200, 0.4);
      tl.set(fix, { opacity: 0 }, T + 9.1);
      p.show(tl, T + 9.1, 'flo-en', { dur: 0.35 });
      const ce = FQ.callout(front, svgTop, tl, T + 9.4, 'EN', 1660, 120, p.pt(1000, 262), { size: 52, rot: 4 });
      const [dx, dy] = p.pt(540, 2032);
      FQ.underline(svgTop, tl, T + 10.0, dx - 150, dx + 150, dy + 14, { color: C.indigo });
      const dl = FQ.label(front, tl, T + 10.1, 'generat local · poate greși', 680, 860, { size: 36, color: C.indigo });
      return tl;
    },
  };
})();
