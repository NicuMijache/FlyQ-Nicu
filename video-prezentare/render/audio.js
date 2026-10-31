// Coloana sonoră, sintetizată local (fără nimic descărcat): muzică la 120 BPM + efecte pe indiciile din scene
// (window.__cues), apoi normalizare la −14 LUFS cu ffmpeg → assets/audio/mix.wav.
//   node render/audio.js
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { launch, openPage } = require('./render.js');

const ROOT = path.resolve(__dirname, '..');
const SR = 48000;
const BEAT = 0.5; // 120 BPM

function prng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const midi = n => 440 * Math.pow(2, (n - 69) / 12);

async function getCues() {
  const { proc, port } = await launch();
  try {
    const cdp = await openPage(port, 1);
    const r = await cdp.send('Runtime.evaluate', { expression: 'JSON.stringify({ cues: window.__cues, duration: window.__duration })', returnByValue: true });
    cdp.close();
    return JSON.parse(r.result.value);
  } finally { proc.kill(); }
}

function main(cues, duration) {
  const N = Math.ceil(duration * SR);
  const L = new Float32Array(N), R = new Float32Array(N);
  const add = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };
  const rand = prng(42);

  // ---------- Muzica ----------
  // Re major cald: Dmaj9 – Bm7 – Gmaj7 – A6, câte un acord pe măsură (2 s)
  const CHORDS = [[50, 57, 62, 66, 69, 76], [47, 54, 59, 62, 66, 69], [43, 50, 55, 59, 62, 66], [45, 52, 57, 61, 64, 66]];
  // Intensitatea pe secțiuni (din storyboard): liniște 59–61, crescendo la glob, cadență pe final
  function energy(t) {
    if (t >= 59 && t < 61) return 0;
    if (t < 3.3) return 0.35;
    if (t < 10) return 0.6;
    if (t < 56) return 0.8;
    if (t < 59) return 0.45;
    if (t < 82) return 1.0;
    if (t < 106) return 0.8;
    if (t < 116) return 0.95;
    return 0.7;
  }
  const kickOn = t => (t >= 5.3 && t < 56) || (t >= 61 && t < 116);
  const hatOn = t => (t >= 28 && t < 56) || (t >= 63 && t < 82) || (t >= 106 && t < 116);

  // Pad: dinți de fierăstrău dezacordați, trecuți printr-un filtru trece-jos, cu atac lent
  let lp1 = 0, lp2 = 0;
  const padEnd = 120;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const bar = Math.floor(t / 2);
    const ch = t >= 116 ? CHORDS[0] : CHORDS[bar % 4];
    const tb = t >= 116 ? t - 116 : t - bar * 2;
    const env = Math.min(1, tb / 0.45) * (t >= 116 ? Math.exp(-Math.max(0, t - 118.5) * 0.9) : 1);
    let s = 0;
    for (let k = 1; k < 5; k++) {
      const f = midi(ch[k]);
      const ph1 = (t * f) % 1, ph2 = (t * f * 1.004) % 1;
      s += (ph1 * 2 - 1) + (ph2 * 2 - 1);
    }
    const e = energy(t);
    const cutoff = 0.035 + 0.04 * e; // coeficient de filtru
    lp1 += cutoff * (s - lp1);
    lp2 += cutoff * (lp1 - lp2);
    const quiet = t >= 58.6 && t < 61 ? Math.max(0.08, 1 - (t - 58.6) / 0.4) * 0.35 : 0.35 + 0.65 * e;
    const v = lp2 * 0.045 * env * quiet * (t > padEnd + 2 ? 0 : 1);
    add(i, v * 1.0, v * 0.92);
  }

  // Arpegiu „pluck” pe optimi, ping-pong stereo
  for (let n = 0; n * 0.25 < Math.min(duration, 118); n++) {
    const t0 = n * 0.25;
    const e = energy(t0);
    if (e === 0) continue;
    const ch = CHORDS[Math.floor(t0 / 2) % 4];
    const note = ch[2 + (n % 4)] + 12;
    const f = midi(note);
    const len = Math.floor(0.4 * SR), i0 = Math.floor(t0 * SR);
    const pan = n % 2 ? 0.7 : 1.0;
    for (let j = 0; j < len; j++) {
      const tt = j / SR;
      const env = Math.exp(-tt * 9) * Math.min(1, tt * 400);
      const v = (Math.sin(2 * Math.PI * f * tt) * 0.7 + Math.sin(4 * Math.PI * f * tt) * 0.18) * env * 0.05 * e;
      add(i0 + j, v * pan, v * (1.7 - pan));
    }
  }

  // Bas pe timpii 1 și 3
  for (let b = 0; b * BEAT < 116; b += 2) {
    const t0 = b * BEAT, e = energy(t0);
    if (e === 0 || t0 < 3.3) continue;
    const f = midi(CHORDS[Math.floor(t0 / 2) % 4][0] - 12);
    const i0 = Math.floor(t0 * SR), len = Math.floor(0.9 * SR);
    for (let j = 0; j < len; j++) {
      const tt = j / SR;
      const v = Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * 3.2) * Math.min(1, tt * 200) * 0.13 * e;
      add(i0 + j, v, v);
    }
  }

  // Kick moale pe fiecare timp
  for (let b = 0; b * BEAT < duration; b++) {
    const t0 = b * BEAT;
    if (!kickOn(t0)) continue;
    const e = energy(t0), i0 = Math.floor(t0 * SR), len = Math.floor(0.28 * SR);
    let ph = 0;
    for (let j = 0; j < len; j++) {
      const tt = j / SR;
      const f = 45 + 75 * Math.exp(-tt * 30);
      ph += (2 * Math.PI * f) / SR;
      const v = Math.sin(ph) * Math.exp(-tt * 11) * 0.22 * e;
      add(i0 + j, v, v);
    }
  }

  // Hi-hat pe contratimp (zgomot trece-sus, scurt)
  for (let b = 0; b * BEAT < duration; b++) {
    const t0 = b * BEAT + BEAT / 2;
    if (!hatOn(t0)) continue;
    const i0 = Math.floor(t0 * SR), len = Math.floor(0.05 * SR);
    let prev = 0;
    for (let j = 0; j < len; j++) {
      const w = rand() * 2 - 1, hp = w - prev; prev = w;
      const v = hp * Math.exp(-(j / SR) * 70) * 0.03 * energy(t0);
      add(i0 + j, v * 0.8, v);
    }
  }

  // ---------- Efecte ----------
  const noiseBurst = (t0, dur, gain, opt = {}) => {
    const i0 = Math.floor(t0 * SR), len = Math.floor(dur * SR);
    let a = 0, b = 0;
    for (let j = 0; j < len; j++) {
      const tt = j / dur / SR;
      const w = rand() * 2 - 1;
      const c = opt.sweep ? opt.c0 + (opt.c1 - opt.c0) * tt : opt.c0 || 0.3;
      a += c * (w - a); b += c * (a - b);
      const band = opt.band ? a - b : b;
      const env = opt.env ? opt.env(tt) : Math.sin(Math.PI * tt);
      const wob = opt.wobble ? 0.6 + 0.4 * Math.sin(j / SR * 2 * Math.PI * opt.wobble) : 1;
      const v = band * env * wob * gain;
      const pan = opt.pan ? opt.pan(tt) : 0.5;
      add(i0 + j, v * (1 - pan) * 1.4, v * pan * 1.4);
    }
  };
  const tone = (t0, f0, f1, dur, gain, decay = 8, pan = 0.5) => {
    const i0 = Math.floor(t0 * SR), len = Math.floor(dur * SR);
    let ph = 0;
    for (let j = 0; j < len; j++) {
      const tt = j / SR, u = tt / dur;
      ph += (2 * Math.PI * (f0 + (f1 - f0) * u)) / SR;
      const v = Math.sin(ph) * Math.exp(-tt * decay) * Math.min(1, tt * 300) * gain;
      add(i0 + j, v * (1 - pan) * 1.4, v * pan * 1.4);
    }
  };
  const SFX = {
    pencil: (t, g) => noiseBurst(t, 0.32, 0.05 * g, { c0: 0.55, band: true, wobble: 23 }),
    tap: (t, g) => { tone(t, 1900, 1500, 0.04, 0.12 * g, 60); noiseBurst(t, 0.02, 0.05 * g, { c0: 0.8 }); },
    pop: (t, g) => tone(t, 620, 980, 0.09, 0.1 * g, 25),
    whoosh: (t, g) => noiseBurst(t, 0.5, 0.22 * g, { sweep: true, c0: 0.02, c1: 0.25, env: u => Math.sin(Math.PI * Math.pow(u, 0.7)), pan: u => 0.2 + 0.6 * u }),
    wash: (t, g) => noiseBurst(t, 1.3, 0.12 * g, { c0: 0.04, env: u => Math.sin(Math.PI * u) * (1 - u * 0.3) }),
    ding: (t, g) => { tone(t, 1318.5, 1318.5, 0.9, 0.09 * g, 4.5); tone(t + 0.05, 1975.5, 1975.5, 0.8, 0.05 * g, 5); },
    tick: (t, g) => tone(t, 2400, 2200, 0.03, 0.08 * g, 80),
    type: (t, g) => { for (let k = 0; k < 7; k++) tone(t + k * 0.075, 2600 + k * 40, 2400, 0.025, 0.05 * g, 90, k % 2 ? 0.4 : 0.6); },
    scan: (t, g) => tone(t, 700, 2100, 0.65, 0.05 * g, 1.5),
    perf: (t, g) => { for (let k = 0; k < 9; k++) noiseBurst(t + k * 0.04, 0.015, 0.09 * g, { c0: 0.9 }); },
    stamp: (t, g) => { tone(t, 110, 60, 0.25, 0.35 * g, 14); noiseBurst(t, 0.08, 0.12 * g, { c0: 0.4 }); },
    route: (t, g) => [0, 0.12, 0.24].forEach((d, k) => tone(t + d, midi(74 + [0, 4, 7][k]), midi(74 + [0, 4, 7][k]), 0.35, 0.06 * g, 8)),
    scratch: (t, g) => noiseBurst(t, 0.16, 0.16 * g, { c0: 0.7, band: true }),
    swell: (t, g) => { noiseBurst(t, 1.6, 0.07 * g, { c0: 0.03, env: u => Math.pow(Math.sin(Math.PI * u), 2) }); tone(t, midi(62), midi(62), 1.8, 0.05 * g, 1.2); tone(t, midi(69), midi(69), 1.8, 0.035 * g, 1.2); },
    sparkle: (t, g) => { const r = prng(7); for (let k = 0; k < 14; k++) tone(t + k * 0.05, 1800 + r() * 1600, 2400 + r() * 1200, 0.12, 0.035 * g, 20, r()); },
    page: (t, g) => noiseBurst(t, 0.6, 0.2 * g, { c0: 0.12, band: true, env: u => Math.sin(Math.PI * u), pan: u => 0.8 - 0.6 * u }),
    jet: (t, g) => noiseBurst(t, 1.7, 0.14 * g, { sweep: true, c0: 0.01, c1: 0.08, env: u => Math.sin(Math.PI * u), pan: u => 0.1 + 0.8 * u }),
  };
  // Ceasul din hook: ticuri care se accelerează (acul fuge)
  for (let t = 0.05, dt = 0.42; t < 2.5; t += dt, dt = Math.max(0.09, dt * 0.86)) SFX.tick(t, 1.3);
  for (const c of cues) if (SFX[c.type]) SFX[c.type](c.t, c.gain ?? 1);

  // ---------- Limitare moale și scriere ----------
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const pre = 0.9 / Math.max(peak, 1e-6);
  const buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(Math.tanh(L[i] * pre * 1.2) * 32000), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.tanh(R[i] * pre * 1.2) * 32000), 46 + i * 4);
  }
  const dir = path.join(ROOT, 'assets', 'audio');
  fs.mkdirSync(dir, { recursive: true });
  const raw = path.join(dir, 'mix.raw.wav');
  fs.writeFileSync(raw, buf);
  const ff = path.join(ROOT, 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe');
  const r = spawnSync(ff, ['-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', String(SR), path.join(dir, 'mix.wav')]);
  if (r.status !== 0) throw new Error('loudnorm: ' + r.stderr);
  fs.unlinkSync(raw);
  console.log(`Sunet → assets/audio/mix.wav (${duration} s, ${cues.length} efecte, −14 LUFS)`);
}

getCues().then(({ cues, duration }) => main(cues, duration)).catch(e => { console.error(e); process.exit(1); });
