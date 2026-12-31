import BOXES from '../../tools/mapa/krainy.json';
import { LANDS, type Geo, type NewId } from './lands';
import * as MAPS from './maps';
/** Krainy, do których można wypłynąć: mapa, miejsca lądowania, osady i różnice w zasadach. */
import type { Good, Nation, Skill } from './data';
export type RegionId = 'america' | 'caribbean' | 'central' | 'south' | 'africa' | 'mideast' | 'india' | 'china' | 'japan' | 'australia' | 'oceania' | 'random';
export type VillageDef = [name: string, tribe: string, wants: Good[], gives: Good, teaches: Skill, capital: boolean];
export type Place = [name: string, x: number, y: number];
export interface Region {
  name: string; to: string; map: string[]; text: string; trade: string; /** Lata powrotu statku z Europy. */ voyage: 1 | 2; /** Dodatkowe złoto na start. */ gold: number;
  /** Szerokość geograficzna wiersza mapy: roślinność i kolor ziemi. */ lat: (y: number) => number;
  /** Znane miejsca do lądowania, pokazane na mapie wyprawy. */ places: Place[]; /** Nazwy kolejnych kolonii według okolicy. */ towns: Place[]; near: VillageDef[]; far: [x: number, y: number, d: VillageDef][];
}
/** Położenie geograficzne na siatce krainy; ramki są wspólne z generatorem tools/mapa/mapy.mjs. */
const proj = (id: keyof typeof BOXES) => { const [lon0, lat0, lon1, lat1] = BOXES[id].box, dx = (lon1 - lon0) / 128, dy = (lat0 - lat1) / 100; return { dy, lat0, at: (lon: number, lat: number): [number, number] => [(lon - lon0) / dx, (lat0 - lat) / dy] }; };
const US = proj('america'), AFR = proj('africa'), IND = proj('india');
const US_ = (n: string, lon: number, lat: number): Place => [n, ...US.at(lon, lat)], AF = (n: string, lon: number, lat: number): Place => [n, ...AFR.at(lon, lat)], IN = (n: string, lon: number, lat: number): Place => [n, ...IND.at(lon, lat)];
const tile = (p: [number, number], d: VillageDef): [number, number, VillageDef] => [Math.floor(p[0]), Math.floor(p[1]), d];
const us = (lon: number, lat: number, d: VillageDef) => tile(US.at(lon, lat), d), af = (lon: number, lat: number, d: VillageDef) => tile(AFR.at(lon, lat), d), ind = (lon: number, lat: number, d: VillageDef) => tile(IND.at(lon, lat), d);
export const REGIONS: RegionId[] = ['america', 'caribbean', 'central', 'south', 'africa', 'mideast', 'india', 'china', 'japan', 'australia', 'oceania'];
/** Kraina zapisana w lands.ts, przeliczona na pola. Znane miejsca są też nazwami kolonii. */
function build(id: NewId): Region {
  const { places, towns, far, ...rest } = LANDS[id], p = proj(id), at = ([n, lon, lat]: Geo): Place => [n, ...p.at(lon, lat)];
  return { ...rest, map: MAPS[id.toUpperCase() as Uppercase<NewId>], lat: (y) => p.lat0 - p.dy * y, places: places.map(at), towns: [...towns, ...places].map(at), far: far.map(([lon, lat, d]) => tile(p.at(lon, lat), d)) };
}
export const REGION: Record<RegionId, Region> = {
  // mapę, miejsca i osady układa worldgen.setWorld(seed)
  random: { name: 'Nowy Świat', to: 'w nieznane', voyage: 1, gold: 0, text: 'Nieznany ląd, za każdym razem inny. Żadna mapa go nie pokazuje.', trade: 'Jak los zdarzy', map: [], lat: () => 45, places: [], towns: [], near: [], far: [] },
  caribbean: build('caribbean'), central: build('central'), south: build('south'), mideast: build('mideast'), china: build('china'), japan: build('japan'), australia: build('australia'), oceania: build('oceania'),
  america: {
    name: 'Ameryka Północna', to: 'do Ameryki Północnej', map: MAPS.AMERICA, voyage: 1, gold: 0, lat: (y) => US.lat0 - US.dy * y,
    text: 'Wielkie lasy, prerie i jeziora jak morza. Blisko Europy, więc statki szybko wracają.', trade: 'Futra, tytoń, bawełna',
    places: [US_('Quebec', -71.2, 46.8), US_('Nowa Szkocja', -63.6, 45), US_('Nowy Jork', -74, 40.7), US_('Wirginia', -76.5, 37.2), US_('Floryda', -81.3, 29.9), US_('Nowy Orlean', -90, 30), US_('Meksyk', -96.3, 19.3), US_('Kalifornia', -122, 37.5), US_('Grenlandia', -51, 64.2)],
    towns: [US_('Quebec', -71.2, 46.8), US_('Halifax', -63.6, 44.6), US_('Boston', -71, 42.3), US_('Nowy Jork', -74, 40.7), US_('Jamestown', -76.8, 37.2), US_('Charles Town', -80, 32.8), US_('San Agustín', -81.3, 29.9), US_('Nowy Orlean', -90, 30), US_('Veracruz', -96.1, 19.2), US_('Hawana', -82.4, 23), US_('San Francisco', -122.4, 37.8), US_('San Diego', -117.2, 32.7), US_('Vancouver', -123, 49.3), US_('Sitka', -135.3, 57), US_('Godthåb', -51.7, 64.2)],
    near: [['Sina Woda', 'Lud Zatoki', ['trade', 'cloth', 'tools'], 'furs', 'trapper', true], ['Trzy Ognie', 'Lud Zatoki', ['rum', 'trade', 'coats'], 'tobacco', 'tobaccoP', false], ['Wysokie Sosny', 'Lud Sosen', ['tools', 'horses', 'cloth'], 'silver', 'silverM', true]],
    far: [
      us(-92, 38, ['Wielka Rzeka', 'Lud Równin', ['tools', 'trade', 'muskets'], 'cotton', 'cottonP', true]), us(-94, 33, ['Czerwony Brzeg', 'Lud Równin', ['cloth', 'horses', 'trade'], 'cotton', 'cottonP', false]),
      us(-101, 42, ['Długa Trawa', 'Lud Równin', ['horses', 'muskets', 'tools'], 'furs', 'scout', false]), us(-106, 53, ['Północny Wiatr', 'Lud Równin', ['trade', 'coats', 'tools'], 'furs', 'trapper', false]),
      us(-90, 54, ['Cicha Zatoka', 'Lud Sosen', ['cloth', 'rum', 'trade'], 'furs', 'trapper', false]), us(-68, 53, ['Biały Klif', 'Lud Sosen', ['coats', 'tools', 'food'], 'furs', 'fisher', false]),
      us(-85, 44, ['Pięć Jezior', 'Lud Sosen', ['muskets', 'trade', 'cloth'], 'furs', 'lumberjack', true]), us(-108, 35, ['Gliniane Domy', 'Lud Słońca', ['horses', 'tools', 'cloth'], 'silver', 'silverM', true]),
      us(-100, 20, ['Złote Schody', 'Lud Słońca', ['tools', 'cloth', 'horses'], 'silver', 'silverM', true]), us(-89.5, 17, ['Zielona Świątynia', 'Lud Słońca', ['tools', 'trade', 'rum'], 'sugar', 'sugarP', false]),
      us(-122, 44, ['Dwa Przylądki', 'Lud Gór', ['trade', 'cloth', 'tools'], 'food', 'fisher', false]), us(-124, 53, ['Czerwone Cedry', 'Lud Gór', ['coats', 'trade', 'tools'], 'lumber', 'lumberjack', true]),
      us(-140, 61, ['Mglisty Fiord', 'Lud Gór', ['tools', 'muskets', 'food'], 'furs', 'trapper', false]),
    ],
  },
  africa: {
    name: 'Afryka', to: 'do Afryki', map: MAPS.AFRICA, voyage: 1, gold: 100, lat: (y) => AFR.lat0 - AFR.dy * y,
    text: 'Sawanny, dżungle i wielkie pustynie. W głębi bogate miasta kupców.', trade: 'Srebro, bawełna, cukier',
    places: [AF('Senegal', -16.5, 14.5), AF('Złote Wybrzeże', -1.5, 5.2), AF('Ujście Konga', 12.4, -6), AF('Angola', 13.4, -9), AF('Przylądek Dobrej Nadziei', 18.6, -33.5), AF('Natal', 31, -29.8), AF('Mozambik', 40.5, -15), AF('Mombasa', 39.6, -4)],
    towns: [AF('Saint-Louis', -16.5, 16), AF('Freetown', -13, 8.5), AF('Elmina', -1.4, 5.1), AF('Lagos', 3.4, 6.5), AF('Loango', 11.8, -4.6), AF('Luanda', 13.3, -8.8), AF('Kapsztad', 18.5, -33.9), AF('Port Natal', 31, -29.8), AF('Sofala', 34.7, -20), AF('Mozambik', 40.6, -15), AF('Mombasa', 39.6, -4), AF('Mogadiszu', 45.3, 2), AF('Tamatave', 49.4, -18)],
    near: [['Biały Baobab', 'Lud Baobabu', ['cloth', 'tools', 'trade'], 'cotton', 'cottonP', true], ['Trzy Palmy', 'Lud Baobabu', ['rum', 'trade', 'cloth'], 'sugar', 'sugarP', false], ['Czerwona Ziemia', 'Lud Sawanny', ['tools', 'horses', 'cloth'], 'silver', 'silverM', true]],
    far: [
      af(-3, 16.7, ['Miasto Ksiąg', 'Lud Wydm', ['cloth', 'horses', 'tools'], 'silver', 'statesman', true]), af(8, 12, ['Siedem Bram', 'Lud Sawanny', ['horses', 'cloth', 'muskets'], 'cloth', 'weaver', true]), af(-8, 12, ['Złota Rzeka', 'Lud Sawanny', ['tools', 'cloth', 'trade'], 'silver', 'silverM', false]),
      af(5.6, 7.5, ['Brązowe Wrota', 'Lud Baobabu', ['cloth', 'coats', 'tools'], 'ore', 'smith', true]), af(18, 13, ['Wielkie Jezioro', 'Lud Wydm', ['horses', 'trade', 'food'], 'food', 'fisher', false]), af(33, 15.5, ['Dwie Rzeki', 'Lud Wydm', ['cloth', 'tools', 'rum'], 'cotton', 'cottonP', false]),
      af(38.5, 9.5, ['Zamek w Chmurach', 'Lud Gór', ['cloth', 'muskets', 'tools'], 'silver', 'preacher', true]), af(16, -6, ['Zielony Tron', 'Lud Puszczy', ['cloth', 'trade', 'rum'], 'lumber', 'lumberjack', true]), af(23, 0, ['Śpiewający Las', 'Lud Puszczy', ['tools', 'trade', 'cloth'], 'lumber', 'lumberjack', false]),
      af(31, -20.3, ['Kamienny Dwór', 'Lud Sawanny', ['cloth', 'trade', 'tools'], 'silver', 'miner', true]), af(25, -27, ['Długie Trawy', 'Lud Sawanny', ['horses', 'tools', 'tobacco'], 'furs', 'trapper', false]), af(21, -22, ['Suche Koryto', 'Lud Wydm', ['tobacco', 'tools', 'food'], 'furs', 'scout', false]),
      af(32, 0.8, ['Dom nad Wodą', 'Lud Gór', ['cloth', 'tools', 'trade'], 'food', 'fisher', false]), af(47, -19, ['Czerwona Wyspa', 'Lud Baobabu', ['silver', 'cloth', 'tools'], 'sugar', 'sugarP', false]),
    ],
  },
  india: {
    name: 'Indie', to: 'do Indii', map: MAPS.INDIA, voyage: 2, gold: 300, lat: (y) => IND.lat0 - IND.dy * y,
    text: 'Bogate miasta, tkaniny i cukier. Daleka droga, ale na start masz więcej złota.', trade: 'Sukno, cukier, bawełna',
    places: [IN('Gudżarat', 72.5, 21.2), IN('Goa', 73.9, 15.5), IN('Malabar', 75.8, 11.2), IN('Madras', 80.2, 13), IN('Bengal', 88, 21.8), IN('Birma', 96, 16.7), IN('Syjam', 100.5, 13.6), IN('Malakka', 102.3, 2.3)],
    towns: [IN('Surat', 72.6, 21.2), IN('Bombaj', 72.9, 19), IN('Goa', 73.9, 15.5), IN('Kalikat', 75.8, 11.2), IN('Madras', 80.2, 13), IN('Masulipatam', 81.2, 16.2), IN('Kalkuta', 88.3, 22), IN('Kolombo', 79.9, 7), IN('Rangun', 96.2, 16.8), IN('Ayutthaya', 100.5, 13.7), IN('Malakka', 102.3, 2.3), IN('Aceh', 95.3, 5.5)],
    near: [['Ogród Lotosu', 'Lud Lotosu', ['silver', 'tools', 'coats'], 'cloth', 'weaver', true], ['Złota Kopuła', 'Lud Lotosu', ['silver', 'horses', 'muskets'], 'sugar', 'sugarP', false], ['Trzy Studnie', 'Lud Rzeki', ['tools', 'horses', 'rum'], 'cotton', 'cottonP', true]],
    far: [
      ind(77.2, 28.6, ['Marmurowy Dwór', 'Lud Rzeki', ['silver', 'horses', 'muskets'], 'cloth', 'weaver', true]), ind(74, 26.8, ['Piaskowa Twierdza', 'Lud Wydm', ['horses', 'tools', 'food'], 'silver', 'soldier', false]), ind(83, 25.3, ['Święte Schody', 'Lud Rzeki', ['silver', 'cloth', 'tools'], 'sugar', 'preacher', true]),
      ind(78.5, 17.4, ['Diamentowe Wzgórze', 'Lud Lotosu', ['horses', 'coats', 'tools'], 'silver', 'miner', true]), ind(76.5, 15.3, ['Kamienne Rydwany', 'Lud Lotosu', ['horses', 'silver', 'rum'], 'cotton', 'cottonP', false]), ind(85.3, 27, ['Dach Świata', 'Lud Gór', ['food', 'tools', 'cloth'], 'coats', 'furrier', false]),
      ind(91.5, 29.6, ['Dzwony na Wietrze', 'Lud Gór', ['food', 'trade', 'tools'], 'furs', 'preacher', false]), ind(95.5, 21.5, ['Tysiąc Pagód', 'Lud Dżungli', ['cloth', 'tools', 'muskets'], 'silver', 'silverM', true]), ind(103.8, 14, ['Uśpiona Świątynia', 'Lud Dżungli', ['tools', 'cloth', 'horses'], 'lumber', 'lumberjack', true]),
      ind(105.8, 21, ['Rzeka Smoka', 'Lud Dżungli', ['silver', 'trade', 'tools'], 'cloth', 'weaver', false]), ind(103, 25.5, ['Jedwabny Targ', 'Lud Jedwabiu', ['silver', 'furs', 'coats'], 'cloth', 'weaver', true]), ind(101.5, 30, ['Tarasowe Pola', 'Lud Jedwabiu', ['silver', 'horses', 'tools'], 'food', 'farmer', false]),
      ind(102, 4, ['Długi Dom', 'Lud Dżungli', ['tools', 'trade', 'cloth'], 'lumber', 'lumberjack', false]), ind(101, 0, ['Ognista Góra', 'Lud Dżungli', ['cloth', 'silver', 'tools'], 'tobacco', 'tobaccoP', false]),
    ],
  },
};
/** Miejsce startu proponowane dla państwa. */
export const HOME_PLACE: Record<RegionId, Record<Nation, number>> = { random: { england: 0, france: 1, spain: 2, dutch: 3, portugal: 4 }, caribbean: { england: 7, france: 1, spain: 0, dutch: 4, portugal: 3 }, central: { england: 4, france: 5, spain: 0, dutch: 6, portugal: 1 }, south: { england: 1, france: 1, spain: 7, dutch: 0, portugal: 4 }, mideast: { england: 5, france: 0, spain: 1, dutch: 7, portugal: 5 }, china: { england: 5, france: 2, spain: 3, dutch: 4, portugal: 5 }, japan: { england: 3, france: 1, spain: 2, dutch: 0, portugal: 0 }, australia: { england: 0, france: 5, spain: 2, dutch: 3, portugal: 3 }, oceania: { england: 3, france: 2, spain: 0, dutch: 1, portugal: 4 }, america: { england: 3, france: 0, spain: 4, dutch: 2, portugal: 1 }, africa: { england: 5, france: 0, spain: 1, dutch: 4, portugal: 3 }, india: { england: 3, france: 4, spain: 7, dutch: 7, portugal: 1 } };
export const nearest = (l: Place[], x: number, y: number): [Place, number] => l.reduce<[Place, number]>((b, p) => { const d = Math.hypot(p[1] - x - 0.5, p[2] - y - 0.5); return d < b[1] ? [p, d] : b; }, [l[0], 1e9]);
