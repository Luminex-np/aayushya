// Generates the globe land dots and the Nepal outline that are pasted into index.html (GEO_DOTS, NEPAL).
// Run: npm install && node make-geo.mjs > geo.json
import { readFileSync } from 'fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
const land110 = JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json'));
const countries50 = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json'));
const land = feature(land110, land110.objects.land);
// evenly spaced dots: 2.4 degree rows, columns widened by 1/cos(lat)
const step = 2.4, dots = [];
for (let lat = -58; lat <= 82; lat += step) {
  const n = Math.max(1, Math.round(360 * Math.cos(lat * Math.PI / 180) / step));
  for (let i = 0; i < n; i++) { const lon = -180 + (i + 0.5) * 360 / n; if (geoContains(land, [lon, lat])) dots.push([Math.round(lat * 10) / 10, Math.round(lon * 10) / 10]); }
}
const nepal = feature(countries50, countries50.objects.countries).features.find(f => f.properties.name === 'Nepal');
let ring = nepal.geometry.type === 'Polygon' ? nepal.geometry.coordinates[0] : nepal.geometry.coordinates.sort((a, b) => b[0].length - a[0].length)[0][0];
// thin the ring a little
const out = []; ring.forEach((p, i) => { if (i % 2 === 0) out.push([Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]); });
// pack dots as base36 pairs: (lat+90)*10 and (lon+180)*10, 3 chars each
const enc = dots.map(([a, o]) => Math.round((a + 90) * 10).toString(36).padStart(3, '0') + Math.round((o + 180) * 10).toString(36).padStart(3, '0')).join('');
console.log(JSON.stringify({ dotsCount: dots.length, dots: enc, nepal: out }));
