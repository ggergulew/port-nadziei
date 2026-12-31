import type { BuildingId, FatherId, Good, Nation, Role, ShipType, Skill, Terrain } from './data';
import type { RegionId } from './regions';
export type Level = 0 | 1 | 2;
export const SAVE_VERSION = 3;
export const MAP_W = 128, MAP_H = 100;
export interface Tile { /** Chata drwala, chata rybaka albo kopalnia; zapisywana osobno, poza spakowanymi polami. */ hut?: boolean; t: Terrain; forest: boolean; seen: boolean; plow: boolean; road: boolean; rumor: boolean; bonus: boolean }
export type Klass = 'free' | 'servant' | 'criminal' | 'convert';
export type Job = { t: 'idle' } | { t: 'field'; i: number; good: Good } | { t: 'b'; b: BuildingId } | { t: 'unit' };
export interface Person { id: number; name: string; klass: Klass; skill: Skill | null; job: Job; role: Role; x: number; y: number; dest: [number, number] | null; mp: number; work: number; study: number; /** Kolonia, do której należy. */ col: number }
export type Bag = Partial<Record<Good, number>>;
/** where: port = przy molo, map = na morzu, europe = czeka w porcie w Europie, toEurope/fromEurope = rejs. */
export interface Ship { id: number; type: ShipType; name: string; where: 'port' | 'map' | 'toEurope' | 'europe' | 'fromEurope'; x: number; y: number; dest: [number, number] | null; mp: number; eta: number; cargo: Bag; people: Person[]; orders: Orders; arrived: boolean; auto: boolean; report: string[]; /** Port macierzysty. */ col: number; /** Pole, na które wysadzi ludzi. */ land: [number, number] | null }
export interface Orders { buy: Bag; recruits: number[]; train: Skill | null }
export interface Wagon { id: number; x: number; y: number; dest: [number, number] | null; mp: number; cargo: Bag; back: boolean; col: number }
export interface Village { id: number; name: string; tribe: string; x: number; y: number; wants: Good[]; gives: Good; teaches: Skill; mood: number; met: boolean; taught: boolean; capital: boolean }
export interface Deal { village: number; kind: 'buy' | 'sell'; good: Good; qty: number; price: number; limit: number; patience: number; last: string; /** Kolonia, w której czeka wysłannik. */ col: number }
export interface Raid { kind: 'pirates' | 'royal'; ships: number; x: number; y: number; arrived: boolean; troops: number; /** Cel ataku. */ col: number }
export interface Recruit { klass: Klass; skill: Skill | null; price: number }
export interface RivalTown { name: string; x: number; y: number; size: number; /** Czy już handlowaliśmy. */ met?: boolean }
export interface Rival { nation: Nation; war: boolean; towns: RivalTown[] }
/** Obcy oddział na mapie; side to numer mocarstwa. */
export interface Other { side: number; x: number; y: number }
/** Wysłany z osady v; going = idzie do kolonii. */
export interface Brave { v: number; x: number; y: number; going: boolean }
export interface TaxDemand { rate: number; good: Good }
/** Stan jednej kolonii. Kolonia, w której jest gubernator, ma swoje pola także wprost w Game (patrz rules.use). */
export interface Colony { id: number; name: string; port: [number, number]; goods: Record<Good, number>; hammers: number; build: BuildingId | null; levels: Record<BuildingId, number>; artillery: number; export: Record<Good, boolean> }
export interface Game {
  cols: Colony[]; cur: number; name: string;
  /** Kraina wyprawy i trudność: 0 łatwa, 1 średnia, 2 trudna. */ region: RegionId; level: Level;
  v: number; seed: number; rng: number; nextId: number; nation: Nation; year: number; turn: number;
  tiles: Tile[]; port: [number, number]; people: Person[]; ships: Ship[]; wagons: Wagon[]; villages: Village[];
  goods: Record<Good, number>; gold: number; hammers: number; build: BuildingId | null; levels: Record<BuildingId, number>;
  artillery: number; price: Record<Good, number>; vol: Record<Good, number>; tax: number; localTax: 0 | 1 | 2; boycott: Good[]; demand: TaxDemand | null; nextTax: number;
  export: Record<Good, boolean>; crosses: number; immigrants: number; docks: Recruit[]; pool: Recruit[];
  bells: number; sol: number; solPts: number; fathers: FatherId[]; offer: FatherId[];
  rivals: Rival[]; others: Other[]; braves: Brave[];
  deal: Deal | null; nextEnvoy: number; raid: Raid | null; nextRaid: number;
  war: { waves: number; next: number; lost: number } | null; over: 'won' | 'lost' | 'retired' | null;
  log: { y: number; s: string }[]; stats: { traded: number; deals: number; battles: number; explored: number; moved: number; manifests: number; built: number };
}
export interface Ev { kind: 'info' | 'good' | 'bad' | 'ship' | 'envoy' | 'raid' | 'tax' | 'battle' | 'over' | 'father' | 'built'; text: string }
