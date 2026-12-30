import test from 'node:test';
import assert from 'node:assert/strict';
import { GOODS, FATHERS, type Good } from '../src/core/data';
import * as R from '../src/core/rules';
import { at, isSea, RING } from '../src/core/map';
import type { Game } from '../src/core/state';

const G = () => R.newGame(7, 'england');
test('każda mapa ma port nad morzem, las i drogę do trzech osad', () => {
  for (let s = 1; s <= 300; s++) {
    const g = R.newGame(s, 'france'); const n = RING.map((_, i) => R.tileOf(g, i));
    assert.ok(n.some(isSea), `seed ${s} morze`); assert.ok(n.some((t) => t.forest), `seed ${s} las`);
    assert.ok(n.filter((t) => !isSea(t)).length >= 3, `seed ${s} pola`);
    const sc = g.people.find((p) => p.role === 'scout')!;
    for (const v of g.villages) { sc.x = g.port[0]; sc.y = g.port[1]; sc.mp = 0; assert.equal(R.orderUnit(g, sc.id, v.x, v.y), null, `seed ${s} ${v.name}`); }
    const sh = g.ships[0]; sh.mp = 0; assert.equal(R.orderShip(g, sh.id, 16, g.port[1]), null, `seed ${s} szlak`);
    assert.equal(new Set(g.villages.map((v) => at(v.x, v.y))).size, 3);
  }
});
test('praca: pole zajęte, brak przystani, sprzęt wraca', () => {
  const g = G(); const [a, b] = g.people.filter((p) => p.job.t === 'idle'); const used = g.people.find((p) => p.job.t === 'field')!;
  assert.equal(R.assign(g, a.id, used.job), null); assert.match(R.assign(g, b.id, used.job)!, /zajęte/);
  const sea = RING.findIndex((_, i) => isSea(R.tileOf(g, i))); assert.match(R.assign(g, a.id, { t: 'field', i: sea, good: 'food' })!, /przystani/);
  assert.equal(R.assign(g, b.id, { t: 'unit' }, 'soldier'), null); assert.equal(g.goods.muskets, 0);
  assert.equal(R.assign(g, b.id, { t: 'b', b: 'townhall' }), null); assert.equal(g.goods.muskets, 50);
});
test('rejs: sprzedaż z podatkiem, zakupy, powrót i rozładunek', () => {
  const g = G(); g.tax = 10; const s = g.ships[0]; assert.match(R.signManifest(g, s.id)!, /pusty/);
  while (!R.load(g, s.id, 'furs', 1)); assert.equal(s.cargo.furs, 40); R.order(s, 'tools', 1);
  const gold = g.gold, p = g.price.furs; assert.equal(R.signManifest(g, s.id), null); R.endTurn(g);
  assert.equal(s.where, 'fromEurope'); assert.equal(g.gold, gold + Math.round(40 * p * 0.9) - 20 * R.ask(g, 'tools'));
  const ev = R.endTurn(g); assert.ok(ev.some((e) => e.kind === 'ship')); const t = g.goods.tools; R.signManifest(g, s.id); assert.equal(g.goods.tools, t + 20);
});
test('cena spada przy dużej sprzedaży', () => { const g = G(); const s = g.ships[0]; g.goods.sugar = 200; for (let i = 0; i < 10; i++) R.load(g, s.id, 'sugar', 1); const p = g.price.sugar; s.cargo.sugar = 460; R.signManifest(g, s.id); R.endTurn(g); assert.ok(g.price.sugar < p); });
test('podatek: zgoda i bojkot', () => { const g = G(); g.demand = { rate: 5, good: 'sugar' }; R.answerTax(g, true); assert.equal(g.tax, 5); g.goods.sugar = 60; g.demand = { rate: 5, good: 'sugar' }; R.answerTax(g, false); assert.equal(g.goods.sugar, 0); g.goods.sugar = 40; assert.match(R.load(g, g.ships[0].id, 'sugar', 1)!, /bojkot/); });
test('targi: nigdy powyżej granicy, cierpliwość się kończy', () => { for (let i = 1; i < 200; i++) { const g = R.newGame(i, 'spain'); g.deal = R.makeDeal(g); const d = g.deal!; for (let k = 0; k < 40 && g.deal; k++) { R.haggle(g); if (d.kind === 'buy') assert.ok(d.price <= d.limit); else assert.ok(d.price >= d.limit); } assert.equal(g.deal, null); } });
test('obcy atak blokuje koniec roku do rozstrzygnięcia', () => { const g = G(); g.raid = { kind: 'pirates', ships: 2, x: 12, y: 5, arrived: true, troops: 2 }; const t = g.turn; R.endTurn(g); assert.equal(g.turn, t); R.finishBattle(g, 2, []); assert.equal(g.stats.battles, 1); R.endTurn(g); assert.equal(g.turn, t + 1); });
test('zapis: odczyt daje ten sam stan, śmieci są odrzucane', () => { const g = G(); for (let i = 0; i < 6; i++) { R.endTurn(g); if (g.raid?.arrived) R.autoBattle(g, []); } assert.deepEqual(R.decode(R.encode(g)), g); assert.equal(R.decode('{'), null); assert.equal(R.decode('{"v":0}'), null); });

/** Prosty gracz: karmi ludzi, wysyła towary, buduje, dzwoni o wolność. Sprawdza, że kampania da się wygrać i nie psuje stanu. */
export function bot(g: Game, active: boolean) {
  const ev: any[] = [];
  if (active) {
    for (const p of g.people) {
      if (p.job.t !== 'idle') continue;
      const f = R.flow(g); let done = false;
      const tryField = (want: Good[]) => { for (const k of want) { let bi = -1, bq = 0; for (let i = 0; i < 8; i++) { if (g.people.filter((q) => q.job.t === 'field' && q.job.i === i).length >= 2) continue; const q = R.fieldYield(g, i, k, p.skill); if (q > bq) { bq = q; bi = i; } } if (bi >= 0 && !R.assign(g, p.id, { t: 'field', i: bi, good: k })) return true; } return false; };
      if (f.d.food < 3) done = tryField(['food']);
      const th = g.people.filter((q) => q.job.t === 'b' && q.job.b === 'townhall').length;
      if (!done && th < 2) done = !R.assign(g, p.id, { t: 'b', b: 'townhall' });
      if (!done && g.people.length > 9 && g.people.filter((q) => q.role === 'soldier').length < g.people.length / 4) done = !R.assign(g, p.id, { t: 'unit' }, 'soldier');
      if (!done) done = tryField(['sugar', 'cotton', 'tobacco', 'furs', 'silver', 'food', 'ore']);
      if (!done) for (const b of ['townhall', 'distillery', 'weaver', 'church', 'furrier', 'smith'] as const) if (!R.assign(g, p.id, { t: 'b', b })) break;
    }
    for (const s of g.ships) if (s.where === 'port' && !g.war) { if (s.arrived) R.signManifest(g, s.id); R.loadExports(g, s.id); if (g.goods.tools < 60) for (let i = 0; i < 3; i++) R.order(s, 'tools', 1); if (g.goods.muskets < 50 && g.gold > 500) for (let i = 0; i < 3; i++) R.order(s, 'muskets', 1); if (g.gold > 500 && g.people.length < 16) s.orders.recruits = [0]; R.signManifest(g, s.id); }
    if (g.demand) R.answerTax(g, g.tax < 25); if (g.offer.length) R.chooseFather(g, g.offer[0]); if (g.deal) { R.haggle(g); if (g.deal) R.acceptDeal(g); }
    const plan = [['fort', 1], ['docks', 1], ['press', 1], ['distillery', 2], ['weaver', 2], ['fort', 2], ['warehouse', 2], ['church', 1], ['fort', 3]] as const; const n = plan.find(([b, l]) => g.levels[b] < l && !R.canBuild(g, b)); if (n) R.setBuild(g, n[0]);
    if (g.gold > 600 && g.sol >= 35 && g.artillery < 6) R.buyArtillery(g); if (g.gold > 1200) R.rush(g);
    if (g.sol >= 50 && !g.war && g.artillery >= 4 && g.levels.fort >= 2) R.declare(g);
  }
  R.endTurn(g); if (g.raid?.arrived) { const n = g.raid.ships; if (active) R.finishBattle(g, Math.max(0, n - 1), ev); else R.autoBattle(g, ev); }
}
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
