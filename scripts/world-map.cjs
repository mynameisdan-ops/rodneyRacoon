/*
 * Regenerates src/games/magpie-map/content/worldPaths.ts (the world map's continent outlines).
 * Not a dependency of the app: unpack the two packages somewhere and pass their folders.
 *
 *   npm pack world-atlas@2.0.2 topojson-client@3.1.0   (then untar each)
 *   node scripts/world-map.cjs <world-atlas/package> <topojson-client/package> > worldPaths.ts
 *
 * Natural Earth data is public domain; world-atlas and topojson-client are ISC licensed.
 */
const [atlasDir, topoDir] = process.argv.slice(2);
const topo = require(`${topoDir}/dist/topojson-client.js`);
const t = require(`${atlasDir}/countries-110m.json`);
const W = 1200,
  TOP = 84,
  BOT = -72,
  H = (W / 360) * (TOP - BOT);
const ME = new Set([
  'Saudi Arabia',
  'Yemen',
  'Oman',
  'United Arab Emirates',
  'Qatar',
  'Kuwait',
  'Iraq',
  'Jordan',
  'Israel',
  'Palestine',
  'Lebanon',
  'Syria',
  'Turkey',
  'Georgia',
  'Armenia',
  'Azerbaijan',
  'Kazakhstan',
  'Iran',
  'Afghanistan',
]);
const CA = new Set([
  'Panama',
  'Costa Rica',
  'Nicaragua',
  'Honduras',
  'El Salvador',
  'Guatemala',
  'Belize',
  'Mexico',
  'Cuba',
  'Haiti',
  'Dominican Rep.',
  'Jamaica',
  'Bahamas',
  'Puerto Rico',
  'Trinidad and Tobago',
]);
const OC = new Set([
  'Papua New Guinea',
  'New Zealand',
  'Fiji',
  'Solomon Is.',
  'Vanuatu',
  'New Caledonia',
  'Australia',
]);
const fc = topo.feature(t, t.objects.countries);
function centroid(g) {
  let sx = 0,
    sy = 0,
    n = 0;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const p of polys)
    for (const [x, y] of p[0]) {
      sx += x;
      sy += y;
      n++;
    }
  return [sx / n, sy / n];
}
const groups = {};
fc.features.forEach((f, i) => {
  const name = f.properties.name;
  const [lon, lat] = centroid(f.geometry);
  let c;
  if (lat < -60) c = 'antarctica';
  else if (OC.has(name)) c = 'oceania';
  else if (CA.has(name) || name === 'Greenland') c = 'northAmerica';
  else if (lon < -30) c = lat > 13 ? 'northAmerica' : 'southAmerica';
  else if (ME.has(name)) c = 'asia';
  else if (lon >= -20 && lon <= 52 && lat < 37) c = 'africa';
  else if (lat > 35 && lon > -30 && lon < 45) c = 'europe';
  else if (name === 'Russia') c = 'asia';
  else c = 'asia';
  (groups[c] ??= []).push(t.objects.countries.geometries[i]);
});
const proj = ([lon, lat]) => [((lon + 180) / 360) * W, ((TOP - lat) / (TOP - BOT)) * H];
const area = (r) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i],
      [x2, y2] = r[(i + 1) % r.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
};
/*
 * A ring that crosses the 180° meridian (Russia's far east, Fiji) jumps from +180 to −180 and
 * would draw a band across the whole map. Unwrap it so it runs on past ±180, then draw it a
 * second time a world over; the map's SVG clips both copies at its edges. Antarctica's ring
 * runs along the edges on purpose and is left alone.
 */
function unwrap(ring) {
  if (Math.min(...ring.map(([, lat]) => lat)) < -60) return [ring];
  let off = 0;
  const out = ring.map(([lon, lat], i) => {
    if (i) {
      const prev = ring[i - 1][0] + off;
      if (lon + off - prev > 180) off -= 360;
      else if (lon + off - prev < -180) off += 360;
    }
    return [lon + off, lat];
  });
  const lons = out.map(([lon]) => lon);
  const copies = [out];
  if (Math.max(...lons) > 180) copies.push(out.map(([lon, lat]) => [lon - 360, lat]));
  if (Math.min(...lons) < -180) copies.push(out.map(([lon, lat]) => [lon + 360, lat]));
  return copies;
}
const out = {};
for (const [c, geoms] of Object.entries(groups)) {
  const merged = topo.merge(t, geoms);
  const polys = merged.type === 'Polygon' ? [merged.coordinates] : merged.coordinates;
  let d = '';
  for (const p of polys)
    for (const ring of p)
      for (const r of unwrap(ring)) {
        const pts = r.map(proj);
        if (area(pts) < 6) continue;
        let last = null;
        let s = '';
        pts.forEach(([x, y], i) => {
          const k = `${Math.round(x)},${Math.round(y)}`;
          if (k === last) return;
          last = k;
          s += (i ? 'L' : 'M') + k;
        });
        d += s + 'Z';
      }
  out[c] = d;
}
const fs = require('fs');
let ts = `/**\n * World map outlines by continent, projected (equirectangular, ${W}×${Math.round(H)}, latitude ${TOP} to ${BOT}).\n * Generated from Natural Earth 1:110m country shapes (public domain) via the world-atlas package\n * (ISC); regenerate with scripts/world-map.cjs. Data only.\n */\nexport const MAP_W = ${W};\nexport const MAP_H = ${Math.round(H)};\nexport const MAP_TOP = ${TOP};\nexport const MAP_BOT = ${BOT};\n\nexport const CONTINENT_PATHS = {\n`;
for (const [c, d] of Object.entries(out)) ts += `  ${c}:\n    '${d}',\n`;
ts += '} as const;\n';
process.stdout.write(ts);
