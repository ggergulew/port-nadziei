/** Stół kolonii: odpowiednik ekranu kolonii z klasyka. Pionki ludzi ustawiasz na polach, w warsztatach i przy bramie. */
import { Group, Mesh, Plane, Vector3, Matrix4 } from '@iwsdk/core';
import { app } from '../app';
import { BUILDING, FIELD_SKILL, GOOD, GOODS, ROLE, TERRAIN, WORKSHOPS, type BuildingId, type Good, type Role } from '../core/data';
import { isSea } from '../core/map';
import * as R from '../core/rules';
import type { Job, Person } from '../core/state';
import { B, MAT } from '../gfx/build';
import { add, addBlocker, remove, type Drag, type Interactable, type Pointer } from '../input';
import { play } from '../audio';
import { FADE, GREEN, INK, Paper, RED } from '../ui/paper';
import { pawnGeo } from './pawns';
import { drawBuilding, drawGround } from './engraving';
interface Cell { id: string; x: number; y: number; w: number; h: number; cap: number; oy: number }
interface Tok { id: number; mesh: Mesh; it: Interactable; cell: string }
const PPM = 800, W = 2.1, H = 1.3, F = 196, FX = 34, FY = 96;
const COL: Record<string, string> = { plains: '#c9bd5c', grass: '#7db04a', prairie: '#d8ca68', savanna: '#a5bb4a', marsh: '#7a946a', hills: '#b39858', mountains: '#9a9188', tundra: '#ccd4c4', desert: '#e0c888', ocean: '#4b93b8', lane: '#4b93b8' };
const inv = new Matrix4(), plane = new Plane(), n = new Vector3(), v = new Vector3();
export class ColonyTable {
  root = new Group(); board = new Paper(W, H, PPM, 'wood'); toks = new Map<number, Tok>(); cells: Cell[] = []; private target: string | null = null; private tool: R.Work | null = null;
  constructor() {
    this.root.position.set(2.15, 1.0, 6.45); this.root.rotation.x = 0.34; app.world.scene.add(this.root); this.board.mesh.rotation.x = -Math.PI / 2; this.board.mesh.position.y = 0.002; this.root.add(this.board.mesh);
    const b = new B(); b.box(W + 0.12, 0.06, H + 0.12, 0, -0.032, 0, '#5b3a1e'); for (const s of [-1, 1]) { b.box(W + 0.14, 0.05, 0.05, 0, 0.0, s * (H / 2 + 0.045), '#8a5a30'); b.box(0.05, 0.05, H + 0.1, s * (W / 2 + 0.045), 0, 0, '#8a5a30'); } this.root.add(b.mesh());
    const l = new B(); for (const x of [-0.95, 0.95]) for (const z of [-0.45, 0.45]) l.box(0.1, z < 0 ? 0.92 : 0.66, 0.1, 2.15 + x, 0.15 + (z < 0 ? 0.46 : 0.33), 6.45 + z, '#4a3220'); app.world.scene.add(l.mesh()); const bl = new Mesh(b.build()); bl.visible = false; this.root.add(bl); this.root.updateMatrixWorld(true); addBlocker(bl);
    add(this.board);
    // siatka stanowisk
    for (let i = 0; i < 9; i++) { const k = i > 4 ? i - 1 : i; this.cells.push({ id: i === 4 ? 'port' : 'f' + k, x: FX + (i % 3) * F, y: FY + Math.floor(i / 3) * F, w: F - 6, h: F - 6, cap: i === 4 ? 0 : 2, oy: 0.52 }); }
    WORKSHOPS.forEach((b2, i) => this.cells.push({ id: 'b' + b2, x: 652 + (i % 5) * 200, y: 96 + Math.floor(i / 5) * 296, w: 192, h: 286, cap: 3, oy: 0.65 }));
    this.cells.push({ id: 'idle', x: 34, y: 716, w: 582, h: 286, cap: 24, oy: 0.4 }); (['settler', 'scout', 'pioneer', 'soldier', 'dragoon'] as Role[]).forEach((r, i) => this.cells.push({ id: 'r' + r, x: 652 + i * 166, y: 716, w: 158, h: 286, cap: 12, oy: 0.48 }));
    app.views.push(() => this.refresh());
  }
  private local(p: Pointer): Vector3 | null { this.root.updateMatrixWorld(true); inv.copy(this.root.matrixWorld).invert(); if (p.near) return v.copy(p.hand).applyMatrix4(inv); n.set(0, 1, 0).transformDirection(this.root.matrixWorld); plane.setFromNormalAndCoplanarPoint(n, v.set(0, 0.03, 0).applyMatrix4(this.root.matrixWorld)); return p.ray.ray.intersectPlane(plane, v) ? v.applyMatrix4(inv) : null; }
  private cellAt(q: Vector3): Cell | null { const x = (q.x / W + 0.5) * W * PPM, y = (q.z / H + 0.5) * H * PPM; return this.cells.find((c) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) ?? null; }
  private jobFor(c: Cell, p: Person): { job: Job; role?: Role } | string { if (c.id[0] === 'f') { const i = +c.id.slice(1); const t = R.tileOf(app.g, i); if (isSea(t) && !app.g.levels.docks && !t.hut) return 'Połowy wymagają przystani rybackiej'; const good = R.bestGood(app.g, i, p.skill); return good ? { job: { t: 'field', i, good } } : 'Tu nic nie urośnie'; } if (c.id[0] === 'b') return { job: { t: 'b', b: c.id.slice(1) as BuildingId } }; if (c.id === 'idle') return { job: { t: 'idle' } }; if (c.id[0] === 'r') return { job: { t: 'unit' }, role: c.id.slice(1) as Role }; return 'Port to plac: wybierz pole albo warsztat'; }
  private grab(t: Tok, p0: Pointer): Drag | void {
    const person = app.g.people.find((q) => q.id === t.id); if (!person) return; play('pick'); p0.pulse(0.4, 25); let moved = false; const from = t.cell;
    return { move: (p) => { const q = this.local(p); if (!q) return; t.mesh.position.set(q.x, Math.max(0.03, p.near ? q.y - 0.05 : 0.05), q.z); const c = this.cellAt(q)?.id ?? null; if (c !== from) moved = true; if (c !== this.target) { this.target = c; this.paint(); } },
      up: (p) => { this.target = null; const q = this.local(p), c = q && this.cellAt(q); if (!c) { this.refresh(); return; } if (!moved || c.id === from) { if (person.job.t === 'field') app.act(R.cycleGood(app.g, person.id), 'click'); else this.refresh(); return; } const j = this.jobFor(c, person); app.act(typeof j === 'string' ? j : R.assign(app.g, person.id, j.job, j.role)); } };
  }
  private cellOf(p: Person): string { return p.job.t === 'field' ? 'f' + p.job.i : p.job.t === 'b' ? 'b' + p.job.b : p.job.t === 'unit' ? 'r' + p.role : 'idle'; }
  refresh() {
    const g = app.g; if (!g) return; this.paint(); const here = R.colonists(g), ids = new Set(here.map((p) => p.id)); for (const [id, t] of this.toks) if (!ids.has(id)) { this.root.remove(t.mesh); remove(t.it); this.toks.delete(id); }
    const count = new Map<string, number>(); for (const p of here) { const c = this.cellOf(p); count.set(c, (count.get(c) ?? 0) + 1); } const used = new Map<string, number>();
    for (const p of here) {
      let t = this.toks.get(p.id); if (!t) { const mesh = new Mesh(pawnGeo(p), MAT); mesh.castShadow = false; this.root.add(mesh); const tok: Tok = { id: p.id, mesh, it: null as unknown as Interactable, cell: '' }; tok.it = add({ obj: mesh, near: 0.075, enabled: () => app.playing && !app.menu, onDown: (_h, q) => this.grab(tok, q), onHover: (h) => mesh.scale.setScalar(h ? 1.12 : 0.95), tip: () => this.tip(tok.id) }); this.toks.set(p.id, (t = tok)); }
      t.mesh.geometry = pawnGeo(p); t.mesh.scale.setScalar(0.95); t.cell = this.cellOf(p); const c = this.cells.find((q) => q.id === t!.cell)!, i = used.get(t.cell) ?? 0, N = count.get(t.cell)!; used.set(t.cell, i + 1); const per = Math.max(1, Math.floor(c.w / 62)), row = Math.floor(i / per), inRow = Math.min(per, N - row * per), px = c.x + c.w / 2 + ((i % per) - (inRow - 1) / 2) * 60, py = c.y + c.h * c.oy + row * 72; t.mesh.position.set((px / (W * PPM) - 0.5) * W, 0.004, (py / (H * PPM) - 0.5) * H);
    }
  }
  private tip(id: number): string | null { const p = app.g.people.find((q) => q.id === id); if (!p) return null; const q = R.flow(app.g).per.get(id), what = p.job.t === 'field' ? ` → ${GOOD[p.job.good].name} ${q ?? 0} (kliknij: zmień uprawę)` : p.job.t === 'b' ? ` → ${BUILDING[p.job.b].desc}: ${q ?? 0}` : ''; return `${p.name}, ${R.personTitle(p).toLowerCase()}${what}`; }
  private paint() {
    const g = app.g, B2 = this.board, c = B2.c, f = R.flow(g), T = (id: string) => this.target === id; const cream = '#f4e3b8', people = R.colonists(g);
    B2.draw(() => {
      B2.text(app.g.name, 325, 66, { size: 48, max: 560, lines: 1, font: 'head', align: 'center', color: '#ffd98a' }); B2.text('Miasto', 1150, 66, { size: 44, font: 'head', align: 'center', color: '#ffd98a' });
      drawGround(c, 644, 88, 1008, 604);
      for (const cell of this.cells) {
        const { x, y, w, h, id } = cell;
        if (id[0] === 'f' || id === 'port') {
          const i = +id.slice(1), t = id === 'port' ? null : R.tileOf(g, i); c.fillStyle = t ? COL[t.t] : '#cbb57c'; c.fillRect(x, y, w, h); if (!t) {
            // środek siatki to port: stąd zleca się prace na polach wokół
            B2.icon('flag', x + 8, y + 4, 34); B2.text('Buduj', x + w / 2 + 14, y + 30, { size: 28, align: 'center', bold: true, color: INK });
            (['road', 'plow', 'hut'] as R.Work[]).forEach((k, j) => B2.button(x + 8, y + 40 + j * 48, w - 16, 44, { road: 'Droga', plow: 'Zaorz', hut: 'Chata, kopalnia' }[k], () => { this.tool = this.tool === k ? null : k; this.paint(); }, { size: 24, on: this.tool === k, tip: `${Object.entries(R.WORK_COST[k]).map(([q, v]) => `${GOOD[q as Good].name.toLowerCase()} ${v}`).join(', ')}: wybierz, potem kliknij pole` }));
          } else {
            if (t.forest) for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#2f6b34' : '#3b7d3c'; const tx = x + 24 + ((k * 53) % (w - 40)), ty = y + 22 + ((k * 37) % 40); c.beginPath(); c.moveTo(tx, ty - 20); c.lineTo(tx + 16, ty + 22); c.lineTo(tx - 16, ty + 22); c.fill(); } if (t.plow) { c.fillStyle = '#7a542766'; for (let k = 0; k < 5; k++) c.fillRect(x + 8, y + 70 + k * 22, w - 16, 7); } if (t.road) { c.fillStyle = '#d2b48c'; c.fillRect(x + w / 2 - 9, y, 18, h - 42); } if (t.t === 'hills' || t.t === 'mountains') for (let k = 0; k < 3; k++) { c.fillStyle = t.t === 'hills' ? '#967b3f' : '#78706a'; c.beginPath(); c.moveTo(x + 40 + k * 54, y + 16); c.lineTo(x + 72 + k * 54, y + 60); c.lineTo(x + 8 + k * 54, y + 60); c.fill(); } if (isSea(t)) { c.fillStyle = '#bfe3ee'; for (let k = 0; k < 6; k++) c.fillRect(x + 14 + ((k * 61) % 150), y + 24 + k * 24, 30, 4); } if (t.bonus && !isSea(t)) B2.icon('sun', x + w - 38, y + 6, 32);
            if (t.hut) { const hx = x + 16, hy = y + 74; c.fillStyle = '#c8975a'; c.fillRect(hx + 6, hy + 24, 48, 30); c.fillStyle = isSea(t) ? '#3f6fb5' : t.forest ? '#6e3f22' : '#4a4644'; c.beginPath(); c.moveTo(hx, hy + 26); c.lineTo(hx + 30, hy); c.lineTo(hx + 60, hy + 26); c.fill(); c.fillStyle = '#2b1a0e'; c.fillRect(hx + 24, hy + 34, 14, 20); }
            if (this.tool) B2.region(x, y, w, h, () => { if (app.act(R.buildOnField(g, i, this.tool!), 'stamp')) this.tool = null; this.paint(); }, t.hut ? R.hutSpec(t).name : 'Kliknij, by tu zbudować');
            const by: Partial<Record<Good, number>> = {}; for (const p of R.folk(g)) if (p.job.t === 'field' && p.job.i === i) by[p.job.good] = (by[p.job.good] ?? 0) + (f.per.get(p.id) ?? 0); let ox = x + 8; c.fillStyle = '#00000038'; c.fillRect(x, y + h - 42, w, 42); const keys = Object.keys(by) as Good[]; if (keys.length) for (const k of keys) { B2.icon(isSea(t) ? 'fish' : k, ox, y + h - 40, 36); B2.text(String(by[k]), ox + 40, y + h - 10, { size: 32, bold: true, color: '#fff' }); ox += 88; } else B2.text(t.forest ? TERRAIN[t.t].forestName! : isSea(t) ? (g.levels.docks || t.hut ? 'Łowisko' : 'Morze') : TERRAIN[t.t].name, x + w / 2, y + h - 12, { size: 26, align: 'center', color: '#fff', max: w - 10, lines: 1 });
          }
        } else if (id[0] === 'b') {
          const k = id.slice(1) as BuildingId, l = g.levels[k], d = BUILDING[k]; drawBuilding(c, k, l, x, y, w);
          B2.text(l ? R.levelName(g, k) : d.levels[0].name, x + w / 2, y + 226, { size: 27, bold: true, align: 'center', max: w - 8, lines: 1, color: INK });
          if (!l) { B2.text('pusta działka', x + w / 2, y + 262, { size: 24, align: 'center', color: '#6a5232' }); } else {
            const ic = d.to === 'hammers' ? 'hammer' : d.to === 'bells' ? 'bell' : d.to === 'crosses' ? 'cross' : d.to ?? 'book'; if (d.from) { B2.icon(d.from, x + 10, y + 240, 34); B2.text('→', x + 58, y + 268, { size: 28, align: 'center', color: FADE }); B2.icon(ic, x + 72, y + 240, 34); } else B2.icon(ic, x + 40, y + 240, 34);
            const q = R.folk(g).filter((p) => p.job.t === 'b' && p.job.b === k).reduce((s, p) => s + (f.per.get(p.id) ?? 0), 0);
            for (let s = 0; s < d.slots; s++) { c.strokeStyle = '#7a5a38'; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2 + (s - (d.slots - 1) / 2) * 60, y + h * 0.65, 20, 0, 7); c.stroke(); }
            if (d.to) B2.text(f.short.includes(k) ? 'brak!' : q ? `+${q}` : '', x + w - 12, y + 270, { size: 32, bold: true, align: 'right', color: f.short.includes(k) ? RED : GREEN });
          }
        } else {
          c.fillStyle = id === 'idle' ? '#d8c08c' : '#c9ae78'; c.fillRect(x, y, w, h); if (id === 'idle') B2.text('Plac: wolni osadnicy', x + w / 2, y + 38, { size: 32, bold: true, align: 'center', color: INK }); else { const r = id.slice(1) as Role; B2.text(r === 'settler' ? 'Brama' : ROLE[r].name, x + w / 2, y + 36, { size: 28, bold: true, align: 'center', color: INK, max: w - 10, lines: 1 }); let ox = x + 12; for (const k of Object.keys(ROLE[r].cost) as Good[]) { const lack = g.goods[k] < ROLE[r].cost[k]!; B2.icon(k, ox, y + h - 46, 34); B2.text(String(ROLE[r].cost[k]), ox + 36, y + h - 18, { size: 26, bold: true, color: lack ? RED : INK }); ox += 74; } if (r === 'settler') B2.text('wyrusza w drogę', x + w / 2, y + h - 18, { size: 21, align: 'center', color: FADE }); }
        }
        if (T(id)) { c.fillStyle = '#ffe06a55'; c.fillRect(x, y, w, h); c.strokeStyle = '#ffe06a'; c.lineWidth = 7; c.strokeRect(x + 4, y + 4, w - 8, h - 8); }
      }
      B2.button(1490, 716, 158, 286, '', () => app.act(R.makeWagon(g), 'stamp'), { tip: 'Zbuduj wóz kupiecki' }); B2.text('Zbuduj', 1569, 758, { size: 30, bold: true, align: 'center', color: cream }); B2.text('wóz', 1569, 794, { size: 30, bold: true, align: 'center', color: cream }); B2.icon('tools', 1504, 934, 34); B2.text('20', 1540, 962, { size: 26, bold: true, color: cream }); B2.icon('lumber', 1574, 934, 34); B2.text('20', 1610, 962, { size: 26, bold: true, color: cream });
      const fd = f.d.food; B2.icon('person', 34, 1004, 30); B2.text(`${people.length}/${R.folk(g).length}`, 68, 1028, { size: 26, color: cream }); B2.icon('food', 160, 1004, 30); B2.text(`${g.goods.food} (${fd >= 0 ? '+' : ''}${fd})`, 194, 1028, { size: 26, color: fd < 0 ? '#ff9a7a' : cream, bold: fd < 0 }); B2.icon('hammer', 360, 1004, 30); B2.text(`+${f.hammers}`, 394, 1028, { size: 26, color: cream }); B2.icon('bell', 470, 1004, 30); B2.text(`+${f.bells}`, 504, 1028, { size: 26, color: cream }); B2.icon('cross', 560, 1004, 30); B2.text(`+${f.crosses}`, 594, 1028, { size: 26, color: cream });
      let ox = 700; for (const k of GOODS) if (k !== 'food' && f.d[k]) { B2.icon(k, ox, 1004, 30); B2.text(`${f.d[k] > 0 ? '+' : ''}${f.d[k]}`, ox + 34, 1028, { size: 26, color: f.d[k] < 0 ? '#ff9a7a' : cream }); ox += 92; } void FIELD_SKILL;
    });
  }
}
