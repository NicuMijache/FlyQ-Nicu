// Filmul pe capitole: fiecare capitol se randează separat (out/chapters/<id>.mp4), apoi se lipesc fără
// re-codare și se pune sunetul. Dacă vrei să schimbi ceva, re-randezi doar capitolul acela.
//
//   node render/film.js                       # tot: sunet, 9 capitole, filmul final, teaser, hook, subtitrări
//   node render/film.js --chapter s5-zbor     # doar un capitol (+ reasamblare)
//   node render/film.js --assemble            # doar lipirea + decupajele (după ce ai re-randat ceva)
//   node render/film.js --from-chapter s4-harta  # reia de la un capitol (după o întrerupere)
//   --scale 2                                 # 4K (FlyQ-tur-complet-4k.mp4)
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { launch, openPage, capture } = require('./render.js');

const ROOT = path.resolve(__dirname, '..');
const FF = path.join(ROOT, 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe');
const OUT = path.join(ROOT, 'out');
const FPS = 30;

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] ?? true : null; };
const SCALE = parseFloat(opt('scale') || 1);
const TAG = SCALE === 1 ? '' : '-4k';

function ff(a, label) {
  const r = spawnSync(FF, ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (r.status !== 0) throw new Error('ffmpeg a eșuat: ' + label);
}

async function chapters() {
  const { proc, port } = await launch();
  try {
    const cdp = await openPage(port, SCALE);
    const info = JSON.parse((await cdp.send('Runtime.evaluate', { expression: 'JSON.stringify({ ch: window.__chapters, d: window.__duration })', returnByValue: true })).result.value);
    cdp.close();
    // ultimul capitol include end card-ul
    return info.ch.map((c, i) => ({ id: c.id, from: c.start, to: i === info.ch.length - 1 ? info.d : c.start + c.dur }));
  } finally { proc.kill(); }
}

async function renderChapter(c, workers = 4) {
  const dir = path.join(OUT, 'frames', 'chapters' + TAG, c.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const f0 = Math.round(c.from * FPS), f1 = Math.round(c.to * FPS), total = f1 - f0;
  const t0 = Date.now();
  const { proc, port } = await launch();
  try {
    let next = 0;
    const opened = [];
    for (let w = 0; w < workers; w++) opened.push(await openPage(port, SCALE)); // pe rând, nu în paralel
    await Promise.all(opened.map(async first => {
      let cdp = first;
      while (next < total) {
        const i = next++;
        const file = path.join(dir, `${String(i).padStart(5, '0')}.jpg`);
        for (let attempt = 1; ; attempt++) {
          try { await capture(cdp, (f0 + i) / FPS, file); break; } catch (e) {
            // pagina s-a blocat: o închidem, deschidem alta și refacem cadrul (determinist, deci identic)
            if (attempt >= 3) throw e;
            console.warn(`  cadrul ${i} (${c.id}): ${e.message} → reîncerc pe o pagină nouă`);
            try { cdp.close(); } catch {}
            cdp = await openPage(port, SCALE);
          }
        }
      }
      cdp.close();
    }));
  } finally { proc.kill(); }
  fs.mkdirSync(path.join(OUT, 'chapters' + TAG), { recursive: true });
  ff(['-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'),
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-g', '60', path.join(OUT, 'chapters' + TAG, c.id + '.mp4')], c.id);
  console.log(`  ${c.id}: ${total} cadre în ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

function assemble(list) {
  const lst = path.join(OUT, 'chapters' + TAG, 'list.txt');
  fs.writeFileSync(lst, list.map(c => `file '${c.id}.mp4'`).join('\n'));
  const video = path.join(OUT, `_video${TAG}.mp4`);
  ff(['-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video], 'concat');
  const audio = path.join(ROOT, 'assets', 'audio', 'mix.wav');
  const final = path.join(OUT, `FlyQ-tur-complet${TAG || '-1080p30'}.mp4`);
  ff(['-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final], 'mux');
  fs.unlinkSync(video);
  console.log('Film →', path.relative(ROOT, final));
  return final;
}

/** Decupaje din filmul final: segmente [de la, până la], cu mici estompări de sunet la îmbinări */
function cut(src, name, segs, crf = 18) {
  const parts = segs.map(([a, b], i) =>
    `[0:v]trim=${a}:${b},setpts=PTS-STARTPTS[v${i}];[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st=${(b - a - 0.12).toFixed(2)}:d=0.12[a${i}]`).join(';');
  const cat = segs.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${segs.length}:v=1:a=1[v][a]`;
  const dst = path.join(OUT, name);
  ff(['-i', src, '-filter_complex', parts + ';' + cat, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', String(crf), '-preset', 'medium', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', dst], name);
  console.log('Decupaj →', path.relative(ROOT, dst));
}

async function main() {
  const t0 = Date.now();
  const list = await chapters();
  const one = opt('chapter');
  if (!opt('assemble')) {
    if (!one) { console.log('Sunet…'); spawnSync('node', [path.join(__dirname, 'audio.js')], { stdio: 'inherit' }); }
    const fromId = opt('from-chapter');
    const todo = one ? list.filter(c => c.id === one) : fromId ? list.slice(list.findIndex(c => c.id === fromId)) : list;
    if (one && !todo.length) throw new Error('Capitol necunoscut: ' + one + ' (sunt: ' + list.map(c => c.id).join(', ') + ')');
    console.log(`Randez ${todo.length} capitol(e)${SCALE !== 1 ? ' la scara ' + SCALE : ''}…`);
    for (const c of todo) await renderChapter(c, SCALE === 1 ? 4 : 2);
  }
  const final = assemble(list);
  if (SCALE === 1) {
    // versiune ușoară pentru web/mesagerie
    ff(['-i', final, '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(OUT, 'FlyQ-tur-complet-1080p30-web.mp4')], 'web');
    cut(final, 'FlyQ-teaser-45s.mp4', [[0, 6], [28, 36], [59, 75], [86, 91], [22, 26], [116, 122]]);
    cut(final, 'FlyQ-hook-15s.mp4', [[59, 67], [88, 90], [117, 122]]);
    spawnSync('node', [path.join(__dirname, 'subs.js')], { stdio: 'inherit' });
  }
  console.log(`Gata în ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
