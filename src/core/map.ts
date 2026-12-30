import { AMERICA, START } from './america';
import type { Good, Nation, Skill, Terrain } from './data';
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

const LETTER: Record<string, Terrain> = { '~': 'ocean', t: 'tundra', d: 'desert', r: 'prairie', p: 'plains', g: 'grass', s: 'savanna', m: 'marsh', h: 'hills', M: 'mountains' };
const WOODS: Partial<Record<Terrain, number>> = { plains: 0.55, grass: 0.62, prairie: 0.12, savanna: 0.5 };
type Def = [name: string, tribe: string, wants: Good[], gives: Good, teaches: Skill, capital: boolean];
/** Trzy osady przy pierwszym porcie. */
const NEAR: Def[] = [
  ['Sina Woda', 'Lud Zatoki', ['trade', 'cloth', 'tools'], 'furs', 'trapper', true],
  ['Trzy Ognie', 'Lud Zatoki', ['rum', 'trade', 'coats'], 'tobacco', 'tobaccoP', false],
  ['Wysokie Sosny', 'Lud Sosen', ['tools', 'horses', 'cloth'], 'silver', 'silverM', true],
];
/** Osady w głębi kontynentu: przybliżone pole i opis. */
const FAR: [number, number, Def][] = [
  [35, 27, ['Wielka Rzeka', 'Lud Równin', ['tools', 'trade', 'muskets'], 'cotton', 'cottonP', true]], [32, 34, ['Czerwony Brzeg', 'Lud Równin', ['cloth', 'horses', 'trade'], 'cotton', 'cottonP', false]],
  [26, 24, ['Długa Trawa', 'Lud Równin', ['horses', 'muskets', 'tools'], 'furs', 'scout', false]], [25, 16, ['Północny Wiatr', 'Lud Równin', ['trade', 'coats', 'tools'], 'furs', 'trapper', false]],
  [33, 15, ['Cicha Zatoka', 'Lud Sosen', ['cloth', 'rum', 'trade'], 'furs', 'trapper', false]], [42, 12, ['Biały Klif', 'Lud Sosen', ['coats', 'tools', 'food'], 'furs', 'fisher', false]],
  [35, 21, ['Pięć Jezior', 'Lud Sosen', ['muskets', 'trade', 'cloth'], 'furs', 'lumberjack', true]], [19, 31, ['Gliniane Domy', 'Lud Słońca', ['horses', 'tools', 'cloth'], 'silver', 'silverM', true]],
  [24, 43, ['Złote Schody', 'Lud Słońca', ['tools', 'cloth', 'horses'], 'silver', 'silverM', true]], [32, 46, ['Zielona Świątynia', 'Lud Słońca', ['tools', 'trade', 'rum'], 'sugar', 'sugarP', false]],
  [14, 26, ['Dwa Przylądki', 'Lud Gór', ['trade', 'cloth', 'tools'], 'food', 'fisher', false]], [16, 19, ['Czerwone Cedry', 'Lud Gór', ['coats', 'trade', 'tools'], 'lumber', 'lumberjack', true]],
  [16, 10, ['Mglisty Fiord', 'Lud Gór', ['tools', 'muskets', 'food'], 'furs', 'trapper', false]],
];
const dist = (a: readonly number[], b: readonly number[]) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));

export function makeMap(seed: number, nation: Nation): { tiles: Tile[]; port: [number, number]; villages: Village[] } {
  const r = mulberry(seed), tiles: Tile[] = [];
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const lane = x < 2 || x >= MAP_W - 2, t = lane ? 'lane' : LETTER[AMERICA[y][x]], sea = lane || t === 'ocean', a = r(), b = r(), c = r();
    tiles.push({ t, forest: !sea && a < (WOODS[t] ?? 0), seen: lane, plow: false, road: false, rumor: !sea && b < 0.05, bonus: !sea && c < 0.12 });
  }
  // Pierwszy port: wybrzeże jak najbliżej historycznego miejsca, z drogą na ocean i kawałkiem ziemi dookoła.
  const [sx, sy] = START[nation]; let port: [number, number] = [sx, sy], best = -1e9;
  for (let y = sy - 4; y <= sy + 4; y++) for (let x = sx - 4; x <= sx + 4; x++) {
    if (isSea(tiles[at(x, y)])) continue; const sea = RING.filter(([dx, dy]) => isSea(tiles[at(x + dx, y + dy)])).length; if (sea < 2 || sea > 4) continue;
    const s = -dist([x, y], [sx, sy]) * 1.5 - Math.abs(sea - 3) - r() * 1.5; if (s > best && toLane(tiles, [x, y])) { best = s; port = [x, y]; }
  }
  Object.assign(tiles[at(...port)], { t: 'plains', forest: false, rumor: false, road: true });
  // Uczciwy start: co najmniej jeden las, jedno pole z żywnością i jedna uprawa eksportowa obok portu.
  const near = RING.map(([dx, dy]) => tiles[at(port[0] + dx, port[1] + dy)]).filter((t) => !isSea(t)); near.forEach((t) => (t.rumor = false));
  Object.assign(near[0], { t: 'plains', forest: true, bonus: true }); Object.assign(near[1], { t: nation === 'france' ? 'grass' : 'savanna', forest: false }); Object.assign(near[2], { t: 'plains', forest: false }); if (near[3]) Object.assign(near[3], { t: 'hills', forest: false });
  const villages: Village[] = [];
  const settle = (x: number, y: number, d: Def) => { Object.assign(tiles[at(x, y)], { t: isSea(tiles[at(x, y)]) ? 'plains' : tiles[at(x, y)].t, forest: false, rumor: false }); villages.push({ id: villages.length, name: d[0], tribe: d[1], x, y, wants: d[2], gives: d[3], teaches: d[4], mood: 60, met: false, taught: false, capital: d[5] }); };
  // Osady przy porcie: dojście lądem, 3-6 pól, z odstępem.
  const spots: [number, number][] = []; for (let y = port[1] - 6; y <= port[1] + 6; y++) for (let x = port[0] - 6; x <= port[0] + 6; x++) if (inside(x, y) && dist([x, y], port) >= 3 && !isSea(tiles[at(x, y)]) && findPath(tiles, port, [x, y], false, () => 1)) spots.push([x, y]);
  for (const d of NEAR) { const free = spots.filter((s) => villages.every((v) => dist(s, [v.x, v.y]) >= 3)).sort((a, b) => dist(a, port) - dist(b, port)); const s = free[Math.floor(r() * Math.min(free.length, 12))] ?? spots.find((q) => villages.every((v) => v.x !== q[0] || v.y !== q[1]))!; settle(s[0], s[1], d); }
  for (const [ax, ay, d] of FAR) { let s: [number, number] | null = null, q = 99; for (let y = ay - 3; y <= ay + 3; y++) for (let x = ax - 3; x <= ax + 3; x++) if (inside(x, y) && !isSea(tiles[at(x, y)]) && dist([x, y], port) > 3 && villages.every((v) => dist([x, y], [v.x, v.y]) > 2)) { const e = Math.hypot(x - ax, y - ay) + r() * 2; if (e < q) { q = e; s = [x, y]; } } if (s) settle(s[0], s[1], d); }
  return { tiles, port, villages };
}

/** Dijkstra z kolejką kubełkową na kopcu. Zwraca pola bez startu albo null. */
function search(from: [number, number], goal: (i: number) => boolean, ok: (x: number, y: number) => boolean, cost: (i: number) => number): [number, number][] | null {
  const n = MAP_W * MAP_H, d = new Float32Array(n).fill(1e9), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n), heap: number[] = [], key: number[] = [];
  const push = (i: number, k: number) => { let c = heap.length; heap.push(i); key.push(k); while (c) { const p = (c - 1) >> 1; if (key[p] <= k) break; heap[c] = heap[p]; key[c] = key[p]; c = p; } heap[c] = i; key[c] = k; };
  const pop = () => { const top = heap[0], i = heap.pop()!, k = key.pop()!, m = heap.length; if (m) { let c = 0; for (;;) { let q = 2 * c + 1; if (q >= m) break; if (q + 1 < m && key[q + 1] < key[q]) q++; if (key[q] >= k) break; heap[c] = heap[q]; key[c] = key[q]; c = q; } heap[c] = i; key[c] = k; } return top; };
  const s = at(...from); d[s] = 0; push(s, 0);
  while (heap.length) {
    const u = pop(); if (done[u]) continue; done[u] = 1;
    if (goal(u)) { const out: [number, number][] = []; for (let q = u; q !== s; q = prev[q]) out.unshift([q % MAP_W, Math.floor(q / MAP_W)]); return out; }
    const ux = u % MAP_W, uy = (u - ux) / MAP_W;
    for (const [dx, dy] of RING) { const x = ux + dx, y = uy + dy; if (!inside(x, y)) continue; const v = at(x, y); if (done[v] || !ok(x, y)) continue; const e = d[u] + cost(v) + (dx && dy ? 0.01 : 0); if (e < d[v]) { d[v] = e; prev[v] = u; push(v, e); } }
  }
  return null;
}
/** Najkrótsza droga. Statek (sea) płynie morzem, a na ląd wchodzi tylko w porcie podanym w ports, na początku lub końcu trasy. */
export function findPath(tiles: Tile[], from: [number, number], to: [number, number], sea: boolean, cost: (t: Tile) => number, ports: [number, number][] = []): [number, number][] | null {
  if (!inside(...to)) return null; const g = at(...to), port = ports.some((p) => at(...p) === g);
  const ok = sea ? (x: number, y: number) => isSea(tiles[at(x, y)]) || (port && at(x, y) === g) : (x: number, y: number) => !isSea(tiles[at(x, y)]);
  return ok(...to) ? search(from, (i) => i === g, ok, (i) => cost(tiles[i])) : null;
}
/** Droga morzem do najbliższego szlaku do Europy albo null, gdy to nie wybrzeże oceanu. */
export const toLane = (tiles: Tile[], from: [number, number]) => search(from, (i) => tiles[i].t === 'lane', (x, y) => isSea(tiles[at(x, y)]), () => 1);
