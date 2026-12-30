# Decyzje

- **Silnik: IWSDK 1.3.0 (WebXR, TypeScript).** Gra działa z linku w przeglądarce gogli, bez instalacji. Ograniczenia: brak subskrypcji, prawdopodobnie tylko gra darmowa z zakupami w środku, słabsza wydajność niż Unity. Zmiana silnika to pisanie od nowa, więc model zarabiania trzeba wybrać przed produkcją.
- **Dwie warstwy.** `src/core` to same zasady i dane, bez grafiki, z testami. `src/world` to miejsca i przedmioty. Widoki proszą o zmiany przez `app.act()`.
- **Własne nazwy, mapa, grafika i muzyka.** Z Colonization wzięte są mechaniki (surowce, zawody, rynek w Europie, podatki króla, ojcowie założyciele, wojna o niepodległość), nie nazwa, grafika, teksty ani muzyka.
- **Jedna kolonia.** Port gracza jest jedyną osadą, wioski i wrogowie są na mapie. Jedna tura to rok, kadencja trwa 100 lat.
- **Gospodarowanie dwiema osobami na pole.** Jedna kolonia bez tego nie miała dość ziemi (symulacje).
- **Wysłannik czeka 2-3 lata**, żeby gracz zdążył zejść do namiotu.
- **Bitwa najwyżej 170 s**, można ją oddać garnizonowi.
- **Komfort:** teleport i obrót skokowy domyślnie, płynny chód jako opcja z przyciemnieniem. Kamera nigdy nie rusza się sama, poza zaciemnionym przeskokiem.
- **Rdzenne narody** to partnerzy handlowi o wymyślonych nazwach. Atakowania ich wiosek nie ma.
