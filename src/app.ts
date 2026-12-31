/** Stan gry + powiadamianie widoków. Widoki czytają app.g i proszą o zmiany przez act(). */
import { Vector3, type World } from '@iwsdk/core';
import type { Nation } from './core/data';
import * as R from './core/rules';
import type { Ev, Game } from './core/state';
import { play } from './audio';
import { goTo, input } from './input';
import { SPOT, TITLE } from './world/scenery';

export type SpotId = keyof typeof SPOT;
const KEY = 'port-nadziei', BAK = KEY + '-kopia', OPT = KEY + '-opcje';
const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* prywatne okno */ } } };
export const opts: { music: number; smooth: boolean; lift: number; snap: number; arc: boolean; speed: number; invert: boolean } = Object.assign({ music: 0.5, smooth: false, lift: 0, snap: 30, arc: true, speed: 1, invert: false }, (() => { try { return JSON.parse(store.get(OPT) ?? '{}'); } catch { return {}; } })());
export const saveOpts = () => store.set(OPT, JSON.stringify(opts));
export interface Note { text: string; kind: Ev['kind'] }
export const app = {
  world: null as unknown as World, g: null as unknown as Game, playing: false, battle: false, menu: true, spot: 'map' as SpotId, events: [] as Ev[], notes: [] as Note[], /** Najdalszy ogłoszony cel i to, czy ogłoszono już gotowość do wojny. */ goal: 0, ready: false,
  views: [] as (() => void)[], onTurn: [] as ((ev: Ev[]) => void)[], onNew: [] as (() => void)[], /** Przesunięto mapę na stole. */ onPan: [] as (() => void)[],
  /** Zapisana gra do pokazania w menu, odczytana raz. */ saved: undefined as Game | null | undefined, peek(): Game | null { return (this.saved ??= R.decode(store.get(KEY)) ?? R.decode(store.get(BAK))); },
  hasSave: () => !!(R.decode(store.get(KEY)) ?? R.decode(store.get(BAK))),
  refresh() { if (this.playing) this.coach(); for (const v of this.views) v(); },
  /** Mówi, że cel wykonany i co dalej; osobno, że można już ogłosić niepodległość. */
  coach() {
    const i = R.GOALS.findIndex((q) => !q.done(this.g));
    if (i > this.goal) { this.goal = i; this.note(`Cel wykonany! Teraz: ${R.GOALS[i].text.toLowerCase()}.`, 'good'); }
    if (!this.ready && !this.g.war && this.g.sol >= 50) { this.ready = true; this.note('Możesz ogłosić niepodległość w Kongresie.', 'father'); }
  },
  save() { if (!this.playing) return; const old = store.get(KEY); if (old) store.set(BAK, old); store.set(KEY, R.encode(this.g)); },
  start(t: (R.Trip & { nation: Nation }) | null) {
    const saved = t ? null : R.decode(store.get(KEY)) ?? R.decode(store.get(BAK)); this.g = saved ?? R.newGame(t?.seed ?? 1 + Math.floor(Math.random() * 1e6), t?.nation ?? 'england', t ?? undefined);
    this.menu = false; this.playing = false; this.refresh(); this.playing = true; this.events = []; this.notes = []; for (const f of this.onNew) f(); this.save(); this.goal = Math.max(0, R.GOALS.findIndex((q) => !q.done(this.g))); this.ready = this.g.sol >= 50; this.refresh(); play('fanfare', 0.7); this.go('map');
    const q = R.currentGoal(this.g); if (q && this.g.turn === 1) this.note(q.how);
  },
  /** Zapisuje grę i wraca do menu głównego. */
  quit() { if (this.battle) return; this.save(); this.saved = undefined; this.playing = false; this.notes = []; this.menu = false; this.refresh(); this.title(); this.menu = true; this.refresh(); },
  title() { const [x, y, z, yaw] = TITLE; goTo(x, y, z, yaw, 0); },
  /** Wykonuje rozkaz: błąd = komunikat i dźwięk odmowy, sukces = odświeżenie i zapis. */
  act(err: string | null, ok = 'place', ev: Ev[] = []): boolean { for (const e of ev) this.note(e.text, e.kind); if (err) { play('error'); this.note(err, 'bad'); this.refresh(); return false; } play(ok); this.save(); this.refresh(); return true; },
  note(text: string, kind: Ev['kind'] = 'info') { if (this.notes.some((n) => n.text === text)) return; this.notes.push({ text, kind }); if (this.notes.length > 5) this.notes.shift(); },
  endTurn() {
    if (!this.playing || this.battle || this.g.over) return; const ev = R.endTurn(this.g); play('bell'); this.events = ev; this.notes = [];
    const rank: Record<string, number> = { over: 0, raid: 1, tax: 2, father: 3, envoy: 4, ship: 5, battle: 6, built: 7, bad: 8, good: 9, info: 10 }; [...ev].sort((a, b) => rank[a.kind] - rank[b.kind]).slice(0, 4).forEach((e) => this.note(e.text, e.kind));
    if (ev.some((e) => e.kind === 'raid')) play('alarm'); for (const f of this.onTurn) f(ev); this.save(); this.refresh();
  },
  /** Gubernator jedzie do innej swojej kolonii: port, magazyn i fort pokazują odtąd ją. */
  visit(id: number) {
    const g = this.g; if (!this.playing || this.battle || id === g.cur || !g.cols[id]) return; if (g.raid?.arrived) { play('error'); this.note('Wróg w zatoce! Najpierw obrona.', 'bad'); return; }
    this.go('map'); setTimeout(() => { R.use(g, id); this.save(); this.note(`Jesteś w kolonii ${g.name}.`, 'ship'); this.refresh(); }, 150);
  },
  go(s: SpotId) { const [x, y, z, yaw] = SPOT[s]; this.spot = s; goTo(x, y, z, yaw, { map: -0.42, colony: -0.55, fort: -0.3, tent: -0.16 }[s as string] ?? -0.1); play('whoosh', 0.35); },
};
const v = new Vector3();
/** Najbliższe miejsce, w którym stoi gracz. */
export function nearestSpot(): SpotId { input.world.camera.getWorldPosition(v); let best: SpotId = 'map', d = 1e9; for (const k of Object.keys(SPOT) as SpotId[]) { const s = SPOT[k], q = Math.hypot(v.x - s[0], v.z - s[2]) + Math.abs(v.y - 1.6 - s[1]) * 2; if (q < d) { d = q; best = k; } } return best; }
