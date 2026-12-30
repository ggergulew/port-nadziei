/** Ikony 16x16 rysowane kodem, w duchu grafiki VGA. Jeden atlas dla całej gry. */
import { CanvasTexture, NearestFilter, SRGBColorSpace } from '@iwsdk/core';
type P = (x: number, y: number, w: number, h: number, c: string) => void;
const D: Record<string, (r: P) => void> = {
  white: (r) => r(0, 0, 16, 16, '#fff'),
  food: (r) => { r(6, 2, 4, 9, '#f2c230'); r(5, 4, 6, 5, '#e0a81c'); for (let y = 2; y < 11; y += 2) for (let x = 6; x < 10; x += 2) r(x, y, 1, 1, '#fff0a0'); r(3, 7, 3, 6, '#4f9a35'); r(10, 7, 3, 6, '#3c7d28'); r(6, 11, 4, 4, '#4f9a35'); },
  fish: (r) => { r(3, 6, 8, 5, '#6fa8c9'); r(4, 5, 6, 7, '#6fa8c9'); r(11, 5, 2, 2, '#4a7f9f'); r(11, 9, 2, 2, '#4a7f9f'); r(12, 4, 2, 9, '#4a7f9f'); r(4, 7, 1, 1, '#111'); r(4, 10, 6, 1, '#dbeef7'); },
  sugar: (r) => { r(3, 8, 10, 6, '#e8e0d0'); r(4, 6, 8, 2, '#fff'); r(6, 4, 4, 2, '#fff'); r(3, 12, 10, 2, '#c5b79a'); r(12, 1, 2, 9, '#7fb04a'); r(12, 4, 2, 1, '#50762b'); },
  tobacco: (r) => { r(5, 2, 6, 10, '#6f9c3a'); r(3, 5, 10, 5, '#5c8a2c'); r(7, 2, 2, 13, '#3d5f1c'); r(4, 6, 3, 1, '#a5c96a'); r(9, 8, 3, 1, '#a5c96a'); },
  cotton: (r) => { r(4, 3, 5, 5, '#fff'); r(8, 4, 5, 5, '#f0f0f0'); r(5, 7, 6, 4, '#fff'); r(6, 6, 2, 1, '#cfd6dd'); r(7, 11, 2, 4, '#7a5a30'); r(4, 10, 3, 2, '#5c8a2c'); r(9, 10, 3, 2, '#5c8a2c'); },
  furs: (r) => { r(4, 3, 8, 10, '#8a5a2e'); r(2, 2, 3, 3, '#8a5a2e'); r(11, 2, 3, 3, '#8a5a2e'); r(2, 11, 3, 3, '#8a5a2e'); r(11, 11, 3, 3, '#8a5a2e'); r(6, 5, 4, 6, '#b98347'); r(7, 13, 2, 2, '#5d3a1a'); },
  lumber: (r) => { for (let i = 0; i < 3; i++) { r(1, 4 + i * 4, 12, 3, i % 2 ? '#a8743c' : '#97642f'); r(12, 4 + i * 4, 3, 3, '#e3bd83'); r(13, 5 + i * 4, 1, 1, '#97642f'); } },
  ore: (r) => { r(3, 6, 10, 7, '#6d6a72'); r(5, 4, 6, 3, '#85828c'); r(5, 7, 2, 2, '#c8743a'); r(9, 9, 2, 2, '#c8743a'); r(8, 5, 2, 1, '#b9b6c2'); r(3, 12, 10, 1, '#46444c'); },
  silver: (r) => { r(2, 9, 6, 4, '#c9d2dc'); r(8, 9, 6, 4, '#b4bec9'); r(5, 5, 6, 4, '#e6edf4'); r(2, 12, 6, 1, '#8792a0'); r(8, 12, 6, 1, '#8792a0'); r(6, 6, 3, 1, '#fff'); },
  horses: (r) => { r(4, 6, 8, 4, '#8b5a33'); r(10, 2, 3, 5, '#8b5a33'); r(12, 3, 2, 2, '#8b5a33'); r(10, 1, 1, 6, '#3d2512'); r(4, 10, 2, 5, '#6d4425'); r(10, 10, 2, 5, '#6d4425'); r(2, 6, 2, 5, '#3d2512'); },
  rum: (r) => { r(4, 3, 8, 11, '#9a5b27'); r(3, 5, 10, 7, '#a9672f'); r(3, 5, 10, 1, '#4c4c52'); r(3, 11, 10, 1, '#4c4c52'); r(7, 7, 2, 2, '#4a2a10'); r(5, 3, 6, 1, '#d8a35f'); },
  cigars: (r) => { for (let i = 0; i < 3; i++) { r(2 + i, 4 + i * 3, 10, 2, '#7b4a22'); r(5 + i, 4 + i * 3, 2, 2, '#d9a52c'); r(11 + i, 4 + i * 3, 1, 2, '#e85c28'); } },
  cloth: (r) => { r(2, 4, 9, 9, '#3f6fb5'); r(11, 5, 3, 7, '#2f5590'); r(2, 6, 9, 1, '#7ea6df'); r(2, 9, 9, 1, '#7ea6df'); r(12, 7, 1, 3, '#dce8f7'); },
  coats: (r) => { r(4, 3, 8, 11, '#7a3f22'); r(2, 4, 3, 7, '#8f4c2a'); r(11, 4, 3, 7, '#8f4c2a'); r(5, 2, 6, 3, '#e3d2b2'); r(7, 5, 2, 9, '#e3d2b2'); r(2, 11, 3, 1, '#e3d2b2'); r(11, 11, 3, 1, '#e3d2b2'); },
  trade: (r) => { const c = ['#d23c3c', '#e9c23a', '#3c8ad2', '#46a857']; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; r(Math.round(7 + Math.cos(a) * 5), Math.round(7 + Math.sin(a) * 5), 2, 2, c[i % 4]); } },
  tools: (r) => { r(7, 5, 2, 10, '#9b6a36'); r(3, 2, 10, 4, '#8f97a3'); r(3, 2, 10, 1, '#cfd6df'); r(12, 3, 2, 4, '#6b737f'); },
  hammer: (r) => { r(7, 6, 2, 9, '#a87440'); r(4, 2, 8, 4, '#5f6670'); r(4, 2, 8, 1, '#a9b2bd'); },
  muskets: (r) => { for (let i = 0; i < 12; i++) r(2 + i, 12 - i, 2, 2, i < 4 ? '#7a4a22' : '#767d88'); r(5, 10, 2, 2, '#c9a13a'); for (let i = 0; i < 12; i++) r(2 + i, 2 + i, 2, 1, i > 7 ? '#7a4a22' : '#9aa1ac'); },
  bell: (r) => { r(6, 2, 4, 2, '#8a6414'); r(5, 4, 6, 6, '#e0ae2e'); r(4, 9, 8, 3, '#e0ae2e'); r(3, 11, 10, 1, '#a87c18'); r(7, 12, 2, 2, '#6d4e10'); r(6, 5, 1, 5, '#fbe28a'); },
  cross: (r) => { r(7, 1, 2, 14, '#d9b24a'); r(4, 5, 8, 2, '#d9b24a'); r(7, 1, 1, 14, '#f5dc8c'); },
  book: (r) => { r(3, 3, 10, 10, '#8f2f2a'); r(4, 4, 8, 8, '#a83c35'); r(3, 12, 10, 2, '#efe6cf'); r(6, 5, 4, 1, '#e0ae2e'); },
  coin: (r) => { r(4, 3, 8, 10, '#e2b030'); r(3, 4, 10, 8, '#e2b030'); r(6, 5, 4, 6, '#b8861c'); r(7, 5, 1, 6, '#fce793'); },
  person: (r) => { r(6, 2, 4, 4, '#e2b48a'); r(5, 1, 6, 2, '#4a2f18'); r(4, 6, 8, 5, '#b6542f'); r(5, 11, 2, 4, '#43372c'); r(9, 11, 2, 4, '#43372c'); },
  flag: (r) => { r(3, 1, 1, 14, '#6b4a28'); r(4, 2, 9, 6, '#c8352b'); r(4, 4, 9, 2, '#f4efe2'); },
  skull: (r) => { r(4, 3, 8, 6, '#f1ece0'); r(5, 9, 6, 3, '#f1ece0'); r(5, 5, 2, 2, '#111'); r(9, 5, 2, 2, '#111'); r(7, 8, 2, 1, '#111'); r(6, 11, 1, 1, '#111'); r(9, 11, 1, 1, '#111'); },
  sun: (r) => { r(5, 5, 6, 6, '#ffd95a'); r(7, 1, 2, 3, '#ffb52e'); r(7, 12, 2, 3, '#ffb52e'); r(1, 7, 3, 2, '#ffb52e'); r(12, 7, 3, 2, '#ffb52e'); },
};
export const ICONS = Object.keys(D);
const COLS = 8, ROWS = 4;
export const atlas = document.createElement('canvas'); atlas.width = COLS * 16; atlas.height = ROWS * 16;
{ const c = atlas.getContext('2d')!; ICONS.forEach((k, i) => { const ox = (i % COLS) * 16, oy = Math.floor(i / COLS) * 16; D[k]((x, y, w, h, col) => { c.fillStyle = col; c.fillRect(ox + x, oy + y, w, h); }); }); }
export const atlasTex = new CanvasTexture(atlas); atlasTex.magFilter = NearestFilter; atlasTex.minFilter = NearestFilter; atlasTex.generateMipmaps = false; atlasTex.colorSpace = SRGBColorSpace;
export function iconUV(k: string): [number, number, number, number] { const i = Math.max(0, ICONS.indexOf(k)), u = (i % COLS) / COLS, v = 1 - Math.floor(i / COLS) / ROWS; return [u, v - 1 / ROWS, u + 1 / COLS, v]; }
export function drawIcon(c: CanvasRenderingContext2D, k: string, x: number, y: number, s: number) { const i = ICONS.indexOf(k); if (i < 0) return; c.imageSmoothingEnabled = false; c.drawImage(atlas, (i % COLS) * 16, Math.floor(i / COLS) * 16, 16, 16, x, y, s, s); }
