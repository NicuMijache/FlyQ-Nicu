/* eslint-env node */
/**
 * Măsurători de performanță pe emulator/telefon conectat prin adb. Rulează cu node, nu are dependențe.
 *
 *   node scripts/perf/measure.js startup      pornire la rece (am start -W), mediană din 5
 *   node scripts/perf/measure.js scroll       fluiditate la derulare pe fiecare ecran (gfxinfo)
 *   node scripts/perf/measure.js tabs         tranziții între tab-uri
 *   node scripts/perf/measure.js globe        timpul până la „globe ready” (jurnalul din dev)
 *   node scripts/perf/measure.js memory       memorie după navigare + intrarea în Zbor
 *   node scripts/perf/measure.js idle         cadre desenate când nu se mișcă nimic
 *   node scripts/perf/measure.js size         mărimea APK-ului și a fișierelor hărții
 *   node scripts/perf/measure.js all          toate, în ordinea de mai sus
 *
 * Rezultatele se scriu în stdout ca tabel Markdown și în scripts/perf/last-run.json.
 * Coordonatele sunt pentru ecran 1080x2400 (Pixel 8); pentru alt ecran, setează SCREEN_W/SCREEN_H.
 * Emulatorul are grafică software: cifrele absolute sunt mai proaste decât pe telefon; compară relativ.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const APP = 'com.airportapp';
const ACTIVITY = `${APP}/.MainActivity`;
const W = Number(process.env.SCREEN_W || 1080);
const H = Number(process.env.SCREEN_H || 2400);
const sx = x => Math.round((x / 1080) * W);
const sy = y => Math.round((y / 2400) * H);
const TABS = { Calatorie: [158, 2215], Zbor: [352, 2215], Harta: [540, 2215], Asistent: [732, 2215], Profil: [922, 2215] };

const sleep = s => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, s * 1000);
function adb(...args) {
  const r = spawnSync('adb', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: false });
  return (r.stdout || '') + (r.stderr || '');
}
const shell = cmd => adb('shell', cmd);
const tap = ([x, y]) => shell(`input tap ${sx(x)} ${sy(y)}`);
const swipe = (x1, y1, x2, y2, ms) => shell(`input swipe ${sx(x1)} ${sy(y1)} ${sx(x2)} ${sy(y2)} ${ms}`);
const median = a => {
  const s = [...a].sort((p, q) => p - q);
  return s.length ? s[Math.floor(s.length / 2)] : NaN;
};

function startApp(waitS = 55) {
  shell(`am force-stop ${APP}`);
  shell(`am start -n ${ACTIVITY}`);
  sleep(waitS);
}
function gfxReset() {
  shell(`dumpsys gfxinfo ${APP} reset`);
}
function gfxRead() {
  const out = shell(`dumpsys gfxinfo ${APP}`);
  const num = re => {
    const m = out.match(re);
    return m ? Number(m[1]) : NaN;
  };
  return {
    frames: num(/Total frames rendered: (\d+)/),
    jankyPct: num(/Janky frames: \d+ \(([\d.]+)%\)/),
    p50: num(/50th percentile: (\d+)ms/),
    p90: num(/90th percentile: (\d+)ms/),
    p95: num(/95th percentile: (\d+)ms/),
    p99: num(/99th percentile: (\d+)ms/),
  };
}
function scrollLoop(rounds = 3) {
  for (let i = 0; i < rounds; i++) {
    swipe(540, 1700, 540, 600, 350);
    sleep(1);
    swipe(540, 600, 540, 1700, 350);
    sleep(1);
  }
}
function goTab(name) {
  tap(TABS[name]);
  sleep(3);
}

const results = {};

function startup() {
  const times = [];
  const waits = [];
  for (let i = 0; i < 5; i++) {
    shell(`am force-stop ${APP}`);
    sleep(2);
    const out = shell(`am start -W -n ${ACTIVITY}`);
    const total = out.match(/TotalTime: (\d+)/);
    const wait = out.match(/WaitTime: (\d+)/);
    if (total) times.push(Number(total[1]));
    if (wait) waits.push(Number(wait[1]));
    sleep(8);
  }
  results.startup = { totalMs: times, waitMs: waits, medianTotalMs: median(times), medianWaitMs: median(waits) };
}

function scroll() {
  startApp();
  const out = {};
  // ONLY="Zbor (in avion)" rulează doar ecranele al căror nume conține textul
  const only = process.env.ONLY;
  const run = (label, setup) => {
    if (only && !label.includes(only)) return;
    setup();
    sleep(6);
    gfxReset();
    scrollLoop();
    out[label] = gfxRead();
  };
  run('Calatorie', () => goTab('Calatorie'));
  run('Profil', () => goTab('Profil'));
  run('Asistent', () => goTab('Asistent'));
  run('Harta', () => goTab('Harta'));
  run('Zbor (la sol)', () => goTab('Zbor'));
  // Ultimul, pentru că după comutare ecranul rămâne în modul „în avion” până la repornire
  run('Zbor (in avion)', () => {
    goTab('Zbor'); // și când e rulat singur (ONLY), intră mai întâi pe tab-ul Zbor
    tap([935, 770]); // comutatorul „Sunt în avion”, cu ecranul derulat sus
    sleep(8);
  });
  results.scroll = out;
}

function tabs() {
  startApp();
  const order = ['Zbor', 'Harta', 'Asistent', 'Profil', 'Calatorie'];
  const out = {};
  for (const name of order) {
    gfxReset();
    tap(TABS[name]);
    sleep(2);
    out[`-> ${name}`] = gfxRead();
    sleep(2);
  }
  results.tabs = out;
}

function globe() {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    startApp(50);
    adb('logcat', '-c');
    tap(TABS.Zbor);
    let line = '';
    for (let t = 0; t < 40; t++) {
      sleep(1);
      line = adb('logcat', '-d').split('\n').filter(l => /globe ready/i.test(l)).pop() || '';
      if (line) break;
    }
    const m = line.match(/'globe ready', (\d+),/);
    const marks = line.match(/"marks":(\{[^}]*\})/);
    runs.push({ readyMs: m ? Number(m[1]) : null, marks: marks ? JSON.parse(marks[1]) : null });
  }
  results.globe = { runs, medianReadyMs: median(runs.map(r => r.readyMs).filter(Boolean)) };
}

function memory() {
  startApp();
  for (const name of ['Calatorie', 'Harta', 'Asistent', 'Profil', 'Calatorie']) goTab(name);
  sleep(30);
  const read = () => {
    const out = shell(`dumpsys meminfo ${APP}`);
    const num = re => {
      const m = out.match(re);
      return m ? Math.round(Number(m[1]) / 1024) : NaN;
    };
    return { totalPssMB: num(/TOTAL PSS:\s+(\d+)/) || num(/TOTAL\s+(\d+)/), graphicsMB: num(/Graphics:\s+(\d+)/), nativeHeapMB: num(/Native Heap:\s+(\d+)/), javaHeapMB: num(/Java Heap:\s+(\d+)/) };
  };
  results.memory = { dupaNavigare: read() };
  tap(TABS.Zbor);
  sleep(15);
  results.memory.inZbor = read();
}

function idle() {
  startApp();
  const out = {};
  for (const name of ['Calatorie', 'Zbor', 'Harta', 'Asistent', 'Profil']) {
    goTab(name);
    sleep(6);
    gfxReset();
    sleep(8);
    out[name] = { framesIn8s: gfxRead().frames || 0 };
  }
  results.idle = out;
}

function size() {
  const root = path.join(__dirname, '..', '..');
  const apk = ['debug', 'release'].map(v => path.join(root, 'android', 'app', 'build', 'outputs', 'apk', v, `app-${v}.apk`));
  const dirSize = d => {
    let t = 0;
    for (const f of fs.readdirSync(d, { withFileTypes: true })) t += f.isDirectory() ? dirSize(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).size;
    return t;
  };
  const mb = b => Number((b / 1048576).toFixed(2));
  results.size = {};
  for (const f of apk) if (fs.existsSync(f)) results.size[path.basename(f)] = mb(fs.statSync(f).size) + ' MB';
  results.size.flightmapAssets = mb(dirSize(path.join(root, 'android', 'app', 'src', 'main', 'assets', 'flightmap'))) + ' MB';
}

const steps = { startup, scroll, tabs, globe, memory, idle, size };
const want = process.argv[2] || 'all';
const list = want === 'all' ? Object.keys(steps) : [want];
if (!list.every(s => steps[s])) {
  console.error('Folosire: node scripts/perf/measure.js [' + Object.keys(steps).join('|') + '|all]');
  process.exit(1);
}
const device = adb('shell', 'getprop ro.product.model').trim();
for (const s of list) {
  console.error(`> ${s}`);
  steps[s]();
}
results.meta = { device, date: new Date().toISOString(), screen: `${W}x${H}` };
// Rezultatele noi se adaugă peste cele din rulările anterioare (ca să poți rula pe rând)
const out = path.join(__dirname, 'last-run.json');
const before = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
fs.writeFileSync(out, JSON.stringify({ ...before, ...results }, null, 2));
console.log(JSON.stringify(results, null, 2));
