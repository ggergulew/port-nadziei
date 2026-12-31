/** Dane gry: towary, teren, zawody, budynki, ojcowie założyciele. Bez grafiki, bez IWSDK. */
export const GOODS = ['food', 'sugar', 'tobacco', 'cotton', 'furs', 'lumber', 'ore', 'silver', 'horses', 'rum', 'cigars', 'cloth', 'coats', 'trade', 'tools', 'muskets'] as const;
export type Good = (typeof GOODS)[number];
export interface GoodInfo { name: string; bid: number; spread: number; min: number; max: number; elastic: number }
export const GOOD: Record<Good, GoodInfo> = {
  food: { name: 'Żywność', bid: 1, spread: 5, min: 1, max: 4, elastic: 400 },
  sugar: { name: 'Cukier', bid: 5, spread: 2, min: 2, max: 9, elastic: 220 },
  tobacco: { name: 'Tytoń', bid: 4, spread: 2, min: 2, max: 9, elastic: 220 },
  cotton: { name: 'Bawełna', bid: 4, spread: 2, min: 2, max: 9, elastic: 220 },
  furs: { name: 'Futra', bid: 5, spread: 2, min: 2, max: 9, elastic: 220 },
  lumber: { name: 'Drewno', bid: 1, spread: 5, min: 1, max: 3, elastic: 400 },
  ore: { name: 'Ruda', bid: 3, spread: 3, min: 1, max: 6, elastic: 300 },
  silver: { name: 'Srebro', bid: 18, spread: 2, min: 5, max: 20, elastic: 90 },
  horses: { name: 'Konie', bid: 2, spread: 3, min: 1, max: 9, elastic: 300 },
  rum: { name: 'Rum', bid: 11, spread: 1, min: 4, max: 18, elastic: 170 },
  cigars: { name: 'Cygara', bid: 11, spread: 1, min: 4, max: 18, elastic: 170 },
  cloth: { name: 'Sukno', bid: 11, spread: 1, min: 4, max: 18, elastic: 170 },
  coats: { name: 'Płaszcze', bid: 11, spread: 1, min: 4, max: 18, elastic: 170 },
  trade: { name: 'Paciorki', bid: 1, spread: 2, min: 1, max: 6, elastic: 300 },
  tools: { name: 'Narzędzia', bid: 2, spread: 2, min: 1, max: 9, elastic: 300 },
  muskets: { name: 'Muszkiety', bid: 3, spread: 2, min: 2, max: 12, elastic: 300 },
};
/** Pełna nazwa w bierniku/dopełniaczu nie jest potrzebna: UI używa formy "Towar: ilość". */

export type Terrain = 'lane' | 'ocean' | 'plains' | 'grass' | 'prairie' | 'savanna' | 'marsh' | 'hills' | 'mountains' | 'tundra' | 'desert';
export const TERRAIN: Record<Terrain, { name: string; forestName?: string; cost: number; open: Partial<Record<Good, number>>; forest?: Partial<Record<Good, number>> }> = {
  lane: { name: 'Szlak do Europy', cost: 1, open: { food: 4 } },
  ocean: { name: 'Morze', cost: 1, open: { food: 4 } },
  plains: { name: 'Równina', forestName: 'Las mieszany', cost: 1, open: { food: 5, cotton: 2 }, forest: { food: 3, furs: 3, lumber: 6 } },
  grass: { name: 'Łąki', forestName: 'Las iglasty', cost: 1, open: { food: 3, tobacco: 3 }, forest: { food: 2, furs: 2, lumber: 6 } },
  prairie: { name: 'Preria', forestName: 'Las liściasty', cost: 1, open: { food: 3, cotton: 3 }, forest: { food: 2, furs: 2, lumber: 4 } },
  savanna: { name: 'Sawanna', forestName: 'Las tropikalny', cost: 1, open: { food: 4, sugar: 3 }, forest: { food: 3, furs: 2, lumber: 4 } },
  marsh: { name: 'Bagna', cost: 2, open: { food: 2, sugar: 2, ore: 2 } },
  hills: { name: 'Wzgórza', cost: 2, open: { food: 2, ore: 4 } },
  mountains: { name: 'Góry', cost: 3, open: { ore: 4, silver: 1 } },
  tundra: { name: 'Tundra', cost: 1, open: { food: 1, furs: 3 } },
  desert: { name: 'Pustynia', cost: 1, open: { food: 1, cotton: 1, ore: 2 } },
};

export type Skill = 'farmer' | 'fisher' | 'sugarP' | 'tobaccoP' | 'cottonP' | 'trapper' | 'lumberjack' | 'miner' | 'silverM' | 'distiller' | 'tobacconist' | 'weaver' | 'furrier' | 'carpenter' | 'smith' | 'gunsmith' | 'preacher' | 'statesman' | 'teacher' | 'scout' | 'pioneer' | 'soldier';
export const SKILL: Record<Skill, { name: string; price: number; icon: string }> = {
  farmer: { name: 'Mistrz rolnictwa', price: 700, icon: 'food' },
  fisher: { name: 'Rybak', price: 700, icon: 'fish' },
  sugarP: { name: 'Plantator cukru', price: 900, icon: 'sugar' },
  tobaccoP: { name: 'Plantator tytoniu', price: 900, icon: 'tobacco' },
  cottonP: { name: 'Plantator bawełny', price: 900, icon: 'cotton' },
  trapper: { name: 'Traper', price: 800, icon: 'furs' },
  lumberjack: { name: 'Drwal', price: 500, icon: 'lumber' },
  miner: { name: 'Górnik', price: 500, icon: 'ore' },
  silverM: { name: 'Górnik srebra', price: 700, icon: 'silver' },
  distiller: { name: 'Gorzelnik', price: 1100, icon: 'rum' },
  tobacconist: { name: 'Tabacznik', price: 1100, icon: 'cigars' },
  weaver: { name: 'Tkacz', price: 1100, icon: 'cloth' },
  furrier: { name: 'Kuśnierz', price: 900, icon: 'coats' },
  carpenter: { name: 'Mistrz ciesielski', price: 800, icon: 'hammer' },
  smith: { name: 'Kowal', price: 900, icon: 'tools' },
  gunsmith: { name: 'Rusznikarz', price: 750, icon: 'muskets' },
  preacher: { name: 'Kaznodzieja', price: 800, icon: 'cross' },
  statesman: { name: 'Mąż stanu', price: 1400, icon: 'bell' },
  teacher: { name: 'Nauczyciel', price: 1300, icon: 'book' },
  scout: { name: 'Doświadczony zwiadowca', price: 700, icon: 'horses' },
  pioneer: { name: 'Pionier', price: 900, icon: 'tools' },
  soldier: { name: 'Weteran', price: 1500, icon: 'muskets' },
};
export const FIELD_SKILL: Partial<Record<Good, Skill>> = { food: 'farmer', sugar: 'sugarP', tobacco: 'tobaccoP', cotton: 'cottonP', furs: 'trapper', lumber: 'lumberjack', ore: 'miner', silver: 'silverM' };

export type BuildingId = 'townhall' | 'carpenter' | 'smith' | 'distillery' | 'tobacconist' | 'weaver' | 'furrier' | 'church' | 'school' | 'armory' | 'press' | 'docks' | 'warehouse' | 'fort' | 'stable' | 'customs';
export interface Level { name: string; h: number; t: number; pop?: number }
export interface Building { start: number; slots: number; levels: Level[]; skill?: Skill; from?: Good; to?: Good | 'hammers' | 'bells' | 'crosses'; desc: string }
/** levels[0] to poziom 1. start = poziom na początku gry. */
export const BUILDING: Record<BuildingId, Building> = {
  townhall: { start: 1, slots: 3, skill: 'statesman', to: 'bells', levels: [{ name: 'Ratusz', h: 0, t: 0 }], desc: 'Dzwony wolności' },
  carpenter: { start: 1, slots: 3, skill: 'carpenter', from: 'lumber', to: 'hammers', levels: [{ name: 'Cieśla', h: 0, t: 0 }, { name: 'Tartak', h: 52, t: 0, pop: 3 }], desc: 'Drewno na młotki' },
  smith: { start: 1, slots: 3, skill: 'smith', from: 'ore', to: 'tools', levels: [{ name: 'Kuźnia', h: 0, t: 0 }, { name: 'Zakład kowalski', h: 64, t: 20 }, { name: 'Huta', h: 240, t: 100, pop: 8 }], desc: 'Ruda na narzędzia' },
  distillery: { start: 1, slots: 3, skill: 'distiller', from: 'sugar', to: 'rum', levels: [{ name: 'Gorzelnik', h: 0, t: 0 }, { name: 'Gorzelnia', h: 64, t: 20 }, { name: 'Fabryka rumu', h: 160, t: 100, pop: 8 }], desc: 'Cukier na rum' },
  tobacconist: { start: 1, slots: 3, skill: 'tobacconist', from: 'tobacco', to: 'cigars', levels: [{ name: 'Tabacznik', h: 0, t: 0 }, { name: 'Skład tytoniu', h: 64, t: 20 }, { name: 'Fabryka cygar', h: 160, t: 100, pop: 8 }], desc: 'Tytoń na cygara' },
  weaver: { start: 1, slots: 3, skill: 'weaver', from: 'cotton', to: 'cloth', levels: [{ name: 'Tkacz', h: 0, t: 0 }, { name: 'Tkalnia', h: 64, t: 20 }, { name: 'Manufaktura', h: 160, t: 100, pop: 8 }], desc: 'Bawełna na sukno' },
  furrier: { start: 1, slots: 3, skill: 'furrier', from: 'furs', to: 'coats', levels: [{ name: 'Kuśnierz', h: 0, t: 0 }, { name: 'Faktoria futer', h: 56, t: 20 }, { name: 'Fabryka futer', h: 160, t: 100, pop: 8 }], desc: 'Futra na płaszcze' },
  church: { start: 0, slots: 3, skill: 'preacher', to: 'crosses', levels: [{ name: 'Kościół', h: 52, t: 0, pop: 3 }, { name: 'Katedra', h: 176, t: 100, pop: 8 }], desc: 'Krzyże: imigranci' },
  school: { start: 0, slots: 2, skill: 'teacher', levels: [{ name: 'Szkoła', h: 64, t: 0, pop: 4 }, { name: 'Kolegium', h: 160, t: 50, pop: 8 }], desc: 'Fachowiec uczy innych' },
  armory: { start: 0, slots: 3, skill: 'gunsmith', from: 'tools', to: 'muskets', levels: [{ name: 'Zbrojownia', h: 52, t: 0 }, { name: 'Arsenał', h: 120, t: 50, pop: 8 }], desc: 'Narzędzia na muszkiety' },
  press: { start: 0, slots: 0, levels: [{ name: 'Drukarnia', h: 52, t: 20 }, { name: 'Gazeta', h: 120, t: 50, pop: 4 }], desc: 'Więcej dzwonów wolności' },
  docks: { start: 0, slots: 0, levels: [{ name: 'Przystań rybacka', h: 52, t: 0 }, { name: 'Stocznia', h: 240, t: 100, pop: 8 }], desc: 'Połowy i własne statki' },
  warehouse: { start: 1, slots: 0, levels: [{ name: 'Magazyn', h: 0, t: 0 }, { name: 'Duży magazyn', h: 80, t: 0 }, { name: 'Skład portowy', h: 80, t: 20 }], desc: 'Pojemność +100' },
  fort: { start: 0, slots: 0, levels: [{ name: 'Palisada', h: 64, t: 0, pop: 3 }, { name: 'Fort', h: 120, t: 100, pop: 3 }, { name: 'Twierdza', h: 320, t: 200, pop: 8 }], desc: 'Mury i działa' },
  stable: { start: 0, slots: 0, levels: [{ name: 'Stajnie', h: 64, t: 0 }], desc: 'Konie mnożą się 2x' },
  customs: { start: 0, slots: 0, levels: [{ name: 'Urząd celny', h: 160, t: 50, pop: 6 }], desc: 'Sprzedaż bez statku' },
};
export const BUILDINGS = Object.keys(BUILDING) as BuildingId[];
export const WORKSHOPS: BuildingId[] = ['townhall', 'carpenter', 'smith', 'distillery', 'tobacconist', 'weaver', 'furrier', 'church', 'school', 'armory'];

export type ShipType = 'caravel' | 'merchant' | 'galleon' | 'privateer' | 'frigate';
export const SHIP: Record<ShipType, { name: string; hold: number; moves: number; guns: number; price: number }> = {
  caravel: { name: 'Karawela', hold: 200, moves: 4, guns: 0, price: 1000 },
  merchant: { name: 'Statek kupiecki', hold: 400, moves: 5, guns: 1, price: 2000 },
  galleon: { name: 'Galeon', hold: 600, moves: 6, guns: 2, price: 3000 },
  privateer: { name: 'Korsarz', hold: 200, moves: 8, guns: 4, price: 2000 },
  frigate: { name: 'Fregata', hold: 400, moves: 6, guns: 8, price: 5000 },
};
export type Role = 'settler' | 'scout' | 'pioneer' | 'soldier' | 'dragoon' | 'wagon';
export const ROLE: Record<Role, { name: string; moves: number; cost: Partial<Record<Good, number>>; str: number }> = {
  settler: { name: 'Osadnik', moves: 1, cost: {}, str: 0 },
  scout: { name: 'Zwiadowca', moves: 4, cost: { horses: 50 }, str: 1 },
  pioneer: { name: 'Pionier', moves: 1, cost: { tools: 60 }, str: 0 },
  soldier: { name: 'Żołnierz', moves: 1, cost: { muskets: 50 }, str: 2 },
  dragoon: { name: 'Dragon', moves: 4, cost: { muskets: 50, horses: 50 }, str: 3 },
  wagon: { name: 'Wóz kupiecki', moves: 2, cost: { tools: 20, lumber: 20 }, str: 0 },
};

export type Nation = 'england' | 'france' | 'spain' | 'dutch' | 'portugal';
export const NATION: Record<Nation, { name: string; king: string; colors: [string, string, string]; bonus: string }> = {
  england: { name: 'Anglia', king: 'Król Anglii', colors: ['#c8352b', '#f4efe2', '#c8352b'], bonus: 'Imigranci przybywają o 1/3 szybciej' },
  france: { name: 'Francja', king: 'Król Francji', colors: ['#2c4fa3', '#f4efe2', '#e2b93b'], bonus: 'Lepsze stosunki z sąsiadami' },
  spain: { name: 'Hiszpania', king: 'Król Hiszpanii', colors: ['#e2a52b', '#b8322a', '#e2a52b'], bonus: 'Bogatsze odkrycia zwiadowców' },
  dutch: { name: 'Niderlandy', king: 'Namiestnik Niderlandów', colors: ['#e07a2c', '#f4efe2', '#2c4fa3'], bonus: 'Stabilne ceny i większy statek' },
  portugal: { name: 'Portugalia', king: 'Król Portugalii', colors: ['#1f6b3a', '#e2b93b', '#c8352b'], bonus: 'Statki płyną dalej w jednej turze' },
};

export type FatherId = 'smith' | 'fugger' | 'penn' | 'franklin' | 'hudson' | 'casas' | 'washington' | 'revere' | 'jefferson' | 'paine' | 'pulaski' | 'kosciuszko';
export const FATHER: Record<FatherId, { name: string; kind: string; text: string }> = {
  smith: { name: 'Adam Smith', kind: 'Handel', text: 'Warsztaty dają o 25% więcej wyrobów' },
  fugger: { name: 'Jakob Fugger', kind: 'Handel', text: 'Król znosi wszystkie bojkoty' },
  penn: { name: 'William Penn', kind: 'Religia', text: 'Krzyże +50%, tylko fachowcy w porcie' },
  franklin: { name: 'Benjamin Franklin', kind: 'Polityka', text: 'Podwyżki podatków o połowę mniejsze' },
  hudson: { name: 'Henry Hudson', kind: 'Odkrycia', text: 'Traperzy dają dwa razy więcej futer' },
  casas: { name: 'Bartolomé de las Casas', kind: 'Religia', text: 'Napięcia z sąsiadami spadają' },
  washington: { name: 'George Washington', kind: 'Wojsko', text: 'Każdy wygrany bój daje weterana' },
  revere: { name: 'Paul Revere', kind: 'Wojsko', text: 'Osadnicy chwytają za muszkiety z magazynu' },
  jefferson: { name: 'Thomas Jefferson', kind: 'Polityka', text: 'Dzwony wolności +50%' },
  paine: { name: 'Thomas Paine', kind: 'Polityka', text: 'Dzwony rosną razem z podatkiem' },
  pulaski: { name: 'Kazimierz Pułaski', kind: 'Wojsko', text: 'Dragoni walczą dwa razy mocniej' },
  kosciuszko: { name: 'Tadeusz Kościuszko', kind: 'Wojsko', text: 'Mury fortu wytrzymują o połowę więcej' },
};
export const FATHERS = Object.keys(FATHER) as FatherId[];
/** Nazwy kolejnych kolonii; pierwsza to zawsze Port Nadziei. */
export const TOWNS: Record<Nation, string[]> = {
  england: ['Jamestown', 'Plymouth', 'Boston', 'Charles Town', 'Providence', 'Filadelfia', 'Savannah'],
  france: ['Quebec', 'Montreal', 'Port Royal', 'Nowy Orlean', 'Detroit', 'Mobile', 'Trois-Rivières'],
  spain: ['San Agustín', 'Pensacola', 'Hawana', 'Veracruz', 'San Diego', 'Monterey', 'San Francisco'],
  dutch: ['Nowy Amsterdam', 'Fort Orange', 'Breuckelen', 'Nowy Haarlem', 'Wiltwijck', 'Pavonia', 'Zwaanendael'],
  portugal: ['Santa Cruz', 'São Vicente', 'Porto Seguro', 'Olinda', 'Salvador', 'Belém', 'Recife'],
};
export const NAMES = ['Jan', 'Anna', 'Piotr', 'Maria', 'Tomasz', 'Ewa', 'Jakub', 'Zofia', 'Adam', 'Klara', 'Marcin', 'Helena', 'Paweł', 'Łucja', 'Szymon', 'Barbara', 'Michał', 'Róża', 'Wojciech', 'Agata', 'Stefan', 'Judyta', 'Filip', 'Dorota'];
