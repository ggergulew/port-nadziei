/** Dane siedmiu krain we współrzędnych geograficznych; regions.ts przelicza je na pola mapy. Ludy i osady są wymyślone. */
import type { VillageDef } from './regions';
export type Geo = [name: string, lon: number, lat: number];
export interface Land {
  name: string; to: string; text: string; trade: string; voyage: 1 | 2; gold: number;
  places: Geo[]; /** Dodatkowe nazwy kolonii poza znanymi miejscami. */ towns: Geo[]; near: VillageDef[]; far: [lon: number, lat: number, d: VillageDef][];
}
export type NewId = 'caribbean' | 'central' | 'south' | 'mideast' | 'china' | 'japan' | 'australia' | 'oceania';

export const LANDS: Record<NewId, Land> = {
  caribbean: {
    name: 'Karaiby', to: 'na Karaiby', voyage: 1, gold: 0, trade: 'Cukier, tytoń, bawełna',
    text: 'Setki wysp, cukier i rum. Tłoczne morze, na którym łatwo o piratów.',
    places: [['Kuba', -81.5, 23], ['Hispaniola', -70.5, 19.5], ['Santiago', -76.3, 20.6], ['Kartagena', -75.5, 10.4], ['Wenezuela', -67, 10.5], ['Panama', -79.7, 9.5], ['Honduras', -85, 15.8], ['Floryda', -81, 26]],
    towns: [['Hawana', -82.4, 23], ['Santo Domingo', -69.9, 18.5], ['Port Royal', -76.8, 18], ['Portobelo', -79.7, 9.5], ['Maracaibo', -71.6, 10.6], ['Trujillo', -86, 15.9]],
    near: [['Muszlana Plaża', 'Lud Zatoki', ['cloth', 'rum', 'trade'], 'sugar', 'sugarP', false], ['Biała Piramida', 'Lud Dżungli', ['cloth', 'tools', 'horses'], 'cotton', 'cottonP', true], ['Dym nad Górą', 'Lud Słońca', ['tools', 'horses', 'muskets'], 'silver', 'silverM', true]],
    far: [[-82, 22.6, ['Zielona Dolina', 'Lud Zatoki', ['cloth','tools','trade'], 'tobacco', 'tobaccoP', true]], [-78.5, 21.8, ['Palmowy Krąg', 'Lud Zatoki', ['rum','cloth','tools'], 'sugar', 'sugarP', false]], [-75.8, 20.3, ['Kamienna Zatoka', 'Lud Zatoki', ['tools','muskets','trade'], 'food', 'fisher', false]], [-71.5, 19.2, ['Czerwona Grań', 'Lud Zatoki', ['trade','tools','muskets'], 'sugar', 'preacher', false]], [-69.2, 18.8, ['Muszlana Laguna', 'Lud Zatoki', ['cloth','coats','tools'], 'cotton', 'cottonP', false]], [-77.5, 18.2, ['Błękitny Szczyt', 'Lud Zatoki', ['cloth','trade','food'], 'tobacco', 'scout', false]], [-85.3, 14.8, ['Jaguarowy Las', 'Lud Dżungli', ['tools','muskets','rum'], 'lumber', 'lumberjack', false]], [-83.8, 11, ['Orli Grzbiet', 'Lud Gór', ['coats','trade','tools'], 'food', 'farmer', false]], [-79.8, 8.8, ['Złoty Przesmyk', 'Lud Dżungli', ['cloth','tools','horses'], 'silver', 'silverM', true]], [-74.5, 9, ['Zielony Próg', 'Lud Dżungli', ['tools','cloth','trade'], 'tobacco', 'tobaccoP', true]], [-69, 9.5, ['Rozlewiska', 'Lud Rzeki', ['tools','cloth','muskets'], 'food', 'fisher', false]], [-63, 9.3, ['Długi Bród', 'Lud Rzeki', ['tools','trade','cloth'], 'cotton', 'fisher', false]], [-81.5, 27.3, ['Bagienne Ognie', 'Lud Zatoki', ['rum','trade','coats'], 'furs', 'trapper', false]]],
  },
  central: {
    name: 'Ameryka Środkowa', to: 'do Ameryki Środkowej', voyage: 1, gold: 0, trade: 'Cukier, tytoń, srebro',
    text: 'Wyspy cukru i dżungle przesmyku. Ciepłe morze pełne żagli i piratów.',
    places: [['Meksyk', -96.3, 19.3], ['Jukatan', -88, 21], ['Honduras', -86, 15.8], ['Panama', -79.5, 9.4], ['Kuba', -79, 22], ['Hispaniola', -71, 19], ['Nikaragua', -83.8, 12], ['Floryda', -81.5, 27]],
    towns: [['Hawana', -82.4, 23], ['Santo Domingo', -69.9, 18.5], ['Veracruz', -96.1, 19.2], ['Cartagena', -75.5, 10.4], ['Portobelo', -79.7, 9.5], ['San Juan', -66.1, 18.4], ['Campeche', -90.5, 19.8]],
    near: [['Zielony Próg', 'Lud Dżungli', ['tools', 'cloth', 'trade'], 'tobacco', 'tobaccoP', true], ['Muszlana Plaża', 'Lud Zatoki', ['cloth', 'rum', 'trade'], 'sugar', 'sugarP', false], ['Dym nad Górą', 'Lud Słońca', ['tools', 'horses', 'muskets'], 'silver', 'silverM', true]],
    far: [[-102, 24, ['Suche Studnie', 'Lud Słońca', ['horses', 'tools', 'food'], 'silver', 'miner', false]], [-99, 19.5, ['Miasto na Jeziorze', 'Lud Słońca', ['horses', 'cloth', 'muskets'], 'silver', 'silverM', true]], [-96, 17, ['Kamienne Tarasy', 'Lud Gór', ['tools', 'trade', 'cloth'], 'cotton', 'cottonP', false]],
      [-92, 16, ['Jaguarowy Las', 'Lud Dżungli', ['tools', 'muskets', 'rum'], 'lumber', 'lumberjack', false]], [-89, 19, ['Biała Piramida', 'Lud Dżungli', ['cloth', 'tools', 'horses'], 'cotton', 'cottonP', true]], [-86, 14, ['Siedem Źródeł', 'Lud Gór', ['trade', 'tools', 'food'], 'tobacco', 'tobaccoP', false]],
      [-84, 10, ['Orli Grzbiet', 'Lud Gór', ['coats', 'trade', 'tools'], 'food', 'farmer', false]], [-80, 22, ['Palmowy Krąg', 'Lud Zatoki', ['rum', 'cloth', 'tools'], 'sugar', 'sugarP', false]], [-71.5, 19, ['Czerwona Grań', 'Lud Zatoki', ['trade', 'tools', 'muskets'], 'sugar', 'preacher', false]],
      [-77.5, 18.2, ['Błękitny Szczyt', 'Lud Zatoki', ['cloth', 'trade', 'food'], 'tobacco', 'scout', false]], [-105, 29, ['Czerwone Skały', 'Lud Równin', ['horses', 'muskets', 'trade'], 'furs', 'soldier', false]], [-97, 30, ['Długi Bród', 'Lud Równin', ['tools', 'trade', 'cloth'], 'cotton', 'fisher', false]], [-67, 8, ['Rozlewiska', 'Lud Rzeki', ['tools', 'cloth', 'muskets'], 'food', 'fisher', false]]],
  },
  south: {
    name: 'Ameryka Południowa', to: 'do Ameryki Południowej', voyage: 1, gold: 50, trade: 'Srebro, cukier, drewno',
    text: 'Wielka rzeka w puszczy, góry pełne srebra i długie zielone wybrzeża.',
    places: [['Wenezuela', -66, 10], ['Gujana', -55, 5], ['Ujście Amazonki', -48, -2], ['Pernambuco', -35.5, -8], ['Bahia', -39, -13], ['Rio', -43.5, -22.7], ['La Plata', -57.5, -35], ['Peru', -77, -12]],
    towns: [['Cartagena', -75.5, 10.4], ['Recife', -35, -8], ['Salvador', -38.5, -13], ['São Vicente', -46.4, -24], ['Buenos Aires', -58.4, -34.6], ['Valparaíso', -71.6, -33], ['Lima', -77, -12], ['Guayaquil', -80, -2.2], ['Paramaribo', -55.2, 5.8]],
    near: [['Cień Liany', 'Lud Puszczy', ['tools', 'trade', 'cloth'], 'lumber', 'lumberjack', true], ['Słodka Woda', 'Lud Rzeki', ['cloth', 'rum', 'trade'], 'sugar', 'sugarP', false], ['Kondorowe Gniazdo', 'Lud Gór', ['tools', 'horses', 'muskets'], 'silver', 'silverM', true]],
    far: [[-72, -13, ['Miasto w Chmurach', 'Lud Gór', ['horses', 'muskets', 'cloth'], 'silver', 'silverM', true]], [-68, -19, ['Srebrne Zbocze', 'Lud Gór', ['food', 'tools', 'cloth'], 'silver', 'miner', true]], [-78, -1, ['Ognisty Stożek', 'Lud Gór', ['trade', 'food', 'tools'], 'coats', 'furrier', false]],
      [-70, -30, ['Kamienna Przełęcz', 'Lud Gór', ['horses', 'trade', 'coats'], 'silver', 'soldier', false]], [-60, -3, ['Wielki Nurt', 'Lud Rzeki', ['tools', 'cloth', 'trade'], 'lumber', 'fisher', true]], [-70, -5, ['Cicha Toń', 'Lud Rzeki', ['tools', 'trade', 'rum'], 'cotton', 'cottonP', false]],
      [-52, -5, ['Papuzi Brzeg', 'Lud Puszczy', ['cloth', 'muskets', 'trade'], 'tobacco', 'tobaccoP', false]], [-62, 4, ['Stoliwa', 'Lud Puszczy', ['tools', 'rum', 'trade'], 'tobacco', 'scout', false]], [-50, -15, ['Długie Trawy', 'Lud Równin', ['horses', 'tools', 'cloth'], 'cotton', 'cottonP', false]],
      [-42, -8, ['Suchy Las', 'Lud Równin', ['rum', 'tools', 'food'], 'sugar', 'farmer', false]], [-57, -23, ['Czerwone Katarakty', 'Lud Rzeki', ['tools', 'cloth', 'muskets'], 'food', 'farmer', false]], [-65, -36, ['Wietrzne Obozy', 'Lud Równin', ['horses', 'coats', 'trade'], 'furs', 'trapper', false]], [-70, -46, ['Zimny Fiord', 'Lud Wiatru', ['coats', 'food', 'tools'], 'furs', 'trapper', false]]],
  },
  mideast: {
    name: 'Bliski Wschód', to: 'na Bliski Wschód', voyage: 1, gold: 150, trade: 'Sukno, konie, srebro',
    text: 'Stare porty nad trzema morzami, pustynie i karawany pełne jedwabiu.',
    places: [['Lewant', 35.4, 33.5], ['Anatolia', 30.5, 36.8], ['Egipt', 31, 31], ['Dżudda', 39.3, 21.5], ['Aden', 45, 13], ['Maskat', 58.4, 23.4], ['Basra', 48, 30.3], ['Ormuz', 56.5, 27.3]],
    towns: [['Aleksandria', 29.9, 31.2], ['Jafa', 34.8, 32], ['Smyrna', 27.2, 38.4], ['Mokka', 43.3, 13.3], ['Bandar Abbas', 56.3, 27.2], ['Kuwejt', 48, 29.3], ['Salala', 54, 17], ['Karaczi', 67, 25]],
    near: [['Trzy Cedry', 'Lud Cedrów', ['tools', 'silver', 'cloth'], 'lumber', 'lumberjack', true], ['Studnia Kupców', 'Lud Wydm', ['muskets', 'tools', 'trade'], 'cloth', 'weaver', false], ['Błękitna Brama', 'Lud Bazaru', ['food', 'furs', 'trade'], 'silver', 'silverM', true]],
    far: [[36.5, 33.5, ['Miasto Fontann', 'Lud Bazaru', ['silver', 'furs', 'coats'], 'cloth', 'weaver', true]], [44.4, 33.3, ['Okrągłe Mury', 'Lud Rzeki', ['silver', 'horses', 'muskets'], 'cotton', 'preacher', true]], [46, 31, ['Trzcinowe Domy', 'Lud Rzeki', ['tools', 'trade', 'cloth'], 'food', 'fisher', false]],
      [51.5, 32.6, ['Ogrody Róż', 'Lud Ogrodów', ['silver', 'tools', 'furs'], 'cloth', 'weaver', true]], [52.5, 29.5, ['Winne Wzgórza', 'Lud Ogrodów', ['cloth', 'trade', 'food'], 'sugar', 'sugarP', false]], [33, 39, ['Kamienne Kominy', 'Lud Cedrów', ['tools', 'trade', 'muskets'], 'furs', 'furrier', false]],
      [40, 39.5, ['Orla Twierdza', 'Lud Gór', ['food', 'tools', 'cloth'], 'silver', 'soldier', false]], [46.5, 24.5, ['Gaj Daktyli', 'Lud Wydm', ['rum', 'tools', 'cloth'], 'horses', 'scout', false]], [42, 27, ['Czarne Namioty', 'Lud Wydm', ['muskets', 'trade', 'food'], 'horses', 'scout', false]],
      [44, 15.5, ['Wieże z Gliny', 'Lud Kadzideł', ['tools', 'cloth', 'food'], 'tobacco', 'tobaccoP', false]], [32.5, 26, ['Świątynie nad Rzeką', 'Lud Rzeki', ['tools', 'trade', 'horses'], 'cotton', 'cottonP', false]], [62, 29, ['Pustynna Brama', 'Lud Wydm', ['horses', 'food', 'tools'], 'silver', 'miner', false]], [58, 37, ['Turkusowy Szlak', 'Lud Bazaru', ['silver', 'furs', 'trade'], 'cloth', 'farmer', false]]],
  },
  china: {
    name: 'Chiny', to: 'do Chin', voyage: 2, gold: 250, trade: 'Sukno, cukier, bawełna',
    text: 'Potężne miasta kupców nad wielkimi rzekami. Daleko, ale sukno i srebro warte są rejsu.',
    places: [['Zatoka Pechilijska', 117.8, 39], ['Szantung', 120.5, 36.5], ['Ujście Jangcy', 121, 31.5], ['Ningbo', 121.3, 29.8], ['Fujian', 118.3, 24.8], ['Kanton', 113.4, 23], ['Hajnan', 110, 19.5], ['Tonkin', 106.5, 20.8]],
    towns: [['Makau', 113.5, 22.2], ['Amoy', 118.1, 24.5], ['Fuzhou', 119.3, 26.1], ['Szanghaj', 121.4, 31.2], ['Tiencin', 117.2, 39.1], ['Hue', 107.6, 16.5], ['Zhanjiang', 110.4, 21.2], ['Qingdao', 120.3, 36.1]],
    near: [['Lampionowy Port', 'Lud Jedwabiu', ['silver', 'furs', 'trade'], 'cloth', 'weaver', true], ['Herbaciane Tarasy', 'Lud Herbaty', ['silver', 'tools', 'horses'], 'tobacco', 'tobaccoP', false], ['Bambusowy Gaj', 'Lud Rzeki', ['tools', 'cloth', 'coats'], 'sugar', 'sugarP', true]],
    far: [[116.4, 39.9, ['Purpurowe Mury', 'Lud Jedwabiu', ['silver', 'furs', 'horses'], 'cloth', 'preacher', true]], [118.8, 32, ['Porcelanowa Wieża', 'Lud Jedwabiu', ['silver', 'tools', 'coats'], 'cloth', 'weaver', true]], [114.3, 30.6, ['Trzy Brody', 'Lud Rzeki', ['tools', 'trade', 'cloth'], 'cotton', 'cottonP', false]],
      [108.9, 34.3, ['Gliniani Strażnicy', 'Lud Rzeki', ['silver', 'horses', 'muskets'], 'food', 'soldier', false]], [104, 30.7, ['Czerwona Kotlina', 'Lud Herbaty', ['silver', 'tools', 'food'], 'sugar', 'farmer', false]], [102.7, 25, ['Wieczna Wiosna', 'Lud Gór', ['cloth', 'tools', 'trade'], 'silver', 'silverM', true]],
      [110.3, 25.3, ['Zębate Szczyty', 'Lud Gór', ['trade', 'food', 'cloth'], 'silver', 'miner', false]], [113, 28, ['Ryżowe Pola', 'Lud Herbaty', ['tools', 'horses', 'silver'], 'food', 'farmer', false]], [112.5, 37.8, ['Żółta Grań', 'Lud Gór', ['food', 'cloth', 'trade'], 'furs', 'furrier', false]],
      [101.8, 36.6, ['Sine Jezioro', 'Lud Stepu', ['food', 'trade', 'cloth'], 'horses', 'scout', false]], [111, 42, ['Filcowe Jurty', 'Lud Stepu', ['cloth', 'muskets', 'food'], 'horses', 'scout', false]], [126, 45, ['Śnieżna Tajga', 'Lud Północy', ['coats', 'tools', 'food'], 'furs', 'trapper', false]], [105, 21.5, ['Rzeka Smoka', 'Lud Dżungli', ['silver', 'trade', 'tools'], 'lumber', 'lumberjack', false]]],
  },
  japan: {
    name: 'Japonia i Korea', to: 'do Japonii i Korei', voyage: 2, gold: 250, trade: 'Srebro, sukno, futra',
    text: 'Górzyste wyspy i półwysep za wąską cieśniną. Kopalnie srebra i mistrzowie tkactwa.',
    places: [['Kiusiu', 130.6, 32.5], ['Sikoku', 133.5, 33.7], ['Osaka', 135.4, 34.7], ['Edo', 139.8, 35.6], ['Sendai', 140.9, 38.3], ['Niigata', 139, 37.8], ['Pusan', 128.8, 35.3], ['Zachodnia Korea', 126.8, 36.5]],
    towns: [['Nagasaki', 129.9, 32.8], ['Hirado', 129.6, 33.4], ['Sakai', 135.5, 34.5], ['Kagoshima', 130.6, 31.6], ['Hakodate', 140.7, 41.8], ['Inczon', 126.6, 37.5], ['Mokpo', 126.4, 34.8], ['Kanazawa', 136.6, 36.6]],
    near: [['Wiśniowa Przystań', 'Lud Wiśni', ['trade', 'tools', 'cloth'], 'silver', 'silverM', true], ['Sosnowa Świątynia', 'Lud Sosen', ['silver', 'food', 'trade'], 'cloth', 'weaver', false], ['Rybackie Sieci', 'Lud Fal', ['cloth', 'tools', 'rum'], 'food', 'fisher', true]],
    far: [[135.8, 35, ['Tysiąc Bram', 'Lud Wiśni', ['silver', 'furs', 'muskets'], 'cloth', 'preacher', true]], [137, 36, ['Górskie Kuźnie', 'Lud Sosen', ['food', 'tools', 'horses'], 'silver', 'miner', false]], [138.5, 35.5, ['Święta Góra', 'Lud Sosen', ['trade', 'cloth', 'food'], 'lumber', 'lumberjack', true]],
      [140.5, 39.5, ['Śnieżne Strzechy', 'Lud Północy', ['coats', 'tools', 'food'], 'furs', 'trapper', false]], [143, 43.3, ['Niedźwiedzi Las', 'Lud Północy', ['tools', 'trade', 'coats'], 'furs', 'trapper', false]], [132.5, 34.5, ['Czerwona Brama', 'Lud Fal', ['silver', 'tools', 'cloth'], 'silver', 'silverM', false]],
      [131, 33, ['Dymiące Zbocza', 'Lud Fal', ['muskets', 'trade', 'cloth'], 'tobacco', 'tobaccoP', false]], [127, 37.6, ['Bielone Dachy', 'Lud Poranka', ['silver', 'furs', 'trade'], 'cloth', 'weaver', true]], [128.5, 36, ['Dzwony Doliny', 'Lud Poranka', ['tools', 'horses', 'food'], 'cotton', 'cottonP', false]],
      [126, 39.5, ['Północna Strażnica', 'Lud Poranka', ['muskets', 'food', 'cloth'], 'furs', 'soldier', false]], [129, 41, ['Tygrysie Wzgórza', 'Lud Gór', ['trade', 'tools', 'food'], 'furs', 'scout', false]], [123.5, 42, ['Stepowy Targ', 'Lud Stepu', ['cloth', 'silver', 'tools'], 'horses', 'scout', false]], [134, 35, ['Bawełniane Pola', 'Lud Wiśni', ['silver', 'tools', 'trade'], 'sugar', 'farmer', false]]],
  },
  australia: {
    name: 'Australia', to: 'do Australii', voyage: 2, gold: 300, trade: 'Ruda, drewno, futra',
    text: 'Kraniec świata: czerwone pustynie w środku, zielone brzegi na wschodzie.',
    places: [['Zatoka Botaniczna', 151, -33.8], ['Ziemia Królowej', 152.5, -26], ['Przylądek York', 143, -13], ['Ziemia Północna', 131, -12.8], ['Kimberley', 124, -17], ['Rzeka Łabędzia', 116, -32], ['Zatoka Spencera', 137.5, -34], ['Port Phillip', 145, -38]],
    towns: [['Sydney', 151.2, -33.9], ['Hobart', 147.3, -42.8], ['Perth', 115.9, -31.9], ['Adelajda', 138.6, -34.9], ['Brisbane', 153, -27.5], ['Darwin', 130.8, -12.5], ['Albany', 117.9, -35], ['Cooktown', 145.2, -15.5]],
    near: [['Ogniska nad Zatoką', 'Lud Snu', ['tools', 'food', 'cloth'], 'lumber', 'lumberjack', true], ['Muszlowy Kopiec', 'Lud Fal', ['cloth', 'trade', 'tools'], 'food', 'fisher', false], ['Ochrowa Skała', 'Lud Snu', ['tools', 'trade', 'food'], 'ore', 'miner', true]],
    far: [[131, -25, ['Czerwony Monolit', 'Lud Snu', ['food', 'tools', 'cloth'], 'ore', 'scout', true]], [134, -23, ['Suche Źródła', 'Lud Snu', ['food', 'trade', 'tools'], 'ore', 'miner', false]], [121.5, -30.7, ['Złoty Pył', 'Lud Wydm', ['food', 'rum', 'tools'], 'silver', 'silverM', false]],
      [119, -22, ['Żelazne Grzbiety', 'Lud Wydm', ['tools', 'food', 'coats'], 'ore', 'miner', false]], [126, -18, ['Baobabowy Krąg', 'Lud Sawanny', ['cloth', 'trade', 'tools'], 'furs', 'trapper', false]], [134, -13.5, ['Malowane Groty', 'Lud Sawanny', ['tools', 'cloth', 'food'], 'furs', 'preacher', true]],
      [143.5, -19, ['Długi Bród', 'Lud Rzeki', ['trade', 'tools', 'muskets'], 'cotton', 'cottonP', false]], [146, -20, ['Trzcinowe Brzegi', 'Lud Rzeki', ['cloth', 'trade', 'rum'], 'sugar', 'sugarP', false]], [148, -32, ['Zielone Pastwiska', 'Lud Sawanny', ['horses', 'tools', 'food'], 'food', 'farmer', false]],
      [147, -37, ['Śnieżne Góry', 'Lud Gór', ['coats', 'food', 'trade'], 'furs', 'furrier', false]], [146.5, -42, ['Mglista Puszcza', 'Lud Puszczy', ['coats', 'tools', 'food'], 'lumber', 'lumberjack', false]], [140, -28, ['Słone Jezioro', 'Lud Wydm', ['food', 'cloth', 'tools'], 'silver', 'soldier', false]], [141, -35, ['Czerwona Rzeka', 'Lud Rzeki', ['tools', 'trade', 'cloth'], 'tobacco', 'tobaccoP', false]]],
  },
  oceania: {
    name: 'Oceania', to: 'do Oceanii', voyage: 2, gold: 300, trade: 'Cukier, drewno, tytoń',
    text: 'Wielkie wyspy na bezmiarze oceanu: puszcze, góry i wprawni żeglarze.',
    places: [['Zachodnia Gwinea', 140, -3], ['Wschodnia Gwinea', 147, -7.5], ['Port Moresby', 147.2, -9], ['Północna Wyspa', 175.5, -37.5], ['Zatoka Cooka', 174.5, -41], ['Południowa Wyspa', 171.5, -43.5], ['Otago', 169.5, -45.5], ['Sepik', 143.5, -4]],
    towns: [['Madang', 145.8, -5.2], ['Lae', 147, -6.7], ['Auckland', 174.8, -36.9], ['Wellington', 174.8, -41.3], ['Christchurch', 172.6, -43.5], ['Dunedin', 170.5, -45.9], ['Rabaul', 152.2, -4.2], ['Nouméa', 166.4, -22.3]],
    near: [['Dom Żeglarzy', 'Lud Fal', ['tools', 'cloth', 'trade'], 'food', 'fisher', true], ['Rzeźbione Czółna', 'Lud Fal', ['tools', 'muskets', 'cloth'], 'lumber', 'lumberjack', false], ['Słodka Dolina', 'Lud Puszczy', ['cloth', 'tools', 'rum'], 'sugar', 'sugarP', true]],
    far: [[138.5, -4, ['Śnieżny Grzbiet', 'Lud Gór', ['tools', 'food', 'cloth'], 'silver', 'silverM', true]], [141.5, -5, ['Ptasie Pióra', 'Lud Puszczy', ['tools', 'trade', 'cloth'], 'furs', 'trapper', false]], [144.5, -6, ['Ogrody w Chmurach', 'Lud Gór', ['tools', 'trade', 'food'], 'tobacco', 'tobaccoP', false]],
      [141, -8, ['Sagowe Bagna', 'Lud Rzeki', ['cloth', 'tools', 'muskets'], 'food', 'farmer', false]], [149, -9.5, ['Koralowy Cypel', 'Lud Fal', ['cloth', 'rum', 'trade'], 'sugar', 'sugarP', false]], [151, -5.5, ['Wulkaniczna Zatoka', 'Lud Fal', ['tools', 'cloth', 'trade'], 'cotton', 'cottonP', false]],
      [139.2, -3, ['Orchidee', 'Lud Puszczy', ['tools', 'trade', 'coats'], 'lumber', 'scout', false]], [176, -38.5, ['Gorące Źródła', 'Lud Długiej Chmury', ['muskets', 'tools', 'cloth'], 'lumber', 'soldier', true]], [175, -39.5, ['Palisada na Wzgórzu', 'Lud Długiej Chmury', ['muskets', 'food', 'trade'], 'furs', 'soldier', false]],
      [172.5, -41.5, ['Zielony Kamień', 'Lud Długiej Chmury', ['tools', 'cloth', 'food'], 'silver', 'miner', true]], [170.5, -44, ['Lodowe Jeziora', 'Lud Gór', ['coats', 'food', 'tools'], 'furs', 'furrier', false]], [160, -9, ['Laguna', 'Lud Fal', ['tools', 'cloth', 'trade'], 'cotton', 'preacher', false]], [178, -17.8, ['Kava i Bębny', 'Lud Fal', ['cloth', 'tools', 'muskets'], 'tobacco', 'tobaccoP', false]]],
  },
};
