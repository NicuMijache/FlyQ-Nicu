// Cap. 7 — Pentru toți, pe orice ecran + lightning round (1:46–1:56): telefon îngust / normal / tabletă,
// RO ⇄ EN, macro pe Liquid Glass, 2 grile × 6 microfuncții, tabloul cu toate funcțiile și insignele tehnice.
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.scenes = FQ.scenes || {};

  FQ.scenes['s8-toti'] = {
    build(root, meta) {
      const T = meta.start, tl = gsap.timeline();
      const { svg, front, svgTop } = FQ.chapter(root, 's8', T, meta.dur, tl);
      FQ.paper.hideSky(tl, T - 0.25, 0.35);
      FQ.chapterTag(front, tl, T, '07 / 08', 'Pentru toți');
      FQ.beats(front, tl, [
        { t: T + 0.5, word: 'Pe orice ecran.', size: 96, sub: 'telefon îngust, telefon, tabletă' },
        { t: T + 3.0, word: 'Liquid Glass.', size: 100, sub: 'sticlă, cer în zori, mișcare cu „spring”' },
        { t: T + 4.5, word: 'Și detaliile.', size: 100, sub: 'microfuncții, fiecare bifată' },
        { t: T + 8.45, word: 'Toate funcțiile.', size: 96, sub: '32 de grupuri, toate în aplicație' },
      ], T + meta.dur - 0.1);

      // --- Responsive ---
      const narrow = FQ.phone(front, { cx: 330, cy: 700, h: 560, seed: 11 });
      const phone = FQ.phone(front, { cx: 700, cy: 680, h: 600, seed: 12 });
      const tab = FQ.phone(front, { cx: 1420, cy: 640, h: 520, tablet: true, seed: 13 });
      narrow.lightUp(tl, T + 0.05, 'resp-narrow');
      phone.lightUp(tl, T + 0.35, 'resp-phone');
      tab.lightUp(tl, T + 0.65, 'resp-tablet');
      FQ.paper.revealSky(tl, T + 0.5, 1.0, 960, 640);
      const lab = [
        FQ.label(front, tl, T + 0.9, 'îngust', 255, 1000 - 20, { size: 38, rot: -2 }),
        FQ.label(front, tl, T + 1.25, 'telefon', 620, 1000 - 20, { size: 38, rot: 1 }),
        FQ.label(front, tl, T + 1.6, 'tabletă · meniu lateral, 2 coloane', 1110, 920, { size: 38, rot: -1 }),
      ];
      phone.show(tl, T + 2.1, 'journey-en', { dur: 0.3 });
      const en = FQ.label(front, tl, T + 2.2, 'RO ⇄ EN', 820, 330, { size: 48, color: C.accent });
      tl.to([narrow.wrap, phone.wrap, tab.wrap, ...lab, en], { opacity: 0, y: 30, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, T + 2.75);

      // --- Macro pe sticlă: cardul „Până la îmbarcare”, mărit ---
      const macro = FQ.div('abs', front, null, { left: '760px', top: '250px', width: '1060px', height: '660px', borderRadius: '56px', overflow: 'hidden', opacity: 0, boxShadow: '0 40px 90px rgba(46,91,255,.22)' });
      const mi = document.createElement('img');
      mi.src = '../assets/web/journey-top-fresh.jpg';
      mi.style.cssText = 'position:absolute;left:-60px;top:-470px;width:1180px';
      macro.appendChild(mi);
      const mg = FQ.div('abs', macro, null, { inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,.6) 48%, rgba(255,255,255,0) 60%)', transform: 'translateX(-120%)' });
      tl.fromTo(macro, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out', immediateRender: false }, T + 3.0);
      tl.to(mi, { y: -40, duration: 1.5, ease: 'sine.inOut' }, T + 3.0);
      tl.fromTo(mg, { x: '-120%' }, { x: '120%', duration: 0.9, ease: 'power2.inOut', immediateRender: false }, T + 3.3);
      const ml = [
        FQ.callout(front, svgTop, tl, T + 3.4, 'contur specular', 300, 520, [790, 300], { size: 40 }),
        FQ.callout(front, svgTop, tl, T + 3.7, 'cer în zori prin sticlă', 220, 700, [800, 760], { size: 40 }),
      ];
      tl.to(macro, { scale: 0.97, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' }, T + 4.0);
      tl.to([macro], { opacity: 0, duration: 0.25 }, T + 4.35);
      ml.forEach(c => c.out(tl, T + 4.3));

      // --- Lightning round: 2 grile × 6, fiecare cu etichetă de mână și bifă ---
      const grids = [
        [['scan', 282, 2160, 'lanternă'], ['paste-ok', 860, 770, 'contor 60 / 60'], ['add', 900, 230, 'schimbă limba'],
          ['journey-top-fresh', 540, 260, 'pastila se estompează'], ['profile-mid', 600, 520, 'reminder mod avion'], ['profile-a11y-on', 600, 1010, 'rute fără scări (lift)']],
        [['flight-bottom-est', 540, 1960, 'demo: GPS / estimare'], ['profile-demo', 540, 1700, 'reia animația de pornire'], ['splash-real', 540, 1180, 'animația de pornire'],
          ['add', 540, 2210, 'biletul rămâne pe telefon'], ['profile-top', 540, 1000, 'bilete salvate'], ['pass-added', 800, 1300, 'PNR mascat · K7••2M']],
      ];
      const TW = 330, TH = 300, GX = 760, GY = 150;
      grids.forEach((grid, gi) => {
        const g0 = T + 4.5 + gi * 2.0;
        grid.forEach(([img, x, y, text], i) => {
          const col = i % 3, row = Math.floor(i / 3);
          const left = GX + col * (TW + 26), top = GY + row * (TH + 110);
          const tile = FQ.div('abs', front, null, { left: left + 'px', top: top + 'px', width: TW + 'px', height: TH + 'px', borderRadius: '30px', overflow: 'hidden', border: '3px solid rgba(255,255,255,.9)', boxShadow: '0 18px 40px rgba(46,91,255,.18)', background: `url(../assets/web/${img}.jpg)`, backgroundSize: `${1080 * 0.62}px auto`, backgroundPosition: `${-(Math.min(Math.max(x * 0.62 - TW / 2, 0), 1080 * 0.62 - TW))}px ${-(Math.min(Math.max(y * 0.62 - TH / 2, 0), 2400 * 0.62 - TH))}px`, opacity: 0 });
          const at = g0 + i * 0.07;
          tl.fromTo(tile, { opacity: 0, scale: 0.8, rotation: (i % 2 ? 2 : -2) }, { opacity: 1, scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(1.6)', immediateRender: false }, at);
          const lb = FQ.label(front, tl, at + 0.25, text, left + 46, top + TH + 18, { size: 30, rot: 0 });
          const tk = FQ.tick(svgTop, tl, at + 0.5, left + 22, top + TH + 40, 26);
          const end = g0 + 1.85;
          tl.to([tile, lb], { opacity: 0, duration: 0.15 }, end);
          tl.to(tk.paths, { opacity: 0, duration: 0.15 }, end);
        });
      });

      // --- Tabloul „toate funcțiile” + insignele tehnice ---
      const F = ['pornire', 'loader', 'adaugă bilet', 'scanare', 'cod BCBP', 'verificare', 'boarding pass', 'pastila', 'cât mai ai', 'cronologie', 'pregătește', 'acțiuni pe pas',
        'hartă A*', 'zbor pe sol', 'sunt în avion', 'glob 3D', 'telemetrie', 'GPS / orar', 'zbori deasupra', 'aterizare', 'Flo', 'întrebări rapide', 'profil', 'la aterizare',
        'accesibilitate', 'zona demo', 'offline', 'responsive', 'Liquid Glass', 'confidențialitate', 'RO / EN', 'calitate'];
      const B0 = T + 8.5;
      F.forEach((f, i) => {
        const col = i % 6, row = Math.floor(i / 6);
        const x = 110 + col * 290, y = 380 + row * 76;
        const box = FQ.div('abs', front, null, { left: x + 'px', top: y + 'px', width: '42px', height: '42px', borderRadius: '12px', border: '3px solid ' + C.ink, background: 'rgba(255,255,255,.6)', opacity: 0 });
        const t = FQ.div('hand abs', front, FQ.fixRo(f), { left: x + 56 + 'px', top: y + 4 + 'px', fontSize: '30px', opacity: 0 });
        const at = B0 + i * 0.03;
        tl.to([box, t], { opacity: 1, duration: 0.12 }, at);
        tl.to(box, { background: '#DDF5EC', borderColor: C.success, duration: 0.12 }, at + 0.15);
        const chk = FQ.div('abs', box, '✓', { inset: 0, textAlign: 'center', lineHeight: '38px', color: C.success, fontWeight: 800, fontSize: '30px', opacity: 0 });
        tl.to(chk, { opacity: 1, duration: 0.1 }, at + 0.15);
      });
      FQ.cue(B0, 'sparkle');
      const badges = ['React Native 0.88 · New Architecture · Hermes', 'Reanimated 4', 'TypeScript', 'glob MapLibre offline', 'teste automate'];
      let bx = 110;
      badges.forEach((b, i) => {
        const e = FQ.div('meta abs', front, b, { left: bx + 'px', top: '880px', fontSize: '22px', color: C.ink, border: '2px solid ' + C.ink, borderRadius: '30px', padding: '8px 18px', background: 'rgba(255,255,255,.55)', opacity: 0, whiteSpace: 'nowrap' });
        bx += e.getBoundingClientRect().width + 16;
        tl.fromTo(e, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: 'back.out(1.6)', immediateRender: false }, B0 + 0.6 + i * 0.08);
      });
      return tl;
    },
  };
})();
