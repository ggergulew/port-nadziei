/** Stół mapy: makieta regionu i pionki, które się przestawia. Tu zapadają decyzje makro. */
import { DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, Plane, PlaneGeometry, SphereGeometry, Vector3, type BufferGeometry, type Intersection } from '@iwsdk/core';
import { app } from '../app';
import { GOOD, NATION, ROLE, SHIP, TERRAIN } from '../core/data';
import { at, findPath, inside, isSea } from '../core/map';
import * as R from '../core/rules';
import { MAP_H, MAP_W, type Ev } from '../core/state';
import { B, MAT, swap } from '../gfx/build';
import { add, addBlocker, remove, type Drag, type Interactable, type Pointer } from '../input';
import { play } from '../audio';
import { Paper } from '../ui/paper';
import { pawnGeo, shipGeo, wagonGeo } from './pawns';

const T = 0.125, X = (x: number) => (x - (MAP_W - 1) / 2) * T, Z = (y: number) => (y - (MAP_H - 1) / 2) * T;
const COL: Record<string, string> = { plains: '#b7b04c', grass: '#6fa83f', prairie: '#c9bb58', savanna: '#97b13f', marsh: '#6d8a5a', hills: '#a58a4a', mountains: '#8d857b' };
type Kind = 'unit' | 'ship' | 'wagon';
interface Tok { kind: Kind; id: number; mesh: Mesh; it: Interactable }
const v = new Vector3(), plane = new Plane(), n = new Vector3();

export class MapTable {
  root = new Group(); land = new Mesh(new B().build(), MAT); toks = new Map<string, Tok>(); raid = new Mesh(new B().build(), MAT); mark: Mesh; dots: InstancedMesh; bell: Mesh; bellT = 1; private sig = ''; private o = new Object3D();
  constructor() {
    this.root.position.set(-2, 1.03, 6.35); app.world.scene.add(this.root); const b = new B(), W = 2.62, D = 1.86; // stół
    b.box(W, 0.07, D, 0, -0.05, 0, '#6b4024'); b.box(MAP_W * T + 0.04, 0.03, MAP_H * T + 0.04, 0, -0.012, 0, '#3a2415', { jit: 0 }); for (const s of [-1, 1]) { b.box(W - 0.1, 0.05, 0.1, 0, 0.0, s * (D / 2 - 0.06), '#8a5a30'); b.box(0.12, 0.05, D - 0.1, s * (W / 2 - 0.07), 0.0, 0, '#8a5a30'); for (const z of [-1, 1]) b.lathe([[0.05, -0.88], [0.07, -0.8], [0.04, -0.6], [0.075, -0.35], [0.05, -0.09]], s * (W / 2 - 0.16), 0, z * (D / 2 - 0.16), '#5b3a1e'); }
    b.cyl(0.055, 0.06, 0.012, 1.215, 0.03, 0.3, '#d9b24a', { n: 14 }); b.cyl(0.006, 0.006, 0.05, 1.215, 0.06, 0.3, '#d9b24a'); // podstawka dzwonka
    const frame = b.mesh(); this.root.add(frame, this.land, this.raid); this.land.castShadow = false; this.land.receiveShadow = true;
    const bb = new B(); bb.lathe([[0.004, 0.07], [0.02, 0.064], [0.028, 0.04], [0.034, 0.018], [0.052, 0], [0.047, 0.0]], 0, 0, 0, '#e6b93a', { n: 14, jit: 0.02 }); bb.ball(0.009, 0, 0.076, 0, '#8a5a30'); this.bell = bb.mesh(false); this.bell.position.set(1.215, 0.05, 0.3); this.bell.scale.setScalar(1.25); this.root.add(this.bell);
    add({ obj: this.bell, near: 0.11, enabled: () => app.playing && !app.menu, tip: () => (app.g.raid?.arrived ? 'Wróg w zatoce! Najpierw obrona' : `Zakończ rok ${app.g.year}`), onDown: (_h, p) => { this.bellT = 0; p.pulse(0.7, 60); app.endTurn(); } });
    this.mark = new Mesh(new PlaneGeometry(T, T), new MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, side: DoubleSide })); this.mark.rotation.x = -Math.PI / 2; this.mark.visible = false; this.root.add(this.mark);
    this.dots = new InstancedMesh(new SphereGeometry(0.007, 6, 4), new MeshBasicMaterial({ color: '#fff3c4' }), 160); this.dots.frustumCulled = false; this.dots.count = 0; this.root.add(this.dots);
    const hit = new Mesh(new PlaneGeometry(MAP_W * T, MAP_H * T)); hit.rotation.x = -Math.PI / 2; hit.position.y = 0.012; hit.visible = true; (hit.material as MeshBasicMaterial).colorWrite = false; (hit.material as MeshBasicMaterial).depthWrite = false; this.root.add(hit); add({ obj: hit, tip: (h) => this.tileTip(h) });
    const slab = new Mesh(b.build()); slab.visible = false; this.root.add(slab); slab.updateMatrixWorld(true); addBlocker(slab);
    const lab = new Paper(1.5, 0.1, 700, 'slate'); lab.draw(() => lab.text('Przeciągnij pionek na pole. Dzwonek kończy rok.', lab.W / 2, 49, { size: 38, align: 'center' })); lab.mesh.position.set(0, 0.0, 0.935); lab.mesh.rotation.x = -0.5; this.root.add(lab.mesh);
    app.views.push(() => this.refresh()); app.onNew.push(() => { this.sig = ''; });
  }
  private tileAt(p: Pointer): [number, number] | null { this.root.updateMatrixWorld(true); plane.setFromNormalAndCoplanarPoint(n.set(0, 1, 0), v.set(0, this.root.position.y + 0.03, 0)); if (p.near) v.copy(p.hand); else if (!p.ray.ray.intersectPlane(plane, v)) return null; const x = Math.round((v.x - this.root.position.x) / T + (MAP_W - 1) / 2), y = Math.round((v.z - this.root.position.z) / T + (MAP_H - 1) / 2); return inside(x, y) ? [x, y] : null; }
  private tileTip(h: Intersection): string | null {
    if (!app.playing) return null; const x = Math.round((h.point.x - this.root.position.x) / T + (MAP_W - 1) / 2), y = Math.round((h.point.z - this.root.position.z) / T + (MAP_H - 1) / 2); if (!inside(x, y)) return null; const g = app.g, t = g.tiles[at(x, y)]; if (!t.seen) return 'Ziemia nieznana';
    const vi = g.villages.find((q) => q.x === x && q.y === y); if (vi) return `${vi.name} (${vi.tribe}): chce ${vi.wants.map((k) => GOOD[k].name.toLowerCase()).join(', ')}`; if (x === g.port[0] && y === g.port[1]) return 'Port Nadziei';
    return (t.forest ? TERRAIN[t.t].forestName! : TERRAIN[t.t].name) + (t.rumor ? ': pogłoski o ruinach' : t.bonus && !isSea(t) ? ': żyzne miejsce' : '') + (t.plow ? ', zaorane' : '') + (t.road ? ', droga' : '');
  }
  private preview(path: [number, number][] | null) { let i = 0; if (path) for (const [x, y] of path.slice(0, 160)) { this.o.position.set(X(x), 0.045, Z(y)); this.o.scale.setScalar(i === path.length - 1 ? 1.7 : 1); this.o.updateMatrix(); this.dots.setMatrixAt(i++, this.o.matrix); } this.dots.count = i; this.dots.instanceMatrix.needsUpdate = true; }
  private grab(k: Tok, p0: Pointer): Drag | void {
    const g = app.g, sea = k.kind === 'ship', src: { x: number; y: number } | undefined = k.kind === 'unit' ? g.people.find((q) => q.id === k.id) : k.kind === 'ship' ? g.ships.find((q) => q.id === k.id) : g.wagons.find((q) => q.id === k.id); if (!src) return; play('pick'); p0.pulse(0.4, 25); let cur: [number, number] | null = null, ok = false;
    return {
      move: (p) => { const t = this.tileAt(p); if (!t) { this.mark.visible = false; return; } k.mesh.position.set(v.x - this.root.position.x, 0.085, v.z - this.root.position.z); if (cur && t[0] === cur[0] && t[1] === cur[1]) return; cur = t; const path = findPath(g.tiles, [src.x, src.y], t, sea, () => 1, g.port); ok = !!path; this.mark.visible = true; this.mark.position.set(X(t[0]), 0.05, Z(t[1])); (this.mark.material as MeshBasicMaterial).color.set(ok ? '#7dff6a' : '#ff5a3c'); this.preview(path); },
      up: (p) => { this.mark.visible = false; this.preview(null); const t = this.tileAt(p), ev: Ev[] = []; if (!t || (t[0] === src.x && t[1] === src.y)) { this.refresh(); return; } const e = k.kind === 'unit' ? R.orderUnit(g, k.id, t[0], t[1], ev) : k.kind === 'ship' ? R.orderShip(g, k.id, t[0], t[1], ev) : R.orderWagon(g, k.id, t[0], t[1], ev); app.act(e, 'place', ev); },
    };
  }
  refresh() {
    const g = app.g; if (!g) return; const sig = g.seed + g.tiles.map((t) => +t.seen + 2 * +t.plow + 4 * +t.road + 8 * +t.rumor + 16 * +t.forest).join('') + g.levels.fort + g.people.length; if (sig !== this.sig) { this.sig = sig; this.terrain(); }
    const want = new Map<string, { kind: Kind; id: number; x: number; y: number; geo: BufferGeometry; ry: number }>();
    for (const p of g.people) if (p.job.t === 'unit') want.set('u' + p.id, { kind: 'unit', id: p.id, x: p.x, y: p.y, geo: pawnGeo(p), ry: 0 });
    for (const w of g.wagons) want.set('w' + w.id, { kind: 'wagon', id: w.id, x: w.x, y: w.y, geo: wagonGeo(), ry: 0.6 });
    for (const s of g.ships) { const far = s.where === 'toEurope' || s.where === 'fromEurope'; const x = far ? MAP_W - 1 : s.where === 'port' ? g.port[0] + 0.75 : s.x, y = far ? 1 + (g.ships.indexOf(s) % 4) * 1.3 : s.y; want.set('s' + s.id, { kind: 'ship', id: s.id, x, y, geo: shipGeo(s.type, NATION[g.nation].colors), ry: far && s.where === 'fromEurope' ? -Math.PI / 2 : Math.PI / 2 }); }
    for (const [k, t] of this.toks) if (!want.has(k)) { this.root.remove(t.mesh); remove(t.it); this.toks.delete(k); }
    const stack = new Map<string, number>(); for (const [k, w] of want) { const key = `${Math.round(w.x)},${Math.round(w.y)},${w.kind === 'ship'}`, i = stack.get(key) ?? 0; stack.set(key, i + 1); this.token(k, w, w.geo, i); }
    this.raid.visible = !!g.raid && g.tiles.length > 0; if (g.raid) { swapGeo(this.raid, shipGeo(g.raid.kind, ['#c8a032', '#b8322a'])); this.raid.position.set(X(g.raid.x), 0.025, Z(g.raid.y)); this.raid.rotation.y = -Math.PI / 2; this.raid.scale.setScalar(1 + g.raid.ships * 0.08); }
  }
  private token(k: string, w: { kind: Kind; id: number; x: number; y: number; ry: number }, geo: BufferGeometry, i: number) {
    let t = this.toks.get(k); if (!t) { const mesh = new Mesh(geo, MAT); mesh.castShadow = false; this.root.add(mesh); t = { kind: w.kind, id: w.id, mesh, it: null as unknown as Interactable }; const tok = t; t.it = add({ obj: mesh, near: 0.07, enabled: () => app.playing && !app.menu, tip: () => this.tip(tok), onDown: (_h, p) => this.grab(tok, p), onHover: (h) => mesh.scale.setScalar(h ? 1.15 : 0.95) }); this.toks.set(k, t); }
    t.mesh.geometry = geo; const tile = app.g.tiles[at(Math.min(MAP_W - 1, Math.round(w.x)), Math.round(w.y))]; t.mesh.position.set(X(w.x) + (w.kind === 'ship' ? 0 : ((i % 3) - 1) * 0.042 * (i || w.kind === 'wagon' ? 1 : 0)), isSea(tile) || w.kind === 'ship' ? 0.012 : 0.03, Z(w.y) + (w.kind === 'ship' ? i * 0.055 : 0.028 + Math.floor(i / 3) * 0.04)); t.mesh.rotation.y = w.ry; t.mesh.scale.setScalar(0.95);
  }
  private tip(t: Tok): string {
    const g = app.g; if (t.kind === 'ship') { const s = g.ships.find((q) => q.id === t.id)!; return `${SHIP[s.type].name} „${s.name}”: ${s.where === 'toEurope' ? 'płynie do Europy' : s.where === 'fromEurope' ? 'wraca z Europy' : s.arrived ? 'czeka na podpis manifestu' : `ruch ${s.mp}, ładunek ${R.bagSum(s.cargo)}/${SHIP[s.type].hold}`}`; }
    if (t.kind === 'wagon') { const w = g.wagons.find((q) => q.id === t.id)!; return R.bagSum(w.cargo) ? `Wóz kupiecki: ładunek ${R.bagSum(w.cargo)}` : 'Wóz kupiecki: postaw na osadzie, by handlować'; }
    const p = g.people.find((q) => q.id === t.id)!; return `${ROLE[p.role].name} ${p.name}${p.skill ? ' (' + R.personTitle(p) + ')' : ''}: ruch ${Math.max(0, Math.ceil(p.mp))}${p.dest ? ', w drodze' : ''}`;
  }
  private terrain() {
    const g = app.g, b = new B(); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = g.tiles[at(x, y)], cx = X(x), cz = Z(y), w = T - 0.003; s = 5 + at(x, y) * 97; r(); r();
      if (!t.seen) { b.box(w, 0.02, w, cx, 0.012, cz, '#d8c08c', { jit: 0.06 }); if (r() < 0.12) b.box(0.05, 0.001, 0.006, cx, 0.0226, cz, '#a98a55', { ry: r() * 3, jit: 0 }); continue; }
      if (isSea(t)) { b.box(w, 0.012, w, cx, 0.004, cz, t.t === 'lane' ? '#5fb0c4' : '#2f7fa8', { jit: 0.05 }); if (r() < 0.5) b.box(0.03, 0.002, 0.005, cx + (r() - 0.5) * 0.06, 0.011, cz + (r() - 0.5) * 0.06, '#9fd6e2', { jit: 0 }); continue; }
      b.box(w, 0.028, w, cx, 0.014, cz, COL[t.t], { jit: 0.05 }); const top = 0.028;
      if (t.t === 'mountains') { b.cone(0.05, 0.085, cx - 0.012, top + 0.04, cz - 0.01, '#857c72', { n: 5, ry: r() * 3 }); b.cone(0.02, 0.034, cx - 0.012, top + 0.068, cz - 0.01, '#f4f4f0', { n: 5, ry: r() * 3 }); b.cone(0.034, 0.05, cx + 0.03, top + 0.024, cz + 0.022, '#948b80', { n: 5 }); }
      if (t.t === 'hills') for (const [dx, dz, q] of [[-0.025, -0.015, 0.032], [0.026, 0.012, 0.028]] as const) b.dome(q, cx + dx, top, cz + dz, '#b3984f', { s: [1, 0.7, 1] });
      if (t.t === 'marsh') for (let i = 0; i < 5; i++) b.box(0.004, 0.02, 0.004, cx + (r() - 0.5) * 0.09, top + 0.01, cz + (r() - 0.5) * 0.09, '#c9c27a');
      if (t.forest) for (let i = 0; i < 6; i++) { const q = 0.02 + r() * 0.007, px = cx + ((i % 3) - 1) * 0.038 + (r() - 0.5) * 0.014, pz = cz - 0.03 + Math.floor(i / 3) * 0.035 + (r() - 0.5) * 0.012; b.cone(q, 0.055, px, top + 0.034, pz, t.t === 'savanna' ? '#3f8a3a' : '#2f6b34', { n: 5, jit: 0.12 }); }
      if (t.plow) for (let i = 0; i < 4; i++) b.box(0.1, 0.004, 0.009, cx, top + 0.002, cz - 0.04 + i * 0.026, '#7a5427', { jit: 0 }); if (t.road) b.box(0.018, 0.003, w, cx, top + 0.002, cz, '#d2b684', { ry: 0.5, jit: 0 });
      if (t.bonus && !t.forest && t.t !== 'mountains') b.icon('sun', 0.03, cx + 0.04, top + 0.002, cz - 0.04, { rx: -Math.PI / 2 }); if (t.rumor) { b.box(0.012, 0.045, 0.012, cx - 0.02, top + 0.022, cz, '#cfc6b0'); b.box(0.012, 0.03, 0.012, cx + 0.02, top + 0.015, cz, '#cfc6b0'); b.box(0.055, 0.01, 0.014, cx, top + 0.045, cz, '#ded6c2', { rz: -0.25 }); }
    }
    for (const q of g.villages) if (g.tiles[at(q.x, q.y)].seen) for (const [dx, dz, k] of [[0, -0.03, 1.15], [-0.034, 0.012, 0.9], [0.034, 0.012, 0.9]] as const) { b.cone(0.024 * k, 0.046 * k, X(q.x) + dx, 0.028 + 0.023 * k, Z(q.y) + dz, q.tribe === 'Lud Sosen' ? '#a8653a' : '#d9c39a', { n: 7 }); b.cone(0.0245 * k, 0.012 * k, X(q.x) + dx, 0.028 + 0.012 * k, Z(q.y) + dz, '#b8503a', { n: 7 }); }
    const [px, py] = g.port, c = NATION[g.nation].colors; for (const [dx, dz, k] of [[-0.03, -0.03, 1], [0.024, -0.034, 0.85], [0.0, 0.0, 0.8]] as const) { b.box(0.034 * k, 0.026 * k, 0.028 * k, X(px) + dx, 0.028 + 0.013 * k, Z(py) + dz, '#efe2c2'); b.roof(0.042 * k, 0.018 * k, 0.036 * k, X(px) + dx, 0.028 + 0.026 * k, Z(py) + dz, '#a4452b'); }
    if (g.levels.fort) for (const s of [-1, 1]) { b.box(0.11, 0.018, 0.006, X(px), 0.037, Z(py) + s * 0.056, g.levels.fort > 1 ? '#a39d90' : '#7a5230'); b.box(0.006, 0.018, 0.11, X(px) + s * 0.056, 0.037, Z(py), g.levels.fort > 1 ? '#a39d90' : '#7a5230'); }
    b.cyl(0.0022, 0.0022, 0.12, X(px) - 0.05, 0.088, Z(py) - 0.05, '#4a3220', { n: 5 }); b.box(0.046, 0.009, 0.002, X(px) - 0.026, 0.142, Z(py) - 0.05, c[0], { jit: 0 }); b.box(0.046, 0.009, 0.002, X(px) - 0.026, 0.133, Z(py) - 0.05, c[1], { jit: 0 }); b.box(0.046, 0.009, 0.002, X(px) - 0.026, 0.124, Z(py) - 0.05, c[2], { jit: 0 });
    swap(this.land, b);
  }
  update(dt: number, t: number) { if (this.bellT < 1) { this.bellT = Math.min(1, this.bellT + dt); this.bell.rotation.z = Math.sin(this.bellT * 26) * 0.28 * (1 - this.bellT); } if (this.raid.visible) this.raid.position.y = 0.022 + Math.sin(t * 2) * 0.003; }
}
function swapGeo(m: Mesh, g: Mesh['geometry']) { m.geometry = g; }
