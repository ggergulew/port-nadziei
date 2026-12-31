/** Port w Europie: nabrzeże z kamienicami, koloniści czekający na statek i tablica handlu. */
import { Mesh, type Group } from '@iwsdk/core';
import { app } from '../app';
import { GOOD, GOODS, NATION, SHIP } from '../core/data';
import * as R from '../core/rules';
import { B, MAT, figure, swap } from '../gfx/build';
import { FADE, INK, RED, Paper } from '../ui/paper';
import { shipGeo } from './pawns';
import { boat, house, HARBOR } from './scenery';

const COAT = { free: '#3f6fb5', servant: '#8a7a52', criminal: '#6c6c70', convert: '#a8653a' } as const;

export function buildEurope(framed: (p: Paper, x: number, y: number, z: number, ry: number) => Group) {
  const [hx, , hz] = HARBOR, S = app.world.scene;
  const b = new B(); b.box(24, 1.6, 12, hx, -0.8, hz + 1, '#8f8a80'); for (let i = 0; i < 24; i++) b.box(0.96, 0.04, 6, hx - 11.5 + i, 0.02, hz - 1.5, i % 2 ? '#a39d90' : '#979085');
  ['#e4d5b4', '#c9836a', '#d8c08c', '#b7c6b2', '#e2b48a'].forEach((wall, i) => { b.push(hx - 9.6 + i * 4.8, 0, hz + 5, Math.PI); house(b, 4.2, 3.6, 3.4 + (i % 3) * 0.7, { wall, roof: i % 2 ? '#5b6a78' : '#a4452b', chimney: true }); b.pop(); });
  for (let i = 0; i < 7; i++) b.box(0.85, 0.85, 0.85, hx + 6 + (i % 3) * 0.95, 0.43 + Math.floor(i / 3) * 0.86, hz - 2.6, '#b3834a');
  boat(b, hx - 8, -0.6, hz - 8, 0.6, '#7a4a24');
  for (const s of [-1, 1]) { b.push(hx + s * 9.8, 0, hz - 2, -s * Math.PI / 2); house(b, 4.4, 3.6, 4.2, { wall: s < 0 ? '#d8c08c' : '#c9836a', roof: '#a4452b', chimney: true }); b.pop(); } S.add(b.mesh());
  const ship = new Mesh(shipGeo('merchant', NATION.england.colors), MAT); ship.scale.setScalar(44); ship.position.set(hx, -0.7, hz - 10); ship.rotation.y = 0.9; S.add(ship);
  const folk = new Mesh(new B().build(), MAT); folk.castShadow = false; S.add(folk);
  const trade = new Paper(1.75, 1.3, 760); framed(trade, hx - 1.6, 1.55, hz - 2.2, 0.55);
  const men = new Paper(1.15, 1.3, 760); framed(men, hx + 1.35, 1.55, hz - 2.3, -0.5);
  let sel = 0, drawn = '';
  const here = () => app.g.ships.filter((s) => s.where === 'europe');
  app.views.push(() => {
    const g = app.g, key = JSON.stringify([g.seed, g.gold, g.tax, g.pool, g.docks, g.boycott, g.price, here(), sel]); if (key === drawn) return; drawn = key; // rysuje tylko po zmianie
    ship.visible = !!here().length; if (ship.visible) ship.geometry = shipGeo(here()[sel % here().length].type, NATION[g.nation].colors);
    // ludzie na nabrzeżu: płatni po lewej, imigranci po prawej
    const f = new B(); [...g.pool, ...g.docks.slice(0, 6)].forEach((r, i) => { f.push(hx - 1.7 + (i % 5) * 0.85, 0.04, hz - 3.6 - Math.floor(i / 5) * 0.8, 0.2 - (i % 3) * 0.2); figure(f, { coat: COAT[r.klass], hat: r.klass === 'criminal' ? null : '#5b3a1e', long: i % 2 === 1 }); f.pop(); }); swap(folk, f);
    trade.draw(() => {
      const list = here(), s = list[sel % Math.max(1, list.length)], W = trade.W; trade.title('Port w Europie');
      if (!s) { trade.text('Żaden twój statek tu nie stoi.', W / 2, 200, { size: 40, align: 'center' }); trade.text('Na molo załaduj towar i podpisz manifest bez zamówień. Statek dopłynie po roku i poczeka.', 80, 280, { size: 34, max: W - 160, color: FADE }); }
      else trade.text(`${s.name}: ładownia ${R.bagSum(s.cargo)}/${SHIP[s.type].hold}`, 50, 132, { size: 32, bold: true });
      if (list.length > 1) trade.button(W - 300, 96, 250, 52, 'Inny statek', () => { sel++; app.refresh(); }, { size: 28 });
      if (s) GOODS.forEach((k, i) => { const x = 40 + Math.floor(i / 8) * 645, y = 158 + (i % 8) * 70, n = s.cargo[k] ?? 0; trade.icon(k, x, y, 46); trade.text(`${GOOD[k].name} ${n || ''}`, x + 56, y + 36, { size: 28, bold: n > 0, color: INK, max: 230, lines: 1 });
        trade.button(x + 300, y, 150, 56, `+20 za ${R.ask(g, k) * 20}`, () => app.act(R.buyInEurope(g, s.id, k), 'coin'), { size: 22, off: g.gold < R.ask(g, k) * 20 || R.shipRoom(s) < 20 || g.boycott.includes(k) });
        trade.button(x + 460, y, 150, 56, 'Sprzedaj', () => app.act(R.sellInEurope(g, s.id, k), 'coin'), { size: 24, off: !n || g.boycott.includes(k), color: '#4f7a2a' }); });
      if (s) { trade.button(40, 740, 560, 100, 'Sprzedaj cały ładunek', () => { for (const k of GOODS) if (s.cargo[k] && !g.boycott.includes(k)) R.sellInEurope(g, s.id, k); app.act(null, 'coin'); }, { size: 36, off: !R.bagSum(s.cargo), color: '#4f7a2a' }); trade.button(W - 600, 740, 560, 100, 'Płyń z powrotem', () => app.act(R.sailHome(g, s.id), 'fanfare'), { size: 40, icon: 'flag' }); }
      trade.text(`Złoto: ${g.gold}. Podatek króla ${g.tax}%.`, W / 2, 900, { size: 32, align: 'center', color: FADE });
      trade.button(W / 2 - 200, 920, 400, 56, 'Wróć do kolonii', () => app.go('map'), { size: 28 });
    });
    men.draw(() => {
      const s = here()[sel % Math.max(1, here().length)], W = men.W, full = !s || s.people.length >= R.seats(s); men.title('Koloniści'); men.text(s ? `Miejsca na pokładzie: ${s.people.length}/${R.seats(s)}` : 'Czekają na twój statek.', W / 2, 132, { size: 30, align: 'center' });
      g.pool.forEach((r, i) => men.button(30, 160 + i * 100, W - 60, 88, `${R.personTitle(r)}: ${r.price}`, () => app.act(R.hire(g, s!.id, i), 'coin'), { size: 30, off: full || g.gold < r.price, icon: 'person' }));
      men.text('Imigranci (płyną za darmo)', 40, 500, { size: 34, bold: true, color: RED });
      if (!g.docks.length) men.text('Nikt nie czeka. Krzyże z kościoła przyciągają nowych.', 40, 560, { size: 28, max: W - 80, color: FADE });
      g.docks.slice(0, 4).forEach((r, i) => men.button(30, 530 + i * 100, W - 60, 88, `Weź: ${R.personTitle(r)}`, () => app.act(R.boardDocks(g, s!.id, i), 'place'), { size: 30, off: full }));
    });
  });
}
