// Planșă de verificare: pune cadrele din out/stills într-o grilă (cu timpul sub fiecare) și o salvează ca PNG.
//   node render/sheet.js [--cols 3] [--out out/stills/_sheet.png]
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const dir = path.join(ROOT, 'out', 'stills');
const args = process.argv.slice(2);
const cols = parseInt(args[args.indexOf('--cols') + 1], 10) || 3;
const out = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : path.join(dir, '_sheet.png');
const files = fs.readdirSync(dir).filter(f => /^t[\d_]+\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(1).replace('_', '.')) - parseFloat(b.slice(1).replace('_', '.')));
const W = 1920, cellW = Math.floor((W - (cols + 1) * 16) / cols), cellH = Math.round(cellW * 9 / 16) + 30;
const rows = Math.ceil(files.length / cols);
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#222;width:${W}px;display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:16px;padding:16px;font:20px monospace;color:#ddd">${files
  .map(f => `<div><img src="${f}" style="width:${cellW}px;display:block"><div style="padding-top:4px">${f.slice(1, -4).replace('_', '.')} s</div></div>`)
  .join('')}</body>`;
const sheetHtml = path.join(dir, '_sheet.html');
fs.writeFileSync(sheetHtml, html);
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
spawnSync(chrome, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', `--window-size=${W},${rows * (cellH + 16) + 16}`, `--screenshot=${out}`, 'file:///' + sheetHtml.replace(/\\/g, '/')], { stdio: 'ignore' });
console.log('Planșă →', path.relative(ROOT, out));
