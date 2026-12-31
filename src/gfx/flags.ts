/** Flagi z przełomu XVI i XVII wieku, rysowane na canvasie. */
import type { Nation } from '../core/data';

type C = CanvasRenderingContext2D;
const box = (c: C, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const stripes = (c: C, cols: string[], x: number, y: number, w: number, h: number) => cols.forEach((q, i) => box(c, q, x, y + (i * h) / cols.length, w, h / cols.length + 0.5));
/** Lilia Burbonów o wysokości s wokół (x, y). */
function lily(c: C, x: number, y: number, s: number) {
  c.fillStyle = '#f0c648';
  c.beginPath(); c.ellipse(x, y - s * 0.14, s * 0.12, s * 0.36, 0, 0, 7); c.fill();
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * s * 0.24, y - s * 0.02, s * 0.09, s * 0.25, d * 0.75, 0, 7); c.fill(); }
  c.fillRect(x - s * 0.27, y + s * 0.18, s * 0.54, s * 0.1); c.beginPath(); c.moveTo(x - s * 0.14, y + s * 0.5); c.lineTo(x, y + s * 0.24); c.lineTo(x + s * 0.14, y + s * 0.5); c.fill();
}
const DRAW: Record<Nation, (c: C, x: number, y: number, w: number, h: number) => void> = {
  // krzyż św. Jerzego
  england: (c, x, y, w, h) => { box(c, '#f4efe2', x, y, w, h); box(c, '#c8102e', x, y + h * 0.4, w, h * 0.2); box(c, '#c8102e', x + w / 2 - h * 0.1, y, h * 0.2, h); },
  // królewska flaga Francji: złote lilie na błękicie
  france: (c, x, y, w, h) => { box(c, '#1f3f8f', x, y, w, h); lily(c, x + w * 0.3, y + h * 0.3, h * 0.38); lily(c, x + w * 0.7, y + h * 0.3, h * 0.38); lily(c, x + w * 0.5, y + h * 0.72, h * 0.38); },
  // krzyż burgundzki: sękate czerwone gałęzie
  spain: (c, x, y, w, h) => {
    box(c, '#f4efe2', x, y, w, h); c.strokeStyle = '#b01020';
    for (const [x0, x1] of [[x + w * 0.07, x + w * 0.93], [x + w * 0.93, x + w * 0.07]]) {
      const y0 = y + h * 0.09, y1 = y + h * 0.91; c.lineWidth = h * 0.1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.lineWidth = h * 0.06; for (let i = 1; i < 6; i++) { const px = x0 + ((x1 - x0) * i) / 6, py = y0 + ((y1 - y0) * i) / 6, s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + s * h * 0.11 * Math.sign(x1 - x0), py - s * h * 0.08); c.stroke(); }
    }
  },
  // flaga księcia orańskiego: pomarańcz, biel, błękit
  dutch: (c, x, y, w, h) => stripes(c, ['#e8761e', '#f4efe2', '#1f4f9a'], x, y, w, h),
  // biała z tarczą herbową i koroną
  portugal: (c, x, y, w, h) => {
    box(c, '#f4efe2', x, y, w, h); const cx = x + w / 2, top = y + h * 0.3, sw = h * 0.46, sh = h * 0.56;
    const shield = (col: string, k: number) => { const hw = (sw / 2) * k, t = top + (sh * (1 - k)) / 2; c.fillStyle = col; c.beginPath(); c.moveTo(cx - hw, t); c.lineTo(cx + hw, t); c.lineTo(cx + hw, t + sh * k * 0.6); c.quadraticCurveTo(cx + hw, t + sh * k, cx, t + sh * k); c.quadraticCurveTo(cx - hw, t + sh * k, cx - hw, t + sh * k * 0.6); c.fill(); };
    shield('#c01828', 1); shield('#f4efe2', 0.62);
    for (const [dx, dy] of [[-0.36, 0.1], [0, 0.08], [0.36, 0.1], [-0.37, 0.48], [0.37, 0.48], [-0.24, 0.8], [0.24, 0.8]]) box(c, '#f0c648', cx + dx * sw - h * 0.022, top + dy * sh - h * 0.025, h * 0.044, h * 0.05);
    for (const [dx, dy] of [[0, 0.31], [-0.14, 0.46], [0, 0.46], [0.14, 0.46], [0, 0.62]]) box(c, '#1f3f8f', cx + dx * sw - h * 0.022, top + dy * sh, h * 0.044, h * 0.06);
    box(c, '#e0a820', cx - sw / 2, y + h * 0.2, sw, h * 0.07); for (const d of [-0.5, -0.25, 0, 0.25, 0.5]) box(c, '#e0a820', cx + d * sw * 0.86 - h * 0.022, y + h * 0.11, h * 0.044, h * 0.1);
  },
};
export function drawFlag(c: C, n: Nation, x: number, y: number, w: number, h = w * 0.6) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); DRAW[n](c, x, y, w, h); c.restore(); }
