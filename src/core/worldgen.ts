/** Losowy „Nowy Świat”: cały ląd, osady i nazwy wynikają z jednej liczby (seed gry). */
import { LANDS } from './lands';
import { forget, landings, mulberry } from './map';
import { REGION, type Place, type Region, type VillageDef } from './regions';
import { MAP_H, MAP_W } from './state';

const PLACES = ['Zielony Cypel', 'Zatoka Mgieł', 'Długi Brzeg', 'Orla Skała', 'Biała Plaża', 'Cicha Zatoka', 'Przylądek Burz', 'Czerwone Klify', 'Żółwia Wyspa', 'Sosnowy Port', 'Zatoka Świtu', 'Rzeczne Ujście'];
const TOWNS = ['Nowa Przystań', 'Gwiazda Morska', 'Dobra Wróżba', 'Świętego Jana', 'Wolne Brzegi', 'Kamienny Most', 'Trzy Maszty', 'Stara Latarnia', 'Miodowa Dolina', 'Srebrny Potok', 'Cedrowy Gaj', 'Pomyślny Wiatr'];
let made: number | null = null;

/** Gładki szum 0..1: wartości z siatki, cztery warstwy. */
function noise(seed: number, scale: number) {
  const at = (x: number, y: number) => (Math.imul(Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed, 1274126177) >>> 0) / 4294967296;
  const one = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = (x - i) ** 2 * (3 - 2 * (x - i)), v = (y - j) ** 2 * (3 - 2 * (y - j)); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  return (x: number, y: number) => { let s = 0, a = 0.5, f = 1 / scale; for (let k = 0; k < 4; k++) { s += one(x * f + k * 17, y * f + k * 31) * a; a /= 2; f *= 2; } return s / 0.9375; };
}

function terrain(seed: number, lat: (y: number) => number): string[] {
  const height = noise(seed, 30), ridge = noise(seed + 1, 22), warm = noise(seed + 2, 20), wet = noise(seed + 3, 18), h: number[] = [];
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const edge = Math.max(Math.abs((x / (MAP_W - 1)) * 2 - 1), Math.abs((y / (MAP_H - 1)) * 2 - 1)); h.push(height(x, y) - Math.max(0, edge - 0.7)); }
  const level = [...h].sort((a, b) => b - a)[Math.floor(h.length * 0.42)]; // 42% mapy to ląd
  return Array.from({ length: MAP_H }, (_, y) => Array.from({ length: MAP_W }, (_, x) => {
    if (x < 3 || y < 3 || x >= MAP_W - 3 || y >= MAP_H - 3 || h[y * MAP_W + x] <= level) return '~';
    const r = 1 - Math.abs(2 * ridge(x, y) - 1), t = 1 - Math.abs(lat(y)) / 70 + (warm(x, y) - 0.5) * 0.6, m = wet(x, y);
    if (r > 0.97) return 'M';
    if (r > 0.93) return 'h';
    if (t < 0.25) return 't';
    if (t > 0.7) return m > 0.56 ? 'j' : m < 0.42 ? 'd' : 's';
    return m < 0.4 ? 'r' : m > 0.68 ? 'm' : m > 0.55 ? 'g' : 'p';
  }).join(''));
}

/** Układa REGION.random dla tego seeda; powtórne wywołanie z tym samym nic nie robi. */
export function setWorld(seed: number): Region {
  const W = REGION.random; if (made === seed) return W;
  const r = mulberry(seed ^ 0x51f3), mix = <T>(l: T[]) => l.map((v) => [r(), v] as const).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  const top = 20 + r() * 50; W.lat = (y) => top - y * 0.7; W.map = terrain(seed, W.lat); forget('random'); made = seed;
  // miejsca i nazwy kolonii: lądowiska jak najdalej od siebie
  const all = landings('random'), far = (l: [number, number][], q: [number, number]) => Math.min(...l.map((p) => Math.hypot(p[0] - q[0], p[1] - q[1])));
  const spread: [number, number][] = [all[Math.floor(r() * all.length)]];
  while (spread.length < 20) spread.push(all.reduce((a, b) => (far(spread, b) > far(spread, a) ? b : a)));
  const names = [...mix(PLACES).slice(0, 8), ...mix(TOWNS)];
  const named: Place[] = spread.map(([x, y], i) => [names[i], x + 0.5, y + 0.5]);
  W.places = named.slice(0, 8); W.towns = named;
  W.trade = mix(['Cukier', 'Tytoń', 'Bawełna', 'Futra', 'Ruda', 'Srebro']).slice(0, 2).join(', '); // bogactwa tego świata
  const lands = Object.values(LANDS), uniq = (l: VillageDef[]) => [...new Map(l.map((d) => [d[0], d])).values()];
  W.near = mix(uniq(lands.flatMap((l) => l.near))).slice(0, 3);
  const defs = mix(uniq(lands.flatMap((l) => l.far.map((f) => f[2])))), spots: [number, number][] = [];
  for (let k = 0; k < 600 && spots.length < 14; k++) { const q: [number, number] = [Math.floor(r() * MAP_W), Math.floor(r() * MAP_H)]; if (W.map[q[1]][q[0]] !== '~' && (!spots.length || far(spots, q) >= 14)) spots.push(q); }
  W.far = spots.map(([x, y], i) => [x, y, defs[i]]);
  return W;
}
