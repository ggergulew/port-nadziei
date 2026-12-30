/** Dźwięki i muzyka wytworzone kodem: wszystko trafia do buforów, bez plików i licencji. */
let ctx: AudioContext | null = null, master: GainNode, musicGain: GainNode; const bufs: Record<string, AudioBuffer> = {};
export const volume = { music: 0.5, on: true };
type Fn = (t: number, i: number) => number;
let s = 7; const noise = () => { s = (s * 16807) % 2147483647; return (s / 2147483647) * 2 - 1; };
const TAU = Math.PI * 2, env = (t: number, a: number, d: number) => Math.min(1, t / a) * Math.exp(-Math.max(0, t - a) / d);
let lp = 0; const low = (x: number, k: number) => (lp += (x - lp) * k);
const DEF: Record<string, [number, Fn]> = {
  click: [0.08, (t) => Math.sin(TAU * 900 * t) * env(t, 0.002, 0.015) * 0.5 + noise() * env(t, 0.001, 0.006) * 0.3],
  pick: [0.12, (t) => Math.sin(TAU * (380 + 900 * t) * t) * env(t, 0.004, 0.03) * 0.6],
  place: [0.18, (t) => low(noise(), 0.25) * env(t, 0.001, 0.03) * 1.6 + Math.sin(TAU * 150 * t) * env(t, 0.002, 0.04) * 0.7],
  error: [0.28, (t) => Math.sign(Math.sin(TAU * (t < 0.12 ? 190 : 140) * t)) * env(t % 0.14, 0.004, 0.06) * 0.22],
  coin: [0.6, (t) => { let y = 0; for (let k = 0; k < 4; k++) { const u = t - k * 0.06; if (u > 0) y += (Math.sin(TAU * (2100 + k * 260) * u) + 0.5 * Math.sin(TAU * (3370 + k * 310) * u)) * Math.exp(-u / 0.07); } return y * 0.22; }],
  bell: [3, (t) => [1, 2.02, 2.76, 4.1, 5.4].reduce((y, k, i) => y + Math.sin(TAU * 392 * k * t) * Math.exp(-t * (0.9 + i * 0.9)) / (i + 1), 0) * 0.38],
  alarm: [2.4, (t) => { const u = t % 0.6; return [1, 2.4, 3.1].reduce((y, k, i) => y + Math.sin(TAU * 620 * k * u) * Math.exp(-u * (5 + i * 3)) / (i + 1), 0) * 0.4; }],
  stamp: [0.35, (t) => Math.sin(TAU * 85 * t) * env(t, 0.002, 0.06) + low(noise(), 0.4) * env(t, 0.001, 0.025)],
  pen: [0.12, (t) => noise() * 0.12 * env(t, 0.01, 0.05)],
  boom: [2.6, (t) => Math.tanh((low(noise(), 0.09) * 6 * Math.exp(-t * 3) + Math.sin(TAU * (62 - 18 * Math.min(1, t)) * t) * Math.exp(-t * 3.4) * 1.6 + noise() * Math.exp(-t * 40)) * 1.3) * 0.9],
  far: [2, (t) => low(noise(), 0.03) * 7 * env(t, 0.03, 0.4) * 0.6],
  splash: [1.1, (t) => low(noise(), 0.35) * env(t, 0.03, 0.25) * 0.9],
  crash: [1.4, (t) => low(noise(), 0.3) * (Math.exp(-t * 4) + (noise() > 0.985 ? 1 : 0) * Math.exp(-t * 2)) * 1.2],
  ram: [0.3, (t) => low(noise(), 0.18) * env(t, 0.05, 0.08) * 1.8 + Math.sin(TAU * 120 * t) * env(Math.max(0, t - 0.1), 0.004, 0.04) * 0.6],
  whoosh: [0.4, (t) => low(noise(), 0.12) * Math.sin(Math.PI * Math.min(1, t / 0.4)) * 1.1],
  fanfare: [2.6, (t) => { const N = [392, 392, 523, 659, 784]; let y = 0; N.forEach((f, i) => { const u = t - [0, 0.18, 0.36, 0.6, 0.85][i]; if (u > 0) for (let h = 1; h < 7; h++) y += Math.sin(TAU * f * h * u) * Math.min(1, u / 0.03) * Math.exp(-u * (i === 4 ? 1.6 : 7)) / h; }); return y * 0.17; }],
  gull: [1.3, (t) => { let y = 0; for (let k = 0; k < 3; k++) { const u = t - k * 0.4; if (u > 0 && u < 0.3) y += Math.sin(TAU * (1250 - 900 * u + 120 * Math.sin(u * 40)) * u) * Math.sin(Math.PI * u / 0.3); } return y * 0.12; }],
};
function render(dur: number, f: Fn): AudioBuffer { const c = ctx!, b = c.createBuffer(1, Math.ceil(dur * c.sampleRate), c.sampleRate), d = b.getChannelData(0); lp = 0; for (let i = 0; i < d.length; i++) d[i] = f(i / c.sampleRate, i) * Math.min(1, (d.length - i) / 200); return b; }
/** Fale: szum z powolnym oddechem, zapętlony bez szwu. */
function waves(): AudioBuffer { const T = 12, c = ctx!, b = render(T, (t) => low(noise(), 0.05) * (0.9 + 0.7 * Math.sin(TAU * t / 6) + 0.3 * Math.sin(TAU * t / 4)) * 0.6), d = b.getChannelData(0), n = Math.floor(c.sampleRate * 0.4); for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } return b; }
/** Własna melodia ludowa w D-dur, 6/8, struna szarpana (Karplus-Strong). */
function tune(): AudioBuffer {
  const c = ctx!, sr = 22050, beat = 0.21, A = 'D4 F4 A4 B4 A4 F4 G4 E4 G4 F4 D4 - A4 B4 D5 E5 D5 B4 A4 F4 E4 D4 - -', Bp = 'F5 E5 D5 B4 A4 B4 D5 B4 A4 F4 A4 - G4 B4 A4 F4 E4 D4 E4 F4 G4 E4 - -', C = 'B4 - D5 B4 A4 F4 G4 - B4 A4 F4 D4 E4 F4 G4 A4 F4 E4 D4 - A3 D4 - -';
  const lead = [A, A, Bp, A, C, Bp, A].join(' ').split(' '), roots: Record<string, number> = { D: 146.83, G: 98, A: 110, B: 123.47 }, prog = ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'];
  const semi: Record<string, number> = { C: 1, D: 2, E: 4, F: 6, G: 7, A: 9, B: 11 }, L = lead.length * beat + 1.5, out = new Float32Array(Math.ceil(L * sr));
  const pluck = (f: number, at: number, dur: number, g: number, bright: number) => { const n = Math.round(sr / f), line = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { y += (noise() - y) * bright; line[i] = y; } const st = Math.floor(at * sr); for (let i = 0; i < dur * sr && st + i < out.length; i++) { const k = i % n, v = line[k]; line[k] = (v + line[(k + 1) % n]) * 0.4985; out[st + i] += v * g * Math.min(1, (dur * sr - i) / 800); } };
  lead.forEach((nt, i) => { if (nt === '-') return; const f = 440 * 2 ** ((semi[nt[0]] - 9) / 12 + +nt[1] - 4); pluck(f, i * beat, 1.1, 0.5, 0.75); });
  for (let i = 0; i < lead.length; i += 3) { const r = roots[prog[Math.floor(i / 6) % 8]]; pluck(i % 6 ? r * 1.5 : r, i * beat, 1.3, 0.42, 0.4); pluck(r * 2, (i + 1) * beat, 0.7, 0.16, 0.5); pluck(r * 3, (i + 2) * beat, 0.7, 0.14, 0.5); }
  const b = c.createBuffer(1, out.length, sr); b.copyToChannel(out, 0); return b;
}
export function startAudio() {
  if (ctx) { void ctx.resume(); return; }
  try { ctx = new AudioContext(); } catch { return; }
  master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination); musicGain = ctx.createGain(); musicGain.gain.value = volume.music * 0.35; musicGain.connect(master);
  const keys = Object.keys(DEF); let i = 0; // po kawałku, żeby nie szarpnąć obrazem
  const next = () => { if (i < keys.length) { const k = keys[i++]; bufs[k] = render(...DEF[k]); setTimeout(next, 8); } else if (i++ === keys.length) { loop(waves(), master, 0.28); setTimeout(next, 30); } else loop(tune(), musicGain, 1); }; next();
}
function loop(b: AudioBuffer, to: AudioNode, g: number) { const n = ctx!.createBufferSource(), a = ctx!.createGain(); n.buffer = b; n.loop = true; a.gain.value = g; n.connect(a).connect(to); n.start(); }
export function play(k: string, gain = 1, rate = 1) { if (!ctx || !bufs[k] || !volume.on) return; const n = ctx.createBufferSource(), a = ctx.createGain(); n.buffer = bufs[k]; n.playbackRate.value = rate; a.gain.value = gain; n.connect(a).connect(master); n.start(); }
export function setMusic(v: number) { volume.music = v; if (musicGain) musicGain.gain.value = v * 0.35; }
export function pauseAudio(p: boolean) { if (ctx) void (p ? ctx.suspend() : ctx.resume()); }
