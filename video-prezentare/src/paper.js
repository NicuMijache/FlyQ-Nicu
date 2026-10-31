// Hârtia caietului (fibre statice), grăuntele animat pe cadru (seed = numărul cadrului)
// și cerul „în zori” care se dezvăluie ca o pată de acuarelă.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  const TILES = 6, TILE = 320;

  FQ.paper = {
    init() {
      // Fibrele hârtiei: turbulență statică (nu se animă, deci e deterministă)
      const fib = FQ.el('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0' }, document.getElementById('paper'));
      const f = FQ.el('filter', { id: 'fibers', x: 0, y: 0, width: '100%', height: '100%' }, fib);
      FQ.el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.012 0.09', numOctaves: 3, seed: 11 }, f);
      FQ.el('feColorMatrix', { values: '0 0 0 0 0.55  0 0 0 0 0.50  0 0 0 0 0.40  0 0 0 0.10 0' }, f);
      FQ.el('rect', { width: 1920, height: 1080, filter: 'url(#fibers)' }, fib);

      // Grăuntele: câteva plăci generate o dată cu PRNG, fiecare într-un strat propriu; pe cadru se vede doar una
      // (fără blend „multiply” și fără imagini noi pe cadru: altfel captura costă de 2× mai mult)
      const grain = document.getElementById('grain');
      this.layers = [];
      for (let i = 0; i < TILES; i++) {
        const cv = document.createElement('canvas');
        cv.width = cv.height = TILE;
        const ctx = cv.getContext('2d');
        const img = ctx.createImageData(TILE, TILE);
        const rand = FQ.prng(1000 + i);
        for (let p = 0; p < img.data.length; p += 4) {
          const v = 40 + rand() * 60;
          img.data[p] = v * 0.9; img.data[p + 1] = v * 0.85; img.data[p + 2] = v;
          img.data[p + 3] = rand() < 0.6 ? 0 : 6 + rand() * 11;
        }
        ctx.putImageData(img, 0, 0);
        const r = FQ.prng(500 + i);
        this.layers.push(FQ.div('layer', grain, null, {
          backgroundImage: `url(${cv.toDataURL('image/png')})`,
          backgroundPosition: `${Math.floor(r() * TILE)}px ${Math.floor(r() * TILE)}px`,
          visibility: 'hidden',
        }));
      }
      let shown = -1;
      FQ.renderers.push(t => {
        const k = Math.floor(t * 10 + 1e-6) % TILES; // 10 Hz, ca „line boil”-ul din animația desenată; la 30 Hz zgomotul triplează MP4-ul
        if (k === shown) return;
        if (shown >= 0) this.layers[shown].style.visibility = 'hidden';
        this.layers[k].style.visibility = 'visible';
        shown = k;
      });

      this.buildSky();
    },

    // Cerul din tokens (skyTop → skyMid → lavandă → piersică), soare și nori moi, sub o mască de acuarelă
    buildSky() {
      const svg = document.getElementById('sky');
      const defs = FQ.el('defs', {}, svg);
      const lg = FQ.el('linearGradient', { id: 'skyGrad', x1: 0, y1: 0, x2: 0.25, y2: 1 }, defs);
      [[0, C.skyTop], [0.42, C.skyMid], [0.74, C.horizonLav], [1, C.horizonPeach]].forEach(([o, c]) => FQ.el('stop', { offset: o, 'stop-color': c }, lg));
      const sun = FQ.el('radialGradient', { id: 'sunGrad' }, defs);
      [[0, C.sunCore, 1], [0.35, C.sunGlow, 0.55], [1, C.sunGlow, 0]].forEach(([o, c, op]) => FQ.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, sun));
      const cloud = FQ.el('radialGradient', { id: 'cloudGrad' }, defs);
      [[0, '#FFFFFF', 0.85], [0.6, C.cloudWhite, 0.45], [1, C.cloudWhite, 0]].forEach(([o, c, op]) => FQ.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, cloud));

      // Marginea petei: turbulență statică + deplasare → contur zdrențuit de acuarelă
      const wc = FQ.el('filter', { id: 'wc', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
      FQ.el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.008', numOctaves: 3, seed: 4, result: 'n' }, wc);
      FQ.el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 160, xChannelSelector: 'R', yChannelSelector: 'G' }, wc);
      const mask = FQ.el('mask', { id: 'skyMask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, defs);
      const mg = FQ.el('g', { filter: 'url(#wc)' }, mask);
      this.bloom = FQ.el('circle', { cx: 960, cy: 540, r: 0, fill: '#fff', 'fill-opacity': 0.55 }, mg);
      this.wash = FQ.el('circle', { cx: 960, cy: 540, r: 0, fill: '#fff' }, mg);

      const g = FQ.el('g', { mask: 'url(#skyMask)' }, svg);
      this.skyGroup = g;
      FQ.el('rect', { width: 1920, height: 1080, fill: 'url(#skyGrad)' }, g);
      FQ.el('circle', { cx: 1480, cy: 930, r: 520, fill: 'url(#sunGrad)' }, g);
      const air = FQ.el('g', { opacity: 0 }, g);
      this.air = air;
      const ag = FQ.el('radialGradient', { id: 'airBlob1' }, defs);
      [[0, '#6E9BFF', 0.75], [1, '#6E9BFF', 0]].forEach(([o, c, op]) => FQ.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, ag));
      const ag2 = FQ.el('radialGradient', { id: 'airBlob2' }, defs);
      [[0, '#A592FF', 0.7], [1, '#A592FF', 0]].forEach(([o, c, op]) => FQ.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, ag2));
      FQ.el('rect', { width: 1920, height: 1080, fill: '#DDE8FF', opacity: 0.35 }, air);
      FQ.el('ellipse', { cx: 380, cy: 220, rx: 760, ry: 520, fill: 'url(#airBlob1)' }, air);
      FQ.el('ellipse', { cx: 1600, cy: 760, rx: 820, ry: 560, fill: 'url(#airBlob2)' }, air);
      const rand = FQ.prng(77);
      for (let i = 0; i < 11; i++) {
        const x = rand() * 1920, y = 640 + rand() * 480, rx = 260 + rand() * 340;
        FQ.el('ellipse', { cx: x, cy: y, rx, ry: rx * (0.22 + rand() * 0.14), fill: 'url(#cloudGrad)' }, g);
      }
    },

    /** Pata de cer pornește din (x, y) și acoperă tot cadrul */
    revealSky(tl, at, dur, x, y) {
      tl.set([this.wash, this.bloom], { attr: { cx: x, cy: y } }, at);
      tl.fromTo(this.bloom, { attr: { r: 0 } }, { attr: { r: 2300 }, duration: dur, ease: 'power2.inOut', immediateRender: false }, at);
      tl.fromTo(this.wash, { attr: { r: 0 } }, { attr: { r: 2300 }, duration: dur, ease: 'power2.inOut', immediateRender: false }, at + dur * 0.12);
      FQ.cue(at, 'wash', 0.7);
    },

    /** Cerul se retrage: rămâne hârtia caietului (începutul fiecărui capitol e schiță) */
    hideSky(tl, at, dur = 0.4) {
      tl.to([this.wash, this.bloom], { attr: { r: 0 }, duration: dur, ease: 'power2.in' }, at);
    },

    /** Cerul „în avion”: aceleași roluri, pete mai saturate (skyBlob1/2 din tokens) */
    airSky(tl, at, on, dur = 1) {
      tl.to(this.air, { opacity: on ? 1 : 0, duration: dur, ease: 'sine.inOut' }, at);
    },
  };
})();
