/** Menu główne i ekran wyprawy: państwo na mapie Europy, kierunek na mapie świata. Miejsce kolonii wybiera się ze statku (voyage.ts). */
import type { Group, Vector3 } from '@iwsdk/core';
import { app, opts, saveOpts } from '../app';
import { GOOD, NATION, type Nation } from '../core/data';
import { REGION, REGIONS, type RegionId } from '../core/regions';
import * as R from '../core/rules';
import { type Level } from '../core/state';
import { setMusic } from '../audio';
import { CAPITAL, COUNTRY, EUROPE, HOME, PIN, ROUTE, WORLD } from '../gfx/worldPaths';
import { input } from '../input';
import { FADE, GOLD, GREEN, INK, Paper, RED } from '../ui/paper';
import { SPOT, TITLE } from './scenery';
import { voyage } from './voyage';

const SEA = '#5f9fb5', SHORE = '#d9c28c', EDGE = '#7a4a26';
/** Flagi na mapie Europy; Anglia i Niderlandy odsunięte, żeby podpisy się nie stykały. */
const FLAG = { ...CAPITAL, england: [296, 176], dutch: [470, 214], portugal: [92, 505] } as Record<Nation, [number, number]>;
type Page = 'main' | 'nation' | 'world' | 'opts' | 'help' | 'about';
const HELP: [string, string, string][] = [
  ['person', 'Rozdaj pracę', 'Na stole kolonii przeciągaj ludzi na pola i do warsztatów. Pilnuj żywności.'], ['flag', 'Odkrywaj', 'Na stole mapy przeciągaj pionki zwiadowców i statków w nieznane.'], ['lumber', 'Handluj', 'Na molo załaduj statek i podpisz manifest. Europa kupi towary, a ty sprowadzisz ludzi.'],
  ['trade', 'Rozmawiaj', 'W namiocie targuj się z wysłannikami osad.'], ['muskets', 'Broń portu', 'Gdy przypłyną piraci, idź do fortu: proch, kula, stempel, lont.'], ['bell', 'Kończ rok', 'Dzwonek przy mapie przesuwa czas. Celem jest niepodległość.'],
];
export function buildMenu(framed: (p: Paper, x: number, y: number, z: number, ry: number) => Group) {
  const me = new Paper(1.6, 1.04, 900), root = framed(me, 0, 0, 0, 0), W = me.W, H = me.H, c = me.c; let page: Page = 'main', shown = false, sure = false, xr = false, was: { p: Vector3; yaw: number; pitch: number } | null = null;
  let nation: Nation = 'england', region: RegionId = 'america', level: Level = 1;
  const paths = { world: new Path2D(WORLD), europe: new Path2D(EUROPE), country: Object.fromEntries(Object.entries(COUNTRY).map(([k, d]) => [k, new Path2D(d)])) as Record<Nation, Path2D> };
  const go = (p: Page) => () => { page = p; sure = false; draw(); };
  const place = () => { const s = app.playing ? SPOT[app.spot] : TITLE, a = s[3], d = xr ? 1.35 : 0.96; root.position.set(s[0] - Math.sin(a) * d, s[1] + (xr ? 1.52 : 1.6) + opts.lift * 0.5, s[2] - Math.cos(a) * d); root.rotation.set(-0.06, a, 0, 'YXZ'); };
  const map = (x: number, y: number, w: number, h: number, fn: () => void) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = SEA; c.fillRect(x, y, w, h); c.translate(x, y); fn(); c.restore(); c.strokeStyle = EDGE; c.lineWidth = 6; c.strokeRect(x, y, w, h); };
  const flag = (n: Nation, x: number, y: number, w: number) => { const h = w * 0.6; NATION[n].colors.forEach((q, i) => { c.fillStyle = q; c.fillRect(x, y + i * h / 3, w, h / 3 + 0.5); }); if (n === 'england') { c.fillStyle = '#f4efe2'; c.fillRect(x, y, w, h); c.fillStyle = '#c8352b'; c.fillRect(x, y + h * 0.4, w, h * 0.2); c.fillRect(x + w / 2 - h * 0.1, y, h * 0.2, h); } c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, y, w, h); };
  const pin = (x: number, y: number, s: string, on: boolean, r = 24) => { c.fillStyle = on ? RED : '#fff6df'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); if (s) me.text(s, x, y + r * 0.42, { size: r * 1.2, bold: true, align: 'center', color: on ? '#fff' : INK }); };
  const steps = () => { me.text('Nowa wyprawa', W / 2, 74, { size: 64, font: 'head', align: 'center', color: RED }); me.button(40, 24, 190, 64, '‹ Menu', go('main'), { size: 32, color: '#4a3a2a' }); ([['nation', `1. ${NATION[nation].name}`], ['world', `2. ${REGION[region].name}`]] as [Page, string][]).forEach(([p, s], i) => me.button(40 + i * 684, 104, 676, 56, s, go(p), { on: page === p, size: 32 })); };

  const main = () => {
    const live = app.playing && !app.g.over, sv = live ? app.g : app.peek(); me.text('Port Nadziei', W / 2, 140, { size: 140, font: 'head', align: 'center', color: RED }); me.text('Gubernator Nowego Świata', W / 2, 192, { size: 38, align: 'center', color: FADE }); me.line(330, 218, W - 330);
    const l: [string, () => void, boolean?][] = []; if (live) l.push(['Wróć do gry', () => { app.menu = false; app.refresh(); }, true]); else if (sv) l.push(['Kontynuuj', () => app.start(null), true]);
    l.push(['Nowa wyprawa', go('nation'), !sv], ['Jak grać', go('help')], ['Ustawienia', go('opts')], ['O grze', go('about')]); if (live) l.push(['Zapisz i wyjdź do menu', () => app.quit()]);
    const h = l.length > 5 ? 76 : sv ? 84 : 96; let y = l.length > 5 ? 234 : 250; l.forEach(([s, fn, on], i) => { me.button(W / 2 - 310, y, 620, h, s, fn, { on, size: 44, color: i && !on ? undefined : undefined }); y += h + 12; if (!i && sv) { flag(sv.nation, W / 2 - 304, y - 2, 44); me.text(`${REGION[sv.region].name}, rok ${sv.year}, kolonie: ${sv.cols.length}, złoto: ${sv.gold}`, W / 2 + 26, y + 22, { size: 30, align: 'center', color: FADE, max: 560, lines: 1 }); y += 44; } });
    me.text('Gogle: celuj promieniem i naciśnij spust albo złącz palce.', W / 2, H - 84, { size: 28, align: 'center', color: FADE }); me.text('Komputer: mysz wybiera, WASD chodzi, Shift biegnie, prawy przycisk rozgląda, Esc otwiera menu.', W / 2, H - 48, { size: 28, align: 'center', color: FADE });
  };
  const nations = () => {
    steps(); map(40, 176, 760, 620, () => { c.fillStyle = SHORE; c.fill(paths.europe); c.strokeStyle = EDGE; c.lineWidth = 2; c.stroke(paths.europe); for (const n of Object.keys(NATION) as Nation[]) { c.fillStyle = NATION[n].colors[0]; c.globalAlpha = n === nation ? 0.95 : 0.5; c.fill(paths.country[n]); c.globalAlpha = 1; c.strokeStyle = n === nation ? '#fff3c4' : EDGE; c.lineWidth = n === nation ? 6 : 2; c.stroke(paths.country[n]); }
      for (const n of Object.keys(NATION) as Nation[]) { const [x, y] = FLAG[n]; flag(n, x - 38, y - 40, 76); me.text(NATION[n].name, x, y + 38, { size: 32, bold: true, align: 'center', color: INK }); } });
    const box: Record<Nation, [number, number, number, number]> = { france: [255, 262, 235, 185], spain: [236, 415, 150, 170], portugal: [40, 420, 194, 170], england: [225, 90, 135, 170], dutch: [372, 166, 180, 98] }; for (const n of Object.keys(box) as Nation[]) { const [x, y, w, h] = box[n]; me.region(40 + x, 176 + y, w, h, () => { nation = n; draw(); }); }
    me.region(40 + 160, 176 + 415, 76, 20, () => { nation = 'spain'; draw(); }); // Galicja, nad polem Portugalii
    const N = NATION[nation]; me.text('Pod czyją flagą płyniesz?', 1115, 220, { size: 38, bold: true, align: 'center' }); flag(nation, 975, 260, 280); me.text(N.name, 1115, 510, { size: 76, font: 'head', align: 'center', color: RED }); me.text(N.king + ' daje ci statek i ludzi.', 1115, 560, { size: 32, align: 'center', color: FADE, max: 540 }); me.icon('sun', 850, 610, 56); me.text(N.bonus, 920, 646, { size: 34, bold: true, max: 470, color: GREEN });
    (Object.keys(NATION) as Nation[]).forEach((n, i) => me.button(840 + i * 113, 720, 108, 64, n === 'dutch' ? 'Niderl.' : n === 'portugal' ? 'Portug.' : NATION[n].name, () => { nation = n; draw(); }, { on: n === nation, size: 22, tip: NATION[n].name })); me.button(840, 822, 560, 84, 'Dalej: kierunek ›', go('world'), { on: true, size: 42 }); me.text('Kliknij państwo na mapie.', 420, 860, { size: 32, align: 'center', color: FADE });
  };
  const world = () => {
    steps(); map(40, 176, 940, 450, () => { c.fillStyle = SHORE; c.fill(paths.world); c.strokeStyle = EDGE; c.lineWidth = 1.5; c.stroke(paths.world); const home = HOME[nation]; if (ROUTE[region]) { c.setLineDash([12, 9]); c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.moveTo(...home); for (const q of ROUTE[region]) c.lineTo(...q); c.lineTo(...PIN[region]); c.stroke(); c.setLineDash([]); } flag(nation, home[0] - 20, home[1] - 14, 40); REGIONS.forEach((id, i) => pin(...PIN[id], String(i + 1), id === region, 21)); });
    const set = (id: RegionId) => () => { region = id; sure = false; draw(); }; for (const id of REGIONS) { const [x, y] = PIN[id]; me.region(40 + x - 24, 176 + y - 24, 48, 48, set(id), REGION[id].name); }
    const K = REGION[region]; me.text('Dokąd płyniesz?', 1200, 214, { size: 32, align: 'center', color: FADE }); me.text(K.name, 1200, 276, { size: 56, font: 'head', align: 'center', color: RED, max: 390, lines: 1 }); const y = me.text(K.text, 1010, 330, { size: 32, max: 390 }); me.text('Rejs powrotny z Europy: ' + (K.voyage === 1 ? 'rok' : 'dwa lata'), 1010, y + 14, { size: 29, bold: true, max: 390, lines: 1 });
    REGIONS.forEach((id, i) => me.button(40 + (i % 5) * 190, 646 + Math.floor(i / 5) * 78, 182, 70, `${i + 1}. ${REGION[id].name.replace('Ameryka ', 'Am. ')}`, set(id), { on: id === region, size: 25, tip: `${REGION[id].trade}. Z pola o 1 więcej: ${R.riches(id).map((k) => GOOD[k].name.toLowerCase()).join(', ')}` }));
    me.button(40, 802, 562, 70, '11. Nowy Świat (losowa mapa)', set('random'), { on: region === 'random', size: 28 });
    me.text('Trudność', 1010, 540, { size: 32, bold: true, color: GOLD }); R.LEVELS.forEach((q, i) => me.button(1010 + i * 132, 556, 126, 58, q.name, () => { level = i as Level; sure = false; draw(); }, { on: level === i, size: 28 }));
    const old = !app.playing && app.hasSave() || (app.playing && !app.g.over); if (sure) me.text('Zastąpi to zapisaną grę. Naciśnij jeszcze raz.', W / 2, 900, { size: 28, bold: true, align: 'center', color: RED }); me.button(1010, 822, 390, 84, sure ? 'Tak, wypływam!' : 'Wypłyń!', () => { if (old && !sure) { sure = true; draw(); return; } voyage.start({ nation, region, level }); }, { on: true, size: 40 }); if (!sure) me.text('Wybierz kierunek. Miejsce kolonii wskażesz ze statku.', 510, 908, { size: 30, align: 'center', color: FADE });
  };
  const back = (t: string) => { me.title(t, 90, 72); me.button(W / 2 - 200, H - 112, 400, 84, 'Wróć', go('main'), { size: 42 }); };
  const options = () => {
    back('Ustawienia'); const row = (y: number, s: string, val: string, dn: () => void, up: () => void) => { me.text(s, 170, y + 46, { size: 38 }); me.button(W - 580, y, 76, 66, '−', dn, { size: 44 }); me.text(val, W - 375, y + 46, { size: 38, bold: true, align: 'center' }); me.button(W - 246, y, 76, 66, '+', up, { size: 44 }); }; const set = (fn: () => void) => () => { fn(); saveOpts(); applyOpts(); draw(); };
    row(160, 'Muzyka', `${Math.round(opts.music * 100)}%`, set(() => (opts.music = Math.max(0, opts.music - 0.25))), set(() => (opts.music = Math.min(1, opts.music + 0.25)))); row(246, 'Wzrost (gra na siedząco)', `${opts.lift >= 0 ? '+' : ''}${Math.round(opts.lift * 100)} cm`, set(() => (opts.lift = Math.max(-0.4, +(opts.lift - 0.1).toFixed(1)))), set(() => (opts.lift = Math.min(0.7, +(opts.lift + 0.1).toFixed(1))))); row(332, 'Obrót skokowy', `${opts.snap}°`, set(() => (opts.snap = Math.max(15, opts.snap - 15))), set(() => (opts.snap = Math.min(90, opts.snap + 15))));
    row(418, 'Ruch lewą gałką', opts.smooth ? 'płynny' : 'teleport', set(() => (opts.smooth = !opts.smooth)), set(() => (opts.smooth = !opts.smooth))); row(504, 'Podgląd toru kuli', opts.arc ? 'tak' : 'nie', set(() => (opts.arc = !opts.arc)), set(() => (opts.arc = !opts.arc))); row(590, 'Tempo chodzenia', `${Math.round(opts.speed * 100)}%`, set(() => (opts.speed = Math.max(0.5, opts.speed - 0.25))), set(() => (opts.speed = Math.min(2, opts.speed + 0.25)))); row(676, 'Rozglądanie myszą', opts.invert ? 'odwrócone' : 'zwykłe', set(() => (opts.invert = !opts.invert)), set(() => (opts.invert = !opts.invert)));
  };
  const help = () => { back('Jak grać'); HELP.forEach(([ic, t, s], i) => { const x = 80 + (i % 2) * 660, y = 170 + Math.floor(i / 2) * 208; me.icon(ic, x, y, 92); me.text(t, x + 118, y + 36, { size: 42, bold: true, color: RED }); me.text(s, x + 118, y + 80, { size: 31, max: 490 }); }); };
  const about = () => { back('O grze'); let y = 190; for (const s of ['Port Nadziei to gra o gubernatorze kolonii, zainspirowana klasycznymi strategiami z lat 90. Nazwy osad i ludów są zmyślone.', 'Zarysy map: Natural Earth (domena publiczna).', 'Silnik: Immersive Web SDK, Meta Platforms (licencja MIT).', 'Kroje pisma: Vollkorn, Pirata One, Bitter (licencja OFL).', 'Modele, ikony, dźwięki i muzyka powstały dla tej gry.', 'Gra zapisuje się sama po każdym ruchu, w tej przeglądarce.']) y = me.text(s, 140, y, { size: 36, max: W - 280 }) + 26; };
  const PAGES: Record<Page, () => void> = { main, nation: nations, world, opts: options, help, about };
  const draw = () => { root.visible = app.menu; if (!app.menu) { shown = false; if (was) { if (app.playing) { app.world.player.position.copy(was.p); input.look.yaw = was.yaw; input.look.pitch = was.pitch; } was = null; } return; } const now = app.world.renderer.xr.isPresenting; if (now !== xr) { xr = now; if (shown) place(); } if (!shown) { shown = true; page = 'main'; sure = false; place(); if (app.playing && !xr) { const P = app.world.player.position, s = SPOT[app.spot]; was = { p: P.clone(), yaw: input.look.yaw, pitch: input.look.pitch }; P.set(s[0], s[1] + input.lift, s[2]); input.look.yaw = s[3]; input.look.pitch = 0; } } me.draw(PAGES[page]); };
  const applyOpts = () => { setMusic(opts.music); input.smooth = opts.smooth; input.snap = opts.snap; input.speed = opts.speed; input.invert = opts.invert; const d = opts.lift - input.lift; input.lift = opts.lift; app.world.player.position.y += d; }; applyOpts(); app.views.push(draw);
  addEventListener('keydown', (e) => { if (e.code !== 'Escape' || !app.g) return; if (app.menu && page !== 'main') go('main')(); else if (app.playing && !app.battle) { app.menu = !app.menu; app.refresh(); } });
}
