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
const EU = new Set(['Cyprus', 'N. Cyprus']);
const fc = topo.feature(t, t.objects.countries);
/** A ring's average point (lon, lat). */
function centroid(ring) {
  let sx = 0,
    sy = 0;
  for (const [x, y] of ring) {
    sx += x;
    sy += y;
  }
  return [sx / ring.length, sy / ring.length];
}
function continentAt(name, lon, lat) {
  if (lat < -60 || name === 'Fr. S. Antarctic Lands') return 'antarctica';
  if (OC.has(name)) return 'oceania';
  if (EU.has(name)) return 'europe';
  if (CA.has(name) || name === 'Greenland') return 'northAmerica';
  if (lon < -30) return lat > 13 ? 'northAmerica' : 'southAmerica';
  if (ME.has(name) || name === 'Russia') return 'asia';
  if (lon >= -20 && lon <= 52 && lat < 37) return 'africa';
  if (lat > 35 && lon > -30 && lon < 45) return 'europe';
  return 'asia';
}
/*
 * Each country goes to the continent of its biggest part. A part far from that (more than 30°,
 * like French Guiana for France or Alaska for the United States) goes by where it is itself.
 */
const groups = {};
fc.features.forEach((f, i) => {
  const name = f.properties.name;
  const geom = t.objects.countries.geometries[i];
  const parts = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const arcs = geom.type === 'Polygon' ? [geom.arcs] : geom.arcs;
  const size = (p) => p[0].length;
  const main = parts.reduce((m, p, j) => (size(p) > size(parts[m]) ? j : m), 0);
  const [mlon, mlat] = centroid(parts[main][0]);
  const home = continentAt(name, mlon, mlat);
  parts.forEach((p, j) => {
    const [lon, lat] = centroid(p[0]);
    const far = Math.hypot(lon - mlon, lat - mlat) > 30;
    const c = far && name !== 'Russia' ? continentAt(name, lon, lat) : home;
    (groups[c] ??= []).push({ type: 'Polygon', arcs: arcs[j] });
  });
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
