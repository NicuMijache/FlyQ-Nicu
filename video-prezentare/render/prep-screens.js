// Pregătește capturile pentru video: bara de stare a emulatorului e înlocuită cu o bandă din cerul de dedesubt
// (phone.js desenează o bară de stare curată, 10:00), apoi JPEG de calitate înaltă în assets/web.
//   node render/prep-screens.js
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FF = path.join(ROOT, 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe');
const FP = path.join(ROOT, 'tools', 'ffmpeg', 'bin', 'ffprobe.exe');
const src = path.join(ROOT, 'assets', 'screens');
const out = path.join(ROOT, 'assets', 'web');
fs.mkdirSync(out, { recursive: true });

for (const f of fs.readdirSync(src).filter(f => f.endsWith('.png') && !f.startsWith('ref-'))) {
  const inp = path.join(src, f);
  const [w, h] = spawnSync(FP, ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', inp]).stdout.toString().trim().split(',').map(Number);
  const bar = w > h ? 92 : 118; // tabletă (peisaj) / telefon
  const filter = `[0]crop=${w}:6:0:${bar + 2},scale=${w}:${bar}[b];[0][b]overlay=0:0`;
  const dst = path.join(out, f.replace('.png', '.jpg'));
  const r = spawnSync(FF, ['-v', 'error', '-y', '-i', inp, '-filter_complex', filter, '-q:v', '2', dst]);
  if (r.status !== 0) throw new Error(f + ': ' + r.stderr);
}
console.log('Capturi pregătite →', path.relative(ROOT, out), fs.readdirSync(out).length);
