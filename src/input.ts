/** Jedna warstwa wejścia dla kontrolerów, dłoni i myszy: promień, naciśnięcie, przeciąganie, teleport. */
import { AdditiveBlending, BoxGeometry, createSystem, InputComponent, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, Quaternion, Raycaster, RingGeometry, SphereGeometry, Vector2, Vector3, type Intersection, type World } from '@iwsdk/core';
import { play, startAudio } from './audio';

export interface Drag { move(p: Pointer): void; up(p: Pointer): void }
export interface Interactable { obj: Object3D; onHover?(hit: Intersection | null, p: Pointer): void; onDown?(hit: Intersection, p: Pointer): Drag | void; tip?(hit: Intersection): string | null; near?: number; enabled?: () => boolean }
export class Pointer {
  ray = new Raycaster(); active = false; hand = new Vector3(); quat = new Quaternion(); select = false; squeeze = false; drag: Drag | null = null; hover: Interactable | null = null; hit: Intersection | null = null; aimTp = false;
  line: Mesh; dot: Mesh; near = false;
  constructor(public id: 'left' | 'right' | 'mouse', private world: World) {
    const g = new BoxGeometry(0.004, 0.004, 1); g.translate(0, 0, -0.5); this.line = new Mesh(g, new MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.45, blending: AdditiveBlending, depthWrite: false })); this.dot = new Mesh(new SphereGeometry(0.009, 8, 6), new MeshBasicMaterial({ color: '#ffe9b0' })); this.line.visible = this.dot.visible = false; this.line.frustumCulled = false; world.scene.add(this.line, this.dot);
  }
  get origin() { return this.ray.ray.origin; } get dir() { return this.ray.ray.direction; }
  pulse(a: number, ms: number) { if (this.id === 'mouse') return; try { const gp = this.world.input.xr.gamepads[this.id]?.gamepad as any; void gp?.hapticActuators?.[0]?.pulse?.(a, ms); } catch { /* brak wibracji */ } }
  /** Odległość punktu od promienia, a przy dłoni w pobliżu od samej dłoni. */
  distTo(p: Vector3) { return Math.min(this.id === 'mouse' ? 99 : this.hand.distanceTo(p), this.ray.ray.distanceToPoint(p)); }
}
const items = new Set<Interactable>(), byObj = new Map<Object3D, Interactable>(), blockers: Object3D[] = [], floors: Object3D[] = []; let list: Object3D[] = [], dirty = true;
export function add(i: Interactable) { items.add(i); byObj.set(i.obj, i); dirty = true; return i; }
export function remove(i: Interactable) { items.delete(i); byObj.delete(i.obj); dirty = true; }
export const addBlocker = (o: Object3D) => { blockers.push(o); dirty = true; };
export const addFloor = (o: Object3D) => { floors.push(o); dirty = true; };

export const input = { pointers: [] as Pointer[], world: null as unknown as World, smooth: false, snap: 30, lift: 0, speed: 1, invert: false, run: false, onWalk: () => {}, onTip: (_: string | null, __: Vector3 | null) => {}, onTeleport: () => {}, look: { yaw: 0, pitch: 0 }, fade: 0, keys: new Set<string>(), first: false };
const UP = new Vector3(0, 1, 0), t1 = new Vector3(), t2 = new Vector3(), t3 = new Vector3(), Z = new Vector3(0, 0, -1), q1 = new Quaternion();
let ring: Mesh, veil: Mesh, vign: Mesh, pending: Vector3 | null = null, pendingYaw: number | null = null, fadeT = 0, snapArmed = true, pitch0 = -0.12;

/** Przyciemnienie brzegów widoku przy ruchu w goglach. */
export const vignette = (on: boolean) => { vign.visible = on; };
/** Teleport z krótkim zaciemnieniem. yaw podany = gracz ma patrzeć w tę stronę. */
export function goTo(x: number, y: number, z: number, yaw?: number, pitch = -0.12) { pitch0 = pitch; pending = new Vector3(x, y, z); pendingYaw = yaw ?? null; fadeT = 0.0001; }
function place(p: Vector3, yaw: number | null) {
  const w = input.world, pl = w.player, xr = w.renderer.xr.isPresenting;
  if (yaw !== null) { if (xr) { const f = t1.set(0, 0, -1).applyQuaternion(w.camera.getWorldQuaternion(q1)); const cur = Math.atan2(-f.x, -f.z); turn(yaw - cur); } else { input.look.yaw = yaw; input.look.pitch = pitch0; } }
  pl.updateMatrixWorld(true); w.camera.getWorldPosition(t2); pl.position.x += p.x - t2.x; pl.position.z += p.z - t2.z; pl.position.y = p.y + input.lift; input.onTeleport();
}
function turn(a: number) { const w = input.world, pl = w.player; pl.updateMatrixWorld(true); w.camera.getWorldPosition(t2); pl.rotateY(a); pl.updateMatrixWorld(true); w.camera.getWorldPosition(t3); pl.position.x += t2.x - t3.x; pl.position.z += t2.z - t3.z; }

export class InputSystem extends createSystem({}) {
  private mouse = new Vector2(); private mDown = false; private mLook = false; private last = new Vector2(); 
  init() {
    const w = this.world; input.world = w; input.pointers = (['left', 'right', 'mouse'] as const).map((id) => new Pointer(id, w)); for (const p of input.pointers) p.ray.near = 0.02;
    ring = new Mesh(new RingGeometry(0.22, 0.32, 24), new MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.85, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; w.scene.add(ring);
    veil = new Mesh(new PlaneGeometry(4, 4), new MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); veil.position.z = -0.3; veil.renderOrder = 999; veil.visible = false; w.camera.add(veil);
    vign = new Mesh(new RingGeometry(0.17, 0.9, 28), new MeshBasicMaterial({ color: '#000', depthTest: false, depthWrite: false, fog: false })); vign.position.z = -0.25; vign.renderOrder = 998; vign.visible = false; w.camera.add(vign);
    const c = w.renderer.domElement, set = (e: PointerEvent) => { const r = c.getBoundingClientRect(); this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); };
    c.style.touchAction = 'none'; c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('pointerdown', (e) => { set(e); startAudio(); this.last.set(e.clientX, e.clientY); if (e.button === 2) { this.mLook = true; return; } this.aimMouse(); this.cast(input.pointers[2]); this.mDown = true; });
    addEventListener('pointermove', (e) => { set(e); if (this.mLook) { const touch = e.pointerType === 'touch', k = (touch ? 0.004 : 0.0034) * (touch !== input.invert ? 1 : -1); /* mysz: widok idzie za ręką, palec: ciągnie świat */ input.look.yaw += (e.clientX - this.last.x) * k; input.look.pitch = Math.max(-1.2, Math.min(1, input.look.pitch + (e.clientY - this.last.y) * k)); } this.last.set(e.clientX, e.clientY); });
    addEventListener('pointerup', () => { this.mDown = this.mLook = false; }); addEventListener('blur', () => { this.mDown = this.mLook = false; input.keys.clear(); });
    addEventListener('keydown', (e) => { input.keys.add(e.code); }); addEventListener('keyup', (e) => input.keys.delete(e.code));
  }
  private aimMouse() { const p = input.pointers[2]; this.camera.updateMatrixWorld(true); p.ray.setFromCamera(this.mouse, this.camera); p.ray.near = 0.02; p.hand.copy(p.origin).addScaledVector(p.dir, 0.6); this.camera.getWorldQuaternion(p.quat); }
  private rebuild() { list = [...blockers, ...floors]; for (const i of items) list.push(i.obj); dirty = false; }
  private cast(p: Pointer) {
    if (dirty) this.rebuild(); p.hit = null; p.near = false; let found: Interactable | null = null;
    if (p.id !== 'mouse') { let best = 1; for (const i of items) if (i.near && vis(i)) { i.obj.getWorldPosition(t1); const d = t1.distanceTo(p.hand) / i.near; if (d < best) { best = d; found = i; } } if (found) { found.obj.getWorldPosition(t1); p.hit = { distance: 0.05, point: t1.clone(), object: found.obj } as unknown as Intersection; p.near = true; } }
    if (!found) for (const h of p.ray.intersectObjects(list, false)) { let o: Object3D | null = h.object, it = byObj.get(o); while (!it && o) { o = o.parent; if (o) it = byObj.get(o); } if (it) { if (!vis(it)) continue; found = it; } p.hit = h; break; }
    if (p.hover && p.hover !== found) p.hover.onHover?.(null, p); p.hover = found; if (found) found.onHover?.(p.hit!, p);
  }
  update(dt: number) {
    const w = this.world, xr = w.renderer.xr.isPresenting, pads = this.input.xr; this.player.updateMatrixWorld(true);
    if (!xr) { this.camera.rotation.set(input.look.pitch, 0, 0, 'YXZ'); this.camera.position.set(0, 1.62, 0); this.player.rotation.y = input.look.yaw; }
    let tip: string | null = null, tipAt: Vector3 | null = null, tp: Vector3 | null = null;
    for (const p of input.pointers) {
      let sel = false, sq = false, stickUp = false;
      if (p.id === 'mouse') { p.active = !xr; if (p.active) { this.aimMouse(); sel = this.mDown; } } else {
        const src = xr ? pads.getPrimaryInputSource(p.id) : undefined; p.active = !!src;
        if (src) { const rs = this.player.raySpaces[p.id], gs = this.player.gripSpaces[p.id]; rs.getWorldPosition(p.origin); rs.getWorldQuaternion(p.quat); p.dir.copy(Z).applyQuaternion(p.quat).normalize(); gs.getWorldPosition(p.hand); p.ray.camera = this.camera; const g = pads.gamepads[p.id]; sel = pads.getSelectState(p.id).active || !!g?.getSelecting(); sq = !!g?.getButtonPressed(InputComponent.Squeeze);
          const ax = g?.getAxesValues(InputComponent.Thumbstick); if (ax) { stickUp = ax.y < -0.7 && (p.id === 'right' || !input.smooth);
            if (p.id === 'right') { if (Math.abs(ax.x) > 0.7 && snapArmed) { snapArmed = false; turn(-Math.sign(ax.x) * input.snap * Math.PI / 180); play('click', 0.3); } else if (Math.abs(ax.x) < 0.3) snapArmed = true; }
            else if (input.smooth) { const push = Math.hypot(ax.x, ax.y); if (push < 0.2) this.dash = false; else if (g!.getButtonPressed(InputComponent.Thumbstick)) this.dash = true; this.walk(ax.x, ax.y, dt, this.dash); } } }
      }
      if (!p.active) { p.line.visible = p.dot.visible = false; if (p.drag) { p.drag.up(p); p.drag = null; } p.select = p.squeeze = false; if (p.hover) { p.hover.onHover?.(null, p); p.hover = null; } continue; }
      const press = (sel && !p.select) || (sq && !p.squeeze), hold = sel || sq; p.select = sel; p.squeeze = sq;
      if (!p.drag) this.cast(p); if (press && !input.first) { input.first = true; startAudio(); }
      const floor = p.hit && !p.hover && floors.includes(p.hit.object) ? p.hit : null;
      if (press && !p.drag) { if (p.hover) { p.pulse(0.25, 15); p.drag = p.hover.onDown?.(p.hit!, p) ?? null; } else if (sel && p.id === 'mouse' && !floor) { this.mLook = true; } else if (sel && floor) p.aimTp = true; }
      if (stickUp) p.aimTp = true;
      if (p.drag) { if (hold) p.drag.move(p); else { const d = p.drag; p.drag = null; d.up(p); } }
      if (p.aimTp) { const ok = floor && floor.distance < 40; if (ok) tp = floor.point; if (!(hold || stickUp)) { p.aimTp = false; if (ok) { goTo(floor.point.x, floor.point.y, floor.point.z); play('whoosh', 0.4); } tp = null; } }
      if (p.hover?.tip && p.hit && !p.drag) { tip = p.hover.tip(p.hit); tipAt = p.hit.point; }
      if (p.id !== 'mouse') { const L = p.near ? 0.03 : Math.min(p.hit?.distance ?? 6, 30); p.line.visible = !p.near; p.line.position.copy(p.origin); p.line.quaternion.copy(p.quat); p.line.scale.set(1, 1, Math.min(L, 6)); p.dot.visible = !!p.hit && !p.near; if (p.hit) { p.dot.position.copy(p.hit.point); p.dot.scale.setScalar(Math.max(0.8, p.hit.distance * 0.5)); } } else this.renderer.domElement.style.cursor = p.drag ? 'grabbing' : p.hover ? 'pointer' : 'default';
    }
    ring.visible = !!tp; if (tp) ring.position.copy(tp).addScaledVector(UP, 0.03); input.onTip(tip, tipAt);
    if (!xr) { const k = input.keys, f = +(k.has('KeyW') || k.has('ArrowUp')) - +(k.has('KeyS') || k.has('ArrowDown')), s = +k.has('KeyD') - +k.has('KeyA'), r = +k.has('ArrowLeft') - +k.has('ArrowRight'); input.look.yaw += r * dt * 1.8; if (f || s) this.walk(s, -f, dt, k.has('ShiftLeft') || k.has('ShiftRight')); }
    if (fadeT > 0) { fadeT += dt; if (pending && fadeT > 0.14) { place(pending, pendingYaw); pending = null; } const a = fadeT < 0.14 ? fadeT / 0.14 : Math.max(0, 1 - (fadeT - 0.2) / 0.2); (veil.material as MeshBasicMaterial).opacity = Math.min(1, a); veil.visible = a > 0; if (fadeT > 0.4) { fadeT = 0; veil.visible = false; } }
  }
  private feet = new Raycaster(); private dash = false; private walked = 0; private from = new Vector3(); private step = new Vector3();
  /** Czy na drodze stoi ściana lub mebel (sprawdzane na wysokości pasa). */
  private blocked(dx: number, dz: number) { const d = Math.hypot(dx, dz); if (d < 1e-5) return true; this.feet.set(this.from, t3.set(dx / d, 0, dz / d)); this.feet.far = d + 0.28; const hit = this.feet.intersectObjects(blockers, false).length > 0; this.feet.far = Infinity; return hit; }
  private walk(x: number, y: number, dt: number, run: boolean) {
    const on = Math.hypot(x, y) > 0.2 && this.renderer.xr.isPresenting; vign.visible = on; if (Math.hypot(x, y) < 0.2) return;
    this.camera.getWorldQuaternion(q1); t1.set(x, 0, y).applyQuaternion(q1); t1.y = 0; t1.normalize().multiplyScalar((this.renderer.xr.isPresenting ? (run ? 4 : 2.2) : run ? 7 : 3.4) * input.speed * Math.min(1, Math.hypot(x, y)) * Math.min(dt, 0.1)); this.camera.getWorldPosition(t2); const pl = this.player; this.from.set(t2.x, pl.position.y - input.lift + 1, t2.z); this.step.copy(t1);
    if (this.blocked(t1.x, t1.z)) { if (!this.blocked(t1.x, 0)) this.step.z = 0; else if (!this.blocked(0, t1.z)) this.step.x = 0; else return; } // ślizg wzdłuż ściany
    t1.copy(this.step); t2.add(t1);
    this.feet.set(t3.set(t2.x, pl.position.y - input.lift + 0.7, t2.z), t2.set(0, -1, 0)); const h = this.feet.intersectObjects(floors, false)[0]; if (h && h.distance < 1.4) { pl.position.x += t1.x; pl.position.z += t1.z; pl.position.y = h.point.y + input.lift; this.walked += dt; if (this.walked > 0.4) { this.walked = 0; input.onWalk(); } }
  }
}
function vis(i: Interactable) { if (i.enabled && !i.enabled()) return false; for (let o: Object3D | null = i.obj; o; o = o.parent) if (!o.visible) return false; return true; }
