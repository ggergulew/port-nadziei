# Decyzje

- **Silnik: IWSDK 1.3.0 (WebXR, TypeScript).** Gra działa z linku w przeglądarce gogli, bez instalacji. Ograniczenia: brak subskrypcji, prawdopodobnie tylko gra darmowa z zakupami w środku, słabsza wydajność niż Unity. Zmiana silnika to pisanie od nowa, więc model zarabiania trzeba wybrać przed produkcją.
- **Dwie warstwy.** `src/core` to same zasady i dane, bez grafiki, z testami. `src/world` to miejsca i przedmioty. Widoki proszą o zmiany przez `app.act()`.
- **Własne nazwy, mapa, grafika i muzyka.** Z Colonization wzięte są mechaniki (surowce, zawody, rynek w Europie, podatki króla, ojcowie założyciele, wojna o niepodległość), nie nazwa, grafika, teksty ani muzyka.
- **Wiele kolonii na kontynencie** (wybór właściciela gry, 30.12.2026). Mapa to prawdziwy zarys Ameryki Północnej, 64 x 50 pól (`src/core/america.ts`, generator w `tools/mapa`). Gracz zakłada do 8 kolonii i chodzi po wybranej. Jedna tura to rok, kadencja trwa 100 lat.
- **Kolonie tylko na wybrzeżu**, co najmniej 3 pola od siebie, bo każda ma molo i fort nad zatoką.
- **Aktywna kolonia leży wprost w stanie gry** (`rules.use` przełącza), żeby zasady i widoki nie musiały pytać, o którą kolonię chodzi. Złoto, podatki, Kongres i giełda są wspólne.
- **Szybszy ruch:** ląd x2, morze x3, bo mapa urosła, a tura to nadal rok.
- **Stół pokazuje wycinek 18 x 12 pól**, przesuwany strzałkami, przeciąganiem do brzegu lub kliknięciem w mapkę kontynentu.
- **Stare zapisy** (wersja 1) przechodzą na nową mapę z ludźmi, towarami i budynkami.
- **Gospodarowanie dwiema osobami na pole.** Jedna kolonia bez tego nie miała dość ziemi (symulacje).
- **Wysłannik czeka 2-3 lata**, żeby gracz zdążył zejść do namiotu.
- **Bitwa najwyżej 170 s**, można ją oddać garnizonowi.
- **Komfort:** teleport i obrót skokowy domyślnie, płynny chód jako opcja z przyciemnieniem. Kamera nigdy nie rusza się sama, poza zaciemnionym przeskokiem.
- **Rdzenne narody** to partnerzy handlowi o wymyślonych nazwach. Atakowania ich wiosek nie ma.
