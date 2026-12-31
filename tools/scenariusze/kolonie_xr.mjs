import { begin } from '../lib.mjs';
/** Kontynent w emulatorze gogli: strzałka mapy, przewijanie przy brzegu, założenie kolonii, podróż. HANDS=1 używa dłoni. */
import { setup } from './xr.mjs';
const V = (page, f, a) => page.evaluate(f, a);
export default async ({ page, shot, wait }) => {
  const H = process.env.HANDS === '1'; await wait(1200); await V(page, (h) => { IWER_DEVICE.controlMode = 'programmatic'; if (h) IWER_DEVICE.primaryInputMode = 'hand'; }, H); await page.click('#vr'); await wait(2500); await V(page, setup);
  await V(page, () => { X.at = (x, y) => { const w = __port.map.window(); return [-2 + (x - w.x - (w.w - 1) / 2) * 0.125, 1.07, 6.35 + (y - w.y - (w.h - 1) / 2) * 0.125]; }; X.tok = (k) => { const m = __port.map.toks.get(k).mesh, p = m.position.clone(); m.getWorldPosition(p); return [p.x, p.y + 0.02, p.z]; }; });
  await begin(page, 'england'); await wait(1000);
  console.log('strzałka', await V(page, async () => { const a = __port.map.window().x; await X.click([-3.215, 1.075, 6.35]); const b = __port.map.window().x; __port.map.jump(...__port.app.g.port); return a + '->' + b; }));
  console.log('przewijanie', await V(page, async () => { const g = __port.app.g, s = g.ships[0], k = 's' + s.id, a = __port.map.window().x, o = X.hand('right'), t = X.tok(k); X.aim('right', o, t); await X.w(300); X.trig('right', 1); await X.w(250); X.aim('right', o, [-2 + 1.05, 1.07, 6.35]); await X.w(1600); const b = __port.map.window().x; X.aim('right', o, [-2 + 0.3, 1.07, 6.35]); await X.w(200); X.trig('right', 0); await X.w(300); return a + '->' + b + ' statek ' + s.where + ' ' + s.x + ',' + s.y; }));
  console.log('kolonia', await V(page, async () => { const { app, R, map } = __port, g = app.g, p = g.people.find((q) => q.job.t === 'idle'); app.act(R.assign(g, p.id, { t: 'unit' }, 'settler')); let b = null, d = 1e9; const [a, c] = g.port; for (let y = 0; y < 50; y++) for (let x = 0; x < 64; x++) { p.x = x; p.y = y; const e = Math.hypot(x - a, y - c); if (e < d && !R.canFound(g, p)) { d = e; b = [x, y]; } } [p.x, p.y] = b; map.jump(...b); await X.w(200); app.refresh(); await X.click(X.paper(1260, 91, 630, 45)); await X.w(900); return g.name + ' z ' + g.cols.length; })); await shot(H ? 'zh' : 'zx');
  console.log('podróż', await V(page, async () => { await X.click(X.paper(988, 958, 120, 828)); await X.w(900); return __port.app.g.name; }));
  const i = await V(page, () => { const r = __port.world.renderer.info.render; return [r.calls, r.triangles]; }); console.log('rysowanie', i.join());
};
