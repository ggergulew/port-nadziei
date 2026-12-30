# Postęp

Etap 2 z 6: grywalny prototyp.

## Gotowe
Gabinet (mapa, stół kolonii, Kongres, giełda, kronika), molo z manifestem, magazyn, namiot z targowaniem, fort z działem, najazdy, wojna o niepodległość, zapis z kopią, menu i ustawienia.

## Sprawdzone
- Zasady: 9 testów, 40 symulowanych kampanii (bot wygrywa 16; na próbie 200 kampanii 71, przed drobną poprawką podarunków).
- Mysz w Chrome bez okna: osadnicy, zwiad, manifest, dzwon, targ, ładowanie i strzał, najazd piratów, deklaracja i cała wojna (celował skrypt), zapis i wczytanie.
- Emulator gogli, kontrolery i dłonie: osadnik, manifest, dzwon, ładowanie, celowanie i strzał. Kontrolery także: teleport i obrót.
- W emulatorze na forcie około 54 wywołania rysowania i 254 tys. trójkątów.

## Niesprawdzone
Prawdziwe gogle: płynność, wygoda, czytelność napisów, dźwięk. Wozy, szlak automatyczny i zakup statków są sprawdzone tylko w zasadach, nie ręką w grze.

## Dalej
1. Sesja na goglach i poprawki. 2. Rywalizujące mocarstwa i druga kolonia. 3. Model zarabiania.

## Narzędzia
`npm test`, `npm run build`, `npm run build:single` (jeden plik HTML), `node tools/play.mjs scenariusz.mjs` (gra w Chrome bez okna; zmienna URL).
