/** Menu główne myszą: pomoc, wyprawa do Indii na wybrane pole wybrzeża, wyjście do menu, kontynuacja, zastąpienie zapisu. */
import { click } from '../lib.mjs';
const V = (page, f, a) => page.evaluate(f, a), pt = (page, x, y) => V(page, ([px, py]) => { let r = null; __port.world.scene.traverse((o) => { const c = o.material?.map?.image; if (c && c.width === 1440 && c.height === 936) { o.updateWorldMatrix(true, false); const g = o.geometry.parameters; const v = o.position.clone().set((px / 1440 - 0.5) * g.width, (0.5 - py / 936) * g.height, 0).applyMatrix4(o.matrixWorld); r = [v.x, v.y, v.z]; } }); return r; }, [x, y]);
export default async ({ page, shot, wait }) => {
  const press = async (x, y) => click(page, await pt(page, x, y)); await wait(1800); await shot('n1');
  await press(720, 298); await wait(200); await shot('n2'); await press(40 + 269, 176 + 500); await wait(200); await press(1120, 864); await wait(200); await shot('n3');
  await press(40 + 646, 176 + 196); await wait(200); await shot('n4'); await press(1200, 864); await wait(200); await shot('n5');
  const land = await V(page, () => { const l = [...__port.landings('india')]; return l.find(([x, y]) => x > 20 && x < 24 && y < 20) ?? l[40]; }); await press(40 + land[0] * 12 + 6, 176 + land[1] * 12 + 6); await press(840 + 189 * 2 + 90, 690); await wait(200); await shot('n6'); await press(1120, 864); await wait(1300);
  console.log('wyprawa', land, await V(page, () => { const g = __port.app.g; return [g.nation, g.region, g.port, 'trudność ' + g.level, 'złoto ' + g.gold, __port.app.playing, __port.app.menu].join(' | '); })); await shot('n7');
  await page.keyboard.press('Escape'); await wait(400); await shot('n8'); console.log('menu', await V(page, () => __port.app.menu)); await V(page, () => __port.app.quit()); await wait(900); await shot('n9'); await press(720, 292); await wait(1000); console.log('kontynuacja', await V(page, () => __port.app.playing + ' ' + __port.app.g.region + ' ' + __port.app.g.port));
};
