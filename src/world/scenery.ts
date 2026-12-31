/** Stała sceneria: ziemia, morze, niebo, dom gubernatora, port, magazyn, namiot, fort. Oś -z to morze. */
import { BackSide, BoxGeometry, Color, DirectionalLight, Fog, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PCFShadowMap, PlaneGeometry, PointLight, ShaderMaterial, SphereGeometry, type World } from '@iwsdk/core';
import { B, figure, GLOW, loadBin, MAT, swap } from '../gfx/build';
import { addBlocker, addFloor } from '../input';
import { BUILDING, type BuildingId } from '../core/data';
import { app } from '../app';
import { REGION } from '../core/regions';
import type { Game } from '../core/state';

export const FORT_Y = 2.6, SEA_Y = -1.15;
/** Środek nabrzeża portu w Europie, daleko za zatoką. */
export const HARBOR = [-80, 0, -80] as const;
export const SPOT = {
  harbor: [HARBOR[0], 0.04, HARBOR[2], 0],
  map: [-2, 0.15, 7.95, 0], colony: [2.15, 0.15, 7.75, 0], build: [3.25, 0.15, 8.15, -Math.PI / 2], congress: [3.25, 0.15, 5.6, -Math.PI / 2], europe: [-3.2, 0.15, 5.6, Math.PI / 2],
  pier: [-5.1, 0, -18.7, -0.45], store: [-13.2, 0, -1.3, Math.PI / 2], tent: [11, 0, -1.9, 0], fort: [24.55, FORT_Y, -11.9, 0], plaza: [0, 0, -4, 0],
} as const;
/** Widok z końca mola na miasto: tło menu głównego. */
export const TITLE = [-5, 0, -34, Math.PI] as const;
const STONE = '#8f8a80', STONE2 = '#a39d90', WOOD = '#7a5230', WOOD2 = '#946539', DARK = '#4a3220', PLASTER = '#e4d5b4', TILE = '#a4452b', THATCH = '#b08d4a';

const LAMP: Record<string, [number, number, number]> = { map: [0, 2.7, 6.9], store: [-14.8, 3.1, -1.3], tent: [11.3, 2.2, -2.9] };
const box = (w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => { const o = new Mesh(new BoxGeometry(w, h, d)); o.position.set(x, y, z); o.rotation.y = ry; o.visible = false; o.updateMatrixWorld(true); addBlocker(o); return o; };
const floor = (w: number, d: number, x: number, y: number, z: number, rz = 0) => { const g = new PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.rotateZ(rz); const o = new Mesh(g); o.position.set(x, y, z); o.visible = false; o.updateMatrixWorld(true); addFloor(o); };

export function house(b: B, w: number, d: number, h: number, o: { wall?: string; roof?: string; icon?: string; stone?: boolean; chimney?: boolean; big?: boolean }) {
  const wall = o.wall ?? PLASTER; b.box(w + 0.2, 0.35, d + 0.2, 0, 0.17, 0, STONE); b.box(w, h, d, 0, h / 2 + 0.3, 0, wall, { jit: 0.03 });
  if (!o.stone) { for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) b.box(0.22, h, 0.22, x, h / 2 + 0.3, z, DARK); b.box(w + 0.06, 0.18, d + 0.06, 0, h * 0.55 + 0.3, 0, DARK); b.box(w + 0.1, 0.18, d + 0.1, 0, h + 0.25, 0, DARK); }
  b.roof(w + 0.8, h * 0.75, d + 1, 0, h + 0.3, 0, o.roof ?? TILE, wall);
  b.box(1, 1.9, 0.12, 0, 1.25, d / 2 + 0.02, '#5b3a1e'); b.box(0.08, 0.08, 0.1, 0.32, 1.25, d / 2 + 0.1, '#d9b24a');
  for (const x of w > 4 ? [-w * 0.32, w * 0.32] : [w * 0.33]) { b.box(0.9, 0.9, 0.1, x, 1.75, d / 2 + 0.02, DARK); b.box(0.74, 0.74, 0.12, x, 1.75, d / 2 + 0.03, '#f3cf78'); b.box(0.06, 0.74, 0.14, x, 1.75, d / 2 + 0.03, DARK); }
  if (o.chimney) { b.box(0.7, h * 1.3, 0.7, w * 0.3, h * 1.15, -d * 0.2, STONE2); b.box(0.85, 0.16, 0.85, w * 0.3, h * 1.8, -d * 0.2, STONE); }
  if (o.icon) { b.box(0.08, 0.08, 1, w * 0.18, h + 0.05, d / 2 + 0.5, DARK); b.box(0.95, 0.95, 0.06, w * 0.18, h - 0.55, d / 2 + 0.95, WOOD2); b.icon(o.icon, 0.8, w * 0.18, h - 0.55, d / 2 + 0.985); }
  if (o.big) { b.box(w * 0.55, h * 0.75, d * 0.8, w * 0.75, h * 0.38 + 0.2, 0, wall); b.roof(w * 0.6, h * 0.5, d * 0.95, w * 0.75, h * 0.78 + 0.1, 0, o.roof ?? TILE, wall); }
}
const PLOT: Partial<Record<BuildingId, { at: [number, number, number]; icon: string; wall?: string; roof?: string }>> = {
  carpenter: { at: [-11, 9, 0.5], icon: 'hammer', wall: '#c79a62', roof: THATCH }, smith: { at: [-18, 8, 0.7], icon: 'tools', wall: '#a59c8d' }, distillery: { at: [-25, 4, 1.1], icon: 'rum' },
  tobacconist: { at: [10, 8.5, -0.4], icon: 'cigars' }, weaver: { at: [17, 7.5, -0.55], icon: 'cloth', wall: '#d9c39a' }, furrier: { at: [24, 5, -0.8], icon: 'coats', wall: '#bb8d5b', roof: THATCH },
  armory: { at: [30, 0, -1.2], icon: 'muskets', wall: '#a59c8d' }, school: { at: [14, 16, -0.3], icon: 'book' }, press: { at: [-8, 17, 0.2], icon: 'book', wall: '#d9c39a' }, stable: { at: [-29, -4, 1.4], icon: 'horses', wall: '#a8743c', roof: THATCH }, customs: { at: [-13.5, -10.6, 0.5], icon: 'coin', wall: '#e9dcc0', roof: '#4d6a78' },
};
/** Zabudowa miasta i mury zależne od poziomów. Jedna siatka, przebudowa tylko po zmianie. */
export function town(b: B, g: Game, gun: number) {
  for (const k of Object.keys(PLOT) as BuildingId[]) { const p = PLOT[k]!, l = g.levels[k]; b.push(p.at[0], 0, p.at[1], p.at[2] + 0.0); if (l) { const s = 1 + (l - 1) * 0.14; house(b, 4.6 * s, 3.8 * s, 2.5 * s, { ...p, chimney: l > 1 || k === 'smith', big: l > 1 }); } else { b.box(3.4, 0.08, 3, 0, 0.04, 0, '#9c7b4d'); for (const x of [-1.7, 1.7]) for (const z of [-1.5, 1.5]) b.box(0.12, 0.8, 0.12, x, 0.4, z, WOOD); b.box(1.2, 0.3, 0.5, 0.3, 0.22, 0.2, WOOD2); } b.pop(); }
  // kościół na wzgórku za domem
  b.push(0, 0, 19, 0); const c = g.levels.church; if (c) { const s = c > 1 ? 1.35 : 1; house(b, 6 * s, 5 * s, 3.4 * s, { wall: '#efe7d3', roof: '#5b6a78' }); b.box(2.2 * s, 8 * s, 2.2 * s, -4 * s, 4 * s, 0, '#efe7d3'); b.cone(1.75 * s, 3.4 * s, -4 * s, 9.7 * s, 0, '#5b6a78', { n: 4, ry: Math.PI / 4 }); b.box(0.12, 1.2, 0.12, -4 * s, 12 * s, 0, '#d9b24a'); b.box(0.6, 0.12, 0.12, -4 * s, 12.1 * s, 0, '#d9b24a'); b.box(0.9, 1.3, 2.3 * s, -4 * s, 6.6 * s, 0, '#37302a'); } b.pop();
  // przystań i stocznia po lewej
  if (g.levels.docks) { for (let i = 0; i < 9; i++) b.box(2.4, 0.12, 0.5, -16.5, -0.1, -15 - i * 0.55, i % 2 ? WOOD : WOOD2); for (const z of [-15, -17.2, -19.4]) for (const x of [-17.6, -15.4]) b.cyl(0.12, 0.12, 2.6, x, -0.8, z, DARK); boat(b, -19, SEA_Y + 0.25, -17, 0.2, '#3f6fb5'); boat(b, -13.8, SEA_Y + 0.25, -18, -0.15, '#a4452b'); }
  if (g.levels.docks > 1) { b.push(-26, 0, -13); for (let i = 0; i < 7; i++) { b.box(0.2, 2.2, 0.2, -2, 1.1, i * 1.3 - 4, WOOD, { rz: 0.35 }); b.box(0.2, 2.2, 0.2, 2, 1.1, i * 1.3 - 4, WOOD, { rz: -0.35 }); b.box(3.4, 0.2, 0.2, 0, 0.2, i * 1.3 - 4, WOOD2); } b.box(0.4, 0.4, 9.5, 0, 0.3, 0, DARK); b.cyl(0.12, 0.15, 7, 4, 3.5, 0, WOOD); b.box(5, 0.18, 0.18, 2.4, 6.6, 0, WOOD, { rz: 0.35 }); b.pop(); }
  // fort: parapet drewniany, potem kamienny
  const f = g.levels.fort, wood = f <= 1, col = f >= 3 ? '#b9b2a3' : STONE2;
  for (let i = 0; i < 9; i++) { const x = 16.8 + i * 1.6, gap = [17.6, 20.8, 23.6 + 0.4, 27.2, 30].some((q) => Math.abs(q - x) < 0.75) || Math.abs(x - gun) < 0.8; if (gap) { b.box(1.6, 0.35, 0.7, x, FORT_Y + 0.17, -15.65, wood ? WOOD : col); continue; } if (wood && f) for (let k = 0; k < 4; k++) { b.cyl(0.19, 0.19, 1, x - 0.6 + k * 0.4, FORT_Y + 0.45, -15.65, k % 2 ? WOOD : WOOD2, { n: 6 }); b.cone(0.19, 0.3, x - 0.6 + k * 0.4, FORT_Y + 1.08, -15.65, WOOD2, { n: 6 }); } else if (wood) { b.ball(0.45, x - 0.4, FORT_Y + 0.25, -15.65, '#b79f70', { s: [1, 0.6, 0.8] }); b.ball(0.45, x + 0.4, FORT_Y + 0.25, -15.65, '#ad9565', { s: [1, 0.6, 0.8] }); b.ball(0.45, x, FORT_Y + 0.62, -15.65, '#b79f70', { s: [1, 0.6, 0.8] }); } else { b.box(1.6, 1.15, 0.7, x, FORT_Y + 0.57, -15.65, col); } }
  if (f >= 2) for (const x of [15.4, 31.6]) { b.cyl(1.7, 2.1, 6, x, 2.4, -15, col, { n: 9 }); b.cone(2.2, 2, x, 6.4, -15, f >= 3 ? '#4d6a78' : TILE, { n: 9 }); b.box(0.5, 0.8, 0.3, x, 3.9, -16.8, '#241a12'); }
  if (f >= 3) { b.box(5, 3.4, 3.2, 23.5, FORT_Y + 1.7, -7.4, col); for (let i = 0; i < 5; i++) b.box(0.6, 0.6, 0.5, 21.5 + i, FORT_Y + 3.7, -5.95, col); b.box(1, 1.9, 0.1, 23.5, FORT_Y + 0.95, -9.02, DARK); }
}
export function boat(b: B, x: number, y: number, z: number, ry: number, c: string) { b.push(x, y, z, ry); b.lathe([[0.02, 0], [0.5, 0.12], [0.72, 0.5], [0.66, 0.5], [0.42, 0.14]], 0, 0, 0, c, { n: 10, s: [0.9, 1, 2.3] }); for (const q of [-0.7, 0, 0.7]) b.box(1.05, 0.05, 0.22, 0, 0.36, q, WOOD2); b.box(0.06, 0.06, 2.6, 0.45, 0.55, 0.2, WOOD, { ry: 0.12 }); b.pop(); }

function hills(x: number, z: number): number {
  const back = Math.max(0, z - 26) * 0.16 + Math.max(0, Math.abs(x) - 42) * 0.12; return back * (0.75 + 0.45 * Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11)) + (back > 0.3 ? Math.sin(x * 0.5) * Math.cos(z * 0.6) * 0.5 : 0);
}
export interface Scenery { update(dt: number, t: number): void; refresh(g: Game): void; shadows(): void; town: Mesh; flag: Mesh }
export async function buildScenery(world: World, g: Game): Promise<Scenery> {
  const S = world.scene, R = world.renderer; S.background = new Color('#bfe0ea'); S.fog = new Fog('#c4dfe2', 70, 230); S.environment = null;
  const hemi = new HemisphereLight('#dfeeff', '#a98a62', 1.75), sun = new DirectionalLight('#ffe2b0', 2.5); sun.position.set(-26, 46, 30); sun.target.position.set(2, 0, -4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -38; sc.right = 38; sc.top = 32; sc.bottom = -30; sc.near = 5; sc.far = 120; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.09; S.add(hemi, sun, sun.target);
  R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  const lamp = new PointLight('#ffe6c2', 10, 13, 1.3); lamp.position.set(0, 2.7, 6.9); S.add(lamp);
  // niebo
  const sky = new Mesh(new SphereGeometry(210, 24, 12), new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float h=max(p.y,0.); vec3 c=mix(vec3(.80,.90,.90),vec3(.25,.55,.80),pow(h,.55)); vec3 s=normalize(vec3(-.42,.62,.5)); float d=max(dot(normalize(p),s),0.); c+=vec3(1.,.85,.5)*(pow(d,220.)*.9+pow(d,12.)*.14); gl_FragColor=vec4(c,1.); }' })); sky.userData.open = true; sky.renderOrder = -10; sky.frustumCulled = false; S.add(sky);
  const cb = new B(); const cl = (x: number, y: number, z: number, s: number) => { for (let i = 0; i < 5; i++) cb.ball(5 * s * (1 - Math.abs(i - 2) * 0.22), x + (i - 2) * 5.2 * s, y + (i % 2) * s, z, '#f7f5ec', { s: [1.2, 0.55, 0.8], jit: 0.03 }); }; cl(-70, 48, -140, 1.3); cl(40, 58, -150, 1.6); cl(110, 42, -90, 1.1); cl(-120, 40, 10, 1.2); cl(20, 62, 130, 1.5); const clouds = cb.mesh(false, GLOW as any); clouds.userData.open = true; S.add(clouds);
  // morze
  const water = new ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'uniform float t; varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); float k=smoothstep(140.,20.,length(p.xz)); p.y+=(sin(p.x*.35+t*1.1)*.10+cos(p.z*.42+t*.9)*.10+sin((p.x+p.z)*.9+t*1.7)*.045)*k; w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'varying vec3 w; uniform float t; void main(){ vec3 n=normalize(cross(dFdx(w),dFdy(w))); if(n.y<0.)n=-n; float d=length(w-cameraPosition); float l=clamp(dot(n,normalize(vec3(-.45,.75,.5))),0.,1.); float shore=smoothstep(-34.,-13.,w.z+sin(w.x*.35+t*.4)*1.2); vec3 c=mix(vec3(.07,.33,.47),vec3(.20,.60,.62),shore); c*=.72+.42*l; float gl=step(.985,sin(w.x*3.1+t*1.3)*sin(w.z*2.7-t)*.5+.5); c+=gl*.28*smoothstep(70.,8.,d); float foam=smoothstep(.0,.8,sin(w.z*2.+t*1.1+sin(w.x*.7)*1.6)-.35)*smoothstep(-18.,-14.,w.z); c=mix(c,vec3(.93,.97,.95),foam*.55); c=mix(c,vec3(.77,.875,.886),smoothstep(70.,230.,d)); gl_FragColor=vec4(pow(c,vec3(1./1.15)),1.); }' });
  const wg = new PlaneGeometry(420, 260, 120, 74); wg.rotateX(-Math.PI / 2); const sea = new Mesh(wg, water); sea.position.set(0, SEA_Y, -118); sea.frustumCulled = false; sea.name = 'sea'; sea.userData.open = true; S.add(sea);
  // ziemia
  const gb = new B(), N = 3; for (let x = -99; x < 99; x += N) for (let z = -20; z < 100; z += N) {
    const h = (a: number, c: number) => (c < -13 && !(a > -11 && a < 33) ? -0.28 * (-13 - c) - 0.02 : c < -13 ? -0.4 : hills(a, c)); const p = [[x, z], [x + N, z], [x + N, z + N], [x, z + N]].map(([a, c]) => [a, h(a, c), c]); const mx = x + 1.5, mz = z + 1.5, plaza = Math.abs(mx - 3) < 26 && mz < 12, path = Math.abs(mx) < 2.5 && mz < 20; const col = mz < -11 && !(mx > -11 && mx < 33) ? '#dcc791' : path ? '#c4a877' : plaza ? '#c2ab74' : mz > 40 || Math.abs(mx) > 55 ? '#5f8f3e' : '#79a548';
    const s = gb.pos.length; for (const i of [0, 2, 1, 0, 3, 2]) gb.pos.push(...p[i]); void s; const c = new Color(col), f = 0.94 + ((Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1) * 0.06; for (let i = 0; i < 6; i++) { gb.col.push(c.r * f, c.g * f, c.b * f); gb.uv.push(gbU, gbV); }
    for (const [i, j, k] of [[0, 2, 1], [0, 3, 2]]) { const a = p[i], b = p[j], q = p[k], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2]; const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], L = Math.hypot(...n) || 1; for (let r = 0; r < 3; r++) gb.nor.push(n[0] / L, n[1] / L, n[2] / L); }
  }
  const soil = MAT.clone(), ground = gb.mesh(false, soil as any); S.add(ground);
  const b = new B(); quay(b); governor(b); storehouse(b); tentHouse(b); bastion(b); S.add(b.mesh());
  // las i palmy
  const o = new Object3D(); const plant = async (name: string, spots: [number, number, number][], shadow: boolean) => { const im = new InstancedMesh(await loadBin(name), MAT, spots.length); spots.forEach(([x, z, s], i) => { o.position.set(x, Math.max(0, hills(x, z)) - 0.05, z); o.rotation.y = i * 2.4; o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = shadow; im.receiveShadow = false; S.add(im); return im; };
  const pines: [number, number, number][] = []; for (let i = 0; i < 150; i++) { const a = (i * 0.618) % 1, x = -88 + a * 176, z = 27 + ((i * 7.31) % 46); pines.push([x, z, 1.1 + ((i * 3.7) % 1) * 0.8]); } for (let i = 0; i < 26; i++) { pines.push([-38 - ((i * 5.3) % 40), -6 + ((i * 7.7) % 34), 1.2], [40 + ((i * 6.1) % 40), -6 + ((i * 8.3) % 34), 1.2]); }
  const yard: [number, number, number][] = [[-9.3, -9.5, 0.9], [-23, -9, 1], [13.6, -11.3, 0.95], [7.2, 1.2, 0.85], [-7.6, 1.5, 0.9], [35, -9, 1.1], [-34, -10, 1.15]]; const [, palms, firs] = await Promise.all([plant('pine', pines, false), plant('palm', yard, true), plant('pine', yard.map(([x, z, s]) => [x, z, s * 0.75]), true)]);
  const mesh = new Mesh(new B().build(), MAT); mesh.castShadow = mesh.receiveShadow = true; S.add(mesh);
  const flag = new Mesh(new PlaneGeometry(2.4, 1.5, 8, 1), new MeshBasicMaterial({ side: 2, vertexColors: false })); flag.position.set(16.9, 10.3, -9); S.add(flag);
  const lamps = new B(); for (const [x, y, z] of [[-4.6, 2.3, 9.9], [4.6, 2.3, 9.9], [-3.3, 1.72, -23.5], [-13.2, 3.5, -1.3], [12.7, 2.0, -6.2]] as const) lamps.ball(0.09, x, y, z, '#ffd76a', { d: 0 }); lamps.box(0.7, 0.25, 0.1, 0, 0.42, 10.08, '#ff8a2a'); S.add(lamps.mesh(false, GLOW as any));
  collide();
  const fp = flag.geometry.attributes.position;
  return {
    town: mesh, flag, shadows: () => { R.shadowMap.needsUpdate = true; },
    refresh(game) { const y = Math.abs(REGION[game.region].lat(game.port[1])); palms.visible = y <= 38.5; firs.visible = !palms.visible; soil.color.set(y > 49.5 ? '#d3e4ea' : y > 38.5 ? '#eef6e6' : y > 27.5 ? '#ffffff' : '#fff0cc'); const tb = new B(); town(tb, game, 24); swap(mesh, tb); R.shadowMap.needsUpdate = true; },
    update(_dt, t) { water.uniforms.t.value = t; const L = LAMP[app.spot] ?? LAMP.map; if (lamp.position.x !== L[0]) lamp.position.set(L[0], L[1], L[2]); clouds.position.x = Math.sin(t * 0.004) * 30; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(t * 4 - x * 2.4) * 0.16 * (x + 1.2)); } fp.needsUpdate = true; },
  };
}
const _u = new B().box(1, 1, 1, 0, 0, 0, '#fff').uv, gbU = _u[0], gbV = _u[1];

function quay(b: B) {
  b.box(44, 1.9, 1.2, 11, -0.94, -13.5, STONE2); for (let i = 0; i < 27; i++) b.box(1.56, 0.14, 1.3, -10.2 + i * 1.62, 0.02, -13.5, i % 2 ? '#a8a294' : '#989285');
  for (let i = 0; i < 46; i++) b.box(4, 0.1, 0.46, -5, -0.05, -14.3 - i * 0.48, i % 3 ? WOOD2 : WOOD, { jit: 0.09 }); for (const x of [-6.8, -3.2]) { b.box(0.22, 0.25, 22, x, -0.2, -25, DARK); for (let i = 0; i < 8; i++) { b.cyl(0.17, 0.17, 3.2, x, -0.9, -15 - i * 3, DARK); if (i % 2) b.cyl(0.2, 0.2, 0.1, x, 0.72, -15 - i * 3, WOOD2); } }
  crate(b, -6.2, 0, -21.5, 0.8, 'food'); crate(b, -6.25, 0.8, -21.45, 0.6, 'cloth'); barrel(b, -6.3, 0, -23, 1); barrel(b, -5.7, 0, -23.4, 1); crate(b, 3.4, 0, -11.8, 0.9, 'tobacco'); barrel(b, 4.5, 0, -12.1, 1); barrel(b, 5.1, 0, -11.6, 1);
  b.cyl(0.05, 0.06, 1.8, -3.3, 0.9, -23.5, DARK); b.box(0.24, 0.3, 0.24, -3.3, 1.72, -23.5, '#3a2c20', { jit: 0 });
  // żuraw portowy
  b.box(0.35, 5, 0.35, 7.5, 2.5, -12.6, WOOD); b.box(5.4, 0.28, 0.28, 6, 5, -13.6, WOOD2, { ry: -0.55 }); b.box(0.2, 2.6, 0.2, 6.9, 3.9, -12.95, WOOD, { rx: 0.4, rz: 0.5 }); b.box(0.04, 2.6, 0.04, 3.9, 3.7, -14.9, '#d9c9a0'); crate(b, 3.9, 1.7, -14.9, 0.7, 'muskets');
  // studnia i drogowskaz na placu
  b.cyl(0.9, 1, 0.9, 7.2, 0.45, -3.8, STONE2, { n: 10 }); for (const x of [6.4, 8]) b.box(0.14, 2.3, 0.14, x, 1.15, -3.8, WOOD); b.roof(2.2, 0.7, 1.7, 7.2, 2.2, -3.8, THATCH); b.box(0.16, 2.6, 0.16, 2.6, 1.3, -5.5, WOOD);
}
export function crate(b: B, x: number, y: number, z: number, s: number, icon: string, ry = 0) { b.push(x, y, z, ry); b.box(s, s, s, 0, s / 2, 0, '#b3834a'); for (const q of [-1, 1]) { b.box(s * 1.04, s * 0.13, s * 1.04, 0, s / 2 + q * s * 0.45, 0, '#8a5f31'); } b.icon(icon, s * 0.66, 0, s / 2, s * 0.505); b.icon(icon, s * 0.66, s * 0.505, s / 2, 0, { ry: Math.PI / 2 }); b.pop(); }
export function barrel(b: B, x: number, y: number, z: number, s = 1) { b.lathe([[0, 0], [0.27, 0], [0.34, 0.42], [0.27, 0.85], [0.25, 0.8], [0, 0.8]], x, y, z, '#94602f', { n: 10, s: [s, s, s] }); for (const h of [0.16, 0.66]) b.cyl(0.325, 0.325, 0.06, x, y + h * s, z, '#4c4a4c', { n: 10, s: [s, s, s], jit: 0 }); }
function governor(b: B) {
  const y0 = 0.15, H = 3.1, zF = 3, zB = 10.5, X = 5; b.box(10.6, 0.3, 8.1, 0, 0, 6.75, STONE); for (let i = 0; i < 20; i++) b.box(0.49, 0.04, 7.4, -4.75 + i * 0.5, y0 - 0.0, 6.75, i % 2 ? '#8b5b33' : '#7e5029', { jit: 0.07 });
  const W = '#d8c49a'; b.box(10.2, H, 0.2, 0, y0 + H / 2, zB, W, { jit: 0.02 }); for (const s of [-1, 1]) { b.box(0.2, H, 7.5, s * X, y0 + H / 2, 6.75, W, { jit: 0.02 }); // ściana frontowa z oknem
    b.box(0.5, H, 0.2, s * 4.75, y0 + H / 2, zF, W); b.box(0.5, H, 0.2, s * 1.35, y0 + H / 2, zF, W); b.box(2.9, 0.75, 0.2, s * 3.05, y0 + 0.37, zF, W); b.box(2.9, 0.6, 0.2, s * 3.05, y0 + H - 0.3, zF, W); for (const x of [1.6, 3.05, 4.5]) b.box(0.08, 1.75, 0.12, s * x, y0 + 1.62, zF, DARK); b.box(2.9, 0.07, 0.12, s * 3.05, y0 + 1.75, zF, DARK); b.box(3.1, 0.1, 0.4, s * 3.05, y0 + 0.78, zF, WOOD);
    b.box(0.5, 1.9, 0.08, s * 1.35, y0 + 1.6, zF + 0.16, '#8e2f27'); b.box(0.45, 1.9, 0.08, s * 4.72, y0 + 1.6, zF + 0.16, '#8e2f27'); b.box(0.14, 2.4, 0.26, s * 1.08, y0 + 1.2, zF, DARK); }
  b.box(2.4, 0.7, 0.22, 0, y0 + H - 0.35, zF, W); b.box(2.3, 0.16, 0.28, 0, y0 + 2.4, zF, DARK); for (let i = 0; i < 6; i++) b.box(0.2, 0.24, 7.5, -4.3 + i * 1.72, y0 + H - 0.14, 6.75, DARK); b.box(10.2, 0.08, 7.5, 0, y0 + H + 0.05, 6.75, '#a98a5c'); b.roof(11.4, 2.6, 9.2, 0, y0 + H + 0.1, 6.75, TILE, PLASTER);
  for (let s = -1; s < 2; s += 2) for (let i = 0; i < 1; i++) b.box(0.05, 1, 7.3, s * 4.88, y0 + 0.5, 6.75, '#6b4526'); b.box(9.8, 1, 0.05, 0, y0 + 0.5, 10.37, '#6b4526');
  // kominek, portret, regał, dywan
  b.box(2.2, 1.5, 0.6, 0, y0 + 0.75, 10.15, STONE2); b.box(1.2, 0.9, 0.3, 0, y0 + 0.46, 9.95, '#1d1512', { jit: 0 }); b.box(2.5, 0.14, 0.8, 0, y0 + 1.55, 10.1, WOOD); b.box(1.5, 1.5, 0.45, 0, y0 + 2.3, 10.25, STONE2); b.box(1, 1.15, 0.06, 0, y0 + 2.28, 9.99, '#c99b3c'); b.box(0.84, 0.98, 0.04, 0, y0 + 2.28, 9.96, '#3c4a3a', { jit: 0 }); b.ball(0.15, 0, y0 + 2.4, 9.96, '#dcb088', { s: [0.8, 1.1, 0.3] }); b.box(0.5, 0.36, 0.05, 0, y0 + 2, 9.94, '#8e2f27'); b.box(0.36, 0.16, 0.06, 0, y0 + 2.56, 9.93, '#f0e6d0');
  b.box(2.6, 0.015, 1.9, -2, y0 + 0.03, 8.1, '#8e2f27', { jit: 0 }); b.box(2.3, 0.017, 1.6, -2, y0 + 0.03, 8.1, '#c99b3c', { jit: 0 }); b.box(2.2, 0.019, 1.5, -2, y0 + 0.03, 8.1, '#7d2620', { jit: 0 });
  for (const s of [-1, 1]) { b.push(s * 3.6, y0, 10.1); b.box(1.7, 2.3, 0.4, 0, 1.15, 0, '#5b3a1e'); const cs = ['#8f2f2a', '#3f6fb5', '#4f7a3a', '#c99b3c', '#5b4a7a']; for (let r = 0; r < 4; r++) { b.box(1.56, 0.42, 0.06, 0, 0.4 + r * 0.53, -0.19, '#2e1c0f', { jit: 0 }); for (let i = 0; i < 9; i++) if ((i * 7 + r * 3 + s) % 5) b.box(0.12, 0.28 + ((i * 3 + r) % 3) * 0.04, 0.16, -0.66 + i * 0.165, 0.35 + r * 0.53, -0.2, cs[(i + r * 2) % 5]); } b.pop(); }
  // ganek
  b.box(3.2, 0.15, 1.4, 0, 0.07, 2.3, STONE2); for (const s of [-1, 1]) b.cyl(0.13, 0.15, 2.7, s * 1.45, 1.4, 1.75, '#efe7d3'); b.roof(3.6, 0.8, 1.9, 0, 2.7, 2.2, TILE, PLASTER);
}
function storehouse(b: B) { // magazyn otwarty na plac (+x)
  const y = 0.02; b.box(9, 0.12, 10.4, -16.2, 0, -1.3, '#8a6a44'); b.box(0.25, 4, 10.4, -20.6, 2, -1.3, WOOD2); for (const z of [-6.4, 3.8]) b.box(8.8, 4, 0.25, -16.3, 2, z, WOOD2); for (let i = 0; i < 9; i++) b.box(0.08, 4, 0.2, -20.44, 2, -6 + i * 1.17, DARK); for (const z of [-6.4, -3, 0.4, 3.8]) b.box(0.3, 4, 0.3, -11.9, 2, z, DARK); b.box(0.35, 0.35, 10.6, -11.9, 4, -1.3, DARK);
  b.push(-16.2, 4.1, -1.3, Math.PI / 2); b.roof(11.4, 2.2, 10.2, 0, 0, 0, THATCH, WOOD2); b.pop(); b.box(1.5, 0.12, 9.6, -19.7, y + 1.55, -1.3, WOOD); for (let i = 0; i < 9; i++) b.box(0.1, 1.6, 0.1, -19, 0.8, -6.1 + i * 1.2, WOOD); b.box(1.5, 0.12, 9.6, -19.7, 0.12, -1.3, WOOD);
  b.icon('lumber', 1.2, -11.7, 5.0, -1.3, { ry: Math.PI / 2 }); b.box(0.24, 0.3, 0.24, -13.2, 3.5, -1.3, '#3a2c20'); crate(b, -13, 0.05, 2.8, 0.8, 'trade', 0.3); barrel(b, -13.2, 0.05, -5.5, 1); barrel(b, -13.9, 0.05, -5.6, 1);
}
function tentHouse(b: B) { // namiot rokowań, otwarty na plac (+z)
  const c = ['#e9dcb8', '#b8503a'], x0 = 11, z0 = -5; for (let i = 0; i < 8; i++) { const w = 0.62; b.box(w, 0.05, 4.4, x0 - 2.17 + i * w, 2.62 + 0, z0, c[i % 2], { rx: 0 }); }
  for (let i = 0; i < 8; i++) { b.box(0.62, 0.05, 2.5, x0 - 2.17 + i * 0.62, 3.12, z0 + 1.12, c[i % 2], { rx: 0.42, jit: 0.02 }); b.box(0.62, 0.05, 2.5, x0 - 2.17 + i * 0.62, 3.12, z0 - 1.12, c[i % 2], { rx: -0.42, jit: 0.02 }); b.box(0.62, 0.34, 0.04, x0 - 2.17 + i * 0.62, 2.48, z0 + 2.24, c[(i + 1) % 2]); b.box(0.62, 2.6, 0.05, x0 - 2.17 + i * 0.62, 1.3, z0 - 2.2, c[i % 2], { jit: 0.02 }); }
  for (const x of [-2.45, 2.45]) { for (const z of [-2.2, 2.2]) b.cyl(0.06, 0.07, 2.8, x0 + x, 1.4, z0 + z, WOOD); b.box(0.04, 2.5, 2.2, x0 + x, 1.3, z0 - 1.1, '#dccda4', { jit: 0.02 }); }
  b.box(4.6, 0.03, 4, x0, 0.02, z0, '#8a3d2c', { jit: 0 }); for (let i = 0; i < 7; i++) b.box(0.3, 0.035, 3.7, x0 - 1.95 + i * 0.65, 0.02, z0, ['#d9b24a', '#2f5590', '#e9dcb8'][i % 3], { jit: 0 });
  b.box(2.1, 0.09, 0.95, x0, 0.86, -4.1, WOOD2); for (const x of [-0.9, 0.9]) for (const z of [-0.35, 0.35]) b.box(0.1, 0.84, 0.1, x0 + x, 0.42, -4.1 + z, DARK); b.box(1.1, 0.012, 0.95, x0 - 0.3, 0.912, -4.1, '#2f5590', { jit: 0 }); b.box(0.24, 0.28, 0.24, 12.7, 2.0, -6.2, '#3a2c20'); b.lathe([[0.02, 0], [0.2, 0.05], [0.24, 0.3], [0.14, 0.42], [0.18, 0.5]], 9.2, 0.03, -6.2, '#a8653a'); b.lathe([[0.02, 0], [0.26, 0.05], [0.3, 0.24], [0.27, 0.24]], 9.9, 0.03, -6.5, '#c79a62');
}
function bastion(b: B) {
  b.box(16.6, 2.9, 10.4, 24, 1.15, -11, STONE, { jit: 0.02 }); for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) if ((i * 5 + k * 3) % 4) b.box(1.1, 0.42, 0.08, 16.6 + i * 1.36 + (k % 2) * 0.5, 0.2 + k * 0.85, -5.79, STONE2, { jit: 0.09 }); for (let i = 0; i < 16; i++) b.box(1.02, 0.06, 10.2, 16.35 + i * 1.02, FORT_Y - 0.01, -11, i % 2 ? '#a8855a' : '#9b7a50');
  for (let i = 0; i < 9; i++) b.box(0.62, 0.3, 2.4, 11.1 + i * 0.56, 0.14 + i * 0.3, -8, i % 2 ? STONE2 : STONE); b.box(0.3, 1, 7.4, 15.9, FORT_Y + 0.45, -12.8, STONE2); b.box(0.3, 1, 10, 32.1, FORT_Y + 0.45, -11, STONE2); b.box(15, 0.5, 0.3, 24.2, FORT_Y + 0.25, -5.95, STONE2);
  b.cyl(0.07, 0.1, 9, 16.9 - 1.3, 6.5, -9, WOOD2); b.ball(0.16, 15.6, 11.1, -9, '#d9b24a'); for (let i = 0; i < 4; i++) barrel(b, 29.4 + (i % 2) * 0.7, FORT_Y, -7 - Math.floor(i / 2) * 0.7, 1);
}
function collide() {
  floor(66, 34, 0, 0, 3); floor(4, 22, -5, 0, -25); floor(9.7, 7.3, 0, 0.17, 6.75); floor(16, 9.6, 24, FORT_Y + 0.03, -10.8); floor(5.7, 2.4, 13.3, 1.3, -8, 0.49); floor(24, 11, HARBOR[0], 0, HARBOR[2] + 0.5);
  for (const s of [-1, 1]) { box(0.2, 3.2, 7.6, s * 5, 1.7, 6.75); box(3.9, 0.9, 0.2, s * 3.05, 0.5, 3); } box(10.2, 3.2, 0.2, 0, 1.7, 10.5); box(10.4, 0.2, 7.7, 0, 3.4, 6.75);
  box(0.3, 4, 10.4, -20.6, 2, -1.3); for (const z of [-6.4, 3.8]) box(8.8, 4, 0.25, -16.3, 2, z); box(16.4, 2.5, 10.2, 24, 1.2, -11); box(16, 1.2, 0.7, 24, FORT_Y + 0.2, -15.7).name = 'parapet'; box(5, 2.6, 0.1, 11, 1.3, -7.2);
  for (const k of Object.values(PLOT)) box(4.8, 4, 4, k!.at[0], 2, k!.at[1], k!.at[2]); box(8, 5, 5, -1, 2.5, 19);
}
export function people(b: B) { figure(b, { coat: '#b6542f', hat: '#5b3a1e' }); }
export const buildingAt = (k: BuildingId) => PLOT[k]?.at ?? null; void BUILDING;
