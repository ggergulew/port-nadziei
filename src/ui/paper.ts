/** Pergamin: płaska kartka w świecie gry rysowana na canvasie, z polami do klikania i miejscem na podpis. */
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, type Intersection } from '@iwsdk/core';
import pirata from '../fonts/pirata-one-latin-400-normal.woff2?url';
import pirataX from '../fonts/pirata-one-latin-ext-400-normal.woff2?url';
import bt4 from '../fonts/bitter-latin-400-normal.woff2?url';
import bt7 from '../fonts/bitter-latin-700-normal.woff2?url';
import vk4 from '../fonts/vollkorn-latin-400-normal.woff2?url';
import vk4x from '../fonts/vollkorn-latin-ext-400-normal.woff2?url';
import vk7 from '../fonts/vollkorn-latin-700-normal.woff2?url';
import vk7x from '../fonts/vollkorn-latin-ext-700-normal.woff2?url';
import { drawIcon } from '../gfx/icons';
import { play } from '../audio';
import type { Drag, Interactable, Pointer } from '../input';

export const INK = '#2b1a0e', RED = '#9c2a1c', GREEN = '#3f6b22', FADE = '#7a6143', GOLD = '#a8741a';
interface Region { x: number; y: number; w: number; h: number; fn: () => void; tip?: string; /** Kształt dokładniejszy niż prostokąt; taki obszar kartka podświetla sama przez `lit`. */ hit?: (x: number, y: number) => boolean }
interface TextOpt { size?: number; align?: CanvasTextAlign; color?: string; bold?: boolean; max?: number; font?: 'body' | 'head'; lines?: number }
export type Style = 'parchment' | 'wood' | 'slate';
const HL = new MeshBasicMaterial({ color: '#ffcf4a', transparent: true, opacity: 0.28, depthWrite: false });

export class Paper implements Interactable {
  mesh: Mesh; c: CanvasRenderingContext2D; W: number; H: number; regions: Region[] = []; tex: CanvasTexture; private bg: HTMLCanvasElement; private hl: Mesh; private hover: Region | null = null;
  private signBox: { x: number; y: number; w: number; h: number; fn: () => void } | null = null; private strokes: [number, number][][] = []; private ink = 0; private last: (() => void) | null = null;
  /** Punkt pióra w układzie kartki, gdy gracz pisze. */
  pen: { x: number; y: number } | null = null;
  /** Dymek wskazanego obszaru o własnym kształcie (np. państwo na mapie). */
  lit: string | null = null; private litBy: Pointer | null = null;
  constructor(public w: number, public h: number, ppm = 900, public style: Style = 'parchment') {
    this.W = Math.round(w * ppm); this.H = Math.round(h * ppm); const cv = document.createElement('canvas'); cv.width = this.W; cv.height = this.H; this.c = cv.getContext('2d')!;
    this.bg = background(this.W, this.H, style); this.tex = new CanvasTexture(cv); this.tex.colorSpace = SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: this.tex, fog: false })); this.hl = new Mesh(new PlaneGeometry(1, 1), HL); this.hl.visible = false; this.hl.position.z = 0.004; this.mesh.add(this.hl);
  }
  get obj() { return this.mesh; }
  draw(fn: () => void) { this.last = fn; this.regions = []; this.signBox = null; this.c.drawImage(this.bg, 0, 0); fn(); this.inkDraw(); this.tex.needsUpdate = true; this.hl.visible = false; this.hover = null; }
  private inkDraw() { const c = this.c; c.strokeStyle = '#14204a'; c.lineWidth = this.W / 260; c.lineCap = 'round'; c.lineJoin = 'round'; for (const s of this.strokes) { c.beginPath(); s.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } }
  font(o: TextOpt) { return `${o.bold ? 700 : 400} ${o.size ?? 34}px ${o.font === 'head' ? 'PirataPN' : 'VollkornPN'}, Georgia, serif`; }
  text(s: string, x: number, y: number, o: TextOpt = {}): number {
    const c = this.c, size = o.size ?? 34; c.font = this.font(o); c.textAlign = o.align ?? 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = o.color ?? (this.style === 'slate' ? '#f0e9d6' : INK);
    if (!o.max) { c.fillText(s, x, y); return y + size * 1.15; }
    if (o.lines === 1) { let f = size; while (c.measureText(s).width > o.max && f > size * 0.55) { f -= 1; c.font = this.font({ ...o, size: f }); } c.fillText(s, x, y); return y + size * 1.15; }
    let line = '', n = 0; for (const w of s.split(' ')) { if (line && c.measureText(line + ' ' + w).width > o.max) { c.fillText(line, x, y); y += size * 1.15; line = w; if (++n >= (o.lines ?? 99)) return y; } else line = line ? line + ' ' + w : w; }
    c.fillText(line, x, y); return y + size * 1.15;
  }
  title(s: string, y = 78, size = 68) { this.text(s, this.W / 2, y, { size, align: 'center', font: 'head', color: this.style === 'slate' ? '#f3d68a' : RED, max: this.W - 90, lines: 1 }); this.line(this.W * 0.18, y + 18, this.W * 0.82); }
  line(x0: number, y: number, x1: number, col?: string) { const c = this.c; c.strokeStyle = col ?? (this.style === 'slate' ? '#b79a5e' : '#a98a5b'); c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
  icon(k: string, x: number, y: number, s = 48) { drawIcon(this.c, k, x, y, s); }
  bar(x: number, y: number, w: number, h: number, f: number, col: string) { const c = this.c; c.fillStyle = '#00000033'; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, y, w, h); }
  /** Drewniany guzik w stylu lat 90: jasna krawędź u góry, ciemna u dołu. */
  button(x: number, y: number, w: number, h: number, label: string, fn: () => void, o: { on?: boolean; off?: boolean; size?: number; icon?: string; color?: string; tip?: string } = {}) {
    const c = this.c; c.fillStyle = o.off ? '#8d7d66' : o.color ?? (o.on ? '#4f7a2a' : '#7b4a24'); c.fillRect(x, y, w, h); c.fillStyle = '#ffffff40'; c.fillRect(x, y, w, 5); c.fillRect(x, y, 5, h); c.fillStyle = '#00000055'; c.fillRect(x, y + h - 5, w, 5); c.fillRect(x + w - 5, y, 5, h);
    const ic = o.icon ? h * 0.7 : 0; if (o.icon) this.icon(o.icon, label ? x + 12 : x + (w - ic) / 2, y + h * 0.15, ic);
    this.text(label, x + w / 2 + (ic && label ? ic / 2 : 0), y + h / 2 + (o.size ?? 34) * 0.33, { size: o.size ?? 34, align: 'center', color: o.off ? '#cfc3ad' : '#fbeecb', bold: true, max: w - 20 - ic, lines: 1 });
    if (!o.off) this.region(x, y, w, h, fn, o.tip);
  }
  region(x: number, y: number, w: number, h: number, fn: () => void, tip?: string, hit?: Region['hit']) { this.regions.push({ x, y, w, h, fn, tip, hit }); }
  sign(x: number, y: number, w: number, h: number, label: string, fn: () => void) { const c = this.c; c.fillStyle = '#ffffff55'; c.fillRect(x, y, w, h); c.strokeStyle = RED; c.lineWidth = 3; c.setLineDash([12, 8]); c.strokeRect(x, y, w, h); c.setLineDash([]); this.line(x + 30, y + h * 0.72, x + w - 30, FADE); this.text(label, x + w / 2, y + h - 12, { size: Math.min(28, h * 0.2), align: 'center', color: FADE }); this.signBox = { x, y, w, h, fn }; }
  clearInk() { this.strokes = []; this.ink = 0; }
  private px(hit: Intersection): [number, number] { return [hit.uv!.x * this.W, (1 - hit.uv!.y) * this.H]; }
  private find(x: number, y: number) { for (let i = this.regions.length - 1; i >= 0; i--) { const r = this.regions[i]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && (!r.hit || r.hit(x, y))) return r; } return null; }
  tip(hit: Intersection) { if (!hit.uv) return null; return this.find(...this.px(hit))?.tip ?? null; }
  onHover(hit: Intersection | null, p?: Pointer) {
    // dwa kontrolery na jednej kartce nie mogą na zmianę przerysowywać mapy co klatkę
    if (this.litBy && p !== this.litBy) return;
    let r = hit?.uv ? this.find(...this.px(hit)) : null; const lit = r?.hit ? r.tip ?? null : null;
    if (lit !== this.lit) { this.lit = lit; this.litBy = lit ? p ?? null : null; this.redraw(); r = hit?.uv ? this.find(...this.px(hit)) : null; }
    if (r === this.hover) return; this.hover = r; this.hl.visible = !!r && !r.hit;
    if (r && !r.hit) { this.hl.scale.set(r.w / this.W * this.w, r.h / this.H * this.h, 1); this.hl.position.x = ((r.x + r.w / 2) / this.W - 0.5) * this.w; this.hl.position.y = (0.5 - (r.y + r.h / 2) / this.H) * this.h; }
  }
  onDown(hit: Intersection, ptr: Pointer): Drag | void {
    const [x, y] = this.px(hit), s = this.signBox;
    if (s && x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) {
      const st: [number, number][] = [[x, y]]; this.strokes.push(st); let t = 0;
      return { move: (p) => { const h = p.ray.intersectObject(this.mesh)[0]; if (!h?.uv) return; let [a, b] = this.px(h); a = Math.max(s.x, Math.min(s.x + s.w, a)); b = Math.max(s.y, Math.min(s.y + s.h, b)); const l = st[st.length - 1], d = Math.hypot(a - l[0], b - l[1]); if (d < 4) return; st.push([a, b]); this.ink += d; this.pen = { x: (a / this.W - 0.5) * this.w, y: (0.5 - b / this.H) * this.h }; if (++t % 3 === 0) play('pen'); this.inkDraw(); this.tex.needsUpdate = true; },
        up: () => { this.pen = null; if (this.ink > s.w * 0.55) { this.clearInk(); play('stamp'); s.fn(); } } };
    }
    const r = this.find(x, y); if (r) { play('click'); ptr.pulse(0.3, 20); r.fn(); }
  }
  redraw() { if (this.last) this.draw(this.last); }
}
const cache = new Map<string, HTMLCanvasElement>();
function background(W: number, H: number, style: Style): HTMLCanvasElement {
  const key = `${W}x${H}${style}`; const old = cache.get(key); if (old) return old; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (style === 'parchment') { c.fillStyle = '#e6d3a8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.5 ? '#d3b98322' : '#fff3d022'; const q = 20 + r() * 120; c.fillRect(Math.round(r() * W / 8) * 8 - q / 2, Math.round(r() * H / 8) * 8 - q / 2, q, q * 0.6); } const e = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.hypot(W, H) * 0.55); e.addColorStop(0, '#7a4a1800'); e.addColorStop(1, '#7a4a1880'); c.fillStyle = e; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6434'; c.lineWidth = 4; c.strokeRect(16, 16, W - 32, H - 32); c.lineWidth = 2; c.strokeRect(25, 25, W - 50, H - 50); }
  else { const base = style === 'slate' ? ['#2d2419', '#352a1d'] : ['#8a5a30', '#7e5029']; const n = Math.ceil(H / 90); for (let i = 0; i < n; i++) { c.fillStyle = base[i % 2]; c.fillRect(0, i * 90, W, 90); for (let k = 0; k < 26; k++) { c.fillStyle = r() < 0.5 ? '#00000016' : '#ffffff0c'; c.fillRect(r() * W, i * 90 + Math.floor(r() * 22) * 4, 60 + r() * 300, 4); } c.fillStyle = '#00000050'; c.fillRect(0, i * 90, W, 3); } c.strokeStyle = '#c99b4e'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); }
  cache.set(key, cv); return cv;
}
export async function loadFonts() {
  const F: [string, string, string, string][] = [['PirataPN', pirata, '400', 'U+0000-00FF,U+2000-206F'], ['PirataPN', pirataX, '400', 'U+0100-02AF'], ['VollkornPN', vk4, '400', 'U+0000-002F,U+003A-00FF,U+2000-206F'], ['VollkornPN', bt4, '400', 'U+0030-0039'], ['VollkornPN', bt7, '700', 'U+0030-0039'], ['VollkornPN', vk4x, '400', 'U+0100-02AF'], ['VollkornPN', vk7, '700', 'U+0000-002F,U+003A-00FF,U+2000-206F'], ['VollkornPN', vk7x, '700', 'U+0100-02AF']];
  await Promise.all(F.map(async ([n, src, weight, unicodeRange]) => { try { document.fonts.add(await new FontFace(n, `url(${src})`, { weight, unicodeRange }).load()); } catch (e) { console.warn('font', n, e); } }));
}
