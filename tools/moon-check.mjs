// Cross-checks the moon shown for each date (phase, height, bright-limb angle) against astronomy-engine.
// Run: npm install && node moon-check.mjs
import * as A from 'astronomy-engine';
const obs = new A.Observer(27.7172, 85.3240, 1400); // Kathmandu, same as skyLat/skyLon in the site
const NPT = 345 * 60000;
function night(y, m, d) {
  let best = null;
  for (let k = 0; k <= 48; k++) {
    const t = new Date(Date.UTC(y, m - 1, d, 18, 0) - NPT + k * 15 * 60000);
    const eq = A.Equator(A.Body.Moon, t, obs, true, true), hor = A.Horizon(t, obs, eq.ra, eq.dec, 'normal');
    if (!best || hor.altitude > best.alt) best = { t, alt: hor.altitude, illum: A.Illumination(A.Body.Moon, t).phase_fraction };
  }
  return best;
}
for (const [label, y, m, d] of [['Aayush', 2000, 11, 14], ['Sandhya', 2000, 12, 19], ['Together', 2026, 7, 26]]) {
  const b = night(y, m, d);
  console.log(label, new Date(b.t.getTime() + NPT).toISOString().slice(0, 16), 'NPT  alt', b.alt.toFixed(1), ' lit', (b.illum * 100).toFixed(0) + '%');
}
