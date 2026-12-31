/** Pionki: figurki z warcabnicy, jedna siatka na pionek. Kształt mówi o klasie i zawodzie. */
import type { BufferGeometry } from '@iwsdk/core';
import { ROLE, SKILL, type Role, type ShipType, type Skill } from '../core/data';
import type { Klass, Person } from '../core/state';
import { B } from '../gfx/build';
const cache = new Map<string, BufferGeometry>(); const get = (k: string, f: (b: B) => void) => { let g = cache.get(k); if (!g) { const b = new B(); f(b); g = b.build(); cache.set(k, g); } return g; };
const COAT: Record<Klass, string> = { free: '#3f6fb5', servant: '#8a7a52', criminal: '#6c6c70', convert: '#a8653a' };
export function pawnGeo(p: Pick<Person, 'klass' | 'skill' | 'role' | 'job'>): BufferGeometry {
  const role: Role = p.job.t === 'unit' ? p.role : 'settler';
  return get(`p${p.klass}${p.skill}${role}`, (b) => {
    const horse = role === 'scout' || role === 'dragoon'; b.cyl(0.03, 0.033, 0.012, 0, 0.006, 0, p.skill ? '#d9b24a' : '#7a5230', { n: 12, jit: 0 }); const y = horse ? 0.034 : 0;
    if (horse) { b.box(0.022, 0.024, 0.062, 0, 0.044, 0, '#7a4a28'); b.box(0.016, 0.036, 0.018, 0, 0.066, 0.034, '#7a4a28', { rx: 0.4 }); b.box(0.014, 0.014, 0.026, 0, 0.082, 0.046, '#8b5a33'); for (const x of [-0.008, 0.008]) for (const z of [-0.024, 0.024]) b.box(0.007, 0.026, 0.008, x, 0.022, z, '#5a3519'); }
    const coat = role === 'soldier' || role === 'dragoon' ? '#c8352b' : role === 'pioneer' ? '#4f7a3a' : COAT[p.klass];
    b.lathe([[0.022, 0], [0.018, 0.02], [0.014, 0.036], [0.017, 0.048], [0.006, 0.055]], 0, 0.012 + y, 0, coat, { n: 9 }); b.ball(0.0125, 0, 0.077 + y, 0, p.klass === 'convert' ? '#b9804f' : '#e2b48a', { jit: 0 });
    if (role === 'soldier' || role === 'dragoon') { b.cyl(0.004, 0.018, 0.012, 0, 0.09 + y, 0, '#22180f', { n: 3 }); b.box(0.004, 0.075, 0.004, 0.022, 0.055 + y, 0.004, '#5a3a20'); } else if (role === 'pioneer') { b.box(0.004, 0.06, 0.004, 0.022, 0.05 + y, 0.004, '#9b6a36'); b.box(0.02, 0.01, 0.006, 0.022, 0.08 + y, 0.004, '#9aa1ac'); b.cyl(0.018, 0.018, 0.003, 0, 0.087 + y, 0, '#b08d4a'); } else if (p.klass !== 'criminal') { b.cyl(0.019, 0.019, 0.003, 0, 0.086 + y, 0, '#5b3a1e', { n: 10 }); b.cyl(0.009, 0.011, 0.012, 0, 0.093 + y, 0, '#5b3a1e', { n: 8 }); }
    if (p.skill) { b.cyl(0.0015, 0.0015, 0.03, 0, 0.113 + y, 0, '#5b3a1e', { n: 4 }); b.box(0.036, 0.036, 0.004, 0, 0.142 + y, 0, '#f1e4c0', { jit: 0 }); b.icon(SKILL[p.skill as Skill].icon, 0.032, 0, 0.142 + y, 0.0026); b.icon(SKILL[p.skill as Skill].icon, 0.032, 0, 0.142 + y, -0.0026, { ry: Math.PI }); }
  });
}
export const wagonGeo = () => get('wagon', (b) => { b.box(0.034, 0.012, 0.06, 0, 0.024, 0, '#8a5f31'); b.lathe([[0.02, -0.03], [0.023, 0], [0.02, 0.03]], 0, 0.034, 0, '#efe6cf', { rx: Math.PI / 2, n: 10 }); for (const x of [-0.021, 0.021]) for (const z of [-0.02, 0.02]) b.cyl(0.013, 0.013, 0.005, x, 0.014, z, '#4a3220', { rz: Math.PI / 2, n: 10 }); });
export const shipGeo = (t: ShipType | 'pirates' | 'royal', cols: readonly string[]) => get('s' + t + cols[0] + cols[1], (b) => {
  const big = { caravel: 0.85, merchant: 1, galleon: 1.2, privateer: 0.95, frigate: 1.2, pirates: 1.05, royal: 1.2 }[t], bad = t === 'pirates', sail = bad ? '#2a2624' : '#f4ecd6'; b.push(0, 0, 0, 0, big);
  b.lathe([[0.004, 0], [0.018, 0.006], [0.026, 0.024], [0.022, 0.024]], 0, 0, 0, bad ? '#3a2a22' : '#7a4a24', { n: 10, s: [0.85, 1, 2] }); b.box(0.026, 0.014, 0.02, 0, 0.028, -0.036, bad ? '#2c1f18' : '#94602f'); b.box(0.034, 0.004, 0.07, 0, 0.0245, 0, '#b98a50');
  for (const z of t === 'caravel' ? [0.006] : [0.024, -0.016]) { b.cyl(0.0018, 0.0022, 0.09, 0, 0.068, z, '#4a3220', { n: 5 }); b.box(0.046, 0.028, 0.003, 0, 0.056, z + 0.004, sail, { rx: -0.12 }); b.box(0.036, 0.022, 0.003, 0, 0.086, z + 0.004, sail, { rx: -0.12 }); }
  const z = t === 'caravel' ? 0.006 : -0.016; b.box(0.022, 0.012, 0.0015, 0.012, 0.118, z, bad ? '#111' : cols[0], { jit: 0 }); b.box(0.022, 0.004, 0.002, 0.012, 0.118, z, bad ? '#111' : cols[1], { jit: 0 }); if (bad) { b.icon('skull', 0.02, 0, 0.06, z + 0.0075); b.icon('skull', 0.02, 0, 0.06, z - 0.0005, { ry: Math.PI }); } b.pop();
});
/** Obcy żołnierz w barwach swojego państwa. */
export const foeGeo = (cols: readonly string[]) => get('f' + cols[0] + cols[1], (b) => {
  b.cyl(0.03, 0.033, 0.012, 0, 0.006, 0, '#2a2624', { n: 12, jit: 0 }); b.lathe([[0.022, 0], [0.018, 0.02], [0.014, 0.036], [0.017, 0.048], [0.006, 0.055]], 0, 0.012, 0, cols[0], { n: 9 }); b.ball(0.0125, 0, 0.077, 0, '#e2b48a', { jit: 0 }); b.cyl(0.004, 0.018, 0.012, 0, 0.09, 0, '#22180f', { n: 3 });
  b.box(0.003, 0.13, 0.003, 0.024, 0.07, 0, '#5a3a20'); b.box(0.035, 0.022, 0.002, 0.043, 0.124, 0, cols[1], { jit: 0 }); b.box(0.035, 0.008, 0.003, 0.043, 0.124, 0, cols[2], { jit: 0 });
});
/** Wysłany z osady: opończa i pióro. */
export const braveGeo = () => get('brave', (b) => {
  b.cyl(0.03, 0.033, 0.012, 0, 0.006, 0, '#8a5a30', { n: 12, jit: 0 }); b.lathe([[0.024, 0], [0.019, 0.02], [0.015, 0.038], [0.016, 0.048], [0.006, 0.055]], 0, 0.012, 0, '#b5683a', { n: 9 }); b.ball(0.0125, 0, 0.077, 0, '#b9804f', { jit: 0 }); b.cyl(0.013, 0.013, 0.004, 0, 0.087, 0, '#c84a3a', { n: 10 }); b.box(0.004, 0.03, 0.008, 0.008, 0.105, 0, '#f1e4c0', { rz: -0.3, jit: 0 }); b.box(0.003, 0.085, 0.003, 0.023, 0.06, 0.004, '#6b4424');
});
export const roleTip = (p: Person) => ROLE[p.role].name;
