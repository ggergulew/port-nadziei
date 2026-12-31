/** Utwory jako nuty: „D5:2” to nuta i długość w uderzeniach, „-” to pauza. „Greensleeves” to melodia ludowa z XVI wieku (domena publiczna), reszta jest własna. */
export interface Song { beat: number; lead: 'lute' | 'flute' | 'fiddle'; melody: string; /** Akordy basu, każdy na `bar` uderzeń, po `skip` uderzeniach przedtaktu. */ chords: string; bar: number; skip: number; drum?: boolean }

export const SONGS: Song[] = [
  { beat: 0.27, lead: 'flute', bar: 6, skip: 1, chords: 'Am G Am E Am G E Am C G Am E C G E Am', melody: `A4
    C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2 A4
    C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:3 A4:2 -
    G5:3 G5:1.5 F#5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:3
    G5:3 G5:1.5 F#5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:3 A4:3` },
  // marsz na piszczałkę i bęben
  { beat: 0.24, lead: 'flute', bar: 4, skip: 0, drum: true, chords: 'G G C G G G D G G G C G C G D G G G C G G C D G', melody: `
    D5 G5 G5 A5 B5:2 G5:2 E5 G5 C6 B5 A5 G5 D5:2 D5 G5 G5 A5 B5 A5 G5 B5 A5:2 F#5:2 G5:2 D5:2
    B5 B5 A5 G5 D5:2 B4:2 C5 E5 G5 E5 D5:2 B4:2 E5 G5 C6 E5 D5 G5 B5 D5 C5 A4 F#5 A5 G5:4
    D5 G5 G5 A5 B5:2 G5:2 E5 G5 C6 B5 A5 G5 D5:2 B5 D6 B5 G5 A5 B5 C6 A5 B5 G5 A5 F#5 G5:4` },
  // spokojny menuet do liczenia beczek
  { beat: 0.46, lead: 'lute', bar: 3, skip: 0, chords: 'F C Dm Am Bb F C C F C Dm Am Bb C F F', melody: `
    A4:2 C5 G4:2 E4 F4 A4 D5 C5:2 A4 D5 C5 Bb4 A4:2 F4 G4 A4 Bb4 G4:3
    F5:2 E5 D5:2 C5 D5 E5 F5 E5:2 C5 D5 F5 Bb4 C5 Bb4 G4 A4 G4 E4 F4:3` },
];

export const pitch = (n: string) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n)!; return 440 * 2 ** ((({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) - 9) / 12 + +m[3] - 4); };
export const notes = (s: Song) => s.melody.trim().split(/\s+/).map((q) => { const [n, d] = q.split(':'); return [n, d ? +d : 1] as const; });
