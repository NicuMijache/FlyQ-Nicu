// Cap. 8 — Final (1:56–2:00) + 2 s end card: caietul se închide, rămâne sticla FlyQ pe cerul în zori,
// avionul trece cu dâră peste titlu, tagline-ul. Ultimul cadru e poster.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s9-final'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const scene = FQ.div('scene', root);
      gsap.set(scene, { autoAlpha: 0 });
      tl.set(scene, { autoAlpha: 1 }, T);
      FQ.paper.revealSky(tl, T, 0.01, 960, 540);

      // Pagina caietului se închide peste cadru, apoi se ridică
      const page = FQ.div('abs', scene, null, { left: 0, top: 0, width: '1920px', height: '1080px', background: '#F6F1E7', boxShadow: '-30px 0 60px rgba(27,47,143,.18)', transformOrigin: '0% 50%' });
      tl.fromTo(page, { x: 1920 }, { x: 0, duration: 0.45, ease: 'power3.in', immediateRender: false }, T);
      gsap.set(page, { x: 1920 });
      FQ.cue(T, 'page');
      tl.to(page, { x: -1920, duration: 0.6, ease: 'power3.inOut' }, T + 0.55);

      // Placa de sticlă cu logo-ul
      const plate = FQ.div('glass abs', scene, null, { left: '400px', top: '170px', width: '1120px', height: '500px', borderRadius: '72px', opacity: 0 });
      tl.fromTo(plate, { opacity: 0, scale: 0.92, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(1.4)', immediateRender: false }, T + 0.8);
      const s = FQ.el('svg', { class: 'full', viewBox: '0 0 1920 1080' }, scene);
      const defs = FQ.el('defs', {}, s);
      FQ.flowGradient(defs, 'flowEnd');
      const k = 2.3, lx = 960 - 190 * k, ly = 460 - 101.5 * k;
      const g = FQ.el('g', { transform: `translate(${lx} ${ly}) scale(${k})` }, s);
      const letters = ['F', 'l', 'y'].map(n => FQ.el('path', { d: FQ.LOGO[n], fill: 'url(#flowEnd)', opacity: 0 }, g));
      const rim = FQ.el('circle', { cx: 270, cy: 92, r: 56, fill: 'none', stroke: 'url(#flowEnd)', 'stroke-width': 14, transform: 'rotate(-90 270 92)' }, g);
      const tail = FQ.el('path', { d: FQ.LOGO.tail, stroke: 'url(#flowEnd)', 'stroke-width': 15, 'stroke-linecap': 'round', fill: 'none' }, g);
      const plane = FQ.el('path', { d: FQ.LOGO.plane, fill: C.brandPlane, transform: 'translate(290 72) rotate(-22) scale(.9)', opacity: 0 }, g);
      tl.fromTo(letters, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'power3.out', immediateRender: false }, T + 1.0);
      tl.fromTo(rim, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.55, ease: 'power3.inOut', immediateRender: false }, T + 1.1);
      tl.fromTo(tail, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.25, ease: 'power3.inOut', immediateRender: false }, T + 1.5);
      gsap.set([rim, tail], { drawSVG: '0% 0%' });
      tl.to(plane, { opacity: 1, duration: 0.2 }, T + 1.7);
      FQ.cue(T + 1.1, 'swell', 0.8);

      // Avionul trece cu dâră de condensare peste titlu
      const trail = FQ.el('path', { d: 'M-80 760 C 400 700, 1100 560, 2000 300', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.85 }, s);
      const trail2 = FQ.el('path', { d: 'M-80 772 C 400 712, 1100 572, 2000 312', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.6 }, s);
      const jet = FQ.el('path', { d: FQ.LOGO.plane, fill: C.ink, transform: 'scale(1.4)' }, s);
      gsap.set([trail, trail2], { drawSVG: '0% 0%' });
      gsap.set(jet, { opacity: 0 });
      tl.to([trail, trail2], { drawSVG: '0% 100%', duration: 1.6, ease: 'power1.inOut' }, T + 1.3);
      tl.fromTo(jet, { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, T + 1.3);
      tl.to(jet, { motionPath: { path: trail, align: trail, alignOrigin: [0.5, 0.5], autoRotate: true }, duration: 1.6, ease: 'power1.inOut' }, T + 1.3);
      tl.to(jet, { opacity: 0, duration: 0.1 }, T + 2.85);
      tl.to([trail, trail2], { opacity: 0.35, duration: 0.8 }, T + 2.9);
      FQ.cue(T + 1.3, 'jet');

      const tag = FQ.div('abs', scene, null, { left: 0, right: 0, top: '730px', textAlign: 'center' });
      const t1 = FQ.div('whisper', tag, 'Tot drumul tău, într-un singur loc.', { fontSize: '64px', color: C.text });
      const t2 = FQ.div('punch', tag, 'Și fără semnal.', { fontSize: '74px', marginTop: '10px', letterSpacing: '2px' });
      const t3 = FQ.div('meta', tag, 'Aeroportul Internațional Craiova · Craiova Hackathon V2.0', { fontSize: '22px', marginTop: '26px', letterSpacing: '1px' });
      tl.from(new SplitText(t1, { type: 'words' }).words, { opacity: 0, y: 24, duration: 0.45, stagger: 0.06, ease: 'power3.out' }, T + 1.9);
      tl.from(new SplitText(t2, { type: 'chars' }).chars, { opacity: 0, y: 30, duration: 0.4, stagger: 0.025, ease: 'back.out(1.6)' }, T + 2.5);
      tl.from(t3, { opacity: 0, duration: 0.4 }, T + 3.1);
      return tl;
    },
  };
})();
