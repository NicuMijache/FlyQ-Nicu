// Semnul FlyQ „02 Avion” (design/logo/02-avion) și loader-ul FlyQLoader, redesenate în SVG.
// Loader-ul nu are animații proprii: starea lui e o funcție de timp (update(t)), chemată la fiecare __seek.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;

  FQ.LOGO = {
    // Wordmark-ul complet, cutia 22 23 336 157
    F: 'M28.35 140V46.41H51.94V140ZM46.99 105.05V85.15H93.39V105.05ZM46.99 66.31V46.41H95.44V66.31Z',
    l: 'M101.13 140V43.77H124.16V140Z',
    y: 'M151.93 140.16 125.96 75.45H150.55L166.45 128.68H156.78L172.76 75.45H197.28L170.81 140.16ZM136.62 167.39 155.69 125.28 170.81 140.16 159.66 167.39Z',
    lens: { cx: 270, cy: 92, r: 56, w: 14 },
    tail: 'M310 132L344 166',
    trail: 'M236 118C248 106 258 86 272 80',
    glint: 'M232 68.3A44.8 44.8 0 0 1 256.9 49.2',
    plane: 'M22 0C22-2 20-3 17-3H5L-6-18H-11L-4-3H-14L-18-9H-22L-19 0L-22 9H-18L-14 3H-4L-11 18H-6L5 3H17C20 3 22 2 22 0Z',
    letterCenters: [61.7, 112.6, 161.6],
  };

  /** Gradientul „flow” al logo-ului, în coordonatele logo-ului */
  FQ.flowGradient = function (defs, id) {
    const g = FQ.el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 20, y1: 50, x2: 350, y2: 170 }, defs);
    [[0, '#0B1430'], [0.4, '#1B2F8F'], [0.72, '#2E5BFF'], [1, '#5B9BFF']].forEach(([o, c]) => FQ.el('stop', { offset: o, 'stop-color': c }, g));
    return g;
  };

  const ease = {
    p1out: x => 1 - (1 - x) * (1 - x),
    sineInOut: x => -(Math.cos(Math.PI * x) - 1) / 2,
  };
  const yoyo = (t, period) => { const c = (t / period) % 2; return c < 1 ? c : 2 - c; };

  /**
   * Loader-ul FlyQ (FlyQLoader.tsx): rama lentilei, inel de radar care pulsează, avionul plutește, un arc orbitează.
   * Geometria în cutia 0..100 a semnului (lentila 46,44 r25). Întoarce update(tLocal).
   */
  FQ.buildLoader = function (parent, size, tint = C.accent) {
    const svg = FQ.el('svg', { width: size, height: size, viewBox: '0 0 100 100', style: 'overflow:visible' }, parent);
    const pulse = FQ.el('circle', { cx: 46, cy: 44, r: 25, fill: 'none', stroke: tint, 'stroke-width': 2 }, svg);
    const orbit = FQ.el('g', {}, svg);
    FQ.el('path', { d: 'M46 10A34 34 0 0 1 80 44', fill: 'none', stroke: tint, 'stroke-width': 3, 'stroke-linecap': 'round' }, orbit);
    FQ.el('circle', { cx: 46, cy: 44, r: 25, fill: 'none', stroke: tint, 'stroke-width': 7 }, svg);
    FQ.el('path', { d: 'M65 63L79 77', stroke: tint, 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
    const plane = FQ.el('path', { d: FQ.LOGO.plane, fill: tint }, svg);
    function update(t) {
      const tt = Math.max(0, t);
      const p = ease.p1out((tt % 1.4) / 1.4);
      pulse.setAttribute('r', 25 * (1 + 0.35 * p));
      pulse.setAttribute('opacity', 0.4 * (1 - p));
      orbit.setAttribute('transform', `rotate(${(360 * (tt % 1.6)) / 1.6} 46 44)`);
      const py = -3 + 6 * ease.sineInOut(yoyo(tt, 0.9));
      const rot = -22 + 4 * ease.sineInOut(yoyo(tt, 1.1));
      plane.setAttribute('transform', `translate(46 ${44 + py}) rotate(${rot}) scale(.62)`);
    }
    update(0);
    return { svg, update };
  };
})();
