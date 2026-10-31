// Compune scenele într-un singur gsap.timeline() master, oprit, căutabil cu window.__seek(t).
// Randarea (render/render.js) cere cadru cu cadru: __seek(i / fps) → captură.
(function () {
  const FQ = window.FQ;
  FQ.renderers = FQ.renderers || [];

  gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, SplitText, MotionPathPlugin, CustomEase, ScrambleTextPlugin, Flip);
  gsap.ticker.lagSmoothing(0);
  gsap.config({ force3D: true, nullTargetWarn: false });

  // Ordinea și începutul fiecărui capitol (secunde), conform STORYBOARD.md
  const SCENES = [
    { id: 's1-hook', start: 0, dur: 10 },
    { id: 's2-bilet', start: 10, dur: 18 },
    { id: 's3-calatorie', start: 28, dur: 18 },
    { id: 's4-harta', start: 46, dur: 10 },
    { id: 's5-zbor', start: 56, dur: 26 },
    { id: 's6-flo', start: 82, dur: 12 },
    { id: 's7-profil', start: 94, dur: 12 },
    { id: 's8-toti', start: 106, dur: 10 },
    { id: 's9-final', start: 116, dur: 4 },
  ];
  const END_CARD = 2; // end card fără voce după cele 120 s

  // img.decode() poate aștepta la nesfârșit într-o pagină din fundal: limită de 4 s (imaginile sunt oricum încărcate)
  const decodeAll = () => Promise.race([
    Promise.all([...document.images].map(img => (img.decode ? img.decode().catch(() => null) : null))),
    new Promise(r => setTimeout(r, 4000)),
  ]);

  async function waitAssets() {
    await Promise.all([...document.fonts].map(f => f.load().catch(() => null)));
    await document.fonts.ready;
    await decodeAll();
  }

  async function boot() {
    await waitAssets();
    FQ.paper.init();
    const master = gsap.timeline({ paused: true });
    const root = document.getElementById('scenes');
    for (const s of SCENES) {
      const scene = FQ.scenes[s.id];
      if (!scene) continue;
      const tl = scene.build(root, s);
      master.add(tl, 0); // scenele își pun animațiile la timpi absoluți (T = începutul capitolului)
    }
    // Subtitrările (scriptul vocii) peste tot, deasupra camerei
    const subsLayer = FQ.div('layer', document.getElementById('stage'));
    subsLayer.style.pointerEvents = 'none';
    const stl = gsap.timeline();
    FQ.buildSubs(stl, subsLayer);
    master.add(stl, 0);
    const built = SCENES.filter(s => FQ.scenes[s.id]);
    const last = built[built.length - 1];
    const duration = last.id === 's9-final' ? last.start + last.dur + END_CARD : last.start + last.dur;
    master.set({}, {}, duration); // fixează durata chiar dacă ultima scenă se termină mai devreme

    window.__duration = duration;
    window.__cues = FQ.cues;
    window.__chapters = SCENES;
    window.__seek = t => {
      master.time(Math.min(Math.max(0, t), duration), true);
      for (const r of FQ.renderers) r(t);
      return true;
    };
    FQ.master = master;
    // Imaginile adăugate de scene trebuie decodate înainte de primul cadru
    await decodeAll();
    window.__seek(0);
    window.__ready = true;
    preview();
  }

  // ?play = redare în timp real (Browser pane), ?t=4.2 = un singur moment, ?hud = bara de timp
  function preview() {
    const q = new URLSearchParams(location.search);
    if (q.has('t')) window.__seek(parseFloat(q.get('t')));
    if (!q.has('play') && !q.has('hud')) return;
    const hud = document.createElement('div');
    hud.id = 'hud';
    hud.innerHTML = '<button id="pp">⏸</button><span id="tc">0.00</span><input id="sc" type="range" min="0" step="0.0333">';
    document.body.appendChild(hud);
    const sc = hud.querySelector('#sc'), tc = hud.querySelector('#tc'), pp = hud.querySelector('#pp');
    sc.max = window.__duration;
    let t = q.has('t') ? parseFloat(q.get('t')) : 0, playing = q.has('play'), lastNow = performance.now();
    const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); document.getElementById('stage').style.transform = `scale(${k})`; document.getElementById('stage').style.transformOrigin = '0 0'; };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.width = document.body.style.height = 'auto';
    fit(); addEventListener('resize', fit);
    pp.onclick = () => { playing = !playing; pp.textContent = playing ? '⏸' : '▶'; };
    sc.oninput = () => { t = parseFloat(sc.value); window.__seek(t); };
    addEventListener('keydown', e => { if (e.code === 'Space') pp.onclick(); });
    pp.textContent = playing ? '⏸' : '▶';
    gsap.ticker.add(() => {
      const now = performance.now();
      if (playing) { t += (now - lastNow) / 1000; if (t > window.__duration) t = 0; window.__seek(t); sc.value = t; }
      tc.textContent = t.toFixed(2);
      lastNow = now;
    });
  }

  boot();
})();
