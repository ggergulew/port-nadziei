/** Menu i wyprawa do Afryki promieniem kontrolera (HANDS=1: palcami) w emulatorze gogli. */
import { setup } from './xr.mjs';
const V = (page, f, a) => page.evaluate(f, a);
export default async ({ page, shot, wait }) => {
  const H = process.env.HANDS === '1'; await wait(1200); await V(page, (h) => { IWER_DEVICE.controlMode = 'programmatic'; if (h) IWER_DEVICE.primaryInputMode = 'hand'; }, H); await page.click('#vr'); await wait(2500); await V(page, setup);
  const press = (x, y) => V(page, ([x, y]) => X.click(X.paper(1440, 936, x, y)), [x, y]); await shot(H ? 'yh1' : 'yx1'); await press(720, 298); await press(40 + 414, 176 + 214); await press(1120, 864); await press(40 + 492, 176 + 246); await shot(H ? 'yh2' : 'yx2'); await press(1200, 864);
  const land = await V(page, () => __port.landings('africa').find(([x, y]) => y > 42)); await press(40 + land[0] * 12 + 6, 176 + land[1] * 12 + 6); await wait(200); await shot(H ? 'yh3' : 'yx3'); await press(1120, 864); await wait(1200);
  console.log('cel', land, await V(page, () => { const g = __port.app.g; return [g.nation, g.region, g.port, __port.app.playing].join(' | '); })); await shot(H ? 'yh4' : 'yx4');
  await V(page, () => __port.app.quit()); await wait(900); await press(720, 292); await wait(900); console.log('kontynuacja', await V(page, () => __port.app.playing + ' ' + __port.app.g.region));
};
