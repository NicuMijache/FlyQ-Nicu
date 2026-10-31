// Cap. 1 — Adaugi biletul (0:10–0:28): cele 3 căi, scanare, BCBP (eroare → valid → „Ce am citit”),
// verificarea cu loader-ul, boarding pass-ul și pastila de sus.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s2-bilet'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { scene, svg, front, svgTop } = FQ.chapter(root, 's2', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '01 / 08', 'Adaugi biletul');

      FQ.beats(front, tl, [
        { t: T + 0.9, word: 'Trei căi.', sub: 'scanezi, lipești codul sau pornești cu demo-ul' },
        { t: T + 2.4, word: 'Scanezi.', sub: 'codul de pe bilet sau din aplicația companiei' },
        { t: T + 5.4, word: 'Lipești.', sub: 'textul BCBP din e-mail, validat pe loc' },
        { t: T + 10.4, word: 'Verificăm.', sub: 'cartea de îmbarcare, citită local' },
        { t: T + 11.9, word: 'Biletul tău.', sub: 'ca în Wallet, cu cod de bare' },
        { t: T + 16.4, word: 'Mereu sus.', sub: 'ruta, poarta și decolarea dintr-o privire' },
      ], T + meta.dur - 0.1);
      const p = FQ.phone(front, { cx: 1400, cy: 520, h: 820 });
      p.lightUp(tl, T + 0.05, 'add');
      FQ.paper.revealSky(tl, T + 0.45, 1.2, 1400, 520);

      // --- Cele trei căi ---
      const c1 = [
        FQ.callout(front, svgTop, tl, T + 1.0, 'Scanează', 760, 470, p.pt(70, 1260)),
        FQ.callout(front, svgTop, tl, T + 1.25, 'Lipește codul', 690, 570, p.pt(70, 1525)),
        FQ.callout(front, svgTop, tl, T + 1.5, 'Bilet demo', 760, 670, p.pt(70, 1775)),
        FQ.callout(front, svgTop, tl, T + 1.85, 'RO / EN', 1640, 150, p.pt(1000, 200), { size: 38, rot: 4 }),
      ];
      const [bx, by] = p.pt(557, 1750);
      const r1 = FQ.ring(svgTop, tl, T + 1.75, bx, by, 34, 16);
      const [ux, uy] = p.pt(540, 2252);
      const r2 = FQ.ring(svgTop, tl, T + 2.0, ux, uy, 150, 22, { color: C.success });
      const priv = FQ.label(front, tl, T + 2.05, 'rămâne doar pe telefon', 760, 880, { size: 40, color: C.success, rot: -2 });
      const out1 = T + 2.35;
      c1.forEach(c => c.out(tl, out1));
      tl.to([r1.paths, r2.paths].flat(), { opacity: 0, duration: 0.25 }, out1);
      tl.to(priv, { opacity: 0, duration: 0.25 }, out1);

      // --- Scanare (cameră simulată în demo: lanterna, linia, „Cod găsit” refăcute după ScanScreen.tsx) ---
      const S = T + 2.4;
      p.show(tl, S, 'scan', { mode: 'slide' });
      const glow = p.add('', 42, 311, { width: '996px', height: '1716px', borderRadius: '70px', background: 'radial-gradient(ellipse at 50% 55%, rgba(127,163,255,.30), rgba(42,46,58,.55) 70%)', opacity: 0 });
      const line = p.add('', 183, 900, { width: '714px', height: '8px', borderRadius: '4px', background: '#7FA3FF', boxShadow: '0 0 30px 8px rgba(127,163,255,.65)', opacity: 0 });
      const found = p.add('<span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:#0E9F6E;color:#fff;font-size:24px;line-height:34px;text-align:center;margin-right:14px">✓</span>Cod găsit', 327, 355,
        { width: '426px', height: '90px', borderRadius: '45px', background: '#23262F', border: '2px solid rgba(255,255,255,.25)', color: '#fff', fontSize: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0 });
      const flash = p.add('', 42, 311, { width: '996px', height: '1716px', borderRadius: '70px', background: 'rgba(255,255,255,.18)', opacity: 0 });
      p.tap(tl, S + 0.5, 282, 2205);
      tl.to(glow, { opacity: 1, duration: 0.3 }, S + 0.55);
      tl.set(line, { opacity: 1 }, S + 0.6);
      tl.fromTo(line, { y: 0 }, { y: 520, duration: 0.65, ease: 'power1.inOut', yoyo: true, repeat: 2, immediateRender: false }, S + 0.6);
      tl.set(line, { opacity: 0 }, S + 2.55);
      tl.to(found, { opacity: 1, duration: 0.2 }, S + 2.55);
      tl.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, S + 2.55);
      FQ.cue(S + 2.55, 'ding');
      const c2 = [
        FQ.callout(front, svgTop, tl, S + 0.4, 'lanternă', 880, 760, p.pt(150, 2205)),
        FQ.callout(front, svgTop, tl, S + 1.0, 'PDF417 · Aztec · QR', 590, 640, p.pt(230, 2083), { size: 40 }),
        FQ.callout(front, svgTop, tl, S + 2.6, 'Cod găsit', 860, 250, p.pt(330, 400), { color: C.success }),
      ];
      const sim = FQ.div('meta abs', front, 'cameră simulată în versiunea demo', { left: '1225px', top: '950px', fontSize: '17px', opacity: 0 });
      tl.to(sim, { opacity: 1, duration: 0.3 }, S + 0.3);
      c2.forEach(c => c.out(tl, S + 2.95));
      tl.to(sim, { opacity: 0, duration: 0.25 }, S + 2.95);

      // --- Lipește codul: eroare, apoi valid, apoi „Ce am citit” ---
      tl.set([glow, found, flash], { opacity: 0 }, T + 5.4);
      const P = T + 5.4;
      p.show(tl, P, 'paste-empty', { mode: 'slide' });
      p.show(tl, P + 0.45, 'paste-err', { dur: 0.25 });
      FQ.cue(P + 0.3, 'type', 0.6);
      const [ex, ey] = p.pt(360, 767);
      const r3 = FQ.ring(svgTop, tl, P + 0.85, ex, ey, 112, 22, { color: C.danger });
      const c3 = FQ.callout(front, svgTop, tl, P + 1.0, 'validare pe loc', 700, 430, [ex - 70, ey - 18], { color: C.danger });
      const err = FQ.label(front, tl, P + 1.35, '„Codul trebuie să înceapă cu M”', 640, 510, { size: 34, color: C.danger, rot: -1 });
      tl.to([r3.paths].flat(), { opacity: 0, duration: 0.2 }, P + 1.95);
      c3.out(tl, P + 1.95);
      tl.to(err, { opacity: 0, duration: 0.2 }, P + 1.95);
      p.show(tl, P + 2.0, 'paste-ok', { dur: 0.3 });
      const [vx, vy] = p.pt(110, 770);
      FQ.tick(svgTop, tl, P + 2.3, vx - 40, vy, 34);
      const okL = FQ.label(front, tl, P + 2.3, 'Cod valid', 850, 420, { color: C.success });
      tl.to(okL, { opacity: 0, duration: 0.2 }, P + 2.5 + 0.4);
      p.zoom(tl, P + 2.5, 1.25, 540, 1270, 0.7);
      const fields = ['Pasager', 'PNR', 'Ruta', 'Zbor', 'Data', 'Loc', 'Secvență'];
      const fl = FQ.div('abs', front, null, { left: '760px', top: '330px' });
      const ce = FQ.div('punch', fl, 'Ce am citit', { fontSize: '64px', opacity: 0 });
      tl.to(ce, { opacity: 1, duration: 0.3 }, P + 2.6);
      const rows = fields.map((f, i) => {
        const row = FQ.div('hand', fl, FQ.fixRo(f), { fontSize: '44px', marginTop: '6px', paddingLeft: '52px', position: 'relative' });
        FQ.writeIn(tl, row, P + 2.8 + i * 0.22, 0.25);
        const chk = FQ.div('abs', row, '✓', { left: '0', top: '2px', color: C.success, fontFamily: 'Brico', fontWeight: 700, fontSize: '38px', opacity: 0 });
        tl.to(chk, { opacity: 1, duration: 0.15 }, P + 2.9 + i * 0.22);
        FQ.cue(P + 2.9 + i * 0.22, 'tick', 0.35);
        return row;
      });
      tl.to(fl, { opacity: 0, x: -30, duration: 0.3, ease: 'power2.in' }, P + 4.55);
      p.zoom(tl, P + 4.4, 1, 540, 1200, 0.5);
      const c4 = FQ.callout(front, svgTop, tl, P + 4.55, 'IATA Resolution 792', 640, 840, p.pt(150, 2250), { size: 40 });
      c4.out(tl, P + 4.95);

      // --- Verificarea, cu loader-ul animat peste captura reală ---
      const L = T + 10.4;
      p.show(tl, L, 'loader-b', { dur: 0.2 });
      const ldBack = p.add('', 450, 1050, { width: '180px', height: '170px', borderRadius: '40px', background: '#EDEEF4', opacity: 0 });
      const ld = FQ.buildLoader(p.add('', 470, 1070, { opacity: 0 }), 140);
      const ldHolder = ld.svg.parentNode;
      tl.set([ldBack, ldHolder], { opacity: 1 }, L);
      tl.set([ldBack, ldHolder], { opacity: 0 }, L + 1.5);
      FQ.renderers.push(t => ld.update(t - L));
      const lv = FQ.label(front, tl, L + 0.2, 'verificăm biletul', 700, 470, { size: 42 });
      tl.to(lv, { opacity: 0, duration: 0.2 }, L + 1.3);

      // --- Biletul: schița se perforează și devine boarding pass-ul real ---
      const B = T + 11.9;
      const tk = FQ.el('g', {}, svg);
      const tkPath = 'M360 440 h 600 v 150 a 26 26 0 0 0 0 52 v 210 h -600 v -210 a 26 26 0 0 0 0 -52 Z';
      const tkInk = FQ.ink(tk, tkPath, { width: 4.5 });
      const perf = FQ.ink(tk, 'M390 616 h 540', { width: 4, thin: false });
      perf.main.setAttribute('stroke-dasharray', '4 14');
      const tkFill = FQ.el('path', { d: tkPath, fill: 'rgba(255,255,255,.62)', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 2, opacity: 0 }, tk);
      tk.insertBefore(tkFill, tk.firstChild);
      const bars = FQ.el('g', { stroke: C.text, 'stroke-width': 4 }, tk);
      const rand = FQ.prng(31);
      let bxp = 420;
      while (bxp < 900) { FQ.el('path', { d: `M${bxp} 690v100`, 'stroke-width': 2 + Math.floor(rand() * 4) }, bars); bxp += 7 + Math.floor(rand() * 9); }
      const tkTxt = FQ.el('text', { x: 400, y: 540, 'font-family': 'Shoulders', 'font-size': 92, fill: C.ink }, tk);
      tkTxt.textContent = 'CRA → LTN';
      gsap.set([bars, tkTxt, perf.main, tkFill], { opacity: 0 });
      FQ.drawIn(tl, tkInk, B, 0.6);
      tl.fromTo(perf.main, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, B + 0.4);
      FQ.cue(B + 0.45, 'perf');
      tl.fromTo([bars, tkTxt], { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.1, immediateRender: false }, B + 0.5);
      tl.fromTo(tkFill, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, B + 0.75);
      gsap.set(tk, { transformOrigin: '660px 640px' });
      tl.to(tk, { x: 720, y: -100, scale: 0.45, opacity: 0, duration: 0.55, ease: 'power3.in' }, B + 1.05);
      FQ.cue(B + 1.05, 'whoosh', 0.6);
      p.show(tl, B + 1.3, 'pass-added', { mode: 'up', dur: 0.4 });
      const beam = p.add('', 90, 1540, { width: '30px', height: '150px', background: 'linear-gradient(90deg, rgba(46,91,255,0), rgba(46,91,255,.75), rgba(46,91,255,0))', opacity: 0 });
      tl.set(beam, { opacity: 1 }, B + 1.9);
      tl.fromTo(beam, { x: 0 }, { x: 880, duration: 0.7, ease: 'power1.inOut', immediateRender: false }, B + 1.9);
      tl.set(beam, { opacity: 0 }, B + 2.6);
      FQ.cue(B + 1.9, 'scan');
      const c5 = [
        FQ.callout(front, svgTop, tl, B + 1.7, 'ca în Wallet', 820, 300, p.pt(60, 640)),
        FQ.callout(front, svgTop, tl, B + 2.0, 'cod de bare BCBP', 690, 620, p.pt(80, 1610)),
        FQ.callout(front, svgTop, tl, B + 2.35, 'bilet adăugat · îl găsești în Profil', 700, 120, p.pt(160, 377), { size: 36, color: C.success }),
      ];
      p.tap(tl, B + 3.4, 540, 2206);
      const c6 = FQ.callout(front, svgTop, tl, B + 3.2, 'Începe călătoria', 780, 820, p.pt(80, 2206));
      c5.forEach(c => c.out(tl, B + 3.5));
      c6.out(tl, B + 3.9);

      // --- Pastila de sus ---
      const K = T + 16.4;
      p.show(tl, K, 'journey-top-fresh', { mode: 'slide' });
      p.zoom(tl, K + 0.2, 1.5, 480, 330, 0.6);
      const c7 = FQ.callout(front, svgTop, tl, K + 0.45, 'pastila de sus', 760, 430, [1230, 260], { size: 44 });
      const c8 = FQ.label(front, tl, K + 0.8, 'o atingi → biletul', 760, 520, { size: 38, color: C.accent });
      p.zoom(tl, T + meta.dur - 0.4, 1, 540, 1200, 0.4);
      return tl;
    },
  };
})();
