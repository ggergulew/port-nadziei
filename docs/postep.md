# Postęp

Etap 2 z 6: grywalny prototyp.

## Gotowe
Menu główne. Wyprawa z mapy świata: państwo, jeden z dziesięciu kierunków świata, miejsce kolonii wybierane ze statku, trzy poziomy trudności.
Kontynent Ameryki Północnej z wieloma koloniami, przewożenie osadników statkiem, wozy i statki między koloniami, najazdy na różne porty.
Gabinet (mapa, stół kolonii, Kongres, giełda, kronika), molo z manifestem, magazyn, namiot z targowaniem, fort z działem, najazdy, wojna o niepodległość, zapis z kopią, menu i ustawienia.

## Uwagi z pierwszej gry (30.12.2026, komputer)
Podoba się połączenie Colonization z zarządzaniem osadą, chce grać dalej. Poprawione: odwrócona mysz, za wolny chód, brak biegu (Shift; w goglach wciśnięcie lewej gałki przy ruchu płynnym), ściany zatrzymują gracza. Wybrał wiele kolonii na mapie Ameryki Północnej: zrobione tego samego dnia.

## Sprawdzone
- Zasady: testy w `tests/core.test.ts` (`npm test`). Symulowane kampanie (łatwy/średni/trudny, z 24): Afryka 11/10/4, Indie 19/9/9. Ameryka: jedna kolonia 14 z 40, wiele kolonii 6 z 16.
- Menu i cały wybór wyprawy: mysz, kontrolery i dłonie w emulatorze.
- Mysz w Chrome bez okna: przewijanie mapy, założenie kolonii lądem i ze statku, podróż, najazd na drugą kolonię, zapis i wczytanie, przejście starego zapisu.
- Emulator gogli, kontrolery i dłonie: strzałka mapy, przewijanie przy brzegu, założenie kolonii, podróż. Kontrolery także: manifest, dzwon, działo, teleport.
- W emulatorze w gabinecie do 146 wywołań rysowania i 274 tys. trójkątów (oboje oczu).

## Niesprawdzone
Prawdziwe gogle: płynność, wygoda, czytelność napisów, dźwięk. Wozy między koloniami i zakup statków są sprawdzone tylko w zasadach.

## Dalej
1. Sesja na goglach i poprawki (także rejs za sterem, większe mapy, muzyka). 2. Rywalizujące mocarstwa na kontynencie. 3. Model zarabiania.

## Balans (31.12.2026)
Państwa wyrównane: 38-43% wygranych bota na 120 kampanii w Ameryce, Afryce i Indiach. Krainy od ok. 17% (Afryka) do 75% (Bliski Wschód). Bot często nie stawia drugiego poziomu fortu i przez to nie ogłasza wojny, więc to słaba miara; zasad nie zmieniano.

## Narzędzia
`npm test`, `npm run build`, `npm run build:single` (jeden plik HTML), `node tools/play.mjs scenariusz.mjs` (gra w Chrome bez okna; zmienna URL).
