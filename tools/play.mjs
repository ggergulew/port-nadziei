// Uruchamia grę w Chrome bez okna. Użycie: node tools/play.mjs scenariusz.mjs
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const url = process.env.URL ?? 'https://localhost:8081/'; const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await b.newContext({ viewport: { width: 960, height: 600 }, ignoreHTTPSErrors: true })).newPage(); const errs = []; page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|swiftshader/i.test(m.text()))) errs.push(m.type() + ': ' + m.text().slice(0, 400)); }); page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.stack?.slice(0, 600)));
await page.goto(url); try { await page.waitForFunction(() => window.__port, null, { timeout: 60000 }); } catch { console.log('nie wstało'); }
const shot = (n) => page.screenshot({ path: `/tmp/shots/${n}.png` }); const wait = (ms) => page.waitForTimeout(ms);
try { await (await import(pathToFileURL(resolve(process.argv[2])).href)).default({ page, shot, wait }); } catch (e) { console.log('SCENARIUSZ', e.stack); await shot('blad'); }
console.log([...new Set(errs)].slice(0, 12).join('\n')); await b.close();
