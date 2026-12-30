/** Budowniczy siatek: dokładasz bryły z kolorem, dostajesz jedną siatkę i jedno wywołanie rysowania. */
import shipUrl from './models/ship.bin?url';
import enemyUrl from './models/enemy.bin?url';
import palmUrl from './models/palm.bin?url';
import pineUrl from './models/pine.bin?url';
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler, IcosahedronGeometry, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, SphereGeometry, Vector2, Vector3, DoubleSide } from '@iwsdk/core';
import { atlasTex, iconUV } from './icons';

export const MAT = new MeshLambertMaterial({ vertexColors: true, map: atlasTex, alphaTest: 0.5 });
export const MAT2 = new MeshLambertMaterial({ vertexColors: true, map: atlasTex, alphaTest: 0.5, side: DoubleSide });
export const GLOW = new MeshBasicMaterial({ vertexColors: true, fog: true });
export interface Opt { rx?: number; ry?: number; rz?: number; s?: [number, number, number]; jit?: number; icon?: string }
const whiteUV = iconUV('white'), WU = (whiteUV[0] + whiteUV[2]) / 2, WV = (whiteUV[1] + whiteUV[3]) / 2;
const m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), sc = new Vector3(), v = new Vector3(), a = new Vector3(), b2 = new Vector3(), n = new Vector3(), col = new Color();
let seed = 1; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

export class B {
  pos: number[] = []; col: number[] = []; uv: number[] = []; nor: number[] = [];
  private stack: Matrix4[] = [new Matrix4()];
  push(x: number, y: number, z: number, ry = 0, s = 1) { this.stack.push(this.stack[this.stack.length - 1].clone().multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, ry, 0)), new Vector3(s, s, s)))); return this; }
  pop() { this.stack.pop(); return this; }
  geo(g: BufferGeometry, x: number, y: number, z: number, color: string | number, o: Opt = {}) {
    e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); q.setFromEuler(e); p.set(x, y, z); sc.set(...(o.s ?? [1, 1, 1])); m.compose(p, q, sc).premultiply(this.stack[this.stack.length - 1]);
    const src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, U = src.attributes.uv, start = this.pos.length; const flip = m.determinant() < 0;
    for (let i = 0; i < P.count; i++) { const k = flip ? i - (i % 3) + (2 - (i % 3)) : i; v.fromBufferAttribute(P, k).applyMatrix4(m); this.pos.push(v.x, v.y, v.z); if (o.icon && U) { const [u0, v0, u1, v1] = iconUV(o.icon); this.uv.push(u0 + (u1 - u0) * U.getX(k), v0 + (v1 - v0) * U.getY(k)); } else this.uv.push(WU, WV); }
    const jit = o.jit ?? 0.05;
    for (let i = start; i < this.pos.length; i += 9) {
      v.fromArray(this.pos, i); a.fromArray(this.pos, i + 3); b2.fromArray(this.pos, i + 6); n.copy(a).sub(v).cross(b2.sub(v)).normalize(); for (let k = 0; k < 3; k++) this.nor.push(n.x, n.y, n.z);
      // ten sam odcień dla obu trójkątów prostokąta
      if (((i - start) / 9) % 2 === 0) { col.set(color); const f = 1 + (rand() - 0.5) * 2 * jit; col.r *= f; col.g *= f; col.b *= f; }
      for (let k = 0; k < 3; k++) this.col.push(col.r, col.g, col.b);
    }
    return this;
  }
  box(w: number, h: number, d: number, x: number, y: number, z: number, c: string | number, o?: Opt) { return this.geo(new BoxGeometry(w, h, d), x, y, z, c, o); }
  cyl(r0: number, r1: number, h: number, x: number, y: number, z: number, c: string | number, o?: Opt & { n?: number }) { return this.geo(new CylinderGeometry(r0, r1, h, o?.n ?? 8), x, y, z, c, o); }
  cone(r: number, h: number, x: number, y: number, z: number, c: string | number, o?: Opt & { n?: number }) { return this.geo(new ConeGeometry(r, h, o?.n ?? 7), x, y, z, c, o); }
  ball(r: number, x: number, y: number, z: number, c: string | number, o?: Opt & { d?: number }) { return this.geo(new IcosahedronGeometry(r, o?.d ?? 1), x, y, z, c, o); }
  dome(r: number, x: number, y: number, z: number, c: string | number, o?: Opt) { return this.geo(new SphereGeometry(r, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), x, y, z, c, o); }
  lathe(pts: [number, number][], x: number, y: number, z: number, c: string | number, o?: Opt & { n?: number }) { return this.geo(new LatheGeometry(pts.map(([r, h]) => new Vector2(r, h)), o?.n ?? 10), x, y, z, c, o); }
  icon(k: string, s: number, x: number, y: number, z: number, o: Opt = {}) { return this.geo(new PlaneGeometry(s, s), x, y, z, '#ffffff', { ...o, icon: k, jit: 0 }); }
  /** Dach dwuspadowy wzdłuż osi x. */
  roof(w: number, h: number, d: number, x: number, y: number, z: number, c: string | number, gable?: string) {
    const W = w / 2, Z = d / 2, g = new BufferGeometry(), t = (arr: number[]) => new BufferAttribute(new Float32Array(arr), 3);
    g.setAttribute('position', t([-W, 0, Z, W, 0, Z, W, h, 0, -W, 0, Z, W, h, 0, -W, h, 0, W, 0, -Z, -W, 0, -Z, -W, h, 0, W, 0, -Z, -W, h, 0, W, h, 0, -W, 0, -Z, W, 0, -Z, W, 0, Z, -W, 0, -Z, W, 0, Z, -W, 0, Z])); this.geo(g, x, y, z, c);
    const s = new BufferGeometry(), I = W - 0.18; s.setAttribute('position', t([I, 0, Z * 0.92, I, 0, -Z * 0.92, I, h * 0.92, 0, -I, 0, -Z * 0.92, -I, 0, Z * 0.92, -I, h * 0.92, 0])); return this.geo(s, x, y, z, gable ?? c);
  }
  build(): BufferGeometry {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2)); g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3)); return g;
  }
  mesh(shadow = true, mat = MAT): Mesh { const o = new Mesh(this.build(), mat); o.castShadow = shadow; o.receiveShadow = true; return o; }
}
/** Podmienia geometrię istniejącej siatki i zwalnia starą. */
export function swap(o: Mesh, b: B) { o.geometry.dispose(); o.geometry = b.build(); }

const MODELS: Record<string, string> = { ship: shipUrl, enemy: enemyUrl, palm: palmUrl, pine: pineUrl };
/** W wersji jednoplikowej adres jest od razu treścią (data:), a tam fetch bywa zablokowany. */
async function bytes(url: string): Promise<ArrayBuffer> { if (!url.startsWith('data:')) return (await fetch(url)).arrayBuffer(); const t = atob(url.slice(url.indexOf(',') + 1)), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; }
/** Wczytuje siatkę z tools/bake.ts. */
export async function loadBin(name: string): Promise<BufferGeometry> {
  const buf = await bytes(MODELS[name]), d = new DataView(buf), nv = d.getUint32(0, true), ni = d.getUint32(4, true), s = d.getFloat32(8, true);
  const P = new Int16Array(buf, 12, nv * 3), C = new Uint8Array(buf, 12 + nv * 6, nv * 3), I = new Uint32Array(buf, 12 + nv * 9 + ((4 - ((nv * 9) % 4)) % 4), ni);
  const pos = new Float32Array(nv * 3), co = new Float32Array(nv * 3), uv = new Float32Array(nv * 2); for (let i = 0; i < nv; i++) { pos[i * 3] = P[i * 3] * s; pos[i * 3 + 1] = P[i * 3 + 1] * s; pos[i * 3 + 2] = P[i * 3 + 2] * s; col.setRGB(C[i * 3] / 255, C[i * 3 + 1] / 255, C[i * 3 + 2] / 255, 'srgb'); co[i * 3] = col.r; co[i * 3 + 1] = col.g; co[i * 3 + 2] = col.b; uv[i * 2] = WU; uv[i * 2 + 1] = WV; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(co, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(new BufferAttribute(I, 1)); g.computeVertexNormals(); return g;
}

/** Postać low poly, 1.7 m, przodem do +z. */
export function figure(b: B, o: { coat: string; legs?: string; hat?: string | null; hair?: string; skin?: string; cloak?: string; band?: string; long?: boolean }) {
  const skin = o.skin ?? '#d9a679', legs = o.legs ?? '#4a3a2c';
  for (const x of [-0.1, 0.1]) { b.box(0.14, 0.62, 0.16, x, 0.43, 0, legs); b.box(0.15, 0.12, 0.26, x, 0.06, 0.04, '#2e2119'); }
  b.lathe([[0.27, 0], [0.24, 0.2], [0.2, 0.36], [0.23, 0.58], [0.1, 0.68]], 0, 0.66, 0, o.coat, { n: 8, s: [1, 1, 0.72] }); b.box(0.42, 0.06, 0.32, 0, 0.98, 0, '#5a3d22');
  for (const x of [-1, 1]) { b.cyl(0.055, 0.07, 0.52, x * 0.29, 1.05, 0.03, o.coat, { rz: x * 0.16, n: 6 }); b.ball(0.055, x * 0.33, 0.77, 0.05, skin, { d: 0 }); }
  b.ball(0.125, 0, 1.47, 0.01, skin, { s: [0.92, 1.12, 1] }); b.box(0.03, 0.045, 0.04, 0, 1.45, 0.135, skin); for (const x of [-0.045, 0.045]) b.box(0.022, 0.026, 0.01, x, 1.49, 0.128, '#22180f');
  b.ball(0.135, 0, 1.51, -0.035, o.hair ?? '#4b301b', { s: [1, 0.95, 0.9] }); if (o.long) for (const x of [-0.11, 0.11]) b.box(0.05, 0.34, 0.07, x, 1.32, -0.01, o.hair ?? '#1f1713');
  if (o.hat) { b.cyl(0.24, 0.24, 0.03, 0, 1.6, 0, o.hat, { n: 10 }); b.cyl(0.1, 0.14, 0.16, 0, 1.68, 0, o.hat, { n: 8 }); }
  if (o.band) { b.cyl(0.133, 0.137, 0.045, 0, 1.55, 0, o.band, { n: 10 }); b.box(0.03, 0.22, 0.012, 0.05, 1.7, -0.13, '#f1ead8', { rz: -0.15 }); }
  if (o.cloak) { b.lathe([[0.36, 0], [0.31, 0.35], [0.25, 0.62], [0.12, 0.74]], 0, 0.64, -0.04, o.cloak, { n: 9, s: [1, 1, 0.8] }); b.lathe([[0.345, 0.09], [0.335, 0.17]], 0, 0.64, -0.04, '#e8d9b0', { n: 9, s: [1.01, 1, 0.82] }); }
}
