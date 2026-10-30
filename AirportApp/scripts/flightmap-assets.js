/* eslint-env node */
/**
 * Pregătește harta de zbor offline (globul din ecranul Zbor): o rulezi o singură dată, rezultatul se comite.
 *
 *   node scripts/flightmap-assets.js
 *
 * Scrie în android/app/src/main/assets/flightmap/:
 *   lib/      MapLibre GL JS (versiune fixă)
 *   v/        tile-uri vectoriale z0–3 pentru toată lumea, doar straturile folosite (apă, granițe, nume)
 *   dem/      relief (Terrarium) z0–4 doar peste Europa
 *   fonts/    literele pentru etichete (inclusiv ă, â, î, ș, ț)
 *
 * Date: © OpenStreetMap contributors, OpenMapTiles (prin OpenFreeMap); relief: Mapzen Terrain Tiles (AWS Open Data).
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { VectorTile } = require('@mapbox/vector-tile');
const Pbf = require('pbf');
const vtpbf = require('vt-pbf');

const OUT = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'flightmap');
const MAPLIBRE = '5.6.0';
const VECTOR_MAXZOOM = 3;
const DEM_MAXZOOM = 4;
const DEM_BOUNDS = [-15, 30, 45, 72]; // vest, sud, est, nord
const FONTS = { 'noto-regular': 'Noto Sans Regular', 'noto-bold': 'Noto Sans Bold', 'noto-italic': 'Noto Sans Italic' };
const RANGES = ['0-255', '256-511', '512-767', '8192-8447'];

const NAMES = ['name', 'name:ro', 'name:en', 'name:latin'];
// Ce păstrăm din fiecare strat: filtrul pe obiecte și câmpurile lor
const LAYERS = {
  water: { keep: () => true, props: ['class'] },
  boundary: { keep: p => p.admin_level === 2 && p.maritime !== 1 && p.disputed !== 1, props: [] },
  place: { keep: p => p.class === 'country' || (p.class === 'city' && p.capital === 2), props: ['class', 'capital', 'rank', ...NAMES] },
  water_name: { keep: p => p.class === 'ocean' || p.class === 'sea', props: ['class', ...NAMES] },
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, tries = 4) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url);
      if (res.status === 404 || res.status === 204) return null;
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      let buf = Buffer.from(await res.arrayBuffer());
      if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);
      return buf;
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(500 * (i + 1));
    }
  }
}
function write(rel, data) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  return data.length;
}

const lon2x = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
const lat2y = (lat, z) => {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
};
function tiles(z, bounds) {
  const n = 2 ** z;
  const [x0, x1] = bounds ? [lon2x(bounds[0], z), lon2x(bounds[2], z)] : [0, n - 1];
  const [y0, y1] = bounds ? [lat2y(bounds[3], z), lat2y(bounds[1], z)] : [0, n - 1];
  const out = [];
  for (let x = Math.max(0, x0); x <= Math.min(n - 1, x1); x++) for (let y = Math.max(0, y0); y <= Math.min(n - 1, y1); y++) out.push([z, x, y]);
  return out;
}

// Un strat filtrat, în forma pe care o așteaptă vt-pbf
function filtered(layer, rule) {
  const feats = [];
  for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i);
    if (!rule.keep(f.properties)) continue;
    const properties = {};
    for (const k of rule.props) if (f.properties[k] !== undefined) properties[k] = f.properties[k];
    feats.push({ id: f.id, type: f.type, properties, loadGeometry: () => f.loadGeometry() });
  }
  return { name: layer.name, version: layer.version, extent: layer.extent, length: feats.length, feature: i => feats[i] };
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

async function main() {
  // Paginea hărții (index.html) e scrisă de mână și rămâne; restul se regenerează
  for (const dir of ['lib', 'v', 'dem', 'fonts']) fs.rmSync(path.join(OUT, dir), { recursive: true, force: true });
  let total = 0;
  const add = (rel, data) => {
    const n = write(rel, data);
    total += n;
    return n;
  };

  // MapLibre GL JS
  for (const f of ['maplibre-gl.js', 'maplibre-gl.css']) add(`lib/${f}`, await get(`https://unpkg.com/maplibre-gl@${MAPLIBRE}/dist/${f}`));

  // Tile-uri vectoriale
  const tilejson = JSON.parse((await get('https://tiles.openfreemap.org/planet')).toString());
  const tpl = tilejson.tiles[0];
  const vlist = [];
  for (let z = 0; z <= VECTOR_MAXZOOM; z++) vlist.push(...tiles(z));
  let vbytes = 0;
  await pool(vlist, 6, async ([z, x, y]) => {
    const raw = await get(tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y));
    if (!raw) return;
    const vt = new VectorTile(new Pbf(raw));
    const layers = {};
    for (const [name, rule] of Object.entries(LAYERS)) if (vt.layers[name]) layers[name] = filtered(vt.layers[name], rule);
    vbytes += add(`v/${z}/${x}/${y}.pbf`, Buffer.from(vtpbf.fromVectorTileJs({ layers })));
  });

  // Relief
  const dlist = [];
  for (let z = 0; z <= DEM_MAXZOOM; z++) dlist.push(...tiles(z, DEM_BOUNDS));
  let dbytes = 0;
  await pool(dlist, 6, async ([z, x, y]) => {
    const png = await get(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`);
    if (png) dbytes += add(`dem/${z}/${x}/${y}.png`, png);
  });

  // Fonturi
  for (const [dir, stack] of Object.entries(FONTS)) {
    for (const range of RANGES) {
      const pbf = await get(`https://tiles.openfreemap.org/fonts/${encodeURIComponent(stack)}/${range}.pbf`);
      if (pbf) add(`fonts/${dir}/${range}.pbf`, pbf);
    }
  }

  const mb = b => (b / 1048576).toFixed(2) + ' MB';
  console.log(`vector: ${vlist.length} tile-uri, ${mb(vbytes)} · relief: ${dlist.length} tile-uri, ${mb(dbytes)} · total ${mb(total)}`);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
