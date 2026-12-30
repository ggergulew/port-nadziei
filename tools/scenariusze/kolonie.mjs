/** Kontynent: przewijanie stołu, mapka świata, osadnik w drogę i na statek, druga kolonia, podróż, zapis. Prawdziwa mysz. */
import { click, drag } from '../lib.mjs';
const V = (page, f, a) => page.evaluate(f, a);
/** Punkt pergaminu, znaleziony po rozmiarze kartki. */
const pt = (page, W, H, px, py) => V(page, ([W, H, px, py]) => { let r = null; __port.world.scene.traverse((o) => { const c = o.material?.map?.image; if (c && c.width === W && c.height === H && o.geometry?.parameters?.width) { o.updateWorldMatrix(true, false); const g = o.geometry.parameters; const v = o.position.clone().set((px / W - 0.5) * g.width, (0.5 - py / H) * g.height, 0).applyMatrix4(o.matrixWorld); r = [v.x, v.y, v.z]; } }); return r; }, [W, H, px, py]);
/** Środek pionka na stole i środek pola. */
const tok = (page, k) => V(page, (k) => { const m = __port.map.toks.get(k).mesh; m.updateWorldMatrix(true, false); const p = m.getWorldPosition(m.position.clone()); return [p.x, p.y + 0.04, p.z]; }, k);
const tile = (page, x, y) => V(page, ([x, y]) => { const w = __port.map.window(); return [-2 + (x - w.x - (w.w - 1) / 2) * 0.125, 1.07, 6.35 + (y - w.y - (w.h - 1) / 2) * 0.125]; }, [x, y]);
export default async ({ page, shot, wait }) => {
  await wait(1200); await click(page, await pt(page, 1224, 900, 200, 600)); await wait(1200); await shot('k1');
  console.log('start', await V(page, () => __port.app.playing + ' ' + __port.app.g.nation + ' port ' + __port.app.g.port));
  // strzałka na zachód, skok z mapki i powrót
  const w0 = await V(page, () => __port.map.window()); await click(page, [-2 - 1.215, 1.075, 6.35]); const w1 = await V(page, () => __port.map.window()); console.log('strzałka', w0.x, '->', w1.x);
  await click(page, await pt(page, 988, 958, 46 + 13 * 14, 78 + 26 * 14)); console.log('mapka', JSON.stringify(await V(page, () => __port.map.window()))); await shot('k2');
  await V(page, () => __port.map.jump(...__port.app.g.port)); await wait(300);
  // osadnik wychodzi bramą i idzie na pole wybrane jak przez gracza
  const s = await V(page, () => { const { app, R } = __port, g = app.g, p = g.people.find((q) => q.job.t === 'idle'); app.act(R.assign(g, p.id, { t: 'unit' }, 'settler')); g.nextRaid = 999; let b = null, d = 1e9; const [a, c] = g.port; for (let y = c - 5; y <= c + 5; y++) for (let x = a - 8; x <= a + 8; x++) { p.x = x; p.y = y; if (x < 0 || y < 0 || !g.tiles[y * 64 + x].seen || R.canFound(g, p)) continue; const e = Math.hypot(x - a, y - c); if (e < d) { d = e; b = [x, y]; } } p.x = a; p.y = c; return { id: p.id, b }; }); console.log('cel', JSON.stringify(s));
  if (s.b) { await drag(page, await tok(page, 'u' + s.id), await tile(page, ...s.b)); for (let i = 0; i < 6 && await V(page, (id) => { const p = __port.app.g.people.find((q) => q.id === id); return !!p.dest; }, s.id); i++) { await click(page, [-2 + 1.215, 1.13, 6.65]); await V(page, () => { const g = __port.app.g; g.demand = null; }); } }
  await wait(500); await shot('k3'); console.log('osadnik', await V(page, (id) => { const p = __port.app.g.people.find((q) => q.id === id); return [p.x, p.y, p.dest]; }, s.id));
  await click(page, await pt(page, 1260, 91, 630, 45)); await wait(900); console.log('kolonie', await V(page, () => __port.app.g.cols.map((c) => c.name + '@' + c.port).join(' ') + ' jestem w ' + __port.app.g.name)); await shot('k4');
  await V(page, () => __port.app.go('colony')); await wait(800); await shot('k5'); await V(page, () => __port.app.go('plaza')); await wait(800); await shot('k6');
  await V(page, () => __port.app.go('map')); await wait(800); await click(page, await pt(page, 988, 958, 120, 828)); await wait(1200); console.log('powrót', await V(page, () => __port.app.g.name));
  // wejście na statek i wysadzenie na brzeg
  const q = await V(page, () => { const { app, R } = __port, g = app.g, p = g.people.find((q) => q.job.t !== 'unit' && q.col === g.cur); app.act(R.assign(g, p.id, { t: 'unit' }, 'settler')); const sh = g.ships.find((s) => R.docked(g, s)); return { p: p.id, s: sh?.id }; }); console.log('statek', JSON.stringify(q));
  await drag(page, await tok(page, 'u' + q.p), await tok(page, 's' + q.s)); console.log('pokład', await V(page, (id) => __port.app.g.ships.find((s) => s.id === id).people.length, q.s)); await shot('k7');
  const r = await V(page, () => __port.world.renderer.info.render); console.log('rysowanie', r.calls, r.triangles); console.log('zapis', await V(page, () => localStorage.getItem('port-nadziei').length));
  await page.reload(); await page.waitForFunction(() => window.__port, null, { timeout: 60000 }); await wait(1200); await click(page, await pt(page, 1224, 900, 612, 262)); await wait(1000); console.log('po odświeżeniu', await V(page, () => __port.app.g.cols.map((c) => c.name).join(', ') + ', ' + __port.app.g.name + ', na statku ' + __port.app.g.ships[0].people.length)); await shot('k8');
};
