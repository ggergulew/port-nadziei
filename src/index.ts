import { createSystem, VisibilityState, World } from '@iwsdk/core';
import projectOptions from 'virtual:iwsdk-project';
import { app } from './app';
import * as R from './core/rules';
import { landings } from './core/map';
import { pauseAudio, play } from './audio';
import { InputSystem, goTo, input } from './input';
import { loadFonts } from './ui/paper';
import { buildBoards } from './world/boards';
import { ColonyTable } from './world/colonyTable';
import { buildFort } from './world/fort';
import { MapTable } from './world/mapTable';
import { buildPort } from './world/port';
import { buildScenery, SPOT, TITLE } from './world/scenery';
import { voyage } from './world/voyage';

const boot = document.getElementById('boot')!, step = (s: string) => { const e = document.getElementById('boot-text'); if (e) e.textContent = s; };
async function main() {
  const world = await World.create(document.getElementById('scene-container') as HTMLDivElement, projectOptions);
  app.world = world; world.registerSystem(InputSystem); world.camera.near = 0.05; world.camera.far = 420; world.camera.updateProjectionMatrix(); step('Wznoszę mury');
  await loadFonts(); app.g = R.newGame(1607, 'england');
  const scenery = await buildScenery(world, app.g); step('Przygotowuję mapy'); const map = new MapTable(); new ColonyTable(); const boards = buildBoards((x, y) => map.jump(x, y)), port = await buildPort(), fort = await buildFort();
  let sig = ''; app.views.push(() => { const s = JSON.stringify(app.g.levels) + app.g.nation + app.g.region + app.g.port; if (s !== sig) { sig = s; scenery.refresh(app.g); paintFlag(scenery.flag.material as any); } });
  class GameSystem extends createSystem({}) { private n = 0; private gull = 6;
    update(dt: number, t: number) { dt = Math.min(dt, 0.05); if (this.world.visibilityState.peek() === VisibilityState.VisibleBlurred || this.world.visibilityState.peek() === VisibilityState.Hidden) return; scenery.update(dt, t); voyage.update(dt); map.update(dt, t); port.update(dt, t); fort.update(dt, t); boards.update(dt); if (this.n++ === 2) scenery.shadows(); this.gull -= dt; if (this.gull < 0) { this.gull = 9 + Math.random() * 14; play('gull', 0.5, 0.9 + Math.random() * 0.3); } } }
  world.registerSystem(GameSystem); world.visibilityState.subscribe((s) => pauseAudio(s === VisibilityState.Hidden || s === VisibilityState.VisibleBlurred));
  addEventListener('keydown', (e) => { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(e.code); if (i >= 0 && app.playing && !app.menu) app.go((['map', 'colony', 'pier', 'store', 'tent', 'fort'] as const)[i]); });
  app.refresh(); app.title();
  (window as any).__port = { app, input, world, fort, port, goTo, map, R, landings, voyage };
  boot.classList.add('gone'); const vr = document.getElementById('vr') as HTMLButtonElement; const ok = await navigator.xr?.isSessionSupported('immersive-vr').catch(() => false); if (ok) { vr.hidden = false; vr.onclick = () => world.launchXR(); }
  world.renderer.xr.addEventListener('sessionstart', () => { vr.hidden = true; const [a, b, c, d] = app.playing ? SPOT[app.spot] : TITLE; setTimeout(() => { if (voyage.active) return voyage.stand(); goTo(a, b, c, d); app.refresh(); }, 400); }); world.renderer.xr.addEventListener('sessionend', () => { vr.hidden = !ok; world.player.rotation.set(0, 0, 0); setTimeout(() => { if (voyage.active) voyage.stand(); app.refresh(); }, 100); });
}
function paintFlag(m: { map: any; needsUpdate: boolean; color: any }) { void import('./core/data').then(async ({ NATION }) => { const { CanvasTexture, SRGBColorSpace } = await import('@iwsdk/core'); const c = document.createElement('canvas'); c.width = 48; c.height = 30; const x = c.getContext('2d')!; NATION[app.g.nation].colors.forEach((q, i) => { x.fillStyle = q; x.fillRect(0, i * 10, 48, 10); }); m.map?.dispose(); m.map = new CanvasTexture(c); m.map.colorSpace = SRGBColorSpace; m.needsUpdate = true; }); }
main().catch((e) => { console.error(e); step('Nie udało się wczytać gry. Odśwież stronę.'); });
