/** Krainy, do których można wypłynąć: mapa, miejsca lądowania, osady i różnice w zasadach. */
import { AMERICA } from './america';
import type { Good, Nation, Skill } from './data';
import { AFRICA, INDIA } from './regionMaps';
export type RegionId = 'america' | 'africa' | 'india';
export type VillageDef = [name: string, tribe: string, wants: Good[], gives: Good, teaches: Skill, capital: boolean];
export type Place = [name: string, x: number, y: number];
export interface Region {
  name: string; to: string; map: string[]; text: string; trade: string; /** Lata powrotu statku z Europy. */ voyage: 1 | 2; /** Dodatkowe złoto na start. */ gold: number;
  /** Szerokość geograficzna wiersza mapy: roślinność i kolor ziemi. */ lat: (y: number) => number;
  /** Znane miejsca do lądowania, pokazane na mapie wyprawy. */ places: Place[]; /** Nazwy kolejnych kolonii według okolicy. */ towns: Place[]; near: VillageDef[]; far: [x: number, y: number, d: VillageDef][];
}
const AF = (n: string, lon: number, lat: number): Place => [n, (lon + 31) / 1.5, (37.5 - lat) / 1.5], IN = (n: string, lon: number, lat: number): Place => [n, (lon - 62) / 0.92, (38 - lat) / 0.92];
const af = (lon: number, lat: number, d: VillageDef): [number, number, VillageDef] => [Math.floor((lon + 31) / 1.5), Math.floor((37.5 - lat) / 1.5), d], ind = (lon: number, lat: number, d: VillageDef): [number, number, VillageDef] => [Math.floor((lon - 62) / 0.92), Math.floor((38 - lat) / 0.92), d];
export const REGIONS: RegionId[] = ['america', 'africa', 'india'];
export const REGION: Record<RegionId, Region> = {
  america: {
    name: 'Ameryka Północna', to: 'do Ameryki Północnej', map: AMERICA, voyage: 1, gold: 0, lat: (y) => 65.5 - y,
    text: 'Wielkie lasy, prerie i jeziora jak morza. Blisko Europy, więc statki szybko wracają.', trade: 'Futra, tytoń, bawełna',
    places: [['Quebec', 44.8, 18.5], ['Nowa Szkocja', 49.8, 19.2], ['Nowy Jork', 44.6, 24.6], ['Wirginia', 43.9, 28.4], ['Floryda', 41.6, 35.7], ['Nowy Orlean', 35, 36.4], ['Meksyk', 30.4, 46.5], ['Kalifornia', 12.9, 26.6]],
    towns: [['Quebec', 44.8, 18.5], ['Halifax', 49.8, 19.2], ['Boston', 46.1, 22.6], ['Nowy Jork', 44.6, 24.6], ['Jamestown', 43.9, 27.9], ['Charles Town', 42.3, 32.3], ['San Agustín', 41.6, 35.7], ['Nowy Orlean', 35, 36.4], ['Veracruz', 30.4, 46.5], ['Hawana', 41.7, 42.1], ['San Francisco', 12.9, 26.6], ['San Diego', 15, 32], ['Vancouver', 15.6, 15.8]],
    near: [['Sina Woda', 'Lud Zatoki', ['trade', 'cloth', 'tools'], 'furs', 'trapper', true], ['Trzy Ognie', 'Lud Zatoki', ['rum', 'trade', 'coats'], 'tobacco', 'tobaccoP', false], ['Wysokie Sosny', 'Lud Sosen', ['tools', 'horses', 'cloth'], 'silver', 'silverM', true]],
    far: [
      [35, 27, ['Wielka Rzeka', 'Lud Równin', ['tools', 'trade', 'muskets'], 'cotton', 'cottonP', true]], [32, 34, ['Czerwony Brzeg', 'Lud Równin', ['cloth', 'horses', 'trade'], 'cotton', 'cottonP', false]],
      [26, 24, ['Długa Trawa', 'Lud Równin', ['horses', 'muskets', 'tools'], 'furs', 'scout', false]], [25, 16, ['Północny Wiatr', 'Lud Równin', ['trade', 'coats', 'tools'], 'furs', 'trapper', false]],
      [33, 15, ['Cicha Zatoka', 'Lud Sosen', ['cloth', 'rum', 'trade'], 'furs', 'trapper', false]], [42, 12, ['Biały Klif', 'Lud Sosen', ['coats', 'tools', 'food'], 'furs', 'fisher', false]],
      [35, 21, ['Pięć Jezior', 'Lud Sosen', ['muskets', 'trade', 'cloth'], 'furs', 'lumberjack', true]], [19, 31, ['Gliniane Domy', 'Lud Słońca', ['horses', 'tools', 'cloth'], 'silver', 'silverM', true]],
      [24, 43, ['Złote Schody', 'Lud Słońca', ['tools', 'cloth', 'horses'], 'silver', 'silverM', true]], [32, 46, ['Zielona Świątynia', 'Lud Słońca', ['tools', 'trade', 'rum'], 'sugar', 'sugarP', false]],
      [14, 26, ['Dwa Przylądki', 'Lud Gór', ['trade', 'cloth', 'tools'], 'food', 'fisher', false]], [16, 19, ['Czerwone Cedry', 'Lud Gór', ['coats', 'trade', 'tools'], 'lumber', 'lumberjack', true]],
      [16, 10, ['Mglisty Fiord', 'Lud Gór', ['tools', 'muskets', 'food'], 'furs', 'trapper', false]],
    ],
  },
  africa: {
    name: 'Afryka', to: 'do Afryki', map: AFRICA, voyage: 1, gold: 100, lat: (y) => 37.5 - 1.5 * y,
    text: 'Sawanny, dżungle i wielkie pustynie. W głębi lądu leżą bogate miasta kupców, którzy chętnie handlują srebrem.', trade: 'Srebro, bawełna, cukier',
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
    name: 'Indie', to: 'do Indii', map: INDIA, voyage: 2, gold: 300, lat: (y) => 38 - 0.92 * y,
    text: 'Bogate miasta, tkaniny i cukier. Droga wiedzie dookoła Afryki, więc statek wraca z Europy o rok dłużej, ale na start masz więcej złota.', trade: 'Sukno, cukier, bawełna',
    places: [IN('Gudżarat', 72.5, 21.2), IN('Goa', 73.9, 15.5), IN('Malabar', 75.8, 11.2), IN('Madras', 80.2, 13), IN('Bengal', 88, 21.8), IN('Birma', 96, 16.7), IN('Syjam', 100.5, 13.6), IN('Malakka', 102.3, 2.3)],
    towns: [IN('Surat', 72.6, 21.2), IN('Bombaj', 72.9, 19), IN('Goa', 73.9, 15.5), IN('Kalikat', 75.8, 11.2), IN('Madras', 80.2, 13), IN('Masulipatam', 81.2, 16.2), IN('Kalkuta', 88.3, 22), IN('Kolombo', 79.9, 7), IN('Rangun', 96.2, 16.8), IN('Ayutthaya', 100.5, 13.7), IN('Malakka', 102.3, 2.3), IN('Hoi An', 108.3, 15.9), IN('Makau', 113.5, 22.2), IN('Aceh', 95.3, 5.5)],
    near: [['Ogród Lotosu', 'Lud Lotosu', ['silver', 'tools', 'coats'], 'cloth', 'weaver', true], ['Złota Kopuła', 'Lud Lotosu', ['silver', 'horses', 'muskets'], 'sugar', 'sugarP', false], ['Trzy Studnie', 'Lud Rzeki', ['tools', 'horses', 'rum'], 'cotton', 'cottonP', true]],
    far: [
      ind(77.2, 28.6, ['Marmurowy Dwór', 'Lud Rzeki', ['silver', 'horses', 'muskets'], 'cloth', 'weaver', true]), ind(74, 26.8, ['Piaskowa Twierdza', 'Lud Wydm', ['horses', 'tools', 'food'], 'silver', 'soldier', false]), ind(83, 25.3, ['Święte Schody', 'Lud Rzeki', ['silver', 'cloth', 'tools'], 'sugar', 'preacher', true]),
      ind(78.5, 17.4, ['Diamentowe Wzgórze', 'Lud Lotosu', ['horses', 'coats', 'tools'], 'silver', 'miner', true]), ind(76.5, 15.3, ['Kamienne Rydwany', 'Lud Lotosu', ['horses', 'silver', 'rum'], 'cotton', 'cottonP', false]), ind(85.3, 27, ['Dach Świata', 'Lud Gór', ['food', 'tools', 'cloth'], 'coats', 'furrier', false]),
      ind(91.5, 29.6, ['Dzwony na Wietrze', 'Lud Gór', ['food', 'trade', 'tools'], 'furs', 'preacher', false]), ind(95.5, 21.5, ['Tysiąc Pagód', 'Lud Dżungli', ['cloth', 'tools', 'muskets'], 'silver', 'silverM', true]), ind(103.8, 14, ['Uśpiona Świątynia', 'Lud Dżungli', ['tools', 'cloth', 'horses'], 'lumber', 'lumberjack', true]),
      ind(105.8, 21, ['Rzeka Smoka', 'Lud Dżungli', ['silver', 'trade', 'tools'], 'cloth', 'weaver', false]), ind(113, 25, ['Jedwabny Targ', 'Lud Jedwabiu', ['silver', 'furs', 'coats'], 'cloth', 'weaver', true]), ind(106, 30, ['Tarasowe Pola', 'Lud Jedwabiu', ['silver', 'horses', 'tools'], 'food', 'farmer', false]),
      ind(114.5, 1, ['Długi Dom', 'Lud Dżungli', ['tools', 'trade', 'cloth'], 'lumber', 'lumberjack', false]), ind(101, 0, ['Ognista Góra', 'Lud Dżungli', ['cloth', 'silver', 'tools'], 'tobacco', 'tobaccoP', false]),
    ],
  },
};
/** Miejsce startu proponowane dla państwa. */
export const HOME_PLACE: Record<RegionId, Record<Nation, number>> = { america: { england: 3, france: 0, spain: 4, dutch: 2, portugal: 1 }, africa: { england: 5, france: 0, spain: 1, dutch: 4, portugal: 3 }, india: { england: 3, france: 4, spain: 7, dutch: 7, portugal: 1 } };
export const nearest = (l: Place[], x: number, y: number): [Place, number] => l.reduce<[Place, number]>((b, p) => { const d = Math.hypot(p[1] - x - 0.5, p[2] - y - 0.5); return d < b[1] ? [p, d] : b; }, [l[0], 1e9]);
