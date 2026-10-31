// Cap. 0 — Hook + pornire (0:00–0:10)
// Ceasul și întrebările se încâlcesc într-un ghem → ghemul devine lupa FlyQ → pornirea reală
// (FlyQSplashIntro.tsx, aceleași faze, încetinite ×1,15) → tripticul loader-ului → tagline.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  // Logo-ul mare în cadru: cutia logo-ului (centrul 190, 101.5) → centrul (960, 470), scara 2,6
  const S = 2.6;
  const LX = 960 - 190 * S, LY = 470 - 101.5 * S;
  const toStage = (x, y) => [LX + x * S, LY + y * S];

  // Constantele din FlyQSplashIntro.tsx, convertite din puncte (font 56) în unități de logo (literă de 94)
  const K = 1.15;               // tempo: pornirea reală ×1,15, ca să se citească în video
  const MAG_R = 72;             // raza în care lupa mărește litera (mai mică decât în app: literele logo-ului sunt mai strânse)
  const START_X = -60;          // de unde pleacă lupa (stânga lui „F”)
  const LETTER_RISE = 28;
  const START_SCALE = 0.6 * 1.22; // lensIn = 0 × lupa „de citit”

  FQ.scenes['s1-hook'] = {
    build(root, meta) {
      const T = meta.start;
      const tl = gsap.timeline();
      const scene = FQ.div('scene', root);
      scene.id = 's1';
      const camera = document.getElementById('camera');

      // ---------- Schița: titlu, ceas, întrebări, ghem ----------
      const ink = FQ.el('svg', { class: 'full', viewBox: '0 0 1920 1080' }, scene);

      const title = FQ.div('abs', scene, null, { left: '110px', top: '78px' });
      FQ.div('punch', title, 'Aeroportul.', { fontSize: '150px' });
      FQ.div('whisper', title, 'unde ceasul merge mai repede decât tine.', { fontSize: '50px', marginTop: '8px', color: C.text2 });

      const CX = 1440, CY = 610, R = 250;
      const clock = FQ.el('g', {}, ink);
      FQ.ink(clock, FQ.roughCircle(CX, CY, R, { seed: 21, wobble: 0.012 }), { width: 7 });
      FQ.ink(clock, FQ.roughCircle(CX, CY, R - 20, { seed: 22, overshoot: 0.03 }), { color: C.pencil, width: 2.2, thin: false });
      FQ.ink(clock, FQ.roughLine([[CX - 26, CY - R - 6], [CX - 18, CY - R - 34], [CX + 18, CY - R - 34], [CX + 26, CY - R - 6]], { seed: 23, jitter: 1 }), { width: 6 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, major = i % 3 === 0;
        const r0 = R - (major ? 62 : 46), r1 = R - 34;
        FQ.ink(clock, FQ.roughLine([[CX + Math.cos(a) * r0, CY + Math.sin(a) * r0], [CX + Math.cos(a) * r1, CY + Math.sin(a) * r1]], { seed: 30 + i, jitter: 0.8 }), { width: major ? 7 : 3.5, thin: false });
      }
      const hourHand = FQ.ink(clock, FQ.roughLine([[CX, CY], [CX, CY - 120]], { seed: 44, jitter: 1 }), { width: 10, thin: false }).g;
      const minuteHand = FQ.ink(clock, FQ.roughLine([[CX, CY], [CX, CY - 190]], { seed: 45, jitter: 1 }), { width: 6, thin: false }).g;
      FQ.el('circle', { cx: CX, cy: CY, r: 11, fill: C.ink }, clock);
      gsap.set(hourHand, { rotation: -60, svgOrigin: `${CX} ${CY}` });

      const BX = 640, BY = 610;
      const questions = [
        { text: 'Poarta?', x: 220, y: 290, rot: -6, size: 74, from: [330, 395], ctrl: [400, 540], to: [570, 575] },
        { text: 'Securitate?', x: 760, y: 320, rot: 5, size: 70, from: [880, 425], ctrl: [830, 530], to: [715, 580] },
        { text: 'Bagaj?', x: 200, y: 860, rot: -3, size: 74, from: [310, 850], ctrl: [420, 770], to: [575, 680] },
        { text: 'Cât mai am?', x: 760, y: 880, rot: 4, size: 70, from: [880, 870], ctrl: [800, 750], to: [705, 665] },
      ];
      const qEls = questions.map((q, i) => {
        const e = FQ.div('hand abs', scene, FQ.fixRo(q.text), { left: q.x + 'px', top: q.y + 'px', fontSize: q.size + 'px', transform: `rotate(${q.rot}deg)` });
        q.arrow = FQ.ink(ink, FQ.roughLine(FQ.quad(q.from, q.ctrl, q.to, 12), { seed: 50 + i, jitter: 2, step: 40 }), { color: C.pencil, width: 3.4 });
        return e;
      });
      const ball = FQ.ink(ink, FQ.scribble(BX, BY, 170, { seed: 9, points: 170, turns: 7 }), { width: 5 });

      // Poster (cadrul 0): titlul și ceasul sunt deja pe hârtie; acul fuge, întrebările se scriu, ghemul se strânge
      tl.to(minuteHand, { rotation: 540, svgOrigin: `${CX} ${CY}`, duration: 2.5, ease: 'power2.in' }, T);
      tl.to(hourHand, { rotation: -15, svgOrigin: `${CX} ${CY}`, duration: 2.5, ease: 'power2.in' }, T);
      questions.forEach((q, i) => {
        const at = T + 0.2 + i * 0.35;
        FQ.writeIn(tl, qEls[i], at, 0.45);
        FQ.drawIn(tl, q.arrow, at + 0.3, 0.55);
      });
      FQ.drawIn(tl, ball, T + 1.1, 1.4, 'power1.inOut');
      tl.to(camera, { scale: 1.045, x: (960 - BX) * 0.045, y: (540 - BY) * 0.045, duration: 2.5, ease: 'sine.inOut' }, T);

      // ---------- Ghemul → lupa ----------
      const M = T + 2.5;
      tl.to(qEls, { opacity: 0, y: -24, duration: 0.35, stagger: 0.05, ease: 'power2.in' }, M);
      questions.forEach(q => FQ.drawOut(tl, q.arrow, M - 0.05, 0.4));
      tl.to(title, { x: -80, opacity: 0, duration: 0.45, ease: 'power2.in' }, M);
      tl.to(clock, { x: 140, opacity: 0, rotation: 8, svgOrigin: `${CX} ${CY}`, duration: 0.5, ease: 'power2.in' }, M);
      tl.to(ball.paths[1], { opacity: 0, duration: 0.25 }, M);
      tl.to(camera, { scale: 1, x: 0, y: 0, duration: 0.8, ease: 'power3.inOut' }, M);
      const [sx, sy] = toStage(START_X, FQ.LOGO.lens.cy);
      const sr = FQ.LOGO.lens.r * S * START_SCALE;
      const circle = `M${sx} ${sy - sr}A${sr} ${sr} 0 1 1 ${sx} ${sy + sr}A${sr} ${sr} 0 1 1 ${sx} ${sy - sr}`;
      tl.to(ball.main, { morphSVG: circle, attr: { 'stroke-width': FQ.LOGO.lens.w * S * START_SCALE }, duration: 0.8, ease: 'power3.inOut' }, M);

      // ---------- Pornirea (FlyQSplashIntro) ----------
      const T0 = T + 3.3;
      const logoSvg = FQ.el('svg', { class: 'full', viewBox: '0 0 1920 1080' }, scene);
      const defs = FQ.el('defs', {}, logoSvg);
      FQ.flowGradient(defs, 'flow1');
      const trailMask = FQ.el('mask', { id: 'trailMask1', maskUnits: 'userSpaceOnUse', x: -100, y: -100, width: 600, height: 400 }, defs);
      const trailReveal = FQ.el('path', { d: FQ.LOGO.trail, stroke: '#fff', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, trailMask);
      const logo = FQ.el('g', { transform: `translate(${LX} ${LY}) scale(${S})` }, logoSvg);
      const letters = ['F', 'l', 'y'].map(k => FQ.el('path', { d: FQ.LOGO[k], fill: 'url(#flow1)', opacity: 0 }, logo));
      const L = FQ.LOGO.lens;
      const lensG = FQ.el('g', { opacity: 0 }, logo);
      FQ.el('circle', { cx: L.cx, cy: L.cy, r: L.r, fill: 'none', stroke: 'url(#flow1)', 'stroke-width': L.w }, lensG);
      const tail = FQ.el('path', { d: FQ.LOGO.tail, stroke: 'url(#flow1)', 'stroke-width': 15, 'stroke-linecap': 'round', fill: 'none' }, lensG);
      FQ.el('path', { d: FQ.LOGO.trail, fill: 'none', stroke: 'url(#flow1)', 'stroke-width': 3, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round', mask: 'url(#trailMask1)' }, lensG);
      const glint = FQ.el('path', { d: FQ.LOGO.glint, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, lensG);
      const plane = FQ.el('path', { d: FQ.LOGO.plane, fill: C.brandPlane, opacity: 0 }, lensG);

      const sub = FQ.div('abs', scene, null, { left: '0', right: '0', top: '690px', textAlign: 'center', fontSize: '50px', color: C.text2, fontWeight: 400 });
      const subWords = 'Aeroportul Internațional Craiova'.split(' ').map(w => {
        const s = document.createElement('span');
        s.textContent = w;
        s.style.cssText = 'display:inline-block;margin:0 9px;opacity:0';
        sub.appendChild(s);
        return s;
      });
      const label = FQ.div('hand abs', scene, FQ.fixRo('animația de pornire'), { left: '1330px', top: '850px', fontSize: '44px', transform: 'rotate(-4deg)' });
      const labelArrow = FQ.ink(ink, FQ.roughLine(FQ.quad([1420, 840], [1400, 770], [1290, 755], 10), { seed: 61, jitter: 1.4 }), { width: 3.4 });

      const P = { lensIn: 0, glide: 0, land: 0, letters: 0, words: 0, px: -70, py: 65, prot: -55, planeOp: 0, glint: 0 };
      tl.set(ball.main, { opacity: 0 }, T0);
      tl.set(lensG, { opacity: 1 }, T0);
      tl.fromTo(tail, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.3 * K, ease: 'power3.inOut' }, T0 + 0.25 * K);
      tl.to(P, { letters: 3, duration: 0.45 * K, ease: 'power1.out' }, T0 + 0.05 * K);
      tl.to(P, { lensIn: 1, duration: 0.55 * K, ease: 'back.out(1.7)' }, T0);
      tl.to(P, { glide: 1, duration: 1.3 * K, ease: 'sine.inOut' }, T0 + 0.4 * K);
      tl.to(P, { land: 1, duration: 0.4 * K, ease: 'power1.out' }, T0 + 1.62 * K);
      tl.to(P, { planeOp: 1, duration: 0.15 * K, ease: 'none' }, T0 + 1.68 * K);
      tl.to(P, { px: 0, py: 0, duration: 0.5 * K, ease: 'power3.out' }, T0 + 1.68 * K);
      tl.to(P, { prot: -22, duration: 0.5 * K, ease: 'back.out(1.6)' }, T0 + 1.68 * K);
      tl.fromTo(trailReveal, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.35 * K, ease: 'power2.out' }, T0 + 1.7 * K);
      tl.to(P, { glint: 1, duration: 0.45 * K, ease: 'sine.inOut' }, T0 + 1.95 * K);
      tl.to(P, { words: 3, duration: (0.04 * 3 + 0.35) * K, ease: 'none' }, T0 + 1.75 * K);
      FQ.paper.revealSky(tl, T0 + 0.4, 2.2, ...toStage(L.cx, L.cy));
      tl.to(camera, { scale: 1.03, duration: 6.7, ease: 'sine.inOut' }, T0);
      FQ.writeIn(tl, label, T0 + 1.3, 0.5);
      FQ.drawIn(tl, labelArrow, T0 + 1.6, 0.45);

      const lc = FQ.LOGO.letterCenters;
      FQ.renderers.push(() => {
        const settle = FQ.clamp01((P.glide - 0.8) / 0.2);
        const reading = 1 + 0.22 * (1 - FQ.smoothstep(settle));
        const bump = 1 + 0.12 * Math.sin(Math.PI * P.land);
        const sc = (0.6 + 0.4 * P.lensIn) * reading * bump;
        const dx = (1 - P.glide) * (START_X - L.cx);
        const dy = -Math.sin(P.glide * Math.PI * 3) * 9;
        const rot = Math.sin(P.glide * Math.PI * 2) * -9;
        lensG.setAttribute('transform', `translate(${dx} ${dy}) translate(${L.cx} ${L.cy}) rotate(${rot}) scale(${sc}) translate(${-L.cx} ${-L.cy})`);
        const lensX = L.cx + dx;
        letters.forEach((el, i) => {
          const p = FQ.clamp01(P.letters - i);
          const m = Math.max(0, 1 - Math.abs(lensX - lc[i]) / MAG_R);
          const mag = P.lensIn > 0 ? m * m * (3 - 2 * m) : 0;
          el.setAttribute('opacity', p);
          el.setAttribute('transform', `translate(0 ${(1 - p) * LETTER_RISE - mag * 4.7}) translate(${lc[i]} 93) scale(${1 + 0.28 * mag}) translate(${-lc[i]} -93)`);
        });
        plane.setAttribute('opacity', P.planeOp);
        plane.setAttribute('transform', `translate(${290 + P.px} ${72 + P.py}) rotate(${P.prot}) scale(.9)`);
        const a = FQ.clamp01(P.glint * 1.3 - 0.3) * 100, b = FQ.clamp01(P.glint * 1.3) * 100;
        gsap.set(glint, { drawSVG: `${a}% ${b}%`, opacity: Math.sin(Math.PI * P.glint) });
        subWords.forEach((w, i) => {
          const p = FQ.clamp01(P.words - i);
          w.style.opacity = p;
          w.style.transform = `translateY(${(1 - p) * 38}px)`;
        });
      });

      // ---------- Tripticul loader-ului ----------
      const L0 = T + 6.3;
      tl.to(logoSvg, { scale: 0.52, y: -235, transformOrigin: '960px 470px', duration: 0.7, ease: 'power3.inOut' }, L0);
      tl.to(sub, { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in' }, L0);
      tl.to(label, { opacity: 0, duration: 0.25 }, L0);
      FQ.drawOut(tl, labelArrow, L0, 0.3);
      const msgs = ['Verificăm cartea de îmbarcare…', 'Calculăm ruta spre Poarta 3…', 'Pregătim globul…'];
      const loaders = [];
      const cards = msgs.map((m, i) => {
        const card = FQ.div('glass', scene, null, { left: 210 + i * 520 + 'px', top: '470px', width: '460px', height: '330px', opacity: 0 });
        const holder = FQ.div('abs', card, null, { left: '155px', top: '42px' });
        loaders.push(FQ.buildLoader(holder, 150));
        FQ.div('abs', card, m, { left: '20px', right: '20px', top: '232px', textAlign: 'center', fontSize: '29px', color: C.text2 });
        return card;
      });
      const loaderLabel = FQ.div('hand abs', scene, 'loader-ul FlyQ', { left: '214px', top: '392px', fontSize: '46px', transform: 'rotate(-3deg)' });
      tl.fromTo(cards, { opacity: 0, y: 70, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(1.4)' }, L0 + 0.15);
      FQ.writeIn(tl, loaderLabel, L0 + 0.35, 0.45);
      FQ.renderers.push(t => loaders.forEach((l, i) => l.update(t - L0 - i * 0.1)));
      tl.to(cards, { opacity: 0, y: 50, duration: 0.3, stagger: 0.06, ease: 'power2.in' }, T + 7.72);
      tl.to(loaderLabel, { opacity: 0, duration: 0.25 }, T + 7.75);

      // ---------- Tagline ----------
      const tag = FQ.div('abs', scene, null, { left: '0', right: '0', top: '392px', textAlign: 'center' });
      const l1 = FQ.div('punch', tag, 'Tot drumul tău,', { fontSize: '156px', whiteSpace: 'nowrap' });
      const l2 = FQ.div('punch', tag, 'într-un singur loc.', { fontSize: '156px', whiteSpace: 'nowrap', marginTop: '6px' });
      const l3 = FQ.div('whisper', tag, 'Și fără semnal.', { fontSize: '124px', whiteSpace: 'nowrap', marginTop: '22px', lineHeight: 1 });
      const sw = [l1, l2, l3].map(l => new SplitText(l, { type: 'words' }).words);
      tl.from(sw[0], { y: 90, opacity: 0, rotation: 4, duration: 0.55, stagger: 0.07, ease: 'back.out(1.4)' }, T + 8.0);
      tl.from(sw[1], { y: 90, opacity: 0, rotation: 4, duration: 0.55, stagger: 0.07, ease: 'back.out(1.4)' }, T + 8.3);
      tl.from(sw[2], { y: 40, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, T + 8.85);
      const under = FQ.ink(ink, FQ.roughLine(FQ.quad([880, 862], [1100, 878], [1340, 856], 10), { seed: 71, jitter: 1.2 }), { color: C.accent, width: 6 });
      FQ.drawIn(tl, under, T + 9.3, 0.4, 'power2.out');
      // Ieșirea spre capitolul 1
      tl.to([scene, logoSvg], { autoAlpha: 0, x: -120, duration: 0.3, ease: 'power2.in' }, T + meta.dur - 0.3);
      tl.to(camera, { scale: 1, duration: 0.35, ease: 'power2.in' }, T + meta.dur - 0.35);

      return tl;
    },
  };
})();
