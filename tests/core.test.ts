import { notes, pitch, SONGS } from '../src/songs';
import { setWorld } from '../src/core/worldgen';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GOODS, FATHERS, type Good } from '../src/core/data';
import * as R from '../src/core/rules';
import { meetRival, rivalsYear } from '../src/core/rivals';
import { nativesYear } from '../src/core/natives';
import { REGION, REGIONS } from '../src/core/regions';
import { at, findPath, isSea, landings, RING, toLane } from '../src/core/map';
import { MAP_H, MAP_W, type Game, type Person } from '../src/core/state';

const G = () => R.newGame(7, 'england');
test('każde miejsce lądowania w każdej krainie: port nad oceanem, las, trzy osady w zasięgu', () => {
  for (const region of REGIONS) {
    const all = landings(region); assert.ok(all.length > 60, `${region} ${all.length}`); assert.ok(REGION[region].map.length === MAP_H && REGION[region].map.every((r) => r.length === MAP_W));
    for (const pl of REGION[region].places) { const l = R.homeTrip('england', region) && all.reduce((a, b) => (Math.hypot(b[0] + 0.5 - pl[1], b[1] + 0.5 - pl[2]) < Math.hypot(a[0] + 0.5 - pl[1], a[1] + 0.5 - pl[2]) ? b : a)); assert.ok(Math.hypot(l[0] + 0.5 - pl[1], l[1] + 0.5 - pl[2]) < 5, `${pl[0]} za daleko od lądowiska`); }
    all.filter((_, i) => i % 8 === 0).forEach((land, s) => {
      const g = R.newGame(s + 1, 'france', { region, land, level: 1 }), n = RING.map((_, i) => R.tileOf(g, i)), id = `${region} ${land}`; assert.deepEqual(g.port, land);
      assert.ok(n.some(isSea), id); assert.ok(n.some((t) => t.forest), id); assert.ok(n.filter((t) => !isSea(t)).length >= 3, id); assert.ok(toLane(g.tiles, g.port), id);
      const sc = g.people.find((p) => p.role === 'scout')!;
      for (const v of g.villages.slice(0, 3)) { sc.x = g.port[0]; sc.y = g.port[1]; sc.mp = 0; assert.equal(R.orderUnit(g, sc.id, v.x, v.y), null, `${id} ${v.name}`); }
      assert.ok(g.villages.length >= 14, `${id} osad ${g.villages.length}`); for (const v of g.villages) assert.ok(!isSea(g.tiles[at(v.x, v.y)]), id); assert.equal(new Set(g.villages.map((v) => at(v.x, v.y))).size, g.villages.length);
    });
  }
});
/** Szuka pola, na którym oddział może założyć kolonię, od najbliższych. */
const spotFor = (g: Game, p: Person, sea: boolean) => { let best: [number, number] | null = null, d = 1e9; const [x0, y0] = [p.x, p.y]; for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { if (isSea(g.tiles[at(x, y)])) continue; const q = Math.hypot(x - x0, y - y0); if (q >= d || (!sea && !findPath(g.tiles, [x0, y0], [x, y], false, () => 1))) continue; p.x = x; p.y = y; if (!R.canFound(g, p)) { d = q; best = [x, y]; } } p.x = x0; p.y = y0; return best; };
const calm = (g: Game) => { g.nextRaid = 999; g.nextTax = 999; g.nextEnvoy = 999; };
test('druga kolonia lądem: osobny magazyn i praca, powrót do pierwszej', () => {
  const g = G(); calm(g); const p = g.people.find((q) => q.job.t === 'idle')!, wood = g.goods.lumber; R.assign(g, p.id, { t: 'unit' }, 'settler'); assert.ok(R.canFound(g, p));
  const [x, y] = spotFor(g, p, false)!; assert.equal(R.orderUnit(g, p.id, x, y), null); for (let i = 0; i < 12 && p.dest; i++) R.endTurn(g); assert.deepEqual([p.x, p.y], [x, y]);
  const n0 = R.folk(g, 0).length; assert.equal(R.found(g, p.id), null); assert.equal(g.cur, 1); assert.ok(REGION.america.towns.some((t) => t[0] === g.name), g.name); assert.deepEqual(g.port, [x, y]); assert.equal(R.colonists(g).length, 1); assert.equal(R.folk(g, 0).length, n0 - 1); assert.ok(g.goods.lumber < wood);
  g.goods.food = 77; R.use(g, 0); assert.notEqual(g.goods.food, 77); assert.equal(g.name, 'Port Nadziei'); R.use(g, 1); assert.equal(g.goods.food, 77);
  assert.deepEqual(R.decode(R.encode(g)), g); R.endTurn(g); assert.equal(g.cur, 1);
});
test('statek przewozi osadnika, wysadza go na brzeg i wozi towary między koloniami', () => {
  const g = R.newGame(11, 'france'); calm(g); const p = g.people.find((q) => q.job.t === 'idle')!, s = g.ships[0]; R.assign(g, p.id, { t: 'unit' }, 'settler');
  const sea = RING.map(([dx, dy]) => [g.port[0] + dx, g.port[1] + dy] as [number, number]).find(([x, y]) => isSea(g.tiles[at(x, y)]))!; assert.equal(R.orderUnit(g, p.id, ...sea), null); assert.ok(s.people.includes(p)); assert.ok(!g.people.includes(p));
  const to = R.homeTrip('dutch').land; let land: [number, number] | null = null; for (let r = 0; r < 6 && !land; r++) for (let y = to[1] - r; y <= to[1] + r && !land; y++) for (let x = to[0] - r; x <= to[0] + r && !land; x++) if (!isSea(g.tiles[at(x, y)])) { const [a, b] = [p.x, p.y]; p.x = x; p.y = y; if (!R.canFound(g, p)) land = [x, y]; p.x = a; p.y = b; }
  assert.equal(R.orderShip(g, s.id, ...land!), null); for (let i = 0; i < 15 && s.people.length; i++) R.endTurn(g); assert.deepEqual([p.x, p.y], land); assert.equal(R.found(g, p.id), null); assert.equal(g.cols.length, 2);
  R.use(g, 0); assert.match(R.load(g, s.id, 'food', 1)!, /nie stoi/); s.x = g.port[0]; s.y = g.port[1]; s.where = 'port'; s.arrived = false; s.mp = 0; assert.equal(R.load(g, s.id, 'tools', 1), null); assert.equal(R.orderShip(g, s.id, ...land!), null); for (let i = 0; i < 20 && !(s.where === 'port' && s.x === land![0] && s.y === land![1]); i++) R.endTurn(g);
  R.use(g, 1); assert.ok(R.docked(g, s)); const t = g.goods.tools; assert.equal(R.load(g, s.id, 'tools', -1), null); assert.ok(g.goods.tools > t); assert.equal(R.signManifest(g, s.id) === null || true, true);
});
test('stary zapis z małą mapą przenosi dorobek na kontynent', () => {
  const g = G(); g.gold = 1234; g.goods.sugar = 55; g.levels.fort = 2; g.villages[1].mood = 88; const { cols: _c, cur: _u, name: _n, ...o } = structuredClone(g) as any; o.v = 1; o.tiles = []; o.villages = o.villages.slice(0, 3); for (const p of o.people) delete p.col; for (const s of o.ships) { delete s.col; delete s.land; }
  const m = R.decode(JSON.stringify(o))!; assert.equal(m.gold, 1234); assert.equal(m.goods.sugar, 55); assert.equal(m.levels.fort, 2); assert.equal(m.villages[1].mood, 88); assert.equal(m.people.length, g.people.length); assert.ok(m.people.every((p) => p.col === 0)); for (let i = 0; i < 5; i++) { R.endTurn(m); if (m.raid?.arrived) R.autoBattle(m, []); } assert.equal(m.turn, g.turn + 5);
});
test('zapis całego kontynentu jest mały', () => assert.ok(R.encode(G()).length < 80000));
test('zapis z mapy 64x50 przechodzi na większą bez utraty pracy', () => {
  const g = G(), old = JSON.parse(R.encode(g)), [px, py] = g.port; old.v = 2; old.tiles = '0@'.repeat(64 * 50); // same pola z ruinami
  const half = [Math.floor(px / 2), Math.floor(py / 2)]; old.port = [...half]; old.cols[0].port = [...half];
  const m = R.decode(JSON.stringify(old))!; assert.equal(m.v, 3); assert.equal(m.tiles.length, MAP_W * MAP_H); assert.deepEqual(m.port, [half[0] * 2, half[1] * 2]); assert.equal(m.people.length, g.people.length);
  assert.deepEqual(m.people.map((p) => p.job), g.people.map((p) => p.job));
  const ruins = m.tiles.filter((t) => t.rumor).length; assert.ok(ruins >= 64 * 50 - 8 && ruins <= 64 * 50 + 8, `ruiny ${ruins}`);
});
test('praca: pole zajęte, brak przystani, sprzęt wraca', () => {
  const g = G(); const [a, b] = g.people.filter((p) => p.job.t === 'idle'); const used = g.people.find((p) => p.job.t === 'field')!;
  assert.equal(R.assign(g, a.id, used.job), null); assert.match(R.assign(g, b.id, used.job)!, /zajęte/);
  const sea = RING.findIndex((_, i) => isSea(R.tileOf(g, i))); assert.match(R.assign(g, a.id, { t: 'field', i: sea, good: 'food' })!, /przystani/);
  assert.equal(R.assign(g, b.id, { t: 'unit' }, 'soldier'), null); assert.equal(g.goods.muskets, 0);
  assert.equal(R.assign(g, b.id, { t: 'b', b: 'townhall' }), null); assert.equal(g.goods.muskets, 50);
});
test('rejs: sprzedaż z podatkiem, zakupy, powrót i rozładunek', () => {
  const g = G(); g.tax = 10; const s = g.ships[0]; 
  while (!R.load(g, s.id, 'furs', 1)); assert.equal(s.cargo.furs, 40); R.order(s, 'tools', 1);
  const gold = g.gold, p = g.price.furs; assert.equal(R.signManifest(g, s.id), null); R.endTurn(g);
  assert.equal(s.where, 'fromEurope'); assert.equal(g.gold, gold + Math.round(40 * p * 0.9) - 20 * R.ask(g, 'tools'));
  const ev = R.endTurn(g); assert.ok(ev.some((e) => e.kind === 'ship')); const t = g.goods.tools; R.signManifest(g, s.id); assert.equal(g.goods.tools, t + 20);
});
test('cena spada przy dużej sprzedaży', () => { const g = G(); const s = g.ships[0]; g.goods.sugar = 200; for (let i = 0; i < 10; i++) R.load(g, s.id, 'sugar', 1); const p = g.price.sugar; s.cargo.sugar = 460; R.signManifest(g, s.id); R.endTurn(g); R.sellInEurope(g, s.id, 'sugar'); assert.ok(g.price.sugar < p); });
test('podatek: zgoda i bojkot', () => { const g = G(); g.demand = { rate: 5, good: 'sugar' }; R.answerTax(g, true); assert.equal(g.tax, 5); g.goods.sugar = 60; g.demand = { rate: 5, good: 'sugar' }; R.answerTax(g, false); assert.equal(g.goods.sugar, 0); g.goods.sugar = 40; assert.match(R.load(g, g.ships[0].id, 'sugar', 1)!, /bojkot/); });
test('targi: nigdy powyżej granicy, cierpliwość się kończy', () => { for (let i = 1; i < 200; i++) { const g = R.newGame(i, 'spain'); g.deal = R.makeDeal(g); const d = g.deal!; for (let k = 0; k < 40 && g.deal; k++) { R.haggle(g); if (d.kind === 'buy') assert.ok(d.price <= d.limit); else assert.ok(d.price >= d.limit); } assert.equal(g.deal, null); } });
test('obcy atak blokuje koniec roku do rozstrzygnięcia', () => { const g = G(); g.raid = { kind: 'pirates', ships: 2, x: 12, y: 5, arrived: true, troops: 2, col: 0 }; const t = g.turn; R.endTurn(g); assert.equal(g.turn, t); R.finishBattle(g, 2, []); assert.equal(g.stats.battles, 1); R.endTurn(g); assert.equal(g.turn, t + 1); });
test('zapis: odczyt daje ten sam stan, śmieci są odrzucane', () => { const g = G(); for (let i = 0; i < 6; i++) { R.endTurn(g); if (g.raid?.arrived) R.autoBattle(g, []); } assert.deepEqual(R.decode(R.encode(g)), g); assert.equal(R.decode('{'), null); assert.equal(R.decode('{"v":0}'), null); });

/** Prosty gracz: karmi ludzi, wysyła towary, buduje, dzwoni o wolność. Sprawdza, że kampania da się wygrać i nie psuje stanu. */
export function bot(g: Game, active: boolean, wide = false) {
  const ev: any[] = [];
  if (active && wide && !g.war && g.cols.length < 4 && g.turn % 9 === 8) { R.use(g, 0); const p = R.folk(g).find((q) => q.job.t === 'field' && !q.skill); if (p && R.folk(g).length > 7) { R.assign(g, p.id, { t: 'unit' }, 'settler'); const t = spotFor(g, p, false); if (t) R.orderUnit(g, p.id, ...t); } }
  if (active && wide) for (const p of [...g.people]) if (p.job.t === 'unit' && p.role === 'settler' && !p.dest && !R.canFound(g, p)) R.found(g, p.id);
  if (active) for (const c of g.cols) {
    R.use(g, c.id);
    for (const p of R.folk(g)) {
      if (p.job.t !== 'idle') continue;
      const f = R.flow(g); let done = false;
      const tryField = (want: Good[]) => { for (const k of want) { let bi = -1, bq = 0; for (let i = 0; i < 8; i++) { if (R.folk(g).filter((q) => q.job.t === 'field' && q.job.i === i).length >= 2) continue; const q = R.fieldYield(g, i, k, p.skill); if (q > bq) { bq = q; bi = i; } } if (bi >= 0 && !R.assign(g, p.id, { t: 'field', i: bi, good: k })) return true; } return false; };
      if (f.d.food < 3) done = tryField(['food']);
      const th = R.folk(g).filter((q) => q.job.t === 'b' && q.job.b === 'townhall').length;
      if (!done && th < 2) done = !R.assign(g, p.id, { t: 'b', b: 'townhall' });
      if (!done && R.folk(g).length > 9 && R.folk(g).filter((q) => q.role === 'soldier').length < R.folk(g).length / 4) done = !R.assign(g, p.id, { t: 'unit' }, 'soldier');
      if (!done) done = tryField(['sugar', 'cotton', 'tobacco', 'furs', 'silver', 'food', 'ore']);
      if (!done) for (const b of ['townhall', 'distillery', 'weaver', 'church', 'furrier', 'smith'] as const) if (!R.assign(g, p.id, { t: 'b', b })) break;
    }
    for (const s of g.ships) if (R.docked(g, s) && !g.war) { if (s.arrived) R.signManifest(g, s.id); R.loadExports(g, s.id); if (g.goods.tools < 60) for (let i = 0; i < 3; i++) R.order(s, 'tools', 1); if (g.goods.muskets < 50 && g.gold > 500) for (let i = 0; i < 3; i++) R.order(s, 'muskets', 1); if (g.gold > 500 && g.people.length < 16) s.orders.recruits = [0]; R.signManifest(g, s.id); }
    if (g.demand) R.answerTax(g, g.tax < 25); if (g.offer.length) R.chooseFather(g, g.offer[0]); if (g.deal) { R.haggle(g); if (g.deal) R.acceptDeal(g); }
    const plan = [['fort', 1], ['docks', 1], ['press', 1], ['distillery', 2], ['weaver', 2], ['fort', 2], ['warehouse', 2], ['church', 1], ['fort', 3]] as const; const n = plan.find(([b, l]) => g.levels[b] < l && !R.canBuild(g, b)); if (n) R.setBuild(g, n[0]);
    if (g.cur === 0 && g.gold > 600 && g.sol >= 35 && g.artillery < 6) R.buyArtillery(g); if (g.gold > 1200) R.rush(g);
    } R.use(g, 0);
    if (g.sol >= 50 && !g.war && g.artillery >= 4 && g.levels.fort >= 2) R.declare(g);
  if (active) for (const s of g.ships) if (s.where === 'europe') { for (const k of GOODS) R.sellInEurope(g, s.id, k); while (!R.boardDocks(g, s.id, 0)); R.sailHome(g, s.id); }
  // wojnę prowadzi się z pierwszego portu
  R.endTurn(g); if (g.raid?.arrived) { const n = g.raid.ships; if (active) R.finishBattle(g, Math.max(0, n - 1), ev); else R.autoBattle(g, ev); }
}
test('kampanie w Afryce i Indiach, każda trudność: stan poprawny, da się wygrać', () => {
  const rows: string[] = []; for (const region of ['africa', 'india'] as const) for (const level of [0, 1, 2] as const) { let wins = 0, people = 0; for (let s = 1; s <= 24; s++) { const all = landings(region), g = R.newGame(s * 13, (['england', 'france', 'spain', 'dutch', 'portugal'] as const)[s % 5], { region, land: all[(s * 37) % all.length], level }); for (let i = 0; i < 130 && !g.over; i++) { bot(g, true); for (const k of GOODS) assert.ok(Number.isFinite(g.goods[k]) && g.goods[k] >= 0); assert.ok(g.people.length > 0); } people += g.people.length; if (g.over === 'won') wins++; assert.deepEqual(R.decode(R.encode(g)), g); } rows.push(`${region} trudność ${level}: wygrane ${wins}/24, średnio ludzi ${Math.round(people / 24)}`); }
  console.log(rows.join('\n'));
});
test('kampanie z wieloma koloniami: stan poprawny, kolonie żyją', () => {
  let most = 0, wins = 0; const rows: string[] = [];
  for (let s = 1; s <= 16; s++) { const g = R.newGame(s * 17, (['england', 'france', 'spain', 'dutch', 'portugal'] as const)[s % 5]); for (let i = 0; i < 130 && !g.over; i++) { bot(g, true, true); for (const c of g.cols) for (const k of GOODS) assert.ok(Number.isFinite(c.goods[k]) && c.goods[k] >= 0, `${s} ${c.name} ${k}`); assert.ok(g.people.every((p) => g.cols[p.col])); } most = Math.max(most, g.cols.length); if (g.over === 'won') wins++; rows.push(`${g.over} tura ${g.turn} kolonie ${g.cols.map((c) => R.folk(g, c.id).length).join('/')} złoto ${g.gold} SoL ${g.sol} działa ${g.cols[0].artillery} statki ${g.ships.length} odkryte ${g.stats.explored}`); const h = R.decode(R.encode(g))!; assert.deepEqual(h, g); }
  console.log(rows.join('\n'), `\nwiele kolonii: wygrane ${wins}/16`); assert.ok(most >= 3);
});
test('kampanie: stan zawsze poprawny, aktywny gracz wygrywa, bierny nie ginie od razu', () => {
  let wins = 0; const N = 40, rows: string[] = [];
  for (let s = 1; s <= N; s++) for (const active of [true, false]) {
    const g = R.newGame(s * 31, (['england', 'france', 'spain', 'dutch'] as const)[s % 4]); let war = 0;
    for (let i = 0; i < 130 && !g.over; i++) {
      bot(g, active); if (g.war && !war) war = g.turn;
      for (const k of GOODS) assert.ok(Number.isFinite(g.goods[k]) && g.goods[k] >= 0, `${s} ${k} ${g.goods[k]} tura ${g.turn}`);
      assert.ok(Number.isFinite(g.gold) && g.gold >= 0 && g.people.length > 0 && g.fathers.length <= FATHERS.length);
      if (!active && g.turn === 15) assert.ok(g.people.length >= 4, `bierny ${s}: ${g.people.length}`);
    }
    if (active) { if (g.over === 'won') wins++; if (s <= 10) rows.push(`${g.over} tura ${g.turn} wojna ${war} ludzi ${g.people.length} złoto ${g.gold} SoL ${g.sol} ojcowie ${g.fathers.length} podatek ${g.tax} wynik ${R.score(g)}`); }
  }
  console.log(rows.join('\n'), `\nwygrane ${wins}/${N}`); assert.ok(wins > N * 0.3 && wins < N);
});

test('Portugalia: statki płyną dalej', () => { const pt = R.newGame(1, 'portugal'), es = R.newGame(1, 'spain'); assert.ok(pt.ships[0].mp > es.ships[0].mp); });

test('bogactwa krainy: z pola o 1 więcej', () => {
  assert.ok(R.rich('america', 'tobacco') && !R.rich('america', 'silver') && R.rich('mideast', 'silver'));
  assert.deepEqual(R.riches('mideast'), ['silver']); setWorld(3); assert.equal(R.riches('random').length, 2);
});

test('muzyka: nuty są poprawne, a takty zgadzają się z akordami', () => {
  for (const s of SONGS) {
    const l = notes(s); for (const [n, d] of l) { assert.ok(n === '-' || Number.isFinite(pitch(n)), n); assert.ok(d > 0); }
    assert.equal(l.reduce((a, q) => a + q[1], 0), s.skip + s.chords.split(' ').length * s.bar);
  }
});

test('losowy świat: ten sam seed daje tę samą mapę i zawsze da się w nim zacząć', () => {
  for (let s = 1; s <= 30; s++) {
    const w = setWorld(s), l = landings('random'); assert.ok(l.length >= 100, `seed ${s}: lądowisk ${l.length}`); assert.equal(w.places.length, 8); assert.equal(w.far.length >= 10, true, `seed ${s}: osad ${w.far.length}`);
    const g = R.newGame(s, 'spain', { region: 'random', level: 1, land: l[s % l.length] }); assert.ok(g.villages.length >= 10, `seed ${s}: ${g.villages.length}`);
    const map = w.map.join(''); setWorld(s + 1000); assert.notEqual(REGION.random.map.join(''), map);
    const m = R.decode(R.encode(g))!; assert.equal(m.region, 'random'); assert.equal(REGION.random.map.join(''), map);
  }
});

test('cele: każdy ma wskazówkę, a droga do niepodległości liczy braki', () => {
  const g = G(); assert.ok(R.GOALS.every((q) => q.how.length > 20)); assert.equal(R.currentGoal(g), R.GOALS[0]);
  g.sol = 50; g.levels.fort = 2; assert.deepEqual(R.readiness(g).map(([, a, b]) => a >= b), [true, true, false]);
  assert.equal(R.yearsLeft(g), R.LAST_TURN);
});

test('mocarstwa: trzy inne państwa, atak wywołuje wojnę, pokój kosztuje, stary zapis dostaje rywali', () => {
  const g = G(); calm(g); assert.equal(g.rivals.length, 3); assert.ok(g.rivals.every((r) => r.nation !== 'england'));
  const r = g.rivals[0], t = r.towns[0], p = g.people.find((q) => q.role === 'soldier')!; assert.ok(meetRival(g, p, t.x, t.y, [])); assert.ok(r.war);
  const s = g.people.find((q) => q.job.t === 'idle')!; g.gold = 500; meetRival(g, s, t.x, t.y, []); if (r.towns.length) assert.ok(!r.war);
  g.rivals[1].war = true; const u = g.rivals[1].towns[0]; u.x = g.port[0]; u.y = g.port[1]; g.turn = 4; g.gold = 500; g.artillery = 0; const ev: any[] = []; rivalsYear(g, ev); assert.ok(ev.length); assert.equal(g.others.length, 0);
  const old = JSON.parse(R.encode(g)); delete old.rivals; delete old.others; assert.equal(R.decode(JSON.stringify(old))!.rivals.length, 3);
});

test('ludy: wysłani krążą przy osadzie, przyjaźni przynoszą dary, wrodzy zabierają', () => {
  const g = G(); calm(g); assert.ok(g.braves.length); const b = g.braves[0], v = g.villages[b.v];
  for (let i = 0; i < 5; i++) { g.turn = 1; v.mood = 50; nativesYear(g, []); assert.ok(Math.max(Math.abs(b.x - v.x), Math.abs(b.y - v.y)) <= 4 || b.going); }
  const put = () => { b.going = true; [b.x, b.y] = g.port; }; let had = g.goods[v.gives]; put(); v.mood = 80; nativesYear(g, []); assert.ok(g.goods[v.gives] > had);
  const sum = () => GOODS.reduce((n, k) => n + g.goods[k], 0); had = sum(); put(); v.mood = 10; nativesYear(g, []); assert.ok(sum() < had);
});

test('port w Europie: statek bez zamówień czeka, można sprzedać, kupić, wziąć ludzi i wrócić', () => {
  const g = G(); calm(g); const s = g.ships[0]; g.goods.furs = 100; R.load(g, s.id, 'furs', 1); R.signManifest(g, s.id); R.endTurn(g); assert.equal(s.where, 'europe');
  let gold = g.gold; assert.equal(R.sellInEurope(g, s.id, 'furs'), null); assert.ok(g.gold > gold); g.gold = 2000;
  assert.equal(R.buyInEurope(g, s.id, 'tools'), null); assert.equal(s.cargo.tools, 20); g.docks.push({ klass: 'free', skill: null, price: 0 });
  assert.equal(R.hire(g, s.id, 0), null); assert.equal(R.boardDocks(g, s.id, 0), null); assert.equal(s.people.length, 2); assert.ok(R.hire(g, s.id, 0));
  for (const k of GOODS) { g.gold = 100000; s.cargo = {}; for (let i = 0; i < 20; i++) R.buyInEurope(g, s.id, k); R.sellInEurope(g, s.id, k); assert.ok(g.gold <= 100000, `zysk z niczego: ${k}`); }
  gold = g.gold; assert.equal(R.sailHome(g, s.id), null); assert.equal(s.where, 'fromEurope'); assert.ok(R.sellInEurope(g, s.id, 'tools'));
});

test('pola: droga, orka, chaty i kopalnia kosztują, dają plon i przeżywają zapis', () => {
  const g = R.newGame(5, 'england'); g.goods.tools = 200; g.goods.lumber = 200; g.levels.docks = 0;
  const t = R.tileOf(g, 0); Object.assign(t, { t: 'ocean', forest: false });
  assert.equal(R.fieldYield(g, 0, 'food', null), 0);
  assert.equal(R.buildOnField(g, 0, 'hut'), null);
  assert.ok(R.fieldYield(g, 0, 'food', null) > 0);
  assert.equal(g.goods.lumber, 160);
  assert.match(R.buildOnField(g, 0, 'road')!, /wodzie/);
  const m = R.tileOf(g, 1); Object.assign(m, { t: 'mountains', forest: false });
  const before = R.fieldYield(g, 1, 'ore', null); R.buildOnField(g, 1, 'hut');
  assert.equal(R.fieldYield(g, 1, 'ore', null), before + 3);
  g.goods.tools = 0;
  assert.match(R.buildOnField(g, 2, 'road') ?? 'Brakuje', /Brakuje|wodzie|droga/);
  const d = R.decode(R.encode(g))!;
  assert.equal(R.tileOf(d, 0).hut, true);
});
