/** Ludy tubylcze na mapie: po jednym wysłanym z każdej pobliskiej osady. Osad atakować nie można. */
import { GOOD, GOODS, type Good } from './data';
import { at, findPath, inside, isSea, RING } from './map';
import { log, rnd, use } from './rules';
import type { Brave, Ev, Game, Person, Village } from './state';

/** Osady bliżej niż tyle pól od którejś kolonii mają kogoś w drodze. */
const NEAR = 20;
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const nearest = (g: Game, q: { x: number; y: number }) => g.cols.map((c) => ({ c, d: far(q, { x: c.port[0], y: c.port[1] }) })).sort((a, b) => a.d - b.d)[0];
export const braveAt = (g: Game, x: number, y: number) => g.braves.find((b) => b.x === x && b.y === y);
export function spawnBraves(g: Game): void {
  for (const v of g.villages) if (!g.braves.some((b) => b.v === v.id) && nearest(g, v).d <= NEAR) g.braves.push({ v: v.id, x: v.x, y: v.y, going: false });
}
export function nativesYear(g: Game, ev: Ev[]): void {
  spawnBraves(g);
  for (const b of g.braves) {
    const v = g.villages[b.v], { c, d } = nearest(g, v), [cx, cy] = c.port;
    if (!b.going && d <= NEAR && (g.turn + v.id * 3) % (v.mood < 25 ? 4 : 8) === 0) b.going = true;
    if (b.going) {
      const path = findPath(g.tiles, [b.x, b.y], [cx, cy], false, () => 1);
      if (!path) b.going = false; else if (path.length > 3) [b.x, b.y] = path[2]; else { arrive(g, v, c.id, ev); b.going = false; b.x = v.x; b.y = v.y; }
      continue;
    }
    // bez celu krąży po okolicy swojej osady; dalej niż 4 pola wraca
    if (far(b, v) > 4) { b.x = v.x; b.y = v.y; continue; }
    const steps = RING.map(([dx, dy]) => [b.x + dx, b.y + dy]).filter(([x, y]) => inside(x, y) && !isSea(g.tiles[at(x, y)]) && g.tiles[at(x, y)].t !== 'mountains' && far({ x, y }, v) <= 4);
    if (steps.length) [b.x, b.y] = steps[Math.floor(rnd(g) * steps.length)];
  }
}
function arrive(g: Game, v: Village, col: number, ev: Ev[]) {
  const home = g.cur; use(g, col); let s = '', kind: Ev['kind'] = 'info';
  if (v.mood >= 60) { const n = 20 + Math.floor(rnd(g) * 3) * 10; g.goods[v.gives] += n; v.met = true; kind = 'good'; s = `${v.tribe} z osady ${v.name} przynosi dary: ${GOOD[v.gives].name.toLowerCase()} ${n}.`; }
  else if (v.mood < 25) {
    const k = GOODS.reduce((a: Good, q) => (g.goods[q] > g.goods[a] ? q : a)), n = Math.min(60, Math.floor(g.goods[k] / 2)); g.goods[k] -= n; v.mood = Math.min(100, v.mood + 12); kind = 'bad'; s = `${v.tribe} zabiera z magazynu ${GOOD[k].name.toLowerCase()}: ${n}.`;
  } else { v.mood = Math.min(100, v.mood + 2); v.met = true; s = `${v.tribe} z osady ${v.name} odwiedza ${g.name}.`; }
  use(g, home); ev.push({ kind, text: s }); log(g, s);
}
/** Twój oddział spotyka ich w polu. */
export function meetBrave(g: Game, p: Person, b: Brave, ev: Ev[]) {
  const v = g.villages[b.v], armed = p.role === 'soldier' || p.role === 'dragoon';
  v.mood = Math.max(0, Math.min(100, v.mood + (armed ? -4 : v.met ? 2 : 6))); v.met = true;
  const s = armed ? `${v.tribe}: zbrojni budzą niepokój.` : `${v.tribe} z osady ${v.name} pozdrawia. Potrzebują: ${v.wants.map((k) => GOOD[k].name.toLowerCase()).join(', ')}.`;
  ev.push({ kind: 'info', text: s }); log(g, s);
}
