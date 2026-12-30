/** Pomocnicy scenariuszy: prawdziwa mysz w punkty świata gry. */
export const at = (page, p) => page.evaluate(([x, y, z]) => { const c = __port.world.camera; c.updateMatrixWorld(true); const v = c.position.clone().set(x, y, z).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, p);
export const click = async (page, p) => { const [x, y] = await at(page, p); await page.mouse.move(x, y); await page.waitForTimeout(120); await page.mouse.down(); await page.waitForTimeout(120); await page.mouse.up(); await page.waitForTimeout(200); };
export const drag = async (page, a, b, n = 6, hold = 0) => { const [x, y] = await at(page, a), [u, v] = await at(page, b); await page.mouse.move(x, y); await page.waitForTimeout(150); await page.mouse.down(); await page.waitForTimeout(120); for (let i = 1; i <= n; i++) { await page.mouse.move(x + (u - x) * i / n, y + (v - y) * i / n); await page.waitForTimeout(60); } await page.waitForTimeout(hold); await page.mouse.up(); await page.waitForTimeout(250); };
/** Punkt na kartce: znajduje pergamin zawierający przycisk o podanym obszarze (w pikselach canvasu). */
export const obj = (page, f) => page.evaluate(f);
