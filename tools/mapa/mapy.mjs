// Mapy krain jako siatki liter terenu. Dane: Natural Earth (domena publiczna), teren uproszczony według klimatu.
// Uruchom w pustym folderze po: npm i world-atlas topojson-client. Wywołanie: node mapy.mjs <ścieżka do src/core/maps.ts> [kraina...]
import fs from 'fs'; import { feature } from 'topojson-client';
const world = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json')), land = feature(world, world.objects.land);
// wszystkie pierścienie razem z dziurami (Morze Kaspijskie): punkt jest na lądzie, gdy leży w nieparzystej ich liczbie
const rings = (land.features ?? [land]).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).flat()
  .map((q) => { // pierścień przecinający linię zmiany daty (Czukotka, Fidżi) trzeba rozwinąć, inaczej przecina w poprzek całą mapę; Antarktydę zostawiamy
    if (Math.max(...q.map((v) => v[1])) < -60) return q; let prev = q[0][0]; return q.map(([x, y]) => { while (x - prev > 180) x -= 360; while (prev - x > 180) x += 360; prev = x; return [x, y]; }); })
  .map((p) => ({ p, b: [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))] }));
const crosses = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, d] = p[i], [e, f] = p[j]; if ((d > y) !== (f > y) && x < ((e - a) * (y - d)) / (f - d) + a) c = !c; } return c; };
const inLand = (lon, y) => { const x = ((lon + 540) % 360) - 180; let c = false; for (const { p, b } of rings) if (y >= b[2] && y <= b[3]) for (const q of [x - 360, x, x + 360]) if (q >= b[0] && q <= b[1] && crosses(p, q, y)) c = !c; return c; };

const W = 128, H = 100;
/** box: [zachód, północ, stopni na pole w poziomie i pionie] muszą zgadzać się z PROJ w src/core/regions.ts.
 *  mount: łańcuchy [szerokość, [lon,lat]...]; reszta to elipsy [lon, lat, rx, ry]. */
const E = JSON.parse(fs.readFileSync(new URL('./krainy.json', import.meta.url)));
const el = (lo, la, [a, b, rx, ry]) => ((lo - a) / rx) ** 2 + ((la - b) / ry) ** 2 < 1;
const ridge = (lo, la, [w, ...pts]) => pts.slice(1).some(([x2, y2], i) => { const [x1, y1] = pts[i], dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((lo - x1) * dx + (la - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(lo - x1 - t * dx, la - y1 - t * dy) < w; });
function grid({ box: [lon0, lat0, lon1, lat1], min = 5, mount = [], lakes = [], desert = [], jungle = [], steppe = [], marsh = [], ice = [], isles = [], dots = [] }) {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, dx = (lon1 - lon0) / W, dy = (lat0 - lat1) / H, rows = [];
  for (let y = 0; y < H; y++) {
    let row = '';
    for (let x = 0; x < W; x++) {
      let n = 0; for (const i of [0.2, 0.5, 0.8]) for (const j of [0.2, 0.5, 0.8]) if (inLand(lon0 + (x + i) * dx, lat0 - (y + j) * dy)) n++;
      const lo = lon0 + (x + 0.5) * dx, la = lat0 - (y + 0.5) * dy, any = (l) => l.some((e) => el(lo, la, e)), k = r(), a = Math.abs(la);
      // w ramkach isles mała wyspa zostaje już przy dwóch próbkach, a dots to wysepki mniejsze od pola
      const small = isles.some(([w, s, e, t]) => lo > w && lo < e && la > s && la < t), dot = dots.some(([a, b]) => Math.abs(a - lo) <= dx / 2 && Math.abs(b - la) <= dy / 2);
      if ((n < (small ? 2 : min) && !dot) || any(lakes)) row += '~';
      else if (mount.some((m) => ridge(lo, la, m))) row += k < 0.6 ? 'M' : 'h';
      else if (any(ice)) row += k < 0.8 ? 't' : 'M';
      else if (any(desert)) row += k < 0.85 ? 'd' : 'h';
      else if (any(jungle)) row += k < 0.8 ? 'j' : k < 0.9 ? 'm' : 's';
      else if (any(steppe)) row += k < 0.8 ? 'r' : 'p';
      else if (any(marsh)) row += k < 0.6 ? 'm' : 'g';
      else if (a > 66) row += 't';
      else if (a > 55) row += k < 0.45 ? 't' : k < 0.6 ? 'm' : k < 0.72 ? 'h' : 'g';
      else if (a > 42) row += k < 0.55 ? 'g' : k < 0.85 ? 'p' : 'h';
      else if (a > 30) row += k < 0.5 ? 'p' : k < 0.7 ? 'g' : k < 0.85 ? 'r' : 'h';
      else if (a > 20) row += k < 0.45 ? 's' : k < 0.75 ? 'p' : k < 0.88 ? 'r' : 'h';
      else row += k < 0.6 ? 's' : k < 0.75 ? 'p' : k < 0.88 ? 'j' : 'h';
    }
    rows.push(row);
  }
  return rows;
}
const [out, ...only] = process.argv.slice(2), ids = only.length ? only : Object.keys(E);
let text = '/** Mapy krain: 128x100 pól, wybrzeże z Natural Earth (domena publiczna), teren uproszczony. Tworzy tools/mapa/mapy.mjs.\n *  ~ morze, t tundra, d pustynia, r preria, p równina, g łąka, s sawanna, j dżungla, m bagno, h wzgórza, M góry. */\n';
for (const id of ids) { const g = grid(E[id]); text += `export const ${id.toUpperCase()} = [\n${g.map((q) => `  '${q}',\n`).join('')}];\n`; console.log(id, g.join('').replace(/~/g, '').length); }
fs.writeFileSync(out, text);
