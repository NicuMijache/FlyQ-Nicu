// Varianta 9:16 (1080×1920), compusă pe zone din filmul 16:9, nu doar decupată: titlul capitolului sus,
// zona care contează în fiecare moment la mijloc (telefonul, globul, „Fără semnal.”, grila, logo-ul),
// peste un fundal estompat, cu subtitrări mari jos (randate din .srt).
//   node render/vertical.js   →  out/FlyQ-tur-complet-vertical.mp4, FlyQ-teaser-45s-vertical.mp4, FlyQ-hook-15s-vertical.mp4
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FF = path.join(ROOT, 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe');
const OUT = path.join(ROOT, 'out');
const SRC = path.join(OUT, 'FlyQ-tur-complet-1080p30.mp4');

function ff(a, label) {
  const r = spawnSync(FF, ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'], cwd: ROOT });
  if (r.status !== 0) throw new Error('ffmpeg a eșuat: ' + label);
}

// Zonele de interes: [crop w, h, x, y] → scalare la lățimea / poziția din cadrul vertical, active pe intervale
const ZONES = [
  { crop: [520, 935, 1140, 60], w: 658, x: 211, y: 640, on: 'not(between(t,0,10)+between(t,46,56)+between(t,58.9,61)+between(t,62.5,67.4)+between(t,106,122))' },
  { crop: [520, 935, 1220, 60], w: 658, x: 211, y: 640, on: 'between(t,46,56)' },
  { crop: [1500, 880, 210, 120], w: 1080, x: 0, y: 600, on: 'between(t,0,10)' },
  { crop: [1250, 520, 60, 400], w: 1080, x: 0, y: 740, on: 'between(t,58.9,61)' },
  { crop: [680, 680, 130, 320], w: 1000, x: 40, y: 690, on: 'between(t,62.5,67.4)' },
  { crop: [1800, 690, 60, 300], w: 1080, x: 0, y: 820, on: 'between(t,106,108.8)' },
  { crop: [1200, 860, 680, 130], w: 1080, x: 0, y: 760, on: 'between(t,108.8,114.4)' },
  { crop: [1800, 640, 90, 300], w: 1080, x: 0, y: 820, on: 'between(t,114.4,116)' },
  { crop: [1400, 860, 260, 130], w: 1080, x: 0, y: 560, on: 'between(t,116,122)' },
];

function vertical() {
  const n = ZONES.length;
  let f = `[0:v]split=${n + 2}[bg0][top0]` + ZONES.map((_, i) => `[z${i}]`).join('') + ';';
  f += '[bg0]scale=-2:1920,crop=1080:1920,boxblur=28:2,eq=brightness=0.04:saturation=1.1[bg];';
  f += '[top0]crop=1080:520:0:0,scale=1080:520[top];';
  ZONES.forEach((z, i) => {
    const [w, h, x, y] = z.crop;
    f += `[z${i}]crop=${w}:${h}:${x}:${y},scale=${z.w}:-2[zz${i}];`;
  });
  let cur = 'bg';
  // titlul capitolului sus, dar nu în hook și în final (acolo zona centrală conține deja totul)
  f += `[${cur}][top]overlay=0:90:enable='not(between(t,0,10)+between(t,116,122))'[o_top];`;
  cur = 'o_top';
  ZONES.forEach((z, i) => {
    f += `[${cur}][zz${i}]overlay=${z.x}:${z.y}:enable='${z.on}'[o${i}];`;
    cur = `o${i}`;
  });
  // subtitrările burned-in din 16:9 sunt prea mici aici: le randăm din .srt, mari, jos
  const srt = 'out/subtitrari/FlyQ-ro.srt';
  const style = "FontName=Bricolage Grotesque,FontSize=11,PrimaryColour=&H002A170F,OutlineColour=&H24FFFFFF,BackColour=&HFF000000,BorderStyle=3,Outline=7,Shadow=0,MarginV=34,MarginL=40,MarginR=40,WrapStyle=0";
  f += `[${cur}]subtitles=${srt}:fontsdir=assets/fonts:force_style='${style}'[v]`;
  const dst = path.join(OUT, 'FlyQ-tur-complet-vertical.mp4');
  ff(['-i', SRC, '-filter_complex', f, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', dst], 'vertical');
  console.log('9:16 →', path.relative(ROOT, dst));
  return dst;
}

function cut(src, name, segs) {
  const parts = segs.map(([a, b], i) =>
    `[0:v]trim=${a}:${b},setpts=PTS-STARTPTS[v${i}];[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st=${(b - a - 0.12).toFixed(2)}:d=0.12[a${i}]`).join(';');
  const cat = segs.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${segs.length}:v=1:a=1[v][a]`;
  const dst = path.join(OUT, name);
  ff(['-i', src, '-filter_complex', parts + ';' + cat, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', dst], name);
  console.log('9:16 →', path.relative(ROOT, dst));
}

const v = vertical();
cut(v, 'FlyQ-teaser-45s-vertical.mp4', [[0, 6], [28, 36], [59, 75], [86, 91], [22, 26], [116, 122]]);
cut(v, 'FlyQ-hook-15s-vertical.mp4', [[59, 67], [88, 90], [117, 122]]);
