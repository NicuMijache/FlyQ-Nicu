// Randare deterministă, cadru cu cadru: Chrome headless (cel instalat) prin Chrome DevTools Protocol,
// cu WebSocket-ul din Node (fără Playwright, fără descărcări). Pentru fiecare cadru: __seek(t) → captură PNG.
//
//   node render/render.js                     # tot filmul, 1080p30 → out/frames/full + MP4 dacă există ffmpeg
//   node render/render.js --teaser            # teaserul de 5 s (ghem → lupă → FlyQ), 1,3–6,3 s
//   node render/render.js --from 56 --to 82   # doar un interval
//   node render/render.js --stills 0,2.2,4.6  # cadre-cheie → out/stills
//   --fps 60 · --scale 2 (4K) · --workers 4 · --name nume · --png (cadre fără pierderi, mai lent) · --noaudio
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGE = 'file:///' + path.join(ROOT, 'src', 'index.html').replace(/\\/g, '/');
const CHROME_PATHS = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);

function parseArgs() {
  const a = process.argv.slice(2), o = { fps: 30, scale: 1, workers: 4 };
  for (let i = 0; i < a.length; i++) {
    const k = a[i].replace(/^--/, '');
    if (k === 'png' || k === 'noaudio') { o[k] = true; continue; }
    if (k === 'teaser') { o.from = 1.3; o.to = 6.3; o.name = o.name || 'teaser-5s'; continue; }
    const v = a[i + 1];
    i++;
    if (['from', 'to', 'fps', 'scale', 'workers', 'crf'].includes(k)) o[k] = parseFloat(v);
    else if (k === 'stills') o.stills = v.split(',').map(Number);
    else o[k] = v;
  }
  return o;
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? rej(new Error(m.error.message)) : res(m.result);
      }
    };
  }
  // Cu timeout: rar, o pagină headless nu mai răspunde la o captură; atunci apelantul redeschide pagina
  send(method, params = {}, timeoutMs = 30000) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => {
      const timer = setTimeout(() => { this.pending.delete(id); rej(new Error(`timeout CDP: ${method}`)); }, timeoutMs);
      this.pending.set(id, { res: v => { clearTimeout(timer); res(v); }, rej: e => { clearTimeout(timer); rej(e); } });
    });
  }
  close() { this.ws.close(); }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

let launches = 0;
async function launch() {
  const exe = CHROME_PATHS.find(p => fs.existsSync(p));
  if (!exe) throw new Error('Nu găsesc Chrome sau Edge. Setează CHROME=calea\\chrome.exe');
  // port nou la fiecare pornire: o instanță abia oprită poate ține încă portul vechi
  const port = 9300 + ((process.pid * 7 + launches++ * 53) % 600);
  const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'flyq-chrome-'));
  const proc = spawn(exe, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${udd}`,
    '--allow-file-access-from-files', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--window-size=1920,1080', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); return { proc, port, udd }; } catch { await sleep(100); }
  }
  throw new Error('Chrome nu a pornit portul de depanare');
}

async function openPage(port, scale) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: scale, mobile: false });
  // în fundal, Chrome amână img.decode(): pagina vine în prim-plan cât se încarcă
  await cdp.send('Page.bringToFront');
  await cdp.send('Page.navigate', { url: PAGE });
  for (let i = 0; i < 600; i++) {
    const r = await cdp.send('Runtime.evaluate', { expression: 'window.__ready === true', returnByValue: true }, 60000);
    if (r.result.value) break;
    if (i === 599) {
      const s = await cdp.send('Runtime.evaluate', { expression: 'JSON.stringify({ rs: document.readyState, errors: window.__errors, imgs: [...document.images].filter(i => !i.complete).length })', returnByValue: true });
      throw new Error('Pagina nu a devenit gata (__ready): ' + s.result.value);
    }
    await sleep(50);
  }
  const errs = await cdp.send('Runtime.evaluate', { expression: 'window.__errors || []', returnByValue: true });
  if (errs.result.value && errs.result.value.length) console.warn('Erori în pagină:', errs.result.value);
  return cdp;
}

async function capture(cdp, t, file, png = file.endsWith('.png')) {
  const r = await cdp.send('Runtime.evaluate', { expression: `window.__seek(${t})`, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`__seek(${t}): ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  // JPEG 95 e de ~6× mai rapid decât PNG (grăuntele se comprimă greu); --png pentru cadre fără pierderi
  const { data } = await cdp.send('Page.captureScreenshot', png ? { format: 'png' } : { format: 'jpeg', quality: 95 });
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
}

function findFfmpeg() {
  const local = path.join(ROOT, 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe');
  if (fs.existsSync(local)) return local;
  const r = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  return r.status === 0 ? 'ffmpeg' : null;
}

async function main() {
  const o = parseArgs();
  const { proc, port } = await launch();
  const started = Date.now();
  try {
    if (o.stills) {
      const dir = path.join(ROOT, 'out', 'stills');
      fs.mkdirSync(dir, { recursive: true });
      const cdp = await openPage(port, o.scale);
      for (const t of o.stills) {
        const f = path.join(dir, `t${t.toFixed(2).replace('.', '_')}.png`);
        await capture(cdp, t, f);
        console.log('cadru', t, '→', path.relative(ROOT, f));
      }
      cdp.close();
      return;
    }

    const probe = await openPage(port, o.scale);
    const dur = (await probe.send('Runtime.evaluate', { expression: 'window.__duration', returnByValue: true })).result.value;
    const from = o.from ?? 0, to = Math.min(o.to ?? dur, dur);
    const name = o.name || (o.from != null || o.to != null ? `range-${from}-${to}` : 'full');
    const dir = path.join(ROOT, 'out', 'frames', name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const total = Math.round((to - from) * o.fps);
    console.log(`Randez ${total} cadre (${from}–${to} s, ${o.fps} fps, scara ${o.scale}) cu ${o.workers} pagini → out/frames/${name}`);

    const ext = o.png ? 'png' : 'jpg';
    const pages = [probe];
    for (let i = 1; i < o.workers; i++) pages.push(await openPage(port, o.scale));
    let next = 0, done = 0;
    await Promise.all(pages.map(async cdp => {
      while (next < total) {
        const i = next++;
        await capture(cdp, from + i / o.fps, path.join(dir, `${String(i).padStart(5, '0')}.${ext}`));
        if (++done % 30 === 0 || done === total) process.stdout.write(`\r  ${done}/${total} cadre · ${((Date.now() - started) / 1000).toFixed(0)} s`);
      }
    }));
    process.stdout.write('\n');
    pages.forEach(p => p.close());

    const ff = findFfmpeg();
    const mp4 = path.join(ROOT, 'out', `${name}.mp4`);
    if (!ff) { console.log('ffmpeg lipsește: cadrele sunt gata, MP4-ul se face după ce pui ffmpeg în tools/ffmpeg/bin.'); return; }
    const audio = path.join(ROOT, 'assets', 'audio', 'mix.wav');
    const useAudio = fs.existsSync(audio) && !o.noaudio;
    const args = ['-y', '-framerate', String(o.fps), '-i', path.join(dir, `%05d.${ext}`)];
    if (useAudio) args.push('-ss', String(from), '-t', String(to - from), '-i', audio);
    // Cadrele JPEG sunt în plaja „full”: le convertim în plaja TV, BT.709, ca orice player să le arate corect
    args.push('-vf', `scale=in_range=pc:out_range=tv,format=yuv420p`, '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709');
    args.push('-c:v', 'libx264', '-crf', String(o.crf || 18), '-preset', 'slow', '-movflags', '+faststart');
    if (useAudio) args.push('-c:a', 'aac', '-b:a', '256k', '-shortest');
    args.push(mp4);
    const r = spawnSync(ff, args, { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('ffmpeg a eșuat');
    console.log('MP4 →', path.relative(ROOT, mp4));
  } finally {
    proc.kill();
    console.log(`Gata în ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
}

if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { launch, openPage, capture };
