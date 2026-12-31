import type { Terrain } from './data';
import { REGION, type RegionId, type VillageDef } from './regions';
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

const LETTER: Record<string, Terrain> = { '~': 'ocean', t: 'tundra', d: 'desert', r: 'prairie', p: 'plains', g: 'grass', s: 'savanna', j: 'savanna', m: 'marsh', h: 'hills', M: 'mountains' };
const WOODS: Partial<Record<Terrain, number>> = { plains: 0.55, grass: 0.62, prairie: 0.12, savanna: 0.5 };
const dist = (a: readonly number[], b: readonly number[]) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));

/** Pas przy brzegu mapy: stąd statki płyną do Europy. */
const rim = (x: number, y: number) => x < 2 || y < 2 || x >= MAP_W - 2 || y >= MAP_H - 2;
const letter = (region: RegionId, x: number, y: number) => REGION[region].map[y]?.[x] ?? '~';
const LAND: Partial<Record<RegionId, [number, number][]>> = {};
/** Pola, na których można założyć pierwszy port: wybrzeże z drogą na ocean i miejscem na trzy osady w okolicy. */
export function landings(region: RegionId): [number, number][] {
  const known = LAND[region]; if (known) return known;
  const n = MAP_W * MAP_H, wet = (x: number, y: number) => letter(region, x, y) === '~', flood = (seeds: number[], ok: (x: number, y: number) => boolean, id: Int16Array, v: number) => { const q = [...seeds]; q.forEach((i) => (id[i] = v)); for (let h = 0; h < q.length; h++) { const x = q[h] % MAP_W, y = (q[h] - x) / MAP_W; for (const [dx, dy] of RING) { const a = x + dx, b = y + dy; if (inside(a, b) && !id[at(a, b)] && ok(a, b)) { id[at(a, b)] = v; q.push(at(a, b)); } } } };
  const ocean = new Int16Array(n), isle = new Int16Array(n), edge: number[] = []; for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (rim(x, y) && wet(x, y)) edge.push(at(x, y)); flood(edge, wet, ocean, 1);
  let c = 0; const dry = (x: number, y: number) => !wet(x, y); for (let i = 0; i < n; i++) if (!isle[i] && dry(i % MAP_W, Math.floor(i / MAP_W))) flood([i], dry, isle, ++c);
  const out: [number, number][] = [];
  for (let y = 1; y < MAP_H - 1; y++) for (let x = 3; x < MAP_W - 3; x++) {
    if (wet(x, y) || letter(region, x, y) === 'M') continue; const sea = RING.filter(([dx, dy]) => wet(x + dx, y + dy)).length; if (sea < 1 || sea > 5 || !RING.some(([dx, dy]) => ocean[at(x + dx, y + dy)])) continue;
    const got: [number, number][] = []; let room = 0; for (let b = y - 9; b <= y + 9; b++) for (let a = x - 9; a <= x + 9; a++) if (inside(a, b) && dist([a, b], [x, y]) >= 4 && isle[at(a, b)] === isle[at(x, y)]) { room++; if (got.every((q) => dist(q, [a, b]) >= 4)) got.push([a, b]); }
    if (room >= 12 && got.length >= 3) out.push([x, y]);
  }
  return (LAND[region] = out);
}
export const forget = (region: RegionId) => delete LAND[region];
/** Najbliższe miejsce do lądowania. */
export const landingNear = (region: RegionId, x: number, y: number) => landings(region).reduce((a, b) => (Math.hypot(b[0] + 0.5 - x, b[1] + 0.5 - y) < Math.hypot(a[0] + 0.5 - x, a[1] + 0.5 - y) ? b : a));
export function makeMap(seed: number, region: RegionId, port: [number, number]): { tiles: Tile[]; port: [number, number]; villages: Village[] } {
  const r = mulberry(seed), tiles: Tile[] = [], { near: NEAR, far: FAR } = REGION[region], mild = REGION[region].lat(port[1]);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const l = letter(region, x, y), lane = l === '~' && rim(x, y), t = lane ? 'lane' : LETTER[l], sea = lane || t === 'ocean', a = r(), b = r(), c = r();
    tiles.push({ t, forest: !sea && a < (l === 'j' ? 0.92 : region === 'africa' && t === 'savanna' ? 0.25 : WOODS[t] ?? 0), seen: lane, plow: false, road: false, rumor: !sea && b < 0.05, bonus: !sea && c < 0.12 });
  }
  Object.assign(tiles[at(...port)], { t: 'plains', forest: false, rumor: false, road: true });
  // Uczciwy start: co najmniej jeden las, jedno pole z żywnością i jedna uprawa eksportowa obok portu.
  const near = RING.map(([dx, dy]) => tiles[at(port[0] + dx, port[1] + dy)]).filter((t) => !isSea(t)); near.forEach((t) => (t.rumor = false));
  Object.assign(near[0], { t: 'plains', forest: true, bonus: true }); Object.assign(near[1], { t: Math.abs(mild) > 42 ? 'grass' : 'savanna', forest: false }); Object.assign(near[2], { t: 'plains', forest: false }); if (near[3]) Object.assign(near[3], { t: 'hills', forest: false });
  const villages: Village[] = [];
  const settle = (x: number, y: number, d: VillageDef) => { Object.assign(tiles[at(x, y)], { t: isSea(tiles[at(x, y)]) ? 'plains' : tiles[at(x, y)].t, forest: false, rumor: false }); villages.push({ id: villages.length, name: d[0], tribe: d[1], x, y, wants: d[2], gives: d[3], teaches: d[4], mood: 60, met: false, taught: false, capital: d[5] }); };
  // Osady przy porcie: dojście lądem, 3-6 pól, z odstępem.
  // jedno przejście wszerz zamiast szukania drogi do każdego pola z osobna
  const reach = new Set<number>([at(...port)]), queue: [number, number][] = [port]; for (let h = 0; h < queue.length; h++) for (const [dx, dy] of RING) { const x = queue[h][0] + dx, y = queue[h][1] + dy; if (inside(x, y) && dist([x, y], port) <= 12 && !reach.has(at(x, y)) && !isSea(tiles[at(x, y)])) { reach.add(at(x, y)); queue.push([x, y]); } }
  const spots = queue.filter((q) => dist(q, port) >= 4 && dist(q, port) <= 9);
  for (const d of NEAR) { const free = spots.filter((s) => villages.every((v) => dist(s, [v.x, v.y]) >= 4)).sort((a, b) => dist(a, port) - dist(b, port)); const s = free[Math.floor(r() * Math.min(free.length, 12))] ?? spots.find((q) => villages.every((v) => v.x !== q[0] || v.y !== q[1]))!; if (s) settle(s[0], s[1], d); }
  for (const [ax, ay, d] of FAR) { let s: [number, number] | null = null, q = 99; for (let y = ay - 5; y <= ay + 5; y++) for (let x = ax - 5; x <= ax + 5; x++) if (inside(x, y) && !isSea(tiles[at(x, y)]) && dist([x, y], port) > 5 && villages.every((v) => dist([x, y], [v.x, v.y]) > 2)) { const e = Math.hypot(x - ax, y - ay) + r() * 2; if (e < q) { q = e; s = [x, y]; } } if (s) settle(s[0], s[1], d); }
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
