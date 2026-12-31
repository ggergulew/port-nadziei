/** Zasady gry jako czyste funkcje na obiekcie Game. Funkcje rozkazów zwracają tekst błędu albo null. */
import { BUILDING, BUILDINGS, FATHER, FATHERS, FIELD_SKILL, GOOD, GOODS, NAMES, NATION, ROLE, SHIP, SKILL, TERRAIN, TOWNS, type BuildingId, type FatherId, type Good, type Nation, type Role, type ShipType, type Skill } from './data';
import { at, findPath, inside, isSea, landingNear, makeMap, RING, toLane } from './map';
import { setWorld } from './worldgen';
import { braveAt, meetBrave, nativesYear, spawnBraves } from './natives';
import { makeRivals, meetRival, rivalTownAt, rivalsYear } from './rivals';
import { HOME_PLACE, nearest, REGION, type RegionId } from './regions';
import { MAP_H, MAP_W, SAVE_VERSION, type Bag, type Colony, type Deal, type Level, type Ev, type Game, type Job, type Person, type Recruit, type Ship, type Tile, type Wagon } from './state';

export const LAST_TURN = 100;
export const FOOD_FOR_CHILD = 150;
/** Każde pole mieści dwoje ludzi. */
export const FIELD_SLOTS = 2;
export function rnd(g: Game): number {
  g.rng = (g.rng + 0x6d2b79f5) >>> 0; const a = g.rng; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** Tura to rok, a mapa to kontynent, więc oddziały i statki robią kilka kroków za jeden punkt ruchu. */
const LAND_PACE = 3, SEA_PACE = 5;
export const MAX_COLONIES = 8;

// ------------------------------------------------------------------ kolonie
/** Kolonia z gubernatorem ma swoje pola wprost w g (g.goods, g.levels...). use() przenosi gubernatora do innej. */
function store(g: Game) { const c = g.cols[g.cur]; c.hammers = g.hammers; c.build = g.build; c.artillery = g.artillery; c.goods = g.goods; c.levels = g.levels; c.export = g.export; }
function relink(g: Game) { const c = g.cols[g.cur]; g.name = c.name; g.port = c.port; g.goods = c.goods; g.levels = c.levels; g.export = c.export; g.hammers = c.hammers; g.build = c.build; g.artillery = c.artillery; }
export function use(g: Game, id: number) { if (id === g.cur || !g.cols[id]) return; store(g); g.cur = id; relink(g); }
export const colAt = (g: Game, x: number, y: number) => g.cols.find((c) => c.port[0] === x && c.port[1] === y);
export const ports = (g: Game) => g.cols.map((c) => c.port);
/** Ludzie tej kolonii razem z jej oddziałami w polu. */
export const folk = (g: Game, id = g.cur) => g.people.filter((p) => p.col === id);
const landMoves = (p: Person) => ROLE[p.role].moves * LAND_PACE * (p.skill === 'scout' && p.role === 'scout' ? 1.25 : 1);
export const shipMoves = (g: Game, t: ShipType) => SHIP[t].moves + (g.nation === 'portugal' ? 1 : 0);
const newColony = (id: number, name: string, port: [number, number], goods: Bag): Colony => ({
  id, name, port, goods: { ...(Object.fromEntries(GOODS.map((k) => [k, 0])) as Record<Good, number>), ...goods }, hammers: 0, build: 'fort', artillery: 0,
  levels: Object.fromEntries(BUILDINGS.map((b) => [b, BUILDING[b].start])) as Record<BuildingId, number>,
  export: Object.fromEntries(GOODS.map((k) => [k, ['furs', 'sugar', 'tobacco', 'cotton', 'silver', 'rum', 'cigars', 'cloth', 'coats'].includes(k)])) as Record<Good, boolean>,
});
/** Czy ten oddział może tu założyć kolonię. */
export function canFound(g: Game, p: Person): string | null {
  const t = g.tiles[at(p.x, p.y)];
  if (p.job.t !== 'unit') return 'Kolonię zakłada ktoś, kto wyruszył przez bramę';
  if (g.war) return 'W czasie wojny nie zakłada się kolonii'; if (g.cols.length >= MAX_COLONIES) return 'Nie zarządzisz większą liczbą kolonii';
  if (g.cols.some((c) => Math.max(Math.abs(c.port[0] - p.x), Math.abs(c.port[1] - p.y)) < 3)) return 'Za blisko innej kolonii: odejdź na 3 pola';
  if (g.rivals.some((r) => r.towns.some((t) => Math.max(Math.abs(t.x - p.x), Math.abs(t.y - p.y)) < 3))) return 'Za blisko obcego miasta';
  if (g.villages.some((v) => v.x === p.x && v.y === p.y)) return 'Tu już ktoś mieszka'; if (isSea(t)) return 'Kolonię zakłada się na lądzie'; if (t.t === 'mountains') return 'W górach nie stanie miasto';
  if (!RING.some(([dx, dy]) => inside(p.x + dx, p.y + dy) && isSea(g.tiles[at(p.x + dx, p.y + dy)]))) return 'Kolonia potrzebuje wybrzeża';
  return toLane(g.tiles, [p.x, p.y]) ? null : 'Stąd nie wypłynie się na ocean';
}
/** Nazwa od najbliższego historycznego miasta, a gdy żadne nie pasuje, kolejna z listy państwa. */
const townName = (g: Game, x: number, y: number) => { if (g.region === 'random') setWorld(g.seed); const free = REGION[g.region].towns.filter((t) => g.cols.every((c) => c.name !== t[0])), [p, d] = nearest(free, x, y); return d < 9 ? p[0] : TOWNS[g.nation].find((n) => g.cols.every((c) => c.name !== n) && !REGION[g.region].towns.some((t) => t[0] === n)) ?? p[0]; };
/** Zakłada kolonię i przenosi do niej gubernatora. */
export function found(g: Game, id: number): string | null {
  const p = g.people.find((q) => q.id === id); if (!p) return 'Nie ma takiego osadnika'; const e = canFound(g, p); if (e) return e;
  const c = newColony(g.cols.length, townName(g, p.x, p.y), [p.x, p.y], { food: 40, lumber: 20, tools: 20 }), t = g.tiles[at(p.x, p.y)];
  Object.assign(t, { forest: false, rumor: false, road: true }); if (t.t === 'hills' || t.t === 'marsh') t.t = 'plains'; g.cols.push(c); use(g, c.id); disarm(g, p); p.col = c.id; p.job = { t: 'idle' }; p.dest = null; p.work = 0; reveal(g, p.x, p.y, 3);
  for (const q of g.people) if (q.job.t === 'unit' && q !== p && inPort(g, q)) q.col = c.id;
  log(g, `Założono kolonię ${c.name}.`); return null;
}
const ri = (g: Game, a: number, b: number) => a + Math.floor(rnd(g) * (b - a + 1));
const pick = <T>(g: Game, xs: readonly T[]): T => xs[Math.floor(rnd(g) * xs.length)];
const has = (g: Game, f: FatherId) => g.fathers.includes(f);
export const bagSum = (b: Bag) => GOODS.reduce((n, k) => n + (b[k] ?? 0), 0);
export const capacity = (g: Game, good?: Good) => g.levels.warehouse * 100 + (good === 'food' ? 100 : 0);
export const log = (g: Game, s: string) => { g.log.unshift({ y: g.year, s }); if (g.log.length > 40) g.log.pop(); };

// ------------------------------------------------------------------ start
function person(g: Game, skill: Skill | null, klass: Person['klass'] = 'free', job: Job = { t: 'idle' }, role: Role = 'settler'): Person {
  const id = g.nextId++;
  const p: Person = { id, name: NAMES[id % NAMES.length], klass, skill, job, role, x: g.port[0], y: g.port[1], dest: null, mp: 0, work: 0, study: 0, col: g.cur };
  g.people.push(p); return p;
}
function addShip(g: Game, type: ShipType, where: Ship['where']): Ship {
  const names = ['Nadzieja', 'Święta Barbara', 'Jaskółka', 'Zorza', 'Wierna', 'Gwiazda Morza', 'Bałtyk', 'Syrena'];
  const s: Ship = { id: g.nextId++, type, name: names[g.ships.length % names.length], where, x: g.port[0], y: g.port[1], dest: null, mp: 0, eta: 0, col: g.cur, land: null, cargo: {}, people: [], orders: { buy: {}, recruits: [], train: null }, arrived: false, auto: false, report: [] };
  s.mp = shipMoves(g, s.type) * SEA_PACE;
  g.ships.push(s); return s;
}
function recruit(g: Game): Recruit {
  const r = rnd(g), skills = Object.keys(SKILL) as Skill[];
  if (has(g, 'penn') || r < 0.3) { const skill = pick(g, skills); return { klass: 'free', skill, price: Math.round(SKILL[skill].price * 0.55 / 10) * 10 }; }
  return r < 0.5 ? { klass: 'free', skill: null, price: 240 } : r < 0.78 ? { klass: 'servant', skill: null, price: 180 } : { klass: 'criminal', skill: null, price: 130 };
}
/** Wyprawa: dokąd, na które pole wybrzeża i jak trudno. */
export interface Trip { region: RegionId; land: [number, number]; level: Level; /** Seed świata, gdy kraina jest losowa. */ seed?: number }
export const homeTrip = (nation: Nation, region: RegionId = 'america'): Trip => { const p = REGION[region].places[HOME_PLACE[region][nation]]; return { region, land: landingNear(region, p[1], p[2]), level: 1 }; };
export const LEVELS = [{ name: 'Łatwy', text: 'Więcej złota, niższe podatki, słabsze i rzadsze najazdy.' }, { name: 'Średni', text: 'Piraci zaglądają co kilkanaście lat.' }, { name: 'Trudny', text: 'Mniej złota, wyższe podatki, a wrogowie są silniejsi i atakują częściej.' }] as const;
/** Przerwa do następnego najazdu zależnie od trudności. */
const calm = (g: Game, a: number, b: number) => g.turn + Math.round(ri(g, a, b) * [1.5, 1, 0.7][g.level]);
export function newGame(seed: number, nation: Nation, trip: Trip = homeTrip(nation)): Game {
  const { region, level } = trip; if (region === 'random') setWorld(seed);
  const { tiles, port, villages } = makeMap(seed, region, trip.land);
  const zero = () => Object.fromEntries(GOODS.map((k) => [k, 0])) as Record<Good, number>;
  const first = newColony(0, 'Port Nadziei', port, { food: 80, lumber: 60, tools: 60, muskets: 50, trade: 60, furs: 40, sugar: 20 }); first.artillery = 1;
  const g: Game = {
    region, level, v: SAVE_VERSION, seed, rng: seed ^ 0x5bd1e995, nextId: 1, nation, year: 1607, turn: 1, tiles, port, people: [], ships: [], wagons: [], villages,
    cols: [first], cur: 0, name: first.name, goods: first.goods, gold: [700, 400, 250][level] + REGION[region].gold, hammers: 0, build: 'fort', levels: first.levels, artillery: 1,
    price: Object.fromEntries(GOODS.map((k) => [k, GOOD[k].bid])) as Record<Good, number>, vol: zero(), tax: 0, localTax: 0, boycott: [], demand: null, nextTax: 11,
    export: first.export,
    crosses: 0, immigrants: 0, rivals: [], others: [], braves: [], docks: [], pool: [], bells: 0, sol: 0, solPts: 0, fathers: [], offer: [], deal: null, nextEnvoy: 2, raid: null, nextRaid: [12, 7, 5][level], war: null, over: null, log: [],
    stats: { traded: 0, deals: 0, battles: 0, explored: 0, moved: 0, manifests: 0, built: 0 },
  };
  if (nation === 'france') villages.forEach((v) => (v.mood = 75));
  g.pool = [recruit(g), recruit(g), recruit(g)];
  makeRivals(g); spawnBraves(g);
  reveal(g, port[0], port[1], 4); g.stats.explored = 0;
  const lumberTile = RING.findIndex(([dx, dy]) => tiles[at(port[0] + dx, port[1] + dy)].forest);
  const best = RING.map(([dx, dy], i) => ({ i, f: i === lumberTile ? -1 : isSea(tileOf(g, i)) ? -1 : (TERRAIN[tileOf(g, i).t][tileOf(g, i).forest ? 'forest' : 'open']?.food ?? 0) })).sort((a, b) => b.f - a.f);
  person(g, 'farmer', 'free', { t: 'field', i: best[0].i, good: 'food' });
  person(g, null, 'free', { t: 'field', i: lumberTile, good: 'lumber' });
  person(g, 'carpenter', 'free', { t: 'b', b: 'carpenter' });
  person(g, null, 'free', { t: 'idle' });
  person(g, null, 'servant', { t: 'idle' });
  person(g, 'scout', 'free', { t: 'unit' }, 'scout'); 
  person(g, 'soldier', 'free', { t: 'unit' }, 'soldier'); for (const p of g.people) p.mp = landMoves(p);
  addShip(g, nation === 'dutch' ? 'merchant' : 'caravel', 'port');
  log(g, 'Założono Port Nadziei. Kolonia patrzy na gubernatora.');
  return g;
}
export function reveal(g: Game, x: number, y: number, r: number): number {
  let n = 0;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (inside(x + dx, y + dy)) { const t = g.tiles[at(x + dx, y + dy)]; if (!t.seen) { t.seen = true; n++; } }
  g.stats.explored += n; return n;
}

// ------------------------------------------------------------------ kolonia
export const tileOf = (g: Game, i: number): Tile => g.tiles[at(g.port[0] + RING[i][0], g.port[1] + RING[i][1])];
export const inPort = (g: Game, p: { x: number; y: number }) => p.x === g.port[0] && p.y === g.port[1];
export const colonists = (g: Game) => g.people.filter((p) => (p.job.t === 'unit' ? inPort(g, p) : p.col === g.cur));
export const levelName = (g: Game, b: BuildingId) => BUILDING[b].levels[Math.max(0, g.levels[b] - 1)].name;
const solBonus = (g: Game) => (g.sol >= 100 ? 2 : g.sol >= 50 ? 1 : 0) - (folk(g).length * (1 - g.sol / 100) > 12 ? 1 : 0);
/** Bogactwa krainy (napis `trade` z jej karty): te dają z pola o 1 więcej. */
export const rich = (region: RegionId, good: Good) => REGION[region].trade.toLowerCase().includes(GOOD[good].name.toLowerCase());
/** Bogactwa, które naprawdę rosną na polach (sukna ani koni żadne pole nie daje). */
export const riches = (region: RegionId) => GOODS.filter((k) => rich(region, k) && Object.values(TERRAIN).some((t) => t.open?.[k] || t.forest?.[k]));
export type Work = 'road' | 'plow' | 'hut';
export const WORK_COST: Record<Work, Partial<Record<Good, number>>> = { road: { tools: 20 }, plow: { tools: 20 }, hut: { lumber: 40, tools: 20 } };
/** Nazwa i plony specjalnego budynku zależą od tego, na czym stoi. */
export function hutSpec(t: Tile): { name: string; goods: Good[] } {
  if (isSea(t)) return { name: 'Chata rybaka', goods: ['food'] };
  if (t.forest) return { name: 'Chata drwala', goods: ['lumber'] };
  return { name: 'Kopalnia', goods: ['ore', 'silver'] };
}
/** Droga, orka albo budynek na polu kolonii, opłacone z magazynu. */
export function buildOnField(g: Game, i: number, kind: Work): string | null {
  const t = tileOf(g, i), rock = t.t === 'hills' || t.t === 'mountains';
  if (kind === 'road') { if (isSea(t)) return 'Drogi nie zbudujesz na wodzie'; if (t.road) return 'Tu już jest droga'; }
  if (kind === 'plow') { if (isSea(t) || rock) return 'Tego nie da się zaorać'; if (t.forest) return 'Najpierw trzeba wykarczować las (pionier)'; if (t.plow) return 'To pole jest już zaorane'; }
  if (kind === 'hut') { if (!isSea(t) && !t.forest && !rock) return 'Chata stoi w lesie lub na wodzie, kopalnia w górach'; if (t.hut) return 'Tu już stoi budynek'; }
  const cost = WORK_COST[kind];
  for (const k of Object.keys(cost) as Good[]) if (g.goods[k] < cost[k]!) return `Brakuje: ${GOOD[k].name.toLowerCase()} (${cost[k]})`;
  for (const k of Object.keys(cost) as Good[]) g.goods[k] -= cost[k]!;
  t[kind] = true; log(g, kind === 'road' ? 'Zbudowano drogę.' : kind === 'plow' ? 'Zaorano pole.' : `Stanęła ${hutSpec(t).name.toLowerCase()}.`); return null;
}
export function fieldYield(g: Game, i: number, good: Good, skill: Skill | null): number {
  const t = tileOf(g, i), sea = isSea(t);
  if (sea && g.levels.docks < 1 && !t.hut) return 0;
  const base = (t.forest ? TERRAIN[t.t].forest : TERRAIN[t.t].open)?.[good] ?? 0;
  if (!base) return 0;
  const crop = ['food', 'sugar', 'tobacco', 'cotton'].includes(good) && !sea;
  let q = base + (rich(g.region, good) ? 1 : 0) + (t.bonus ? 2 : 0) + (t.plow && crop ? 2 : 0) + (t.road && !crop && !sea ? 2 : 0) + (t.hut && hutSpec(t).goods.includes(good) ? 3 : 0);
  const expert = sea ? skill === 'fisher' : skill === FIELD_SKILL[good];
  if (expert) q *= 2;
  if (good === 'furs' && has(g, 'hudson')) q *= 2;
  return Math.max(1, q + solBonus(g));
}
export function bestGood(g: Game, i: number, skill: Skill | null): Good | null {
  const t = tileOf(g, i), list = GOODS.filter((k) => fieldYield(g, i, k, skill) > 0);
  if (!list.length) return null;
  const mine = list.find((k) => FIELD_SKILL[k] === skill); if (mine) return mine;
  if (t.forest && list.includes('lumber')) return 'lumber';
  return list.reduce((a, b) => (fieldYield(g, i, b, skill) * GOOD[b].bid > fieldYield(g, i, a, skill) * GOOD[a].bid ? b : a));
}
export function shopOutput(g: Game, b: BuildingId, p: Person): number {
  const d = BUILDING[b], lvl = g.levels[b]; if (!lvl || !d.to) return 0;
  const base = p.skill && p.skill === d.skill ? 6 : { free: 3, servant: 2, criminal: 1, convert: 1 }[p.klass];
  let q = (base + solBonus(g)) * [1, 2, 3][lvl - 1];
  if (d.from && b !== 'carpenter' && has(g, 'smith')) q *= 1.25;
  return Math.max(1, Math.round(q));
}
export interface Flow { d: Record<Good, number>; hammers: number; bells: number; crosses: number; eat: number; per: Map<number, number>; short: BuildingId[] }
/** Bilans jednego roku. Ten sam rachunek pokazuje tablica i wykonuje koniec roku. */
export function flow(g: Game): Flow {
  const d = Object.fromEntries(GOODS.map((k) => [k, 0])) as Record<Good, number>;
  const f: Flow = { d, hammers: 0, bells: 1, crosses: 2, eat: colonists(g).length * 2, per: new Map(), short: [] };
  for (const p of folk(g)) if (p.job.t === 'field') { const q = fieldYield(g, p.job.i, p.job.good, p.skill); d[p.job.good] += q; f.per.set(p.id, q); }
  d.food += 5 - f.eat;
  for (const p of folk(g)) if (p.job.t === 'b') {
    const b = p.job.b, def = BUILDING[b]; let q = shopOutput(g, b, p);
    if (def.from) {
      const ratio = g.levels[b] >= 3 ? 1.5 : 1, have = Math.max(0, g.goods[def.from] + d[def.from]);
      q = Math.min(q, Math.floor(have * ratio)); d[def.from] -= Math.ceil(q / ratio);
      if (!q && !f.short.includes(b)) f.short.push(b);
    }
    if (def.to === 'hammers') f.hammers += q; else if (def.to === 'bells') f.bells += q; else if (def.to === 'crosses') f.crosses += q; else if (def.to) d[def.to] += q;
    f.per.set(p.id, q);
  }
  f.bells = Math.round(f.bells * (1 + g.levels.press * 0.5 + (has(g, 'jefferson') ? 0.5 : 0) + (has(g, 'paine') ? g.tax / 100 : 0)));
  if (has(g, 'penn')) f.crosses = Math.round(f.crosses * 1.5);
  if (g.goods.horses >= 2 && d.food > 0) { const n = Math.min(d.food, Math.ceil(g.goods.horses / 25) * (g.levels.stable ? 2 : 1)); d.horses += n; d.food -= n; }
  return f;
}
const workersIn = (g: Game, b: BuildingId) => folk(g).filter((p) => p.job.t === 'b' && p.job.b === b);
/** Oddaje sprzęt do magazynu i czyści rolę. */
function disarm(g: Game, p: Person) {
  if (p.job.t !== 'unit') return;
  const c = ROLE[p.role].cost;
  for (const k of Object.keys(c) as Good[]) g.goods[k] += p.role === 'pioneer' ? p.work * 20 : c[k]!;
  p.role = 'settler'; p.work = 0; p.dest = null;
}
export function assign(g: Game, id: number, job: Job, role: Role = 'settler'): string | null {
  const p = g.people.find((q) => q.id === id); if (!p) return 'Nie ma takiego osadnika';
  if (p.job.t === 'unit' && !inPort(g, p)) return `${p.name} jest poza miastem`;
  if (job.t === 'field') {
    if (folk(g).filter((q) => q !== p && q.job.t === 'field' && q.job.i === job.i).length >= FIELD_SLOTS) return 'To pole jest już zajęte';
    if (isSea(tileOf(g, job.i)) && g.levels.docks < 1) return 'Połowy wymagają przystani rybackiej';
    if (!fieldYield(g, job.i, job.good, p.skill)) return 'Tu nic nie urośnie';
  }
  if (job.t === 'b') {
    if (!g.levels[job.b]) return `Najpierw zbuduj: ${BUILDING[job.b].levels[0].name}`;
    if (job.b === 'school' && !p.skill) return 'Uczyć może tylko fachowiec';
    if (workersIn(g, job.b).filter((q) => q !== p).length >= BUILDING[job.b].slots) return 'Brak wolnego miejsca';
  }
  if (job.t === 'unit') {
    if (p.job.t === 'unit' && p.role === role) return null;
    const c = ROLE[role].cost, back: Bag = p.job.t === 'unit' ? ROLE[p.role].cost : {};
    for (const k of Object.keys(c) as Good[]) if (g.goods[k] + (back[k] ?? 0) < c[k]!) return `Brakuje: ${GOOD[k].name.toLowerCase()} (${c[k]})`;
    disarm(g, p); for (const k of Object.keys(c) as Good[]) g.goods[k] -= c[k]!;
    p.role = role; p.mp = landMoves(p); p.x = g.port[0]; p.y = g.port[1]; p.work = role === 'pioneer' ? 3 : 0;
  } else disarm(g, p);
  p.col = g.cur; if (JSON.stringify(p.job) !== JSON.stringify(job)) { p.job = job; if (job.t !== 'unit') p.work = 0; g.stats.moved++; }
  return null;
}
export function cycleGood(g: Game, id: number): string | null {
  const p = g.people.find((q) => q.id === id); if (!p || p.job.t !== 'field') return null;
  const i = p.job.i, list = GOODS.filter((k) => fieldYield(g, i, k, p.skill) > 0);
  p.job = { t: 'field', i, good: list[(list.indexOf(p.job.good) + 1) % list.length] }; return null;
}
export function nextLevel(g: Game, b: BuildingId) { return BUILDING[b].levels[g.levels[b]] ?? null; }
export function canBuild(g: Game, b: BuildingId): string | null {
  const l = nextLevel(g, b); if (!l) return 'Najwyższy poziom';
  return (l.pop ?? 0) > folk(g).length ? `Wymaga ${l.pop} mieszkańców` : null;
}
export function setBuild(g: Game, b: BuildingId): string | null { const e = canBuild(g, b); if (!e) g.build = b; return e; }
/** Dokończenie budowy za złoto, jak w klasyku: brakujące młotki i narzędzia po podwójnej cenie. */
export function rushCost(g: Game): number {
  const l = g.build && nextLevel(g, g.build); if (!l) return 0;
  return Math.max(0, l.h - g.hammers) * 6 + Math.max(0, l.t - g.goods.tools) * (GOOD.tools.spread + g.price.tools) * 2;
}
export function rush(g: Game): string | null {
  const l = g.build && nextLevel(g, g.build); if (!l) return 'Nic nie budujemy';
  const c = rushCost(g); if (c > g.gold) return `Potrzeba ${c} zł. dukatów`;
  g.gold -= c; g.hammers = Math.max(g.hammers, l.h); g.goods.tools = Math.max(g.goods.tools, l.t); return null;
}

// ------------------------------------------------------------------ Europa i statki
export const bid = (g: Game, k: Good) => g.price[k];
export const ask = (g: Game, k: Good) => g.price[k] + GOOD[k].spread;
function moveMarket(g: Game, k: Good, qty: number) {
  g.vol[k] += qty * (g.nation === 'dutch' ? 0.6 : 1);
  while (g.vol[k] >= GOOD[k].elastic) { g.vol[k] -= GOOD[k].elastic; g.price[k] = Math.max(GOOD[k].min, g.price[k] - 1); }
  while (g.vol[k] <= -GOOD[k].elastic) { g.vol[k] += GOOD[k].elastic; g.price[k] = Math.min(GOOD[k].max, g.price[k] + 1); }
}
/** Statek stoi przy molo kolonii, w której jest gubernator. */
export const docked = (g: Game, s: Ship) => s.where === 'port' && inPort(g, s);
export const shipRoom = (s: Ship) => SHIP[s.type].hold - bagSum(s.cargo);
export function load(g: Game, shipId: number, k: Good, dir: 1 | -1): string | null {
  const s = g.ships.find((q) => q.id === shipId); if (!s || !docked(g, s) || s.arrived) return 'Statek nie stoi przy molo';
  const n = dir > 0 ? Math.min(20, g.goods[k], shipRoom(s)) : Math.min(20, s.cargo[k] ?? 0);
  if (n <= 0) return dir > 0 ? (shipRoom(s) <= 0 ? 'Ładownia pełna' : 'Magazyn pusty') : null;
  if (dir > 0 && g.boycott.includes(k)) return 'Ten towar jest objęty bojkotem';
  g.goods[k] -= n * dir; s.cargo[k] = (s.cargo[k] ?? 0) + n * dir; return null;
}
export function order(s: Ship, k: Good, dir: 1 | -1) { const n = Math.max(0, (s.orders.buy[k] ?? 0) + 20 * dir); if (dir < 0 || bagSum(s.orders.buy) + 20 <= SHIP[s.type].hold) s.orders.buy[k] = n; }
export function loadExports(g: Game, shipId: number) { for (const k of [...GOODS].sort((a, b) => g.price[b] - g.price[a])) if (g.export[k] && !g.boycott.includes(k)) while (load(g, shipId, k, 1) === null); }
export function manifestValue(g: Game, s: Ship) {
  let income = 0; for (const k of GOODS) income += (s.cargo[k] ?? 0) * g.price[k];
  let cost = 0; for (const k of GOODS) cost += (s.orders.buy[k] ?? 0) * ask(g, k);
  for (const i of s.orders.recruits) cost += g.pool[i]?.price ?? 0; if (s.orders.train) cost += SKILL[s.orders.train].price;
  const tax = Math.round(income * g.tax / 100); return { income, tax, cost, net: income - tax - cost };
}
/** Podpisany manifest: statek przybyły rozładowuje się, gotowy odpływa do Europy. */
export function signManifest(g: Game, shipId: number): string | null {
  const s = g.ships.find((q) => q.id === shipId); if (!s || !docked(g, s)) return 'Statek nie stoi przy molo';
  if (s.arrived) { unload(g, s); g.stats.manifests++; return null; }
  if (g.war) return 'Trwa wojna: porty Europy są zamknięte';
  ashore(g, s); s.col = g.cur; s.where = 'toEurope'; s.eta = 1; s.dest = null; if (bagSum(s.cargo) || bagSum(s.orders.buy) || s.orders.recruits.length || s.orders.train) g.stats.manifests++; log(g, `${s.name} odpływa do Europy.`); return null;
}
/** Pasażerowie schodzą w porcie: nowi z Europy na plac, oddziały zostają oddziałami. */
function ashore(g: Game, s: Ship) { const c = colAt(g, s.x, s.y); if (!c) return; for (const p of s.people) { if (p.job.t !== 'unit') p.job = { t: 'idle' }; p.x = c.port[0]; p.y = c.port[1]; p.col = c.id; p.dest = null; g.people.push(p); } s.people = []; }
export const seats = (s: Ship) => SHIP[s.type].hold / 100;
function unload(g: Game, s: Ship) {
  for (const k of GOODS) { g.goods[k] += s.cargo[k] ?? 0; } s.cargo = {};
  ashore(g, s); s.arrived = false; s.report = [];
}
function inEurope(g: Game, s: Ship) {
  s.report = [];
  for (const k of GOODS) {
    const n = s.cargo[k] ?? 0; if (!n || g.boycott.includes(k)) continue;
    const gross = n * g.price[k], net = Math.round(gross * (1 - g.tax / 100)); g.gold += net; g.stats.traded += gross; moveMarket(g, k, n); s.cargo[k] = 0;
    s.report.push(`Sprzedano ${GOOD[k].name.toLowerCase()} ${n}: +${net}`);
  }
  for (const k of GOODS) {
    let n = Math.min(s.orders.buy[k] ?? 0, shipRoom(s)); n = Math.min(n, Math.floor(g.gold / ask(g, k)));
    if (n > 0 && !g.boycott.includes(k)) { g.gold -= n * ask(g, k); s.cargo[k] = (s.cargo[k] ?? 0) + n; moveMarket(g, k, -n); s.report.push(`Kupiono ${GOOD[k].name.toLowerCase()} ${n}`); }
  }
  const come = (r: Recruit) => { const p = person(g, r.skill, r.klass); g.people.pop(); s.people.push(p); s.report.push(`Na pokładzie: ${personTitle(p)}`); };
  for (const i of [...s.orders.recruits].sort((a, b) => b - a)) { const r = g.pool[i]; if (r && r.price <= g.gold) { g.gold -= r.price; come(r); g.pool[i] = recruit(g); } }
  if (s.orders.train && g.gold >= SKILL[s.orders.train].price) { g.gold -= SKILL[s.orders.train].price; come({ klass: 'free', skill: s.orders.train, price: 0 }); }
  while (g.docks.length && s.people.length < seats(s)) come(g.docks.shift()!);
  s.orders = { buy: s.auto ? s.orders.buy : {}, recruits: [], train: null }; s.where = 'fromEurope'; s.eta = REGION[g.region].voyage;
}
// ------------------------------------------------------------------ port w Europie
const abroad = (g: Game, id: number) => g.ships.find((q) => q.id === id && q.where === 'europe');
export function sellInEurope(g: Game, id: number, k: Good): string | null {
  const s = abroad(g, id); if (!s) return 'Statek nie stoi w Europie'; if (g.boycott.includes(k)) return 'Ten towar jest objęty bojkotem';
  let gross = 0;
  // partiami, a cena spada przed wypłatą: inaczej kupno i sprzedaż w kółko dawałyby złoto z niczego
  for (let n = s.cargo[k] ?? 0; n > 0; n -= 20) { const lot = Math.min(20, n); moveMarket(g, k, lot); gross += lot * g.price[k]; }
  g.gold += Math.round(gross * (1 - g.tax / 100)); g.stats.traded += gross; s.cargo[k] = 0; return null;
}
export function buyInEurope(g: Game, id: number, k: Good): string | null {
  const s = abroad(g, id); if (!s) return 'Statek nie stoi w Europie'; if (g.boycott.includes(k)) return 'Ten towar jest objęty bojkotem';
  if (shipRoom(s) < 20) return 'Ładownia pełna'; const c = ask(g, k) * 20; if (g.gold < c) return `Potrzeba ${c} dukatów`; g.gold -= c; s.cargo[k] = (s.cargo[k] ?? 0) + 20; moveMarket(g, k, -20); return null;
}
/** Człowiek wsiada na statek w Europie. */
function embark(g: Game, s: Ship, r: Recruit) { const p = person(g, r.skill, r.klass); g.people.pop(); s.people.push(p); }
export function hire(g: Game, id: number, i: number): string | null {
  const s = abroad(g, id), r = g.pool[i]; if (!s || !r) return 'Statek nie stoi w Europie'; if (s.people.length >= seats(s)) return 'Na pokładzie nie ma miejsca'; if (g.gold < r.price) return `Potrzeba ${r.price} dukatów`;
  g.gold -= r.price; embark(g, s, r); g.pool[i] = recruit(g); return null;
}
export function boardDocks(g: Game, id: number, i: number): string | null {
  const s = abroad(g, id); if (!s || !g.docks[i]) return 'Statek nie stoi w Europie'; if (s.people.length >= seats(s)) return 'Na pokładzie nie ma miejsca'; embark(g, s, g.docks.splice(i, 1)[0]); return null;
}
export function sailHome(g: Game, id: number): string | null {
  const s = abroad(g, id); if (!s) return 'Statek nie stoi w Europie'; s.where = 'fromEurope'; s.eta = REGION[g.region].voyage; log(g, `${s.name} wraca z Europy.`); return null;
}
export const shipPrice = (g: Game, t: ShipType) => Math.round(SHIP[t].price * (g.levels.docks >= 2 ? 0.7 : 1));
export function buyShip(g: Game, t: ShipType): string | null {
  const c = shipPrice(g, t); if (g.war && g.levels.docks < 2) return 'Trwa wojna: potrzebna własna stocznia'; if (g.gold < c) return `Potrzeba ${c} dukatów`;
  g.gold -= c; const s = addShip(g, t, 'fromEurope'); s.eta = REGION[g.region].voyage; log(g, `Zamówiono: ${SHIP[t].name}.`); return null;
}
export const ARTILLERY = 500;
export function buyArtillery(g: Game): string | null { if (g.war) return 'Trwa wojna: porty Europy są zamknięte'; if (g.gold < ARTILLERY) return `Potrzeba ${ARTILLERY} dukatów`; g.gold -= ARTILLERY; g.artillery++; return null; }
export const personTitle = (p: { skill: Skill | null; klass: Person['klass'] }) => (p.skill ? SKILL[p.skill].name : { free: 'Wolny osadnik', servant: 'Sługa kontraktowy', criminal: 'Drobny przestępca', convert: 'Nawrócony' }[p.klass]);

// ------------------------------------------------------------------ podatki
export function answerTax(g: Game, accept: boolean): string | null {
  const d = g.demand; if (!d) return null; g.demand = null;
  if (accept) { g.tax = Math.min(75, g.tax + d.rate); log(g, `Podatek królewski wzrósł do ${g.tax}%.`); return null; }
  g.boycott.push(d.good); g.goods[d.good] = 0; g.solPts += 12; log(g, `${GOOD[d.good].name} wrzucono do zatoki. Bojkot!`); return null;
}
export const boycottFee = (g: Game, k: Good) => 200 + g.price[k] * 40;
export function payBoycott(g: Game, k: Good): string | null { const c = boycottFee(g, k); if (g.gold < c) return `Potrzeba ${c} dukatów`; g.gold -= c; g.boycott = g.boycott.filter((q) => q !== k); return null; }

// ------------------------------------------------------------------ targowanie w namiocie
export const villageValue = (g: Game, k: Good) => (g.price[k] + ask(g, k)) / 2 * 1.35 + 1.5;
export const dealHere = (g: Game) => (g.deal && g.deal.col === g.cur ? g.deal : null);
const nearCol = (g: Game, v: { x: number; y: number }, c: { port: [number, number] }, n: number) => Math.max(Math.abs(v.x - c.port[0]), Math.abs(v.y - c.port[1])) <= n;
/** Osady w okolicy tej kolonii, od najbliższej. */
export const neighbours = (g: Game) => g.villages.filter((v) => nearCol(g, v, { port: g.port }, 14)).sort((a, b) => Math.hypot(a.x - g.port[0], a.y - g.port[1]) - Math.hypot(b.x - g.port[0], b.y - g.port[1]));
export function makeDeal(g: Game): Deal | null {
  const vs = g.villages.filter((v) => v.mood >= 25 && nearCol(g, v, { port: g.port }, 14)); if (!vs.length) return null;
  const v = pick(g, vs), good = v.wants.find((k) => g.goods[k] >= 20 && (k !== 'tools' || g.goods.tools >= 60));
  if (good && rnd(g) < 0.75) {
    const qty = Math.min(100, Math.floor(g.goods[good] / 20) * 20), worth = qty * villageValue(g, good) * (0.8 + v.mood / 250);
    return { village: v.id, kind: 'buy', good, qty, price: Math.round(worth * 0.6), limit: Math.round(worth * (0.95 + rnd(g) * 0.3)), patience: 3, last: 'Przynosimy dary i dobre słowo.', col: g.cur };
  }
  const qty = v.gives === 'silver' ? 20 : 60, worth = qty * g.price[v.gives];
  return { village: v.id, kind: 'sell', good: v.gives, qty, price: Math.round(worth * 1.25), limit: Math.round(worth * (0.55 + rnd(g) * 0.2)), patience: 3, last: 'Mamy towar, którego szukacie.', col: g.cur };
}
const mood = (g: Game, id: number, d: number) => { const v = g.villages[id]; v.mood = Math.max(0, Math.min(100, v.mood + d)); };
export function haggle(g: Game): 'raised' | 'refused' | 'left' {
  const d = g.deal!; const next = Math.round(d.price * (d.kind === 'buy' ? 1.15 : 0.87));
  const ok = d.kind === 'buy' ? next <= d.limit : next >= d.limit;
  if (ok) { d.price = next; d.last = pick(g, ['Niech będzie, ale nie więcej.', 'Twardo się targujesz.', 'Zgoda, dołożymy.']); if (rnd(g) < 0.3) d.patience--; } else { d.patience--; d.last = pick(g, ['To za wiele.', 'Nasz lud się z tego uśmieje.', 'Tyle to nie jest warte.']); }
  if (d.patience <= 0) { mood(g, d.village, -4); log(g, `Wysłannik osady ${g.villages[d.village].name} odszedł bez umowy.`); g.deal = null; return 'left'; }
  return ok ? 'raised' : 'refused';
}
export function gift(g: Game): string | null {
  const d = dealHere(g); if (!d) return 'Namiot jest pusty'; const keep = (q: Good) => (d.kind === 'buy' && d.good === q ? d.qty : 0), k = g.goods.trade - keep('trade') >= 10 ? 'trade' : g.goods.food - keep('food') >= 20 ? 'food' : null; if (!k) return 'Nie masz nic na podarunek';
  g.goods[k] -= k === 'trade' ? 10 : 20; mood(g, d.village, 5); d.patience = Math.min(4, d.patience + 1); d.limit = Math.round(d.limit * (d.kind === 'buy' ? 1.08 : 0.92)); d.last = 'Dziękujemy. Masz otwarte serce.'; return null;
}
export function acceptDeal(g: Game): string | null {
  const d = dealHere(g); if (!d) return 'Namiot jest pusty';
  if (d.kind === 'buy') { if (g.goods[d.good] < d.qty) return `Brakuje towaru: ${GOOD[d.good].name.toLowerCase()}`; g.goods[d.good] -= d.qty; g.gold += d.price; } else { if (g.gold < d.price) return 'Brakuje dukatów'; g.gold -= d.price; g.goods[d.good] += d.qty; }
  mood(g, d.village, 8); g.villages[d.village].met = true; g.stats.deals++; g.stats.traded += d.price; log(g, `Umowa z osadą ${g.villages[d.village].name}: ${GOOD[d.good].name.toLowerCase()} ${d.qty} za ${d.price}.`); g.deal = null; return null;
}
export function refuseDeal(g: Game) { if (g.deal) { mood(g, g.deal.village, -2); g.deal = null; } }

// ------------------------------------------------------------------ rozkazy na mapie
const landCost = (t: Tile) => (t.road ? 0.5 : TERRAIN[t.t].cost + (t.forest ? 0.5 : 0));
type Mover = { x: number; y: number; dest: [number, number] | null; mp: number };
function step(g: Game, u: Mover, sea: boolean, enter: (x: number, y: number) => boolean) {
  let path = null as [number, number][] | null;
  while (u.dest && u.mp > 0) {
    path = path?.length ? path : findPath(g.tiles, [u.x, u.y], u.dest, sea, sea ? () => 1 : landCost, ports(g));
    if (!path || !path.length) { u.dest = null; break; }
    const [x, y]: [number, number] = path.shift()!; u.mp -= sea ? 1 : landCost(g.tiles[at(x, y)]); u.x = x; u.y = y;
    if (u.dest && x === u.dest[0] && y === u.dest[1]) u.dest = null;
    if (!enter(x, y)) { u.dest = null; break; }
  }
}
export function orderUnit(g: Game, id: number, x: number, y: number, ev: Ev[] = []): string | null {
  const p = g.people.find((q) => q.id === id); if (!p || p.job.t !== 'unit') return 'To nie jest oddział';
  if (p.x === x && p.y === y) return null;
  if (inside(x, y) && isSea(g.tiles[at(x, y)])) return board(g, p, x, y, ev);
  if (!findPath(g.tiles, [p.x, p.y], [x, y], false, landCost)) return 'Tam się nie dojdzie lądem';
  p.dest = [x, y]; walk(g, p, ev); return null;
}
/** Oddział wsiada na statek stojący obok. */
function board(g: Game, p: Person, x: number, y: number, ev: Ev[]): string | null {
  const s = g.ships.find((q) => (q.where === 'port' || q.where === 'map') && !q.arrived && Math.abs(q.x - p.x) <= 1 && Math.abs(q.y - p.y) <= 1 && Math.abs(q.x - x) <= 1 && Math.abs(q.y - y) <= 1);
  if (!s) return 'Tu nie czeka żaden statek'; if (s.people.length >= seats(s)) return `Na pokładzie zmieści się najwyżej ${seats(s)}`;
  g.people = g.people.filter((q) => q !== p); p.dest = null; s.people.push(p); ev.push({ kind: 'ship', text: `${p.name} wchodzi na pokład: ${s.name}. Postaw statek na dowolnym brzegu, by wysadzić ludzi.` }); return null;
}
function walk(g: Game, p: Person, ev: Ev[]) {
  step(g, p, false, (x, y) => {
    reveal(g, x, y, p.role === 'scout' ? 3 : 2);
    const t = g.tiles[at(x, y)];
    if (t.rumor) { t.rumor = false; rumor(g, p, ev); if (!g.people.includes(p)) return false; }
    const v = g.villages.find((q) => q.x === x && q.y === y); if (v) { visit(g, p, v.id, ev); return false; }
    if (meetRival(g, p, x, y, ev)) return false;
    const br = braveAt(g, x, y); if (br) meetBrave(g, p, br, ev);
    if (p.role === 'pioneer' && !p.dest) improve(g, p, t, ev);
    return true;
  });
}
function improve(g: Game, p: Person, t: Tile, ev: Ev[]) {
  if (colAt(g, p.x, p.y)) return;
  let s = '';
  if (t.forest && !t.road) { t.road = true; s = 'Pionierzy przecięli drogę przez las (+2).'; } else if (t.forest) { t.forest = false; t.hut = false; g.cols[p.col].goods.lumber += 40; s = 'Pionierzy wykarczowali las: drewno +40.'; } else if (!t.plow && t.t !== 'hills' && t.t !== 'mountains') { t.plow = true; s = 'Pionierzy zaorali pole (+2 do plonów).'; } else if (!t.road) { t.road = true; s = 'Pionierzy zbudowali drogę.'; } else return;
  p.work--; p.mp = 0; ev.push({ kind: 'good', text: s }); log(g, s); if (p.work <= 0) p.role = 'settler';
}
function rumor(g: Game, p: Person, ev: Ev[]) {
  const r = rnd(g), k = g.nation === 'spain' ? 1.5 : 1; let s: string, kind: Ev['kind'] = 'good';
  if (r < 0.3) { const n = Math.round(ri(g, 50, 160) * k); g.gold += n; s = `Ruiny kryły ${n} dukatów.`; } else if (r < 0.42) { const n = Math.round(ri(g, 300, 600) * k); g.gold += n; s = `Zaginione miasto! Skarb wart ${n} dukatów.`; } else if (r < 0.58) { person(g, null); s = 'Rozbitkowie dołączyli do kolonii.'; } else if (r < 0.7) { g.goods.horses += 25; s = 'Znaleziono stado dzikich koni: +25.'; } else if (r < 0.8) { const v = pick(g, g.villages); mood(g, v.id, -10); s = `Naruszono święte miejsce. ${v.tribe} jest oburzony.`; kind = 'bad'; } else if (r < 0.86 && g.turn > 6) { g.people = g.people.filter((q) => q !== p); s = `${p.name} przepadł bez wieści.`; kind = 'bad'; } else { s = 'Pogłoski okazały się puste.'; kind = 'info'; }
  ev.push({ kind, text: s }); log(g, s);
}
function visit(g: Game, p: Person, id: number, ev: Ev[]) {
  const v = g.villages[id]; let s = '';
  if (p.role === 'soldier' || p.role === 'dragoon') { mood(g, id, -6); s = `${v.name}: wojsko budzi niepokój.`; } else if (p.role === 'settler' && !v.taught && !p.skill && p.klass !== 'criminal') { p.skill = v.teaches; p.klass = 'free'; v.taught = true; s = `${v.name}: ${p.name} uczy się fachu: ${SKILL[v.teaches].name}.`; } else if (!v.met) { const n = ri(g, 50, 130); g.gold += n; mood(g, id, 8); reveal(g, v.x, v.y, 3); s = `${v.name} wita posłańca. Dary warte ${n} dukatów i mapa okolicy.`; } else s = `${v.name} potrzebuje: ${v.wants.map((k) => GOOD[k].name.toLowerCase()).join(', ')}.`;
  v.met = true; ev.push({ kind: 'good', text: s }); log(g, s);
}
export function makeWagon(g: Game): string | null {
  const c = ROLE.wagon.cost; for (const k of Object.keys(c) as Good[]) if (g.goods[k] < c[k]!) return `Brakuje: ${GOOD[k].name.toLowerCase()} (${c[k]})`;
  for (const k of Object.keys(c) as Good[]) g.goods[k] -= c[k]!;
  g.wagons.push({ id: g.nextId++, x: g.port[0], y: g.port[1], dest: null, mp: ROLE.wagon.moves * LAND_PACE, cargo: {}, back: false, col: g.cur }); return null;
}
export function orderWagon(g: Game, id: number, x: number, y: number, ev: Ev[] = []): string | null {
  const w = g.wagons.find((q) => q.id === id); if (!w) return 'Nie ma takiego wozu';
  const v = g.villages.find((q) => q.x === x && q.y === y), to = colAt(g, x, y), here = colAt(g, w.x, w.y);
  if (!v && !to) return 'Wóz jeździ do osad i do twoich kolonii'; if (to && here === to) return null;
  if (!findPath(g.tiles, [w.x, w.y], [x, y], false, landCost)) return 'Tam nie ma drogi';
  if (v && here && !bagSum(w.cargo)) {
    const k = v.wants.find((q) => here.goods[q] >= 20); if (!k) return `${v.name} chce: ${v.wants.map((q) => GOOD[q].name.toLowerCase()).join(', ')}. Magazyn tego nie ma`;
    const n = Math.min(100, here.goods[k]); here.goods[k] -= n; w.cargo[k] = n; ev.push({ kind: 'info', text: `Wóz wiezie ${GOOD[k].name.toLowerCase()} (${n}) do osady ${v.name}.` });
  }
  if (to && here && !bagSum(w.cargo)) {
    // do pierwszego portu jadą towary na eksport, do pozostałych kolonii zapasy na rozbudowę
    const out = to.id === 0, list: Good[] = out ? GOODS.filter((k) => here.export[k]).sort((a, b) => g.price[b] - g.price[a]) : ['tools', 'food', 'lumber', 'muskets'];
    for (const k of list) { const n = Math.min(100 - bagSum(w.cargo), out ? here.goods[k] : Math.min(40, here.goods[k] - 40)); if (n >= 10) { here.goods[k] -= n; w.cargo[k] = n; } }
    ev.push({ kind: 'info', text: bagSum(w.cargo) ? `Wóz jedzie do ${to.name}: ${GOODS.filter((k) => w.cargo[k]).map((k) => `${GOOD[k].name.toLowerCase()} ${w.cargo[k]}`).join(', ')}.` : `Wóz jedzie pusty do ${to.name}.` });
  }
  w.dest = [x, y]; roll(g, w, ev); return null;
}
function roll(g: Game, w: Wagon, ev: Ev[]) {
  step(g, w, false, (x, y) => {
    reveal(g, x, y, 2); const c = colAt(g, x, y); if (c && w.dest === null) { w.col = c.id; if (bagSum(w.cargo)) { for (const k of GOODS) c.goods[k] += w.cargo[k] ?? 0; w.cargo = {}; ev.push({ kind: 'good', text: `Wóz dotarł do ${c.name} z ładunkiem.` }); } }
    const v = g.villages.find((q) => q.x === x && q.y === y);
    if (v && bagSum(w.cargo)) {
      let sum = 0; for (const k of GOODS) if (w.cargo[k]) { sum += Math.round(w.cargo[k]! * villageValue(g, k) * (0.75 + v.mood / 250)); w.cargo[k] = 0; }
      g.gold += sum; g.stats.traded += sum; g.stats.deals++; mood(g, v.id, 6); v.met = true; w.dest = [...g.cols[w.col].port]; const s = `Wóz sprzedał towar w osadzie ${v.name}: +${sum} dukatów.`; ev.push({ kind: 'good', text: s }); log(g, s);
    }
    return true;
  });
}
export function orderShip(g: Game, id: number, x: number, y: number, ev: Ev[] = []): string | null {
  const s = g.ships.find((q) => q.id === id); if (!s || (s.where !== 'port' && s.where !== 'map')) return 'Statek jest w drodze przez ocean';
  if (s.arrived) return 'Najpierw podpisz manifest i rozładuj statek';
  if (!inside(x, y)) return 'Poza mapą'; if (!isSea(g.tiles[at(x, y)]) && !colAt(g, x, y)) return landing(g, s, x, y, ev);
  if (g.tiles[at(x, y)].t === 'lane' && g.war) return 'Trwa wojna: porty Europy są zamknięte';
  if (x === s.x && y === s.y) return null;
  if (!findPath(g.tiles, [s.x, s.y], [x, y], true, () => 1, ports(g))) return 'Tam się nie dopłynie';
  s.land = null; s.dest = [x, y]; sail(g, s, ev); return null;
}
/** Rozkaz „wysadź ludzi na ten brzeg”: statek płynie na najbliższe pole morza obok. */
function landing(g: Game, s: Ship, x: number, y: number, ev: Ev[]): string | null {
  if (!s.people.length) return 'Statki pływają tylko po morzu. Żeby wysadzić ludzi na brzeg, najpierw weź kogoś na pokład';
  if (g.villages.some((v) => v.x === x && v.y === y) || rivalTownAt(g, x, y)) return 'Tu już ktoś mieszka. Wysadź ludzi obok';
  let best: [number, number] | null = null, len = 1e9;
  for (const [dx, dy] of RING) { const a = x + dx, b = y + dy; if (!inside(a, b) || g.tiles[at(a, b)].t !== 'ocean') continue; if (a === s.x && b === s.y) { best = [a, b]; len = 0; break; } const q = findPath(g.tiles, [s.x, s.y], [a, b], true, () => 1, ports(g)); if (q && q.length < len) { len = q.length; best = [a, b]; } }
  if (!best) return 'Statek tam nie dopłynie'; s.land = [x, y]; s.dest = len ? best : null; sail(g, s, ev); return null;
}
function sail(g: Game, s: Ship, ev: Ev[]) {
  step(g, s, true, (x, y) => {
    reveal(g, x, y, 2); const c = colAt(g, x, y); s.where = c ? 'port' : 'map';
    if (c) { s.col = c.id; if (s.people.length) { ev.push({ kind: 'ship', text: `${s.name}: ludzie schodzą na ląd w ${c.name}.` }); ashore(g, s); } else ev.push({ kind: 'ship', text: `${s.name} stoi przy molo: ${c.name}.` }); }
    if (g.raid && !g.raid.arrived && Math.abs(g.raid.x - x) <= 1 && Math.abs(g.raid.y - y) <= 1) { seaFight(g, s, ev); return false; }
    if (g.tiles[at(x, y)].t === 'lane' && !g.war && !s.dest) { s.where = 'toEurope'; s.eta = 1; ev.push({ kind: 'ship', text: `${s.name} wchodzi na szlak do Europy.` }); return false; }
    return true;
  });
  if (s.land && !s.dest && s.where === 'map') {
    const [x, y] = s.land; s.land = null; if (Math.abs(s.x - x) > 1 || Math.abs(s.y - y) > 1) return;
    for (const p of s.people) { p.x = x; p.y = y; p.job = { t: 'unit' }; p.dest = null; p.mp = 0; g.people.push(p); } s.people = []; reveal(g, x, y, 3); const t = g.tiles[at(x, y)]; t.rumor = false;
    ev.push({ kind: 'ship', text: `${s.name} wysadza ludzi na brzeg. Możesz tu założyć kolonię.` });
  }
}
function seaFight(g: Game, s: Ship, ev: Ev[]) {
  const guns = SHIP[s.type].guns, r = g.raid!; let t: string;
  if (guns && rnd(g) < guns / (guns + r.ships * 2)) { r.ships--; t = `${s.name} zatapia okręt wroga!`; if (r.ships <= 0) { g.raid = null; g.nextRaid = calm(g, 9, 14); g.gold += 150; t += ' Zatoka jest bezpieczna.'; if (g.war) warWaveWon(g, ev); } ev.push({ kind: 'good', text: t }); } else { s.cargo = {}; [s.x, s.y] = g.cols[s.col].port; s.where = 'port'; s.dest = null; s.land = null; ashore(g, s); t = `${s.name} ucieka do portu bez ładunku.`; ev.push({ kind: 'bad', text: t }); }
  s.mp = 0; log(g, t);
}

// ------------------------------------------------------------------ obrona
export function defence(g: Game): number {
  let n = 0;
  for (const p of g.people) if (p.job.t === 'unit' && inPort(g, p)) n += ROLE[p.role].str * (p.skill === 'soldier' ? 1.5 : 1) * (p.role === 'dragoon' && has(g, 'pulaski') ? 2 : 1);
  n += g.artillery * 2.5;
  if (has(g, 'revere')) n += Math.min(Math.floor(g.goods.muskets / 50), folk(g).filter((p) => p.job.t !== 'unit').length);
  return Math.round(n * (1 + g.levels.fort * 0.4) * (g.sol >= 50 ? 1.25 : 1) * 10) / 10;
}
export const fortHp = (g: Game) => (60 + g.levels.fort * 40) * (has(g, 'kosciuszko') ? 1.5 : 1);
export function autoBattle(g: Game, ev: Ev[]) {
  if (!g.raid) return; let sunk = 0; const p = Math.min(0.75, 0.12 + g.levels.fort * 0.12 + g.artillery * 0.07);
  for (let i = 0; i < g.raid.ships; i++) if (rnd(g) < p) sunk++;
  finishBattle(g, sunk, ev);
}
export function finishBattle(g: Game, sunk: number, ev: Ev[]) {
  const r = g.raid; if (!r) return;
  const left = Math.max(0, r.ships - sunk), attack = left * r.troops, def = defence(g), won = !left || def * (0.8 + rnd(g) * 0.4) >= attack;
  g.raid = null; g.nextRaid = calm(g, 11, 17); let t: string;
  if (won) {
    g.stats.battles++; const loot = r.kind === 'pirates' ? Math.round((80 * sunk + 40) * [1.5, 1, 0.6][g.level]) : 0; g.gold += loot; g.solPts += 6;
    t = left ? `Desant odparty na murach. Zatopione okręty: ${sunk}.` : `Zwycięstwo! Zatopiono wszystkie okręty: ${sunk}.`; if (loot) t += ` Łup: ${loot} dukatów.`;
    if (has(g, 'washington')) { const p = g.people.find((q) => q.job.t === 'unit' && inPort(g, q) && ROLE[q.role].str >= 2 && q.skill !== 'soldier'); if (p) p.skill = 'soldier'; }
    ev.push({ kind: 'battle', text: t }); log(g, t); if (r.kind === 'royal' && g.war) warWaveWon(g, ev); return;
  }
  const soldiers = g.people.filter((p) => p.job.t === 'unit' && inPort(g, p) && ROLE[p.role].str >= 2); const dead = soldiers[0]; if (dead && soldiers.length > 1) g.people = g.people.filter((p) => p !== dead);
  const gold = Math.round(g.gold * 0.35); g.gold -= gold;
  for (const k of [...GOODS].sort((a, b) => g.goods[b] * g.price[b] - g.goods[a] * g.price[a]).slice(0, 3)) g.goods[k] = Math.floor(g.goods[k] * 0.6);
  t = `${g.name}: port splądrowany. Stracono ${gold} dukatów i część towarów.`; ev.push({ kind: 'bad', text: t }); log(g, t);
  if (g.war) { g.war.lost++; g.war.next = g.turn + 2; if (g.war.lost >= 3) { g.over = 'lost'; ev.push({ kind: 'over', text: 'Wojska królewskie zajęły Port Nadziei.' }); } }
}
function warWaveWon(g: Game, ev: Ev[]) {
  const w = g.war!; w.waves--; w.next = g.turn + 2;
  if (w.waves <= 0) { g.over = 'won'; ev.push({ kind: 'over', text: 'Król uznaje niepodległość. Port Nadziei jest wolny!' }); log(g, 'Niepodległość wywalczona!'); }
}
export function declare(g: Game): string | null {
  if (g.war) return 'Wojna już trwa'; if (g.sol < 50) return 'Potrzeba 50% zwolenników niepodległości';
  g.war = { waves: 4, next: g.turn + 2, lost: 0 }; g.raid = null; g.demand = null; g.tax = 0;
  for (const s of g.ships) if (s.where !== 'port' && s.where !== 'map') { s.where = 'port'; [s.x, s.y] = g.cols[s.col].port; s.eta = 0; s.arrived = true; }
  log(g, 'Ogłoszono Deklarację Niepodległości!'); return null;
}
export const fatherCost = (g: Game) => 40 + g.fathers.length * 35;
export function chooseFather(g: Game, f: FatherId): string | null {
  if (!g.offer.includes(f)) return 'Kongres nie rozważa tej kandydatury'; g.bells = Math.max(0, g.bells - fatherCost(g)); g.fathers.push(f); g.offer = [];
  if (f === 'fugger') g.boycott = []; if (f === 'casas') g.villages.forEach((v) => (v.mood = Math.max(v.mood, 65))); if (f === 'penn') g.pool = g.pool.map(() => recruit(g));
  log(g, `${FATHER[f].name} dołącza do Kongresu.`); return null;
}

// ------------------------------------------------------------------ koniec roku
/** Rok w jednej kolonii: produkcja, budowa, magazyn, nauka. */
function colonyYear(g: Game, ev: Ev[]): Flow {
  // 1. produkcja
  const f = flow(g); for (const k of GOODS) g.goods[k] += f.d[k]; g.hammers += f.hammers;
  if (g.goods.food < 0) {
    const friend = g.villages.find((v) => v.mood > 60 && v.met && nearCol(g, v, { port: g.port }, 14)); g.goods.food = 0;
    if (friend && rnd(g) < 0.6) { g.goods.food = 30; ev.push({ kind: 'good', text: `Głód! ${friend.name} dzieli się kukurydzą.` }); } else { const p = folk(g).reverse().find((q) => q.job.t !== 'unit'); if (p && folk(g).length > (g.cur ? 1 : 3)) { g.people = g.people.filter((q) => q !== p); ev.push({ kind: 'bad', text: `Głód! ${p.name} opuszcza kolonię.` }); log(g, 'Głód w kolonii.'); } else ev.push({ kind: 'bad', text: 'Głód! Skieruj ludzi do upraw.' }); }
  } else if (g.goods.food >= FOOD_FOR_CHILD) { g.goods.food -= FOOD_FOR_CHILD; person(g, null); ev.push({ kind: 'good', text: 'Zapasy żywności przyciągnęły nowego osadnika.' }); }
  // 2. budowa
  const l = g.build && nextLevel(g, g.build);
  if (g.build && l && g.hammers >= l.h && g.goods.tools >= l.t) {
    g.hammers -= l.h; g.goods.tools -= l.t; g.levels[g.build]++; g.stats.built++; ev.push({ kind: 'built', text: `Ukończono: ${l.name}.` }); log(g, `Ukończono: ${l.name}.`);
    g.build = null; for (const b of ['docks', 'church', 'warehouse', 'press', 'armory', 'school', 'fort'] as BuildingId[]) if (!canBuild(g, b)) { g.build = b; break; }
  } else if (l && g.hammers >= l.h) ev.push({ kind: 'info', text: `${l.name} czeka na narzędzia (${l.t}).` });
  // 3. urząd celny i pojemność magazynu
  for (const k of GOODS) {
    if (g.levels.customs && g.export[k] && g.goods[k] > 50 && !g.boycott.includes(k)) { const n = g.goods[k] - 50, net = Math.round(n * g.price[k] * (1 - g.tax / 100)); g.goods[k] = 50; g.gold += net; g.stats.traded += net; moveMarket(g, k, n); }
    const cap = capacity(g, k); if (g.goods[k] > cap) { ev.push({ kind: 'info', text: `${GOOD[k].name}: ${g.goods[k] - cap} zmarnowało się, magazyn pełny.` }); g.goods[k] = cap; }
  }
  // 4. nauka
  for (const p of folk(g)) { if (p.job.t === 'field') { p.work++; const s = isSea(tileOf(g, p.job.i)) ? 'fisher' : FIELD_SKILL[p.job.good]!; if (!p.skill && p.klass === 'free' && p.work > 12 && rnd(g) < 0.12) { p.skill = s; ev.push({ kind: 'good', text: `${p.name} zdobywa fach: ${SKILL[s].name}.` }); } } }
  for (const t of workersIn(g, 'school')) {
    t.study += g.levels.school; if (t.study < 6) continue; t.study = 0;
    const p = folk(g).find((q) => !q.skill && q.klass !== 'convert' && q.job.t !== 'unit'); if (!p) continue;
    if (p.klass === 'criminal') p.klass = 'servant'; else if (p.klass === 'servant') p.klass = 'free'; else p.skill = t.skill;
    ev.push({ kind: 'good', text: `Szkoła: ${p.name} to teraz ${personTitle(p).toLowerCase()}.` });
  }
  return f;
}
export function endTurn(g: Game): Ev[] {
  const ev: Ev[] = []; if (g.over) return ev;
  if (g.raid?.arrived) return [{ kind: 'raid', text: 'Wróg stoi w zatoce! Biegnij do fortu.' }];
  const home = g.cur; let bells = 0, crosses = 0;
  for (const c of g.cols) { use(g, c.id); const n = ev.length, f = colonyYear(g, ev); bells += f.bells; crosses += f.crosses; g.gold += [0, 2, 5][g.localTax] * colonists(g).length; if (g.cols.length > 1) for (let i = n; i < ev.length; i++) ev[i].text = `${c.name}: ${ev[i].text}`; }
  use(g, home);
  // 5. złoto, wolność, Kongres
  g.bells += bells; g.solPts = g.solPts * [0.985, 0.975, 0.95][g.localTax] + bells * [1.2, 1, 0.9][g.level]; const before = g.sol; g.sol = Math.min(100, Math.round(100 * g.solPts / (g.people.length * 30 + 40)));
  if (before < 50 && g.sol >= 50) ev.push({ kind: 'good', text: 'Połowa kolonii pragnie wolności! Możesz ogłosić niepodległość.' });
  if (g.bells >= fatherCost(g) && !g.offer.length && g.fathers.length < FATHERS.length) { const free = FATHERS.filter((x) => !g.fathers.includes(x)); while (g.offer.length < 3 && free.length) g.offer.push(free.splice(Math.floor(rnd(g) * free.length), 1)[0]); ev.push({ kind: 'father', text: 'Kongres wybiera ojca założyciela.' }); }
  g.crosses += crosses; const need = (12 + g.immigrants * 6) * (g.nation === 'england' ? 0.67 : 1);
  if (g.crosses >= need && !g.war) { g.crosses -= need; g.immigrants++; const i = ri(g, 0, 2); g.docks.push(g.pool[i]); g.pool[i] = recruit(g); ev.push({ kind: 'info', text: `W Europie czeka: ${personTitle(g.docks[g.docks.length - 1]).toLowerCase()}. Wyślij statek.` }); }
  // 6. czas i ceny
  g.turn++; g.year++;
  for (const k of GOODS) { g.vol[k] *= 0.9; if (rnd(g) < 0.1) { const up = g.price[k] < GOOD[k].bid ? 1 : g.price[k] > GOOD[k].bid ? -1 : pick(g, [1, -1]); g.price[k] = Math.max(GOOD[k].min, Math.min(GOOD[k].max, g.price[k] + up)); } }
  // 7. statki
  for (const s of g.ships) {
    if (s.where === 'port') use(g, s.col); if (s.arrived) { unload(g, s); ev.push({ kind: 'info', text: `${s.name}: ładunek przeniesiono do magazynu.` }); }
    if (s.where === 'port' && s.auto && !s.people.length && !g.war && !g.raid) { loadExports(g, s.id); if (bagSum(s.cargo) >= 40 || g.docks.length) { s.where = 'toEurope'; s.eta = 1; continue; } }
    if (s.where === 'toEurope') { if (--s.eta <= 0) { if (s.auto || bagSum(s.orders.buy) || s.orders.recruits.length || s.orders.train) inEurope(g, s); else { s.where = 'europe'; s.report = []; ev.push({ kind: 'ship', text: `${s.name} czeka w porcie w Europie. Popłyń tam, by handlować.` }); } } } else if (s.where === 'fromEurope') { if (--s.eta <= 0) { s.where = 'port'; [s.x, s.y] = g.cols[s.col].port; s.arrived = true; ev.push({ kind: 'ship', text: `${SHIP[s.type].name} „${s.name}” wpływa do portu${g.cols.length > 1 ? ' ' + g.cols[s.col].name : ''}!` }); } }
    s.mp = shipMoves(g, s.type) * SEA_PACE; if (s.dest) sail(g, s, ev);
    if (s.where === 'map' && g.raid && !SHIP[s.type].guns && Math.hypot(g.raid.x - s.x, g.raid.y - s.y) < 2 && rnd(g) < 0.4) seaFight(g, s, ev);
  }
  use(g, home);
  // 8. oddziały i wozy
  for (const p of [...g.people]) if (p.job.t === 'unit') { p.mp = landMoves(p); if (p.dest) walk(g, p, ev); }
  for (const w of g.wagons) { w.mp = ROLE.wagon.moves * LAND_PACE; if (w.dest) roll(g, w, ev); }
  rivalsYear(g, ev);
  // 9. sąsiedzi
  for (const v of g.villages) if (g.cols.some((c) => nearCol(g, v, c, 14))) mood(g, v.id, has(g, 'casas') ? 0.3 : g.people.length > 10 ? -0.8 : -0.3);
  nativesYear(g, ev);
  // wysłannik czeka 2-3 lata, żeby zdążyć zejść do namiotu
  if (g.deal && g.turn >= g.nextEnvoy - 1) { const n = g.villages[g.deal.village].name; refuseDeal(g); ev.push({ kind: 'info', text: `Wysłannik osady ${n} nie doczekał się rozmowy i odszedł.` }); }
  if (!g.deal && g.turn >= g.nextEnvoy) { g.deal = makeDeal(g); g.nextEnvoy = g.turn + ri(g, 3, 5); if (g.deal) ev.push({ kind: 'envoy', text: `Wysłannik osady ${g.villages[g.deal.village].name} czeka w namiocie.` }); }
  // 10. król
  if (!g.war && g.turn >= g.nextTax && g.stats.traded > 0) {
    g.nextTax = g.turn + ri(g, 8, 12); let rate = ri(g, 1 + g.level, 5 + g.level); if (has(g, 'franklin')) rate = Math.ceil(rate / 2);
    const good = GOODS.filter((k) => !g.boycott.includes(k) && k !== 'food').reduce((a, b) => (g.goods[b] * g.price[b] > g.goods[a] * g.price[a] ? b : a)); g.demand = { rate, good }; ev.push({ kind: 'tax', text: `${NATION[g.nation].king} żąda wyższego podatku.` });
  }
  // 11. najazdy i wojna
  if (g.raid && !g.raid.arrived) advanceRaid(g, ev);
  else if (!g.raid && g.war && g.turn >= g.war.next) spawnRaid(g, 'royal', 6 - g.war.waves, 2 + g.level + (4 - g.war.waves), ev);
  else if (!g.raid && !g.war && g.turn >= g.nextRaid) spawnRaid(g, 'pirates', Math.max(1, Math.min(4, 1 + Math.floor(g.turn / 16) + g.level - 1)), 1 + g.level + Math.floor(g.turn / 25), ev);
  if (!g.war && (yearsLeft(g) === 40 || yearsLeft(g) === 20)) { const s = `Do końca kadencji ${yearsLeft(g)} lat. Niepodległość wymaga 50% zwolenników i mocnego portu.`; log(g, s); ev.push({ kind: 'father', text: s }); }
  if (g.turn > LAST_TURN && !g.war && !g.over) { g.over = 'retired'; ev.push({ kind: 'over', text: 'Kadencja gubernatora dobiegła końca.' }); }
  return ev;
}
function spawnRaid(g: Game, kind: 'pirates' | 'royal', ships: number, troops: number, ev: Ev[]) {
  // częściej celem jest największa kolonia; wróg pojawia się kilka lat drogi od niej
  const big = g.cols.reduce((a, b) => (folk(g, b.id).length > folk(g, a.id).length ? b : a)), c = rnd(g) < 0.65 ? big : pick(g, g.cols), way = toLane(g.tiles, c.port) ?? [], [x, y] = way[Math.min(way.length - 1, 20)] ?? c.port;
  g.raid = { kind, ships, troops, x, y, arrived: false, col: c.id }; const to = g.cols.length > 1 ? ` Cel: ${c.name}.` : '';
  const t = kind === 'royal' ? `Flota królewska na horyzoncie: ${ships} okręty.${to}` : `Piraci na horyzoncie! Okręty: ${ships}.${to}`; ev.push({ kind: 'raid', text: t }); log(g, t);
}
function advanceRaid(g: Game, ev: Ev[]) {
  // droga liczona raz na turę: na dużej mapie szukanie jej przy każdym kroku przycinałoby gogle
  const r = g.raid!, c = g.cols[r.col], path = findPath(g.tiles, [r.x, r.y], c.port, true, () => 1, ports(g));
  if (!path || path.length <= 1) r.arrived = true; else { const k = Math.min(9, path.length - 1); [r.x, r.y] = path[k - 1]; if (path.length - k <= 1) r.arrived = true; }
  if (r.arrived) use(g, c.id); // gubernator staje na murach zaatakowanej kolonii
  ev.push({ kind: 'raid', text: r.arrived ? (g.cols.length > 1 ? `Wróg w zatoce: ${c.name}! Do dział!` : 'Wróg wpłynął do zatoki! Do dział!') : 'Wrogie żagle są coraz bliżej.' });
}
export function score(g: Game) { const s = g.people.reduce((n, p) => n + (p.skill ? 4 : 2), 0) + Math.floor(g.gold / 200) + g.fathers.length * 5 + Math.floor(g.sol / 2) + g.stats.battles * 5 + (g.cols.length - 1) * 15; return g.over === 'won' ? s * 2 + Math.max(0, LAST_TURN - g.turn) * 2 : s; }

// ------------------------------------------------------------------ cele samouczka
export interface Goal { text: string; /** Jak to zrobić, krok po kroku. */ how: string; /** Miejsce, do którego prowadzi przycisk. */ where: 'map' | 'colony' | 'build' | 'congress' | 'pier' | 'tent' | 'fort'; done: (g: Game) => boolean }
export const GOALS: Goal[] = [
  { text: 'Daj pracę wolnemu osadnikowi', how: 'Na stole kolonii złap ludzika i przeciągnij na pole lub do warsztatu. Zacznij od żywności i drewna.', where: 'colony', done: (g) => g.stats.moved > 0 },
  { text: 'Odkryj nieznany ląd', how: 'Na stole mapy złap zwiadowcę i przeciągnij go w jasne pola. Ruiny dają złoto.', where: 'map', done: (g) => g.stats.explored > 0 },
  { text: 'Wyślij pierwszy ładunek', how: 'Na molo załaduj towar i naciśnij „Wyślij do Europy”. Po roku statek czeka w porcie w Europie: popłyń tam i sprzedaj.', where: 'pier', done: (g) => g.stats.manifests > 0 },
  { text: 'Zakończ rok', how: 'Uderz w dzwonek przy stole mapy. Wtedy ludzie zbierają plony, a statki płyną do Europy i dalej.', where: 'map', done: (g) => g.turn > 1 },
  { text: 'Dobij targu z wysłannikiem', how: 'Co kilka lat do namiotu przychodzi wysłannik osady. Targuj się lub przyjmij ofertę.', where: 'tent', done: (g) => g.stats.deals > 0 },
  { text: 'Odeprzyj pierwszy najazd', how: 'Gdy wróg wpłynie do zatoki: proch, kula, stempel, potem celuj i przyłóż lont.', where: 'fort', done: (g) => g.stats.battles > 0 },
  { text: 'Ukończ budynek', how: 'Na tablicy Budowa wybierz budynek. Cieśla zrobi młotki z drewna.', where: 'build', done: (g) => g.stats.built > 0 },
  { text: 'Załóż drugą kolonię', how: 'Postaw osadnika w bramie, na mapie wyślij go na wybrzeże i naciśnij „Załóż kolonię tutaj” przed stołem.', where: 'colony', done: (g) => g.cols.length > 1 },
  { text: 'Zdobądź ojca założyciela', how: 'Postaw ludzi w ratuszu. Ich dzwony przyciągną ojca, którego potem wybierzesz w Kongresie.', where: 'colony', done: (g) => g.fathers.length > 0 },
  { text: 'Zbierz 50% zwolenników niepodległości', how: 'Więcej ludzi w ratuszu i Drukarnia. Odrzucone podatki też pomagają.', where: 'colony', done: (g) => g.sol >= 50 },
  { text: 'Ogłoś niepodległość', how: 'W Kongresie podpisz Deklarację. Przedtem wzmocnij fort i kup działa na giełdzie, bo wojny nie da się cofnąć.', where: 'congress', done: (g) => !!g.war },
  { text: 'Pokonaj cztery fale floty królewskiej', how: 'Broń portu z fortu. Trzy przegrane fale kończą wojnę.', where: 'fort', done: (g) => g.over === 'won' },
];
/** Ile brakuje do niepodległości: pierwszy warunek jest konieczny, pozostałe to przygotowanie do wojny. */
export const readiness = (g: Game): [name: string, have: number, need: number][] => [['Zwolennicy %', g.sol, 50], ['Fort, poziom', g.levels.fort, 2], ['Działa', g.artillery, 4]];
export const yearsLeft = (g: Game) => Math.max(0, LAST_TURN - g.turn + 1);
export const currentGoal = (g: Game) => GOALS.find((q) => !q.done(g)) ?? null;

// ------------------------------------------------------------------ zapis
const TT = ['lane', 'ocean', 'plains', 'grass', 'prairie', 'savanna', 'marsh', 'hills', 'mountains', 'tundra', 'desert'] as const, FL = ['forest', 'seen', 'plow', 'road', 'rumor', 'bonus'] as const;
/** Pola mapy jako tekst: po dwa znaki na pole. */
const packTiles = (ts: Tile[]) => ts.map((t) => { const n = TT.indexOf(t.t) * 64 + FL.reduce((a, k, i) => a + (t[k] ? 1 << i : 0), 0); return String.fromCharCode(48 + (n >> 5), 48 + (n & 31)); }).join('');
const unpackTiles = (s: string): Tile[] => Array.from({ length: s.length / 2 }, (_, i) => { const n = (s.charCodeAt(i * 2) - 48) * 32 + s.charCodeAt(i * 2 + 1) - 48; return { t: TT[n >> 6], ...Object.fromEntries(FL.map((k, b) => [k, !!(n & (1 << b))])) } as unknown as Tile; });
export function encode(g: Game) { store(g); return JSON.stringify({ ...g, tiles: packTiles(g.tiles), huts: g.tiles.flatMap((t, i) => (t.hut ? [i] : [])) }); }
export function decode(s: string | null): Game | null {
  if (!s) return null;
  try {
    const o = JSON.parse(s); if (o.v === 1) return migrate(o); if (o.v === 2) upscale(o); if (o.v !== SAVE_VERSION || typeof o.tiles !== 'string' || o.tiles.length !== MAP_W * MAP_H * 2 || !o.people || !o.cols?.[o.cur]) return null;
    const g = { ...o, tiles: unpackTiles(o.tiles), region: o.region ?? 'america', level: o.level ?? 1 } as Game; for (const i of o.huts ?? []) g.tiles[i].hut = true; delete (g as { huts?: number[] }).huts; relink(g); if (g.region === 'random') setWorld(g.seed); if (!g.rivals) { g.others = []; makeRivals(g); } g.braves ??= []; return g;
  } catch { return null; }
}
/** Zapis z mapy 64x50: każde pole staje się kwadratem 2x2, a otoczenie portów zostaje bez zmian, żeby praca na polach (numer w RING) się nie zmieniła. */
function upscale(o: any) {
  if (o.tiles.length !== 64 * 50 * 2) return;
  const old = o.tiles as string, cell = (x: number, y: number) => old.slice((y * 64 + x) * 2, (y * 64 + x) * 2 + 2), next: string[] = [];
  // ruiny (bit 16) zostają tylko w jednym z czterech pól, żeby nie było ich cztery razy więcej
  const bare = (c: string) => c[0] + String.fromCharCode(48 + ((c.charCodeAt(1) - 48) & ~16));
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) next.push((x | y) & 1 ? bare(cell(x >> 1, y >> 1)) : cell(x >> 1, y >> 1));
  const ports: [number, number][] = o.cols.map((c: Colony) => [...c.port]);
  for (const [px, py] of ports) for (const [dx, dy] of RING) if (inside(2 * px + dx, 2 * py + dy)) next[at(2 * px + dx, 2 * py + dy)] = cell(px + dx, py + dy);
  const people: Person[] = [...o.people, ...o.ships.flatMap((s: Ship) => s.people)];
  const twice = (q: [number, number] | null) => { if (q) { q[0] *= 2; q[1] *= 2; } };
  for (const c of o.cols) twice(c.port); twice(o.port); if (o.raid) { o.raid.x *= 2; o.raid.y *= 2; }
  for (const q of [...people, ...o.ships, ...o.wagons, ...o.villages]) { q.x *= 2; q.y *= 2; twice(q.dest); twice(q.land); }
  o.tiles = next.join(''); o.v = SAVE_VERSION;
}
/** Zapis sprzed mapy kontynentu: dorobek kolonii zostaje, port trafia na nową mapę. */
function migrate(o: any): Game {
  const g = newGame(o.seed, o.nation), c = g.cols[0], [x, y] = g.port;
  for (const k of ['year', 'turn', 'gold', 'price', 'vol', 'tax', 'localTax', 'boycott', 'demand', 'nextTax', 'crosses', 'immigrants', 'docks', 'pool', 'bells', 'sol', 'solPts', 'fathers', 'offer', 'nextRaid', 'war', 'over', 'log', 'stats', 'nextId', 'rng'] as const) (g as any)[k] = o[k];
  Object.assign(c, { goods: o.goods, levels: o.levels, export: o.export, hammers: o.hammers, build: o.build, artillery: o.artillery }); relink(g); g.nextEnvoy = g.turn + 1;
  g.people = o.people.map((p: Person) => ({ ...p, x, y, dest: null, col: 0 }));
  g.ships = o.ships.map((q: Ship) => ({ ...q, x, y, dest: null, land: null, col: 0, where: q.where === 'map' ? 'port' : q.where, people: q.people.map((p) => ({ ...p, col: 0 })) }));
  g.wagons = o.wagons.map((w: Wagon) => ({ ...w, x, y, dest: null, col: 0 }));
  o.villages.forEach((v: { mood: number; met: boolean; taught: boolean }, i: number) => Object.assign(g.villages[i], { mood: v.mood, met: v.met, taught: v.taught }));
  for (const p of g.people) if (p.job.t === 'field' && !fieldYield(g, p.job.i, p.job.good, p.skill)) { const good = bestGood(g, p.job.i, p.skill); p.job = good ? { t: 'field', i: p.job.i, good } : { t: 'idle' }; }
  g.raid = null; log(g, 'Kartografowie skończyli mapę całego kontynentu.'); return g;
}
