/** Rejs do brzegu: gracz stoi przy sterze, a to świat przesuwa się i obraca wokół statku. */
import { Fog, Group, Mesh, Object3D, Plane, TorusGeometry, Vector3 } from '@iwsdk/core';
import { app } from '../app';
import { play } from '../audio';
import type { Nation } from '../core/data';
import { landingNear, landings } from '../core/map';
import { HOME_PLACE, nearest, REGION, type RegionId } from '../core/regions';
import * as R from '../core/rules';
import { MAP_H, MAP_W, type Level } from '../core/state';
import { B, MAT } from '../gfx/build';
import { add, goTo, input, vignette } from '../input';
import { FADE, Paper, RED } from '../ui/paper';

/** Kolory liter terenu widzianego z morza. */
const TINT: Record<string, string> = { t: '#c9d0be', d: '#e2cb8e', r: '#cfc06a', p: '#b4b65a', g: '#7fa650', s: '#9db552', j: '#4d8a45', m: '#7d9a68', h: '#b0965a', M: '#8d8078' };
const TREES: Record<string, number> = { j: 4, g: 2, p: 1, s: 1, m: 1, t: 1 };
/** Pole mapy w metrach, pokład nad zatoką i promień widocznego wybrzeża w polach. */
const S = 12, DECK = [0, 0, -120] as const, VIEW = 13;
const SPEEDS = [['Stój', 0], ['Wolno', 4], ['Pełne żagle', 10]] as const;

type Trip = { nation: Nation; region: RegionId; level: Level };
const world = new Group(), coast = new Mesh(new B().build(), MAT), boat = new Group(), wheel = new Group(), hidden: Object3D[] = [];
const still = new Group();
let trip: Trip | null = null, x = 0, y = 0, heading = 0, speed = 0, rudder = 0, held = false, built: [number, number] = [-99, -99], spot: [number, number] | null = null, tick = 0, panel: Paper, panelRoot: Group, fog: Fog | null = null, seaAt = new Vector3();

const letter = (a: number, b: number) => REGION[trip!.region].map[Math.floor(b)]?.[Math.floor(a)] ?? '~';
const hash = (a: number, b: number, k: number) => (((a * 73856093) ^ (b * 19349663) ^ (k * 83492791)) >>> 0) % 1000 / 1000;

function rebuild() {
  const cx = Math.floor(x), cy = Math.floor(y), b = new B(); built = [cx, cy];
  for (let j = cy - VIEW; j <= cy + VIEW; j++) for (let i = cx - VIEW; i <= cx + VIEW; i++) {
    const l = letter(i, j); if (l === '~') continue;
    const px = (i + 0.5) * S, pz = (j + 0.5) * S, top = -0.45 + hash(i, j, 1) * 0.3;
    b.box(S, top + 2, S, px, (top - 2) / 2, pz, TINT[l]);
    if (l === 'M') b.cone(S * 0.55, 9 + hash(i, j, 2) * 7, px, top + 5, pz, '#8d8078', { n: 5 });
    else if (l === 'h') b.cone(S * 0.6, 3 + hash(i, j, 2) * 3, px, top + 1.5, pz, '#9c8a55', { n: 6 });
    for (let k = 0; k < (TREES[l] ?? 0); k++) { const h = 2 + hash(i, j, k + 3) * 2.5; b.cone(1.1, h, px + (hash(i, j, k + 7) - 0.5) * S * 0.8, top + h / 2, pz + (hash(i, j, k + 11) - 0.5) * S * 0.8, l === 'j' ? '#2f6a34' : '#3f7a36', { n: 5 }); }
  }
  coast.geometry.dispose(); coast.geometry = b.build();
}
function deck() {
  const b = new B(), W = '#946539', D = '#5b3a1e';
  for (let i = 0; i < 9; i++) b.box(0.5, 0.12, 11, -2 + i * 0.5, -0.06, -2, i % 2 ? W : '#7a5230');
  for (const s of [-1, 1]) { b.box(0.12, 0.12, 11, s * 2.3, 0.95, -2, D); for (let z = -7; z <= 3; z++) b.box(0.1, 0.95, 0.1, s * 2.3, 0.47, z, D); b.box(0.2, 1.2, 11, s * 2.35, -0.6, -2, D); }
  b.box(4.6, 0.12, 0.12, 0, 0.95, 3.5, D); b.box(1.6, 0.12, 0.12, 0, 0.6, -8.4, D, { rx: 0.2 });
  for (const s of [-1, 1]) b.box(0.12, 0.3, 3.1, s * 1.15, 0.1, -8.4, D, { ry: s * 0.84 });
  b.cyl(0.14, 0.18, 8, 0, 4, -4.5, D); b.box(4.4, 0.12, 0.12, 0, 6.8, -4.5, D); b.box(4, 2.8, 0.06, 0, 5.3, -4.62, '#efe7d3', { jit: 0.02 });
  b.box(0.24, 0.86, 0.24, 0, 0.43, -0.9, D);
  return b.mesh(false);
}
function helm() {
  const b = new B(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b.box(0.04, 0.82, 0.04, 0, 0, 0, '#7a5230', { rz: a }); b.ball(0.035, -Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0, '#5b3a1e'); }
  b.geo(new TorusGeometry(0.3, 0.03, 6, 20), 0, 0, 0, '#946539'); b.ball(0.07, 0, 0, 0.02, '#d9b24a');
  wheel.add(b.mesh(false)); wheel.position.set(0, 0.88, -0.75); wheel.scale.setScalar(0.72);
}
const goal = () => { const p = REGION[trip!.region].places[HOME_PLACE[trip!.region][trip!.nation]]; return { name: p[0], land: landingNear(trip!.region, p[1], p[2]) }; };
/** Ustawia statek na morzu w odległości około `far` pól od lądowiska, dziobem do niego. */
function approach(land: [number, number], far: number) {
  const tx = land[0] + 0.5, ty = land[1] + 0.5; let best: [number, number] = [tx, ty], q = 1e9;
  for (let r = 1; r <= far; r += 0.5) for (let k = 0; k < 32; k++) {
    const a = k * Math.PI / 16, px = tx + Math.sin(a) * r, py = ty - Math.cos(a) * r; if (px < 0 || py < 0 || px >= MAP_W || py >= MAP_H || letter(px, py) !== '~') continue;
    let dry = 0; for (let t = 1; t < r - 1; t += 0.4) if (letter(tx + Math.sin(a) * t, ty - Math.cos(a) * t) !== '~') dry++;
    const e = Math.abs(far - r) + dry * 3; if (e < q) { q = e; best = [px, py]; }
  }
  [x, y] = best; heading = Math.atan2(tx - x, y - ty); speed = 0; rudder = 0; rebuild(); pose();
}
const pose = () => { boat.rotation.y = heading; world.position.set(-x * S, 0, -y * S); };
function draw() {
  panel.draw(() => {
    const W = panel.W, g = goal(), near = spot && nearest(REGION[trip!.region].places, ...spot);
    panel.text(REGION[trip!.region].name, W / 2, 62, { size: 48, font: 'head', align: 'center', color: RED, max: W - 40, lines: 1 });
    panel.text(spot ? (near![1] < 3.5 ? near![0][0] : 'Dzikie wybrzeże') + ': można lądować.' : 'Płyń wzdłuż brzegu i wybierz miejsce.', W / 2, 112, { size: 30, align: 'center', color: FADE, max: W - 40, lines: 1 });
    SPEEDS.forEach(([s, v], i) => panel.button(30 + i * 255, 140, 245, 72, s, () => { speed = v; draw(); }, { on: speed === v, size: 32 }));
    panel.button(30, 232, W - 60, 82, 'Załóż kolonię tutaj', found, { on: !!spot, off: !spot, size: 40 });
    panel.button(30, 334, 500, 62, `Dopłyń od razu: ${g.name}`, () => { approach(g.land, 2); tick = 0; }, { size: 28 });
    panel.button(550, 334, W - 580, 62, '‹ Menu', abort, { size: 28 });
    panel.text('Ster: złap koło i przekręć (komputer: A i D).', W / 2, 432, { size: 24, align: 'center', color: FADE });
  });
}
function show(on: boolean) {
  const scene = app.world.scene;
  if (on) {
    const keep = new Set<Object3D>([boat, panelRoot, ...input.pointers.flatMap((p) => [p.line, p.dot])]); for (let o: Object3D | null = app.world.player; o; o = o.parent) keep.add(o);
    const walk = (o: Object3D) => { for (const c of o.children) { if ((c as any).isLight || c.userData.open || keep.has(c)) { if (keep.has(c) && c !== app.world.player && c.children.length && c !== boat && c !== panelRoot) walk(c); continue; } if (c.visible) { c.visible = false; hidden.push(c); } } };
    walk(scene); fog = scene.fog as Fog; scene.fog = new Fog(fog.color, 60, 160);
    const sea = scene.getObjectByName('sea')!; seaAt.copy(sea.position); sea.position.z = DECK[2];
  } else {
    for (const o of hidden.splice(0)) o.visible = true; if (fog) scene.fog = fog; scene.getObjectByName('sea')!.position.copy(seaAt);
  }
  boat.visible = still.visible = panelRoot.visible = on;
}
export const voyage = {
  get active() { return !!trip; },
  /** Gracz staje przy sterze. */
  stand() { goTo(DECK[0], DECK[1], DECK[2], 0, -0.32); },
  start(t: Trip) {
    app.save(); app.playing = false; app.menu = false; app.refresh(); trip = t; spot = null; tick = 0;
    show(true); approach(goal().land, 10); draw(); this.stand(); play('whoosh', 0.5);
  },
  update(dt: number) {
    if (!trip) return;
    const k = +input.keys.has('KeyD') - +input.keys.has('KeyA');
    if (k) rudder = Math.max(-1, Math.min(1, rudder + k * dt * 1.5)); else if (!held) rudder *= Math.max(0, 1 - dt * 2);
    wheel.rotation.z = -rudder * 2.4; heading += rudder * dt * 0.25;
    if (speed) {
      const d = speed * dt / S, fx = Math.sin(heading), fy = -Math.cos(heading), nx = Math.max(0, Math.min(MAP_W - 0.01, x + fx * d)), ny = Math.max(0, Math.min(MAP_H - 0.01, y + fy * d));
      // dziób sięga ~9 m przed gracza, burty ~3 m na boki
      if ([0, -0.25, 0.25].some((s) => letter(nx + fx * 0.75 - fy * s, ny + fy * 0.75 + fx * s) !== '~')) { speed = 0; play('error'); draw(); } else { x = nx; y = ny; }
    }
    pose(); vignette((!!speed && Math.abs(rudder) > 0.1) && app.world.renderer.xr.isPresenting);
    if (Math.hypot(x - built[0], y - built[1]) > 2.5) rebuild();
    if ((tick -= dt) > 0) return; tick = 0.25;
    const near = landings(trip.region).reduce<[[number, number] | null, number]>((a, b) => { const d = Math.hypot(b[0] + 0.5 - x, b[1] + 0.5 - y); return d < a[1] ? [b, d] : a; }, [null, 2.4])[0];
    if (near !== spot) { spot = near; draw(); }
  },
};
function end() { trip = null; speed = 0; held = false; vignette(false); show(false); }
function abort() { end(); app.title(); app.menu = true; app.refresh(); }
function found() {
  if (!trip || !spot) return; const t = { ...trip, land: spot }, [p, d] = nearest(REGION[t.region].places, ...spot); end();
  app.start(t); app.note(`Lądujesz: ${d < 3.5 ? p[0] : 'dzikie wybrzeże'}. Tu stanie Port Nadziei.`, 'ship');
}
export function buildVoyage(framed: (p: Paper, x: number, y: number, z: number, ry: number, o?: { rx?: number }) => Group) {
  helm(); world.add(coast); coast.frustumCulled = false; boat.add(world); // boat obraca, world przesuwa
  boat.position.set(...DECK); still.position.set(...DECK); still.add(deck(), wheel); still.userData.open = true;
  app.world.scene.add(boat, still); panel = new Paper(0.9, 0.5, 900); panelRoot = framed(panel, -0.56, 1.22, DECK[2] - 1.15, 0.4, { rx: -0.2 }); panelRoot.scale.setScalar(0.8); panelRoot.visible = false; boat.visible = still.visible = false;
  const plane = new Plane(), at = new Vector3(), c = new Vector3();
  const angle = (ray: any) => { wheel.getWorldPosition(c); plane.setFromNormalAndCoplanarPoint(at.set(0, 0, 1), c); return ray.intersectPlane(plane, at) ? Math.atan2(at.y - c.y, at.x - c.x) : null; };
  add({ obj: wheel, onDown: (_, p) => { let last = angle(p.ray.ray); held = true; return { move: (q) => { const a = angle(q.ray.ray); if (a === null || last === null) return; const d = Math.atan2(Math.sin(a - last), Math.cos(a - last)); last = a; rudder = Math.max(-1, Math.min(1, rudder - d / 2.4)); }, up: () => { held = false; } }; } });
}
