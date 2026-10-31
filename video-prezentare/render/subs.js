// Subtitrări .srt și .vtt, în română și engleză, din scriptul vocii (src/subs.js).
//   node render/subs.js  →  out/subtitrari/FlyQ-ro.srt|vtt, FlyQ-en.srt|vtt, vo.placeholder.srt
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SUBS = require(path.join(ROOT, 'src', 'subs.js'));
const dir = path.join(ROOT, 'out', 'subtitrari');
fs.mkdirSync(dir, { recursive: true });

const ts = (t, sep) => {
  const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`;
};
for (const [lang, col] of [['ro', 2], ['en', 3]]) {
  const srt = SUBS.map((s, i) => `${i + 1}\n${ts(s[0], ',')} --> ${ts(s[1], ',')}\n${s[col]}\n`).join('\n');
  const vtt = 'WEBVTT\n\n' + SUBS.map(s => `${ts(s[0], '.')} --> ${ts(s[1], '.')}\n${s[col]}\n`).join('\n');
  fs.writeFileSync(path.join(dir, `FlyQ-${lang}.srt`), srt);
  fs.writeFileSync(path.join(dir, `FlyQ-${lang}.vtt`), vtt);
}
fs.copyFileSync(path.join(dir, 'FlyQ-ro.srt'), path.join(dir, 'vo.placeholder.srt'));
console.log('Subtitrări →', path.relative(ROOT, dir));
