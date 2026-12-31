/** Rywalizujące mocarstwa: ich miasta, wojska, wojna i pokój. */
import { GOOD, GOODS, NATION, ROLE, TOWNS, type Nation } from './data';
import { at, findPath, isSea, landings } from './map';
import { defence, log, rnd, use } from './rules';
import type { Ev, Game, Other, Person, RivalTown } from './state';

export const PEACE_PRICE = 200;
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const mine = (g: Game) => g.cols.map((c) => ({ x: c.port[0], y: c.port[1], c }));
export const rivalTownAt = (g: Game, x: number, y: number) => g.rivals.flatMap((r, i) => r.towns.map((t) => ({ t, r, i }))).find((q) => q.t.x === x && q.t.y === y);

/** Wolne wybrzeże: co najmniej `gap` pól od wszystkich miast i osad nie wchodzi w grę. */
function site(g: Game, roll: number, gap: number, near?: RivalTown): [number, number] | null {
  const taken = [...mine(g), ...g.rivals.flatMap((r) => r.towns)];
  const free = landings(g.region).filter(([x, y]) => { const t = g.tiles[at(x, y)], q = { x, y }; return !isSea(t) && t.t !== 'mountains' && taken.every((o) => far(o, q) >= gap) && (!near || far(near, q) <= 16) && !g.villages.some((v) => v.x === x && v.y === y); });
  return free.length ? free[Math.floor(roll * free.length)] : null;
}
/** Trzy państwa inne niż gracz, po jednym mieście z dala od jego portu. Los z ziarna mapy, bez ruszania g.rng. */
export function makeRivals(g: Game): void {
  let s = g.seed >>> 0; const roll = () => ((s = (Math.imul(s ^ 0x6d2b79f5, 0x2c1b3c6d) + 0x297a2d39) >>> 0) / 4294967296);
  const rest = (Object.keys(NATION) as Nation[]).filter((n) => n !== g.nation); g.rivals = [];
  while (g.rivals.length < 3 && rest.length) {
    const nation = rest.splice(Math.floor(roll() * rest.length), 1)[0], p = site(g, roll(), 22) ?? site(g, roll(), 10); if (!p) break;
    g.rivals.push({ nation, war: false, towns: [{ name: TOWNS[nation][0], x: p[0], y: p[1], size: 2 }] });
  }
}
function declare(g: Game, i: number, ev: Ev[], why: string) {
  const r = g.rivals[i]; if (r.war) return; r.war = true; const s = `${NATION[r.nation].name} wypowiada wojnę: ${why}`; ev.push({ kind: 'bad', text: s }); log(g, s);
}
/** Oddział wszedł na pole obcego miasta albo wojska. Zwraca true, gdy marsz się kończy. */
export function meetRival(g: Game, p: Person, x: number, y: number, ev: Ev[]): boolean {
  const army = g.others.find((o) => o.x === x && o.y === y), town = rivalTownAt(g, x, y); if (!army && !town) return false;
  // p.dest znika, gdy to pole było celem rozkazu; przechodząc obok nikt nie walczy ani nie płaci
  if (p.dest) return false;
  const i = town?.i ?? army!.side, r = g.rivals[i], name = NATION[r.nation].name, str = ROLE[p.role].str * (p.skill === 'soldier' ? 1.5 : 1);
  if (p.role === 'soldier' || p.role === 'dragoon') {
    declare(g, i, ev, 'zaatakowałeś ich ludzi.');
    const enemy = town ? 1 + town.t.size * 0.5 : 2, won = rnd(g) < str / (str + enemy); let s: string;
    if (!won) { p.role = 'settler'; p.dest = null; [p.x, p.y] = g.cols[p.col].port; s = `${p.name} przegrywa i wraca bez broni.`; }
    else if (army) { g.others = g.others.filter((o) => o !== army); g.stats.battles++; s = `${p.name} rozbija oddział (${name}).`; }
    else { const t = town!.t; t.size--; const loot = 100 + Math.floor(rnd(g) * 100); g.gold += loot; g.stats.battles++; if (t.size <= 0) { r.towns = r.towns.filter((q) => q !== t); s = `${t.name} zdobyte! Łup: ${loot} dukatów.`; if (!r.towns.length) { r.war = false; g.others = g.others.filter((o) => o.side !== i); s += ` ${name} wycofuje się z tych ziem.`; } } else s = `Szturm na ${t.name} udany. Łup: ${loot} dukatów.`; }
    ev.push({ kind: won ? 'good' : 'bad', text: s }); log(g, s); return true;
  }
  let s: string;
  if (r.war && town && g.gold >= PEACE_PRICE) { g.gold -= PEACE_PRICE; r.war = false; g.others = g.others.filter((o) => o.side !== i); s = `Pokój: ${name}. Kosztował ${PEACE_PRICE} dukatów.`; }
  else if (r.war) s = `${name}: trwa wojna. Pokój kosztuje ${PEACE_PRICE} dukatów.`;
  else if (town && !town.t.met) { town.t.met = true; const n = 40 + Math.floor(rnd(g) * 60); g.gold += n; s = `${town.t.name} (${name}): wymiana przynosi ${n} dukatów.`; }
  else s = town ? `${town.t.name} (${name}): kupcy witają cię uprzejmie.` : `Patrol (${name}) przygląda się twoim ludziom.`;
  ev.push({ kind: 'info', text: s }); log(g, s); return true;
}
/** Rok mocarstw: rozrost, nowe miasta, spory i marsz wojsk. */
export function rivalsYear(g: Game, ev: Ev[]): void {
  g.rivals.forEach((r, i) => {
    if (!r.towns.length) return;
    if (g.turn % 6 === 0) for (const t of r.towns) t.size = Math.min(8, t.size + 1);
    if (g.turn % 18 === 0 && r.towns.length < 3) { const p = site(g, rnd(g), 6, r.towns[0]); if (p) { r.towns.push({ name: TOWNS[r.nation].find((n) => r.towns.every((t) => t.name !== n))!, x: p[0], y: p[1], size: 1 }); const s = `${NATION[r.nation].name} zakłada miasto ${r.towns[r.towns.length - 1].name}.`; ev.push({ kind: 'info', text: s }); log(g, s); } }
    // spór: im bliżej sąsiad i wyższy poziom, tym częściej
    const close = r.towns.some((t) => mine(g).some((c) => far(t, c) <= 30));
    if (!r.war && !g.war && g.turn > 20 && close && rnd(g) < [0.01, 0.025, 0.04][g.level]) declare(g, i, ev, 'spór o ziemię.');
    if (r.war && !g.others.some((o) => o.side === i) && g.turn % 4 === 0) { const t = r.towns[Math.floor(rnd(g) * r.towns.length)]; g.others.push({ side: i, x: t.x, y: t.y }); }
  });
  for (const o of [...g.others]) march(g, o, ev);
}
function march(g: Game, o: Other, ev: Ev[]) {
  const r = g.rivals[o.side], target = mine(g).sort((a, b) => far(a, o) - far(b, o))[0], path = findPath(g.tiles, [o.x, o.y], [target.x, target.y], false, () => 1);
  // bez drogi lądem (inna wyspa) wyprawa zawraca
  if (!path) { g.others = g.others.filter((q) => q !== o); return; }
  if (path.length > 3) { [o.x, o.y] = path[2]; return; }
  g.others = g.others.filter((q) => q !== o);
  const home = g.cur; use(g, target.c.id); const attack = 2 + Math.max(0, ...r.towns.map((t) => t.size)), won = defence(g) * (0.8 + rnd(g) * 0.4) >= attack; let s: string;
  if (won) { g.stats.battles++; s = `${target.c.name} odpiera atak (${NATION[r.nation].name}).`; }
  else { const k = GOODS.reduce((a, b) => (g.goods[b] > g.goods[a] ? b : a)), n = Math.floor(g.goods[k] / 2), gold = Math.floor(g.gold / 5); g.goods[k] -= n; g.gold -= gold; r.war = false; s = `${target.c.name} splądrowane: ${GOOD[k].name.toLowerCase()} ${n} i ${gold} dukatów. ${NATION[r.nation].name} zawiera pokój.`; }
  use(g, home); ev.push({ kind: won ? 'good' : 'bad', text: s }); log(g, s);
}
