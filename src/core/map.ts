import type { Good, Skill, Terrain } from './data';
import { MAP_H, MAP_W, type Tile, type Village } from './state';
export type Rand = () => number;
/** Mulberry32: ten sam seed daje tę samą mapę. */
export function mulberry(seed: number): Rand {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const at = (x: number, y: number) => y * MAP_W + x;
export const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;
export const isSea = (t: Tile) => t.t === 'ocean' || t.t === 'lane';
/** 8 pól wokół portu, od lewego górnego, wierszami. */
export const RING: [number, number][] = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

export function makeMap(seed: number): { tiles: Tile[]; port: [number, number]; villages: Village[] } {
  const r = mulberry(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  const tiles: Tile[] = [];
  const land: Terrain[] = ['plains', 'grass', 'prairie', 'savanna'];
  for (let y = 0; y < MAP_H; y++) {
    const coast = 9.4 + Math.sin(y * 0.8 + ph[0]) * 1.2 + Math.sin(y * 1.9 + ph[1]) * 0.7;
    for (let x = 0; x < MAP_W; x++) {
      const base = { forest: false, seen: false, plow: false, road: false, rumor: false, bonus: false };
      if (x >= MAP_W - 2) { tiles.push({ ...base, t: 'lane', seen: true }); continue; }
      const island = Math.hypot(x - 13.5, (y - (3 + (ph[2] % 6))) * 1.1) < 1.15;
      if (x > coast && !island) { tiles.push({ ...base, t: 'ocean' }); continue; }
      const h = Math.sin(x * 0.9 + ph[1]) + Math.cos(y * 0.75 + ph[0]) + (4 - x) * 0.16 + (r() - 0.5) * 0.9;
      const band = land[Math.floor((y / MAP_H) * 3 + r() * 1.6) % 4];
      const t: Terrain = h > 1.75 ? 'mountains' : h > 1.05 ? 'hills' : h < -1.75 && r() < 0.6 ? 'marsh' : band;
      tiles.push({ ...base, t, forest: !!land.includes(t) && r() < 0.52, rumor: r() < 0.09, bonus: r() < 0.12 });
    }
  }
  // Port: pole lądowe z morzem od wschodu, najbliżej środka mapy.
  let port: [number, number] = [9, 6]; let best = -1e9;
  for (let y = 2; y < MAP_H - 2; y++) for (let x = 5; x < 12; x++) {
    if (isSea(tiles[at(x, y)]) || !isSea(tiles[at(x + 1, y)])) continue;
    const sea = RING.filter(([dx, dy]) => isSea(tiles[at(x + dx, y + dy)])).length;
    const score = -Math.abs(y - 6) * 1.5 - Math.abs(sea - 3) * 2;
    if (score > best) { best = score; port = [x, y]; }
  }
  const p = tiles[at(...port)];
  Object.assign(p, { t: 'plains', forest: false, rumor: false, road: true });
  // Uczciwy start: co najmniej jeden las, jedno pole z żywnością i jedna uprawa eksportowa obok portu.
  const near = RING.map(([dx, dy]) => tiles[at(port[0] + dx, port[1] + dy)]).filter((t) => !isSea(t));
  near.forEach((t) => (t.rumor = false));
  Object.assign(near[0], { t: 'plains', forest: true, bonus: true });
  if (near[1]) Object.assign(near[1], { t: 'savanna', forest: false });
  if (near[2]) Object.assign(near[2], { t: 'plains', forest: false });
  if (near[3]) Object.assign(near[3], { t: 'hills', forest: false });
  // Trzy osady dwóch ludów, w głębi lądu.
  const defs: [string, string, Good[], Good, Skill, boolean][] = [
    ['Sina Woda', 'Lud Zatoki', ['trade', 'cloth', 'tools'], 'furs', 'trapper', true],
    ['Trzy Ognie', 'Lud Zatoki', ['rum', 'trade', 'coats'], 'tobacco', 'tobaccoP', false],
    ['Wysokie Sosny', 'Lud Sosen', ['tools', 'horses', 'cloth'], 'silver', 'silverM', true],
  ];
  const villages: Village[] = [];
  const spots = [[port[0] - 3, port[1] - 3], [port[0] - 4, port[1] + 3], [port[0] - 6, port[1]]];
  defs.forEach((d, i) => {
    let [x, y] = spots[i]; x = Math.max(1, x); y = Math.max(1, Math.min(MAP_H - 2, y));
    while (isSea(tiles[at(x, y)]) && x > 0) x--;
    Object.assign(tiles[at(x, y)], { t: 'plains', forest: false, rumor: false });
    villages.push({ id: i, name: d[0], tribe: d[1], x, y, wants: d[2], gives: d[3], teaches: d[4], mood: 60, met: false, taught: false, capital: d[5] });
  });
  return { tiles, port, villages };
}

/** Najkrótsza droga (Dijkstra na 216 polach). Zwraca pola bez startu albo null. */
export function findPath(tiles: Tile[], from: [number, number], to: [number, number], sea: boolean, cost: (t: Tile) => number, port: [number, number]): [number, number][] | null {
  const n = tiles.length, dist = new Array<number>(n).fill(Infinity), prev = new Array<number>(n).fill(-1), done = new Array<boolean>(n).fill(false);
  const ok = (x: number, y: number) => (sea ? isSea(tiles[at(x, y)]) || (x === port[0] && y === port[1]) : !isSea(tiles[at(x, y)]));
  if (!inside(...to) || !ok(...to)) return null;
  const s = at(...from), g = at(...to); dist[s] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) return null; if (u === g) break; done[u] = true;
    const ux = u % MAP_W, uy = (u - ux) / MAP_W;
    for (const [dx, dy] of RING) {
      const x = ux + dx, y = uy + dy; if (!inside(x, y) || !ok(x, y)) continue;
      const v = at(x, y), d = dist[u] + cost(tiles[v]) + (dx && dy ? 0.01 : 0);
      if (d < dist[v]) { dist[v] = d; prev[v] = u; }
    }
  }
  const out: [number, number][] = []; for (let u = g; u !== s; u = prev[u]) out.unshift([u % MAP_W, Math.floor(u / MAP_W)]);
  return out;
}
