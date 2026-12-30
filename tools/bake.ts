// Wypala modele z biblioteki IWSDK do jednej siatki z kolorami wierzchołków (Int16 pozycje, Uint8 kolory).
import { Mesh, Color, Vector3, Box3, InstancedMesh, Matrix4, type Material } from 'three';
import { writeFileSync } from 'node:fs';
import { makeAsset } from './iwsdk-assets/assets/index';
const list: [string, string, any][] = [['ship', 'pirateShip', { variant: 'player' }], ['enemy', 'pirateShip', { variant: 'enemy' }], ['palm', 'tree', { variant: 'palm' }], ['pine', 'tree', { variant: 'pine' }], ];
for (const [out, id, opt] of list) {
  const o = makeAsset(id as any, opt); o.updateMatrixWorld(true); const pos: number[] = [], col: number[] = []; const v = new Vector3(), c = new Color(), m = new Matrix4(); const kinds = new Set<string>();
  o.traverseVisible((n) => { const h = n as Mesh; if (!h.isMesh || h.name === 'hit') return; const g = h.geometry, p = g.attributes.position, vc = g.attributes.color, mats = (Array.isArray(h.material) ? h.material : [h.material]) as any[]; const idx = g.index; const N = idx ? idx.count : p.count;
    const groups = g.groups.length && Array.isArray(h.material) ? g.groups : [{ start: 0, count: N, materialIndex: 0 }]; const inst = (h as any).isInstancedMesh ? (h as InstancedMesh).count : 1;
    for (let q = 0; q < inst; q++) { m.copy(h.matrixWorld); if ((h as any).isInstancedMesh) { const im = new Matrix4(); (h as InstancedMesh).getMatrixAt(q, im); m.multiply(im); }
      for (const gr of groups) { const mt = mats[gr.materialIndex ?? 0] as Material & { color?: Color; opacity: number; map?: any }; if (!mt || mt.opacity < 0.35) continue; if (mt.map) kinds.add('map:' + mt.name); const flip = m.determinant() < 0;
        for (let i = gr.start; i < Math.min(N, gr.start + gr.count); i++) { let j = i; if (flip) { const k = (i - gr.start) % 3; j = k === 1 ? i + 1 : k === 2 ? i - 1 : i; } const a = idx ? idx.getX(j) : j; v.fromBufferAttribute(p, a).applyMatrix4(m); pos.push(v.x, v.y, v.z); c.copy(mt.color ?? new Color(1, 1, 1)); if (vc && (mt as any).vertexColors) { c.r *= vc.getX(a); c.g *= vc.getY(a); c.b *= vc.getZ(a); } c.convertLinearToSRGB(); col.push(c.r, c.g, c.b); } } } });
  // scal powtórzone wierzchołki
  const map = new Map<string, number>(), P: number[] = [], C: number[] = [], I: number[] = []; const box = new Box3().setFromArray(pos), s = Math.max(...box.min.toArray().map(Math.abs), ...box.max.toArray().map(Math.abs)) / 32767;
  for (let i = 0; i < pos.length; i += 3) { const q = [0, 1, 2].map((k) => Math.round(pos[i + k] / s)), w = [0, 1, 2].map((k) => Math.max(0, Math.min(255, Math.round(col[i + k] * 255)))); const key = q.join() + '|' + w.join(); let n = map.get(key); if (n === undefined) { n = P.length / 3; map.set(key, n); P.push(...q); C.push(...w); } I.push(n); }
  const I2: number[] = []; for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && I[i + 1] !== I[i + 2] && I[i] !== I[i + 2]) I2.push(I[i], I[i + 1], I[i + 2]);
  const nv = P.length / 3, pad = (4 - ((nv * 9) % 4)) % 4, buf = new ArrayBuffer(12 + nv * 6 + nv * 3 + pad + I2.length * 4); const d = new DataView(buf); d.setUint32(0, nv, true); d.setUint32(4, I2.length, true); d.setFloat32(8, s, true);
  new Int16Array(buf, 12, nv * 3).set(P); new Uint8Array(buf, 12 + nv * 6, nv * 3).set(C); new Uint32Array(buf, 12 + nv * 9 + pad, I2.length).set(I2);
  writeFileSync(`src/gfx/models/${out}.bin`, Buffer.from(buf)); console.log(out, 'tri', I2.length / 3, 'v', nv, (buf.byteLength / 1024) | 0, 'KB', box.min.toArray().map((x) => +x.toFixed(2)), box.max.toArray().map((x) => +x.toFixed(2)), [...kinds].join());
}
