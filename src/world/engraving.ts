/** Rycina miasta: rysowane tuszem budynki na stole kolonii, do których przenosi się ludzi. */
import type { BuildingId } from '../core/data';

const INK = '#3a2614';
const ROOF: Partial<Record<BuildingId, string>> = { townhall: '#8e3b2c', carpenter: '#9a7a3c', smith: '#54504c', distillery: '#7a4a2a', tobacconist: '#6e6a34', weaver: '#3f5f82', furrier: '#7a5a40', church: '#4a6272', school: '#8a5a48', armory: '#4c5642' };
type C = CanvasRenderingContext2D;
function shape(c: C, pts: number[], fill: string) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
const box = (c: C, x: number, y: number, w: number, h: number, fill: string) => shape(c, [x, y, x + w, y, x + w, y + h, x, y + h], fill);
const line = (c: C, x1: number, y1: number, x2: number, y2: number, w = 2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
/** Dom ze spadzistym dachem; base to linia ziemi. Dach kreskowany jak na miedziorycie. */
function house(c: C, mid: number, base: number, w: number, h: number, roof: string) {
  const x = mid - w / 2, top = base - h, ridge = top - h * 0.62;
  box(c, x, top, w, h, '#efe0bd'); shape(c, [x - 10, top, x + w * 0.22, ridge, x + w * 0.78, ridge, x + w + 10, top], roof);
  for (let i = 1; i < 7; i++) line(c, x - 10 + (i * (w + 20)) / 7, top - 3, x + w * 0.22 + (i * w * 0.56) / 7, ridge + 3, 1);
  box(c, mid - 11, base - h * 0.62, 22, h * 0.62, '#6b4a2a');
  for (const s of [-1, 1]) { const wx = mid + s * w * 0.3 - 9; box(c, wx, top + 12, 18, 18, '#f2cd78'); line(c, wx + 9, top + 12, wx + 9, top + 30); }
  return ridge;
}
const smoke = (c: C, x: number, y: number) => { c.strokeStyle = '#7a6a58'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + i * 7, y - i * 11, 6 + i * 2, 0, 7); c.stroke(); } };
/** Budynek w polu o lewym górnym rogu (x, y) i szerokości w; level 0 to sam obrys działki. */
export function drawBuilding(c: C, k: BuildingId, level: number, x: number, y: number, w: number) {
  const mid = x + w / 2, base = y + 158;
  c.strokeStyle = '#8a6a44'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(x + 10 + i * 20, base + 10); c.lineTo(x + 2 + i * 20, base + 30); c.stroke(); } // bruk przed wejściem
  line(c, x + 6, base, x + w - 6, base, 3);
  if (!level) { c.setLineDash([9, 8]); c.strokeStyle = '#7a5a38'; c.lineWidth = 3; c.strokeRect(x + 28, y + 70, w - 56, base - y - 70); c.setLineDash([]); for (const px of [x + 28, x + w - 28]) line(c, px, base, px, base - 26, 6); return; }
  if (level > 1) house(c, x + w - 40, base, 52, 40 + level * 6, ROOF[k] ?? '#8e3b2c'); // przybudówka
  if (k === 'church') { box(c, x + 24, y + 62, 40, base - y - 62, '#efe0bd'); shape(c, [x + 18, y + 62, x + 44, y + 40, x + 70, y + 62], ROOF.church!); line(c, x + 44, y + 40, x + 44, y + 20, 5); line(c, x + 35, y + 28, x + 53, y + 28, 5); house(c, mid + 16, base, 100, 56 + level * 6, ROOF.church!); return; }
  const h = 50 + level * 8, ridge = house(c, mid - (level > 1 ? 14 : 0), base, 118, h, ROOF[k] ?? '#8e3b2c');
  if (k === 'townhall') { box(c, mid - 20, ridge - 28, 40, 30, '#efe0bd'); shape(c, [mid - 26, ridge - 28, mid, ridge - 46, mid + 26, ridge - 28], ROOF.townhall!); c.beginPath(); c.arc(mid, ridge - 13, 9, 0, 7); c.strokeStyle = INK; c.stroke(); }
  if (k === 'smith' || k === 'distillery' || k === 'armory') { box(c, x + 34, ridge - 4, 20, 34, '#a8684a'); smoke(c, x + 46, ridge - 14); }
  if (k === 'smith') { shape(c, [x + 12, base - 20, x + 42, base - 20, x + 36, base - 12, x + 32, base, x + 20, base, x + 20, base - 12], '#5a5654'); }
  if (k === 'carpenter') for (let i = 0; i < 3; i++) box(c, x + 8 + i * 3, base - 10 - i * 11, 44, 10, '#b98a50');
  if (k === 'distillery' || k === 'tobacconist') { c.beginPath(); c.ellipse(x + 26, base - 20, 15, 20, 0, 0, 7); c.fillStyle = '#9a6833'; c.fill(); c.strokeStyle = INK; c.stroke(); line(c, x + 11, base - 20, x + 41, base - 20); }
  if (k === 'weaver') for (let i = 0; i < 3; i++) box(c, x + 10, base - 14 - i * 12, 36, 11, ['#e8e0cc', '#c9b890', '#8fa6bd'][i]);
  if (k === 'furrier') { line(c, x + 10, base - 48, x + 46, base - 48, 4); for (let i = 0; i < 2; i++) shape(c, [x + 14 + i * 17, base - 48, x + 26 + i * 17, base - 48, x + 28 + i * 17, base - 18, x + 20 + i * 17, base - 26, x + 12 + i * 17, base - 18], '#8a5a34'); }
  if (k === 'school') { line(c, x + 24, base, x + 24, base - 92, 4); shape(c, [x + 24, base - 92, x + 54, base - 84, x + 24, base - 74], '#b8322a'); }
  if (k === 'armory') for (const s of [0, 14]) line(c, x + 12 + s, base, x + 30 + s, base - 52, 4);
}
/** Papier i drogi pod całym miasteczkiem. */
export function drawGround(c: C, x: number, y: number, w: number, h: number) {
  box(c, x, y, w, h, '#e3cf9f'); box(c, x + 8, y + 8, w - 16, h - 16, '#e9d8ab');
  c.fillStyle = '#c4a874'; for (const ry of [y + 188, y + 484]) c.fillRect(x + 8, ry, w - 16, 26);
  c.fillStyle = '#8a6a4455'; for (let i = 0; i < 240; i++) c.fillRect(x + 14 + ((i * 137) % (w - 30)), y + 14 + ((i * 89) % (h - 30)), 7, 2);
}
