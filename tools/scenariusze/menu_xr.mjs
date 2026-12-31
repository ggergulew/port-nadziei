/** Menu, rejs i kolonia w Afryce promieniem kontrolera (HANDS=1: palcami) w emulatorze gogli. */
import { setup } from './xr.mjs';
const V = (page, f, a) => page.evaluate(f, a);
export default async ({ page, shot, wait }) => {
  const H = process.env.HANDS === '1'; await wait(1200); await V(page, (h) => { IWER_DEVICE.controlMode = 'programmatic'; if (h) IWER_DEVICE.primaryInputMode = 'hand'; }, H); await page.click('#vr'); await wait(2500); await V(page, setup);
  const press = (x, y) => V(page, ([x, y]) => X.click(X.paper(1440, 936, x, y)), [x, y]); await shot(H ? 'yh1' : 'yx1'); await press(720, 298); await press(40 + 414, 176 + 214); await press(1120, 864); await press(701, 681); await shot(H ? 'yh2' : 'yx2'); await press(1205, 864); await wait(1500);
  const tap = (x, y) => V(page, ([x, y]) => X.click(X.paper(810, 450, x, y)), [x, y]); await shot(H ? 'yh3' : 'yx3'); await tap(280, 365); await wait(1200); await tap(400, 272); await wait(1500);
  console.log('cel', await V(page, () => { const g = __port.app.g; return [g.nation, g.region, g.port, __port.app.playing].join(' | '); })); await shot(H ? 'yh4' : 'yx4');
  await V(page, () => __port.app.quit()); await wait(900); await press(720, 292); await wait(900); console.log('kontynuacja', await V(page, () => __port.app.playing + ' ' + __port.app.g.region));
};
