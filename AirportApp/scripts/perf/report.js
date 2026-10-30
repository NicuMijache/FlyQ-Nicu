/* eslint-env node */
/**
 * Transformă scripts/perf/last-run.json într-un tabel Markdown (pentru PERF-BASELINE.md / PERF-LOG.md).
 *   node scripts/perf/report.js            tabelul rulării curente
 *   node scripts/perf/report.js a.json b.json   compară două rulări (a = înainte, b = după)
 */
const fs = require('fs');
const path = require('path');

const read = f => JSON.parse(fs.readFileSync(f || path.join(__dirname, 'last-run.json'), 'utf8'));
const [fa, fb] = process.argv.slice(2);
const A = read(fa);
const B = fb ? read(fb) : null;
const cell = (a, b, unit = '') => (b === undefined || b === null ? `${a}${unit}` : `${a}${unit} → ${b}${unit}`);
const out = [];

if (A.startup) {
  out.push('### Pornire la rece (`am start -W`)', '', '| | mediană TotalTime | rulări |', '|---|---|---|');
  out.push(`| ${A.meta?.device || ''} | ${cell(A.startup.medianTotalMs, B?.startup?.medianTotalMs, ' ms')} | ${A.startup.totalMs.join(', ')} |`, '');
}
const frameTable = (title, key) => {
  if (!A[key]) return;
  out.push(`### ${title}`, '', '| | cadre | janky % | p50 | p90 | p95 | p99 |', '|---|---|---|---|---|---|---|');
  for (const [name, v] of Object.entries(A[key])) {
    const w = B?.[key]?.[name];
    out.push(`| ${name} | ${cell(v.frames, w?.frames)} | ${cell(v.jankyPct, w?.jankyPct)} | ${cell(v.p50, w?.p50, ' ms')} | ${cell(v.p90, w?.p90, ' ms')} | ${cell(v.p95, w?.p95, ' ms')} | ${cell(v.p99, w?.p99, ' ms')} |`);
  }
  out.push('');
};
frameTable('Derulare (3× sus/jos)', 'scroll');
frameTable('Tranziții între tab-uri', 'tabs');
if (A.idle) {
  out.push('### Idle (cadre desenate în 8 s, fără nicio mișcare)', '', '| | cadre |', '|---|---|');
  for (const [n, v] of Object.entries(A.idle)) out.push(`| ${n} | ${cell(v.framesIn8s, B?.idle?.[n]?.framesIn8s)} |`);
  out.push('');
}
if (A.globe) {
  out.push('### Globul (de la montare la „ready”)', '', `Mediană: ${cell(A.globe.medianReadyMs, B?.globe?.medianReadyMs, ' ms')}`, '');
  out.push('| rulare | ready | marcaje (ms în pagină) |', '|---|---|---|');
  A.globe.runs.forEach((r, i) => out.push(`| ${i + 1} | ${r.readyMs} ms | ${r.marks ? JSON.stringify(r.marks) : ''} |`));
  out.push('');
}
if (A.memory) {
  out.push('### Memorie (MB)', '', '| | PSS total | Graphics | Native heap | Java heap |', '|---|---|---|---|---|');
  for (const [n, v] of Object.entries(A.memory)) {
    const w = B?.memory?.[n];
    out.push(`| ${n} | ${cell(v.totalPssMB, w?.totalPssMB)} | ${cell(v.graphicsMB, w?.graphicsMB)} | ${cell(v.nativeHeapMB, w?.nativeHeapMB)} | ${cell(v.javaHeapMB, w?.javaHeapMB)} |`);
  }
  out.push('');
}
if (A.size) {
  out.push('### Mărimi', '', '| | |', '|---|---|');
  for (const [n, v] of Object.entries(A.size)) out.push(`| ${n} | ${cell(v, B?.size?.[n])} |`);
  out.push('');
}
console.log(out.join('\n'));
