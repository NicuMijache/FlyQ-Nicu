// Trusa de scenă: telefonul cu capturi reale (coordonate în pixelii capturii), etichete de mână, săgeți,
// cercuri, bife, contoare deterministe, intrări/ieșiri de capitol și indicii de sunet (cues).
(function () {
  const FQ = window.FQ;
  const C = FQ.C;
  FQ.cues = [];
  /** Indiciu de sunet la timpul absolut t (render/audio.js îl citește din pagină) */
  FQ.cue = (t, type, gain = 1) => FQ.cues.push({ t: Math.round(t * 1000) / 1000, type, gain });

  const IMG = name => `../assets/web/${name}.jpg`;

  // ---------------- Telefonul ----------------
  /**
   * Telefon Android simplu (colțuri mari, ramă albă de sticlă) cu capturi reale.
   * o: { cx, cy, h (înălțimea ecranului), screen (prima captură), tablet, rot }
   */
  FQ.phone = function (parent, o) {
    const tablet = !!o.tablet;
    const SW = tablet ? 2560 : 1080, SH = tablet ? 1600 : 2400, BAR = tablet ? 92 : 118;
    const sh = o.h, sw = Math.round((sh * SW) / SH), pad = tablet ? 14 : 12;
    const W = sw + pad * 2, H = sh + pad * 2, R = tablet ? 34 : Math.round(sw * 0.13);
    const k = sw / SW;
    const wrap = FQ.div('abs', parent, null, { left: o.cx - W / 2 + 'px', top: o.cy - H / 2 + 'px', width: W + 'px', height: H + 'px' });
    const outline = FQ.el('svg', { width: W + 24, height: H + 24, viewBox: `-12 -12 ${W + 24} ${H + 24}`, style: 'position:absolute;left:-12px;top:-12px;overflow:visible' }, wrap);
    const d = roundRectRough(0, 0, W, H, R + 4, o.seed || 5);
    const ol = FQ.ink(outline, d, { width: 3.6 });
    const body = FQ.div('abs', wrap, null, {
      inset: '0', borderRadius: R + 4 + 'px', padding: pad + 'px', opacity: 0,
      background: 'linear-gradient(145deg, #FFFFFF 0%, #EEF2FB 55%, #DCE4F5 100%)',
      boxShadow: '0 40px 90px rgba(46,91,255,.22), 0 10px 26px rgba(27,47,143,.14), inset 0 2px 0 rgba(255,255,255,.95)',
      border: '1.5px solid rgba(27,47,143,.18)',
    });
    const screen = FQ.div('abs', body, null, { left: pad + 'px', top: pad + 'px', width: sw + 'px', height: sh + 'px', borderRadius: R - 4 + 'px', overflow: 'hidden', background: '#0B1430' });
    const canvas = FQ.div('abs', screen, null, { left: 0, top: 0, width: SW + 'px', height: SH + 'px', transformOrigin: '0 0' });
    const imgs = FQ.div('abs', canvas, null, { inset: 0 });
    const over = FQ.div('abs', canvas, null, { inset: 0 });
    // Bara de stare curată (10:00), ca pe un telefon real, nu cea a emulatorului
    const bar = FQ.div('abs', canvas, null, { left: 0, top: 0, width: SW + 'px', height: BAR + 'px' });
    FQ.div('abs', bar, '10:00', { left: (tablet ? 52 : 75) + 'px', top: (tablet ? 22 : 34) + 'px', fontSize: (tablet ? 34 : 42) + 'px', fontWeight: 700, color: C.text, letterSpacing: '-.5px' });
    bar.insertAdjacentHTML('beforeend', `<svg style="position:absolute;right:${tablet ? 50 : 72}px;top:${tablet ? 26 : 40}px" width="150" height="40" viewBox="0 0 150 40" fill="${C.text}">
      <path d="M2 14a34 34 0 0 1 44 0l-22 24z"/><path d="M62 36h6v-8h-6zM72 36h6v-14h-6zM82 36h6v-20h-6zM92 36h6v-26h-6z"/>
      <rect x="112" y="6" width="20" height="32" rx="4"/><rect x="118" y="2" width="8" height="5" rx="1.5"/></svg>`);
    const glare = FQ.div('abs', screen, null, { inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,.55) 48%, rgba(255,255,255,0) 60%)', transform: 'translateX(-120%)', pointerEvents: 'none' });

    const Z = { z: 1, x: SW / 2, y: SH / 2 };
    function applyZoom() {
      const s = k * Z.z;
      // Ținem colțurile capturii în ecran: punctul (x, y) e centrat cât se poate
      const hw = sw / 2 / s, hh = sh / 2 / s;
      const x = Math.min(Math.max(Z.x, hw), SW - hw), y = Math.min(Math.max(Z.y, hh), SH - hh);
      canvas.style.transform = `translate(${sw / 2}px, ${sh / 2}px) scale(${s}) translate(${-x}px, ${-y}px)`;
    }
    applyZoom();
    FQ.renderers.push(applyZoom);

    const p = {
      wrap, body, screen, canvas, over, k, sw, sh, W, H, SW, SH, Z, outline: ol,
      left: o.cx - W / 2 + pad, top: o.cy - H / 2 + pad,
      /** Punctul (x, y) din captură → coordonate de cadru (fără zoom, telefon nemișcat) */
      pt(x, y) { return [this.left + x * k, this.top + y * k]; },
      /** Schimbă captura: fade / slide / up / cut */
      show(tl, at, name, opt = {}) {
        const img = document.createElement('img');
        img.src = IMG(name);
        img.style.cssText = `position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;opacity:0`;
        imgs.appendChild(img);
        const dur = opt.dur ?? 0.35, mode = opt.mode || 'fade';
        if (mode === 'cut') tl.set(img, { opacity: 1 }, at);
        else if (mode === 'slide') tl.fromTo(img, { opacity: 0, x: SW * 0.35 }, { opacity: 1, x: 0, duration: dur, ease: 'power3.out', immediateRender: false }, at);
        else if (mode === 'up') tl.fromTo(img, { opacity: 0, y: SH * 0.06 }, { opacity: 1, y: 0, duration: dur, ease: 'power3.out', immediateRender: false }, at);
        else tl.fromTo(img, { opacity: 0 }, { opacity: 1, duration: dur, ease: 'power1.inOut', immediateRender: false }, at);
        return img;
      },
      zoom(tl, at, z, x, y, dur = 0.7, ease = 'power3.inOut') {
        tl.to(Z, { z, x, y, duration: dur, ease }, at);
      },
      /** Conturul se desenează, rama apare, ecranul „se aprinde” cu prima captură */
      lightUp(tl, at, name) {
        FQ.drawIn(tl, ol, at, 0.5, 'power2.inOut');
        tl.fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' }, at + 0.35);
        const img = this.show(tl, at + 0.45, name, { mode: 'cut' });
        tl.fromTo(img, { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power3.out', immediateRender: false }, at + 0.45);
        tl.to(ol.paths, { opacity: 0, duration: 0.3 }, at + 0.8);
        this.sheen(tl, at + 0.7);
        FQ.cue(at, 'pencil');
        FQ.cue(at + 0.5, 'pop', 0.6);
        return img;
      },
      sheen(tl, at) {
        tl.fromTo(glare, { x: '-120%' }, { x: '120%', duration: 0.8, ease: 'power2.inOut', immediateRender: false }, at);
      },
      /** Atingere: undă în ecran + apăsare cu „spring” a telefonului */
      tap(tl, at, x, y) {
        const r = FQ.div('abs', over, null, { left: x - 70 + 'px', top: y - 70 + 'px', width: '140px', height: '140px', borderRadius: '50%', background: 'rgba(46,91,255,.28)', border: '6px solid rgba(255,255,255,.9)', opacity: 0 });
        tl.fromTo(r, { scale: 0.3, opacity: 0.95 }, { scale: 1.6, opacity: 0, duration: 0.55, ease: 'power2.out', immediateRender: false }, at);
        tl.to(wrap, { scale: 0.985, duration: 0.08, ease: 'power2.out', yoyo: true, repeat: 1 }, at);
        FQ.cue(at, 'tap');
      },
      /** Element în ecran, în pixelii capturii */
      add(html, x, y, style = {}) {
        return FQ.div('abs', over, html, Object.assign({ left: x + 'px', top: y + 'px' }, style));
      },
    };
    if (o.screen) p.first = o.screen;
    return p;
  };

  function roundRectRough(x, y, w, h, r, seed) {
    const pts = [];
    const steps = 6;
    const corner = (cx, cy, a0) => { for (let i = 0; i <= steps; i++) { const a = a0 + (Math.PI / 2) * (i / steps); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2);
    corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2);
    corner(x + r, y + r, Math.PI);
    pts.push([x + w - r + 6, y - 1]);
    const rand = FQ.prng(seed);
    return FQ.smooth(pts.map(([a, b]) => [a + (rand() - 0.5) * 2.4, b + (rand() - 0.5) * 2.4]), false);
  }
  FQ.roundRectRough = roundRectRough;

  // ---------------- Desen de mână peste scenă ----------------
  /** Etichetă scrisă de mână (se scrie de la stânga la dreapta) */
  FQ.label = function (scene, tl, at, text, x, y, o = {}) {
    const el = FQ.div('hand abs', scene, FQ.fixRo(text), { left: x + 'px', top: y + 'px', fontSize: (o.size || 44) + 'px', transform: `rotate(${o.rot ?? -3}deg)`, color: o.color || C.ink, transformOrigin: '0 50%' });
    if (o.align === 'right') { el.style.left = 'auto'; el.style.right = 1920 - x + 'px'; el.style.transformOrigin = '100% 50%'; }
    FQ.writeIn(tl, el, at, o.dur ?? Math.min(0.7, 0.18 + text.length * 0.025));
    FQ.cue(at, 'pencil', 0.5);
    return el;
  };

  /** Text de sticlă (instrucțiuni, insigne reconstruite) */
  FQ.pill = function (scene, html, x, y, o = {}) {
    return FQ.div('glass abs', scene, html, Object.assign({ left: x + 'px', top: y + 'px', padding: '18px 28px', borderRadius: '28px', fontSize: '30px', fontWeight: 700, color: C.text, whiteSpace: 'nowrap' }, o));
  };

  /** Săgeată curbă desenată, cu vârf */
  FQ.arrow = function (svg, tl, at, from, to, o = {}) {
    const [x1, y1] = from, [x2, y2] = to;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    const bend = o.bend ?? 0.22;
    const c = [mx - dy * bend, my + dx * bend];
    const pts = FQ.quad(from, c, to, 14);
    const ink = FQ.ink(svg, FQ.roughLine(pts, { seed: o.seed || Math.round(x1 + y2), jitter: 1.2, step: 40 }), { color: o.color || C.ink, width: o.width || 3.4 });
    // vârful: două liniuțe pe direcția ultimului segment
    const [ax, ay] = pts[pts.length - 2];
    const ang = Math.atan2(y2 - ay, x2 - ax), L = o.head || 18;
    const h1 = [x2 - Math.cos(ang - 0.45) * L, y2 - Math.sin(ang - 0.45) * L], h2 = [x2 - Math.cos(ang + 0.45) * L, y2 - Math.sin(ang + 0.45) * L];
    const head = FQ.ink(svg, `M${h1[0]} ${h1[1]}L${x2} ${y2}L${h2[0]} ${h2[1]}`, { color: o.color || C.ink, width: o.width || 3.4, thin: false });
    const dur = o.dur ?? 0.45;
    FQ.drawIn(tl, ink, at, dur);
    FQ.drawIn(tl, head, at + dur * 0.85, 0.15, 'power1.out');
    return { ink, head, out(tl2, t) { FQ.drawOut(tl2, ink, t, 0.3); tl2.to(head.paths, { opacity: 0, duration: 0.2 }, t); } };
  };

  /** Etichetă + săgeată spre un punct de cadru; săgeata pleacă din capătul etichetei */
  FQ.callout = function (scene, svg, tl, at, text, lx, ly, to, o = {}) {
    const el = FQ.label(scene, tl, at, text, lx, ly, o);
    const r = el.getBoundingClientRect();
    const right = to[0] > r.left + r.width / 2;
    const from = o.from || [right ? r.right + 14 : r.left - 14, r.top + r.height * 0.55];
    const ar = FQ.arrow(svg, tl, at + 0.25, from, to, { bend: o.bend ?? (right ? -0.18 : 0.18), color: o.color, seed: o.seed });
    return { el, ar, out(tl2, t) { tl2.to(el, { opacity: 0, duration: 0.25 }, t); ar.out(tl2, t); } };
  };

  /** Cerc desenat în jurul unei zone (elipsă tremurată) */
  FQ.ring = function (svg, tl, at, cx, cy, rx, ry, o = {}) {
    const g = FQ.el('g', { transform: `translate(${cx} ${cy}) scale(1 ${ry / rx}) translate(${-cx} ${-cy})` }, svg);
    const ink = FQ.ink(g, FQ.roughCircle(cx, cy, rx, { seed: o.seed || Math.round(cx * 3 + cy), overshoot: 0.12, wobble: 0.02 }), { color: o.color || C.accent, width: (o.width || 4) * (rx / ry > 1.8 ? 0.8 : 1) });
    FQ.drawIn(tl, ink, at, o.dur ?? 0.45, 'power2.out');
    FQ.cue(at, 'pencil', 0.4);
    return ink;
  };

  /** Bifă verde desenată */
  FQ.tick = function (svg, tl, at, x, y, s = 30, color = C.success) {
    const ink = FQ.ink(svg, FQ.roughLine([[x - s * 0.5, y], [x - s * 0.12, y + s * 0.4], [x + s * 0.6, y - s * 0.5]], { seed: Math.round(x + y), jitter: 0.6, step: 30 }), { color, width: s / 6.5, thin: false });
    FQ.drawIn(tl, ink, at, 0.3, 'power2.out');
    FQ.cue(at, 'tick', 0.5);
    return ink;
  };

  FQ.underline = function (svg, tl, at, x1, x2, y, o = {}) {
    const ink = FQ.ink(svg, FQ.roughLine(FQ.quad([x1, y], [(x1 + x2) / 2, y + 8], [x2, y - 4], 8), { seed: Math.round(x1 + y), jitter: 1 }), { color: o.color || C.accent, width: o.width || 5 });
    FQ.drawIn(tl, ink, at, o.dur ?? 0.35, 'power2.out');
    return ink;
  };

  /** Contor determinist (fără ScrambleText, care folosește Math.random) */
  FQ.counter = function (tl, at, el, to, fmt, dur = 0.9, from = 0) {
    const P = { v: from };
    el.textContent = fmt(from);
    tl.to(P, { v: to, duration: dur, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(Math.round(P.v))) }, at);
    FQ.renderers.push(() => (el.textContent = fmt(Math.round(P.v))));
    return P;
  };
  FQ.fmtThousands = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /** Cuvânt-lovitură (condensat) care intră pe litere */
  FQ.punch = function (scene, tl, at, text, x, y, size = 150, o = {}) {
    const el = FQ.div('punch abs', scene, text, Object.assign({ left: x + 'px', top: y + 'px', fontSize: size + 'px', whiteSpace: 'nowrap' }, o.style || {}));
    const chars = new SplitText(el, { type: 'chars' }).chars;
    tl.from(chars, { y: size * 0.5, opacity: 0, rotation: 6, duration: 0.5, stagger: 0.035, ease: 'back.out(1.6)' }, at);
    FQ.cue(at, 'whoosh', 0.5);
    return el;
  };

  /** Eticheta de capitol (sus-stânga): număr + titlu */
  FQ.chapterTag = function (scene, tl, at, num, title) {
    const g = FQ.div('abs', scene, null, { left: '86px', top: '58px' });
    const n = FQ.div('meta', g, num, { fontSize: '22px', color: C.accent, letterSpacing: '2px' });
    const t = FQ.div('punch', g, title, { fontSize: '66px', marginTop: '4px', whiteSpace: 'nowrap' });
    const chars = new SplitText(t, { type: 'chars' }).chars;
    tl.from(n, { opacity: 0, x: -20, duration: 0.3, ease: 'power2.out' }, at);
    tl.from(chars, { opacity: 0, y: 30, duration: 0.35, stagger: 0.02, ease: 'power3.out' }, at + 0.05);
    return g;
  };

  /**
   * Cuvinte-lovitură pe segmente (sub eticheta capitolului): fiecare intră pe litere, cu o șoaptă dedesubt,
   * și iese când vine următorul. items: [{ t, word, sub, color }]
   */
  FQ.beats = function (scene, tl, items, end) {
    items.forEach((it, i) => {
      const g = FQ.div('abs', scene, null, { left: '86px', top: '178px', width: '640px' });
      const w = FQ.div('punch', g, it.word, { fontSize: (it.size || 112) + 'px', color: it.color || C.ink, whiteSpace: 'nowrap' });
      const chars = new SplitText(w, { type: 'chars' }).chars;
      tl.from(chars, { y: 70, opacity: 0, rotation: 5, duration: 0.45, stagger: 0.03, ease: 'back.out(1.5)' }, it.t);
      FQ.cue(it.t, 'whoosh', 0.35);
      if (it.sub) {
        const s = FQ.div('whisper', g, it.sub, { fontSize: '40px', marginTop: '10px', lineHeight: 1.1, color: C.text2 });
        tl.from(s, { opacity: 0, y: 16, duration: 0.4, ease: 'power2.out' }, it.t + 0.25);
      }
      const next = items[i + 1] ? items[i + 1].t - 0.05 : end;
      if (next != null) tl.to(g, { opacity: 0, y: -24, duration: 0.25, ease: 'power2.in' }, next - 0.25);
    });
  };

  // ---------------- Capitole ----------------
  /** Containerul capitolului: intră din dreapta, iese spre stânga; invizibil în afara intervalului lui */
  FQ.chapter = function (root, id, T, dur, tl) {
    const scene = FQ.div('scene', root);
    scene.id = id;
    const svg = FQ.el('svg', { class: 'full', viewBox: '0 0 1920 1080' }, scene);
    const front = FQ.div('abs', scene, null, { inset: 0 });
    const svgTop = FQ.el('svg', { class: 'full', viewBox: '0 0 1920 1080', style: 'z-index:5' }, scene);
    gsap.set(scene, { autoAlpha: 0 });
    // intrarea se suprapune cu ieșirea capitolului precedent: niciun cadru gol între capitole
    tl.fromTo(scene, { autoAlpha: 0, x: 140, rotation: 0.6 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, T - 0.22);
    tl.to(scene, { autoAlpha: 0, x: -120, duration: 0.3, ease: 'power2.in' }, T + dur - 0.3);
    FQ.cue(T - 0.22, 'whoosh', 0.8);
    return { scene, svg, front, svgTop };
  };
})();
