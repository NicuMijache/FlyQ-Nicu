// Capturi reale de pe emulator, fără a atinge codul aplicației.
//   node render/adb.js shot <nume>             → assets/screens/<nume>.png (1080×2400)
//   node render/adb.js dump [filtru]           → textele de pe ecran cu centrul lor
//   node render/adb.js tap "<text>" [n]        → atinge al n-lea element care conține textul
//   node render/adb.js tapxy <x> <y>
//   node render/adb.js swipe <x1> <y1> <x2> <y2> [ms]
//   node render/adb.js type "<text>"           · key <BACK|ENTER|...> · wait <ms>
//   node render/adb.js record <nume> <secunde> → assets/rec/<nume>.mp4
//   Comenzile se pot înlănțui cu „,”: node render/adb.js tap Profil , wait 800 , shot profil
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ADB = path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe');

function adb(args, opts = {}) {
  const r = spawnSync(ADB, args, { maxBuffer: 64 * 1024 * 1024, ...opts });
  if (r.status !== 0) throw new Error(`adb ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
}
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function dump() {
  // Cu animații continue pe ecran (globul), uiautomator nu prinde „idle” și nu scrie fișierul: îl ștergem întâi,
  // ca să nu citim un dump vechi
  adb(['shell', 'rm', '-f', '/sdcard/ui.xml']);
  const out = spawnSync(ADB, ['shell', 'uiautomator', 'dump', '/sdcard/ui.xml']).stdout.toString();
  if (!/dumped/i.test(out)) throw new Error('uiautomator nu a putut citi ecranul (animații continue?) — folosește tapxy');
  const xml = adb(['exec-out', 'cat', '/sdcard/ui.xml']).toString('utf8');
  const nodes = [];
  const re = /<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g;
  let m;
  while ((m = re.exec(xml))) {
    const label = (m[1] || m[2]).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#10;/g, ' ');
    if (!label) continue;
    const [x1, y1, x2, y2] = m.slice(3).map(Number);
    nodes.push({ label, x: (x1 + x2) >> 1, y: (y1 + y2) >> 1, b: [x1, y1, x2, y2] });
  }
  return nodes;
}

const cmds = {
  shot(name) {
    const dir = path.join(ROOT, 'assets', 'screens');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.png`), adb(['exec-out', 'screencap', '-p']));
    console.log('captură →', `${name}.png`);
  },
  dump(filter) {
    for (const n of dump()) if (!filter || n.label.toLowerCase().includes(filter.toLowerCase())) console.log(`${String(n.x).padStart(4)} ${String(n.y).padStart(4)}  ${n.label}`);
  },
  tap(text, nth = '1') {
    const all = dump(), q = text.toLowerCase();
    // potrivirea exactă are prioritate („Zbor” nu trebuie să atingă „…zborul W6 3541…”)
    const exact = all.filter(n => n.label.toLowerCase() === q);
    const hits = exact.length ? exact : all.filter(n => n.label.toLowerCase().includes(q));
    const n = hits[parseInt(nth, 10) - 1];
    if (!n) throw new Error(`Nu găsesc „${text}” pe ecran`);
    adb(['shell', 'input', 'tap', n.x, n.y]);
    console.log(`tap „${n.label}” @ ${n.x},${n.y}`);
  },
  tapxy(x, y) { adb(['shell', 'input', 'tap', x, y]); },
  swipe(x1, y1, x2, y2, ms = '400') { adb(['shell', 'input', 'swipe', x1, y1, x2, y2, ms]); },
  type(text) { adb(['shell', 'input', 'text', text.replace(/ /g, '%s')]); },
  key(k) { adb(['shell', 'input', 'keyevent', /^\d+$/.test(k) ? k : `KEYCODE_${k}`]); },
  wait(ms) { sleep(parseInt(ms, 10)); },
  record(name, secs) {
    const dir = path.join(ROOT, 'assets', 'rec');
    fs.mkdirSync(dir, { recursive: true });
    adb(['shell', 'screenrecord', '--time-limit', secs, '--bit-rate', '12000000', '/sdcard/rec.mp4']);
    adb(['pull', '/sdcard/rec.mp4', path.join(dir, `${name}.mp4`)]);
    console.log('înregistrare →', `${name}.mp4`);
  },
};

const argv = process.argv.slice(2);
const groups = [[]];
for (const a of argv) (a === ',' ? groups.push([]) : groups[groups.length - 1].push(a));
for (const [c, ...args] of groups) {
  if (!c) continue;
  if (!cmds[c]) throw new Error(`Comandă necunoscută: ${c}`);
  cmds[c](...args);
}
