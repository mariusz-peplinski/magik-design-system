# Brief wspólny dla stron specimen (runda 1: wybór kierunku)

Budujemy 5 wariantów bazowego stylu dla **Magik Design System**: wspólnej estetyki projektów Mariusza
(strony i aplikacje webowe). Każdy wariant to **jedna strona HTML** z tą samą treścią i tym samym zestawem
komponentów. Mariusz porówna warianty obok siebie, wybierze jeden i da feedback; resztę systemu zbudujemy potem.
Żeby porównanie było uczciwe, **treść, lista komponentów i tokeny koloru są stałe**. Wariant różni się tylko
osiami stylu: typografia, geometria, gęstość, rola ASCII, temperatura szarości, układ.

## Co jest stałe (nie zmieniaj)

### Charakter marki
- **Monochromatycznie.** Ciemny motyw jest główny, jasny jest pełnoprawny (ma wyglądać na zaprojektowany, nie na odwrócony automatem).
- **Jeden akcent:** czerwień-róż `#ff0066` (z cyrkumfleks.pl), dopuszczalne odcienie. Akcent jest rzadki: na jednym ekranie
  kilka miejsc, nie kilkanaście.
- **Kolory rozszerzone** (do komponentów aplikacji) są nasycone i używane bardzo oszczędnie: statusy, kategorie, składnia kodu.
- **ASCII** to świadomy element tożsamości (Mariusz jest fanem). Jak mocno i w jakiej roli: to oś wariantu.
- Bez gradientów, bez cieni (box-shadow), bez szkła/blur, bez poświat, bez bento, bez pigułek jako domyślnego kształtu,
  bez ozdobnych ikon i emoji. Rozdzielamy powierzchnie linią i kontrastem, nie cieniem.

### Inspiracje (wartości zmierzone)
- **ovaar.github.io** (ulubiona): tło `#111110`, tekst `#ededea`, drugi tekst `#c9c9c5`, wyciszony `#8d8d89`, linia `#2c2c2a`,
  panel `#1a1a19`; jasny: papier `#f7f7f5`, atrament `#111111`, linia `#d5d5d2`. Nagłówki Newsreader 400, h1 ok. 76px,
  tracking −0.035em, interlinia 0.95; treść i UI w IBM Plex Mono 14–16px; etykiety mono 12.5px, wersaliki, tracking 0.14em;
  radius 0; grube jasne linie nad sekcjami + cienkie między wierszami; animowana planeta ASCII w hero; podpisy „FIG. GRAPH”.
- **juo.com**: czysta czerń `#000`, biel, szary tekst `#7d7d7d`; grotesk 500 z ciasnym trackingiem (h1 62px, −2px);
  przyciski JetBrains Mono 12px 700 wersalikami, biały prostokąt bez zaokrągleń; wszystko w cienkich ramkach 1px;
  odwrócone (białe) panele jako kontrapunkt; pływająca nawigacja w ramce.
- **Linear** (wzorzec komponentów aplikacji): powierzchnie `#08090a` / `#0f1011` / `#161718`, linie `#23252a` / `#383b3f`,
  tekst `#d0d6e0` / `#8a8f98` / `#62666d`; wagi 400–590, nigdy bold; tracking −0.022em w dużych rozmiarach;
  włosowe linie zamiast cieni; radius 4/6/12; gęsto: odstępy 8/12/24, kontrolki 28–32px; mono tylko do ID, skrótów, metadanych.

### Tokeny koloru: `shared/palette.css` (podłącz, nie kopiuj)
Przeczytaj ten plik. Daje: `--accent`, `--accent-text`, `--on-accent`, `--accent-soft`, `--accent-100…900`,
kolory rozszerzone `--c-{red,orange,yellow,green,cyan,blue,violet}` (bezpieczne jako tekst na bieżącym motywie),
`--c-*-fill` (pełne wypełnienie, na nim tekst `--on-fill`), `--c-*-soft` (delikatne tło) oraz role
`--ok`, `--warn`, `--danger`, `--info`. Paleta przełącza się między Baba Is Dark (warm) a Monokai przez
`data-palette` na `<html>`, więc **nigdy nie wpisuj hexów kolorów rozszerzonych na sztywno**: zawsze `var(--c-…)`.

Neutralne definiujesz sam, pod tymi nazwami (wymagane, korzysta z nich wspólny pasek):
`--bg`, `--surface` (panel), `--surface-2` (opcjonalnie), `--line`, `--line-strong`, `--ink`, `--ink-2`, `--mute`,
`--font-display`, `--font-body`, `--font-mono`. Ciemne wartości w `:root, :root[data-theme="dark"]`,
jasne w `:root[data-theme="light"]`. **Nie używaj `prefers-color-scheme`**: motyw ustawia wyłącznie atrybut `data-theme`.

### Reguły użycia koloru (wspólne dla wszystkich wariantów)
1. **Akcja główna jest monochromatyczna**: przycisk primary = odwrócony atrament (`--ink` jako tło, `--bg` jako tekst).
2. **Akcent marki** znaczy „tu patrz / to jest aktywne”: focus ring, zaznaczony element nawigacji, aktywna zakładka,
   znacznik bieżącego wiersza, zaznaczenie tekstu, jedno wyróżnienie w hero. Akcent **nigdy** nie jest statusem.
   Tekst na wypełnieniu akcentem jest ciemny (`--on-accent`), nigdy biały.
3. **Błąd / akcja destrukcyjna** to `--danger` (czerwień palety) i **zawsze** idzie z glifem (`✕` albo `!`) i słowem.
   Destrukcyjny przycisk jest obrysowany, nie wypełniony. Akcent i błąd są blisko siebie barwą, więc
   różnicę niesie kształt, glif i rola, nie sam kolor.
4. Statusy: gotowe = `--ok`, ostrzeżenie = `--warn`, błąd = `--danger`, w toku / info = `--info`, czeka = neutralny szary.
   Kategorie i składnia kodu biorą pozostałe (`orange`, `cyan`, `violet`).
5. W jasnym motywie kolor rozszerzony jako tekst to `--c-*` (przyciemniony), jako wypełnienie `--c-*-fill` z tekstem `--on-fill`.
6. Kontrast tekstu AA (4,5:1) w obu motywach, także dla wyciszonego tekstu.

### Technika
- **Jeden plik HTML**, CSS w `<style>`, JS w `<script>`; żadnego frameworka ani builda. Musi działać otwarty wprost z dysku (`file://`).
- W `<head>`, w tej kolejności: fonty (Google Fonts przez `<link>`, z sensownym lokalnym fallbackiem w stosie),
  `<link rel="stylesheet" href="shared/palette.css">`, `<script src="shared/specimen.js"></script>` (bez `defer`), potem własny `<style>`.
  `<html lang="pl" data-theme="dark" data-palette="baba">`.
- `shared/specimen.js` sam ustawia motyw/paletę i wstrzykuje **dolny pasek porównawczy** (38px, fixed). Nie buduj własnego
  przełącznika motywu ani nawigacji między wariantami. Nie edytuj plików w `shared/`.
- Responsywnie: ma wyglądać dobrze na 390px i 1280px (sprawdzę oba). Tabela na wąskim ekranie zamienia się w listę albo przewija w poziomie
  w obrębie swojego kontenera; strona nigdy nie przewija się w bok.
- Dostępność: semantyczny HTML, widoczny `:focus-visible` (akcentem), etykiety pól, stany nie tylko kolorem, `aria-*` tam, gdzie trzeba.
- Interakcje działają naprawdę (lekki własny JS): zakładki, przełączniki, checkboxy, zaznaczanie wiersza listy, otwieranie dialogu
  (`<dialog>`), paleta poleceń pod `Ctrl+K` (i przyciskiem). Hover/active/focus/disabled zaprojektowane.
- Ruch: oszczędny i znaczący. Każda animacja ASCII ma statyczną pierwszą klatkę, startuje tylko bez
  `prefers-reduced-motion: reduce` i zatrzymuje się poza ekranem. Żadnego `transition: all`, hover-scale, shimmerów.
- **ASCII generuj proceduralnie** (JS: pole odległości / szum / fale → rampa znaków typu ` .:-=+*#%@`, albo wzory z
  box-drawing `─│┌┐└┘├┤┬┴┼`, bloków `░▒▓█`, `▁▂▃▄▅▆▇`). Nie rysuj „z ręki” figuratywnych obrazków ASCII: wychodzą krzywo.
  ASCII zawsze w `<pre>` z fontem mono, `line-height` dobranym tak, żeby siatka była równa, `aria-hidden="true"` jeśli ozdobne.
  Żeby znaki box-drawing łączyły się w pionie, `line-height` musi równać się wysokości komórki fontu; długie ramki konstrukcyjne
  bezpieczniej robić przez CSS `border`, a znakami tylko narożniki, etykiety i wypełnienia.
- Polskie znaki wszędzie poprawne (ą ć ę ł ń ó ś ź ż). Sprawdź, że wybrane fonty mają polskie glify (latin-ext).
- Nie używaj przeglądarki ani narzędzi do zrzutów ekranu: przeglądarka jest jedna i sprawdzam w niej strony sam. Skup się na kodzie;
  przeczytaj swój plik jeszcze raz pod kątem błędów składni, niedomkniętych tagów i zmiennych CSS bez definicji.

### Czego unikać (typowe „AI-domyślne” wzorce)
Siatka trzech identycznych kart „ikona + tytuł + dwa zdania”; rząd wielkich liczb-statystyk; pigułkowa plakietka nad H1;
wersalikowa etykieta-kicker nad **każdą** sekcją; numeracja 01/02/03 jako dekoracja; fałszywe okno Maca z trzema kropkami wokół kodu;
karty z kolorową kreską po lewej; logotypy „zaufali nam”; opinie klientów; zmyślone metryki sukcesu; zaokrąglone kafelki-ikony;
wszystko wyśrodkowane. Dane w makiecie aplikacji są przykładowe i tak mają wyglądać: jak prawdziwy roboczy ekran, nie reklama.

## Treść (ta sama we wszystkich wariantach; układ i hierarchia są Twoje)

Zmyślony produkt: **Gżegżółka**: dziennik pokładowy dla zespołów, w których część pracy robią agenci AI.
Zadania, przebiegi (runs) i decyzje ludzi oraz agentów w jednym dzienniku. Identyfikatory zadań: `GŻ-412`.
Teksty poniżej stosuj dosłownie (możesz skracać etykiety w UI, nie zmieniaj sensu ani nie dopisuj marketingu).

### 1. Nawigacja
Znak słowny `gżegżółka` · Produkt · Dziennik zmian · Dokumentacja · Cennik · przycisk „Załóż dziennik”.

### 2. Hero
- Nadtytuł: `Dziennik pokładowy · wersja 0.9`
- H1: **Każdy przebieg zostawia ślad.**
- Lead: Gżegżółka zapisuje, co zrobili ludzie, a co agenci: zadania, przebiegi i decyzje w jednym dzienniku,
  który da się przeczytać po pół roku.
- Akcje: „Załóż dziennik” (główna), „Zobacz przykładowy przebieg →” (drugorzędna).
- Obok / pod spodem: element ASCII właściwy dla wariantu.

### 3. Trzy momenty pracy (nie karty z ikonami: zaprojektuj to po swojemu, np. jako wiersze, oś, kolumny tekstu)
- **Zleć.** Opisz zadanie raz. Gżegżółka nada mu numer, właściciela i miejsce w kolejce, obojętnie, czy bierze je Zofia, czy agent „sójka-2”.
- **Śledź.** Każdy przebieg to wpis: kto zaczął, co zmienił, ile to trwało i czym się skończyło. Błędy nie znikają w logach.
- **Wróć po pół roku.** Dziennik jest tekstem. Przeszukasz go, zacytujesz i zrozumiesz, dlaczego w grudniu wyłączono nocny eksport.

### 4. Próbka tekstu długiego (artykuł / wpis z dziennika zmian): pokaz typografii
- Meta: `6 grudnia 2026 · wydanie 0.9 „Źdźbło” · 4 min czytania`
- H2: **Wyszukiwarka wreszcie rozumie ogonki**
- Akapit: Do tej pory zapytanie „zolc” nie znajdowało wpisu „żółć”, a „Lodz” omijało „Łódź”. Od wydania 0.9 wyszukiwarka
  porównuje teksty po sprowadzeniu znaków do postaci podstawowej, więc znajdziesz jedno i drugie, niezależnie od tego, jak piszesz.
- Akapit z linkiem i kodem w wierszu: Zmiana dotyczy także filtrów w API: parametr `?q=` przyjmuje teraz oba zapisy.
  Szczegóły opisaliśmy w [dokumentacji wyszukiwania](#), razem z listą wyjątków.
- H3: **Co jeszcze się zmieniło**
- Lista: Przebiegi dłuższe niż 10 minut dostają znacznik postępu. · Agent może oznaczyć wpis jako „wymaga człowieka”. ·
  Eksport dziennika do pliku tekstowego zachowuje numerację wierszy.
- Cytat blokowy: „Zażółć gęślą jaźń” przechodzi teraz przez cały potok bez jednego znaku zapytania. — z notatek wydania
- Zdanie drobnym drukiem / przypis: Pchnąć w tę łódź jeża lub ośm skrzyń fig. 0123456789 → ← ↑ ↓ — „ ” ‚ ’ … × § &
- Blok kodu z kolorowaniem składni (kolory z palety rozszerzonej):
  ```js
  // normalizacja zapytania przed porównaniem
  const złóż = (tekst) => tekst
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ł/g, "l")
    .toLowerCase();

  złóż("Zażółć gęślą jaźń"); // → "zazolc gesla jazn"
  ```

### 5. Makieta aplikacji (ekran „Przebiegi”): pełna powłoka, nie zrzut w ramce przeglądarki
- Pasek boczny: przestrzeń `Pracownia Źdźbło`; pozycje: Skrzynka `3` · Zadania · **Przebiegi** (aktywna) · Agenci · Dziennik · Ustawienia;
  na dole użytkownik `Zofia Żak`.
- Pasek górny: okruszki `Pracownia Źdźbło / Przebiegi`, pole szukania z podpowiedzią skrótu `Ctrl K`, przycisk „Nowe zadanie”.
- Zakładki: Wszystkie `6` · W toku `1` · Wymagają człowieka `2` · Zakończone `2`. Obok select „Sortuj: najnowsze”.
- Lista / tabela (kolumny: ID · Zadanie · Wykonawca · Status · Postęp · Kiedy). Dane przykładowe:

  | ID | Zadanie | Wykonawca | Status | Postęp | Kiedy |
  |---|---|---|---|---|---|
  | GŻ-412 | Migracja bazy do Postgresa 17 | agent · sójka-2 | W toku | 64% | 12 min temu |
  | GŻ-411 | Przegląd PR: „obsługa ogonków w wyszukiwarce” | Zofia Żak | Do przeglądu | — | 1 godz. temu |
  | GŻ-409 | Nocny eksport faktur | agent · puchacz | Błąd | — | dziś, 03:12 |
  | GŻ-408 | Aktualizacja zależności (tydz. 49) | agent · sójka-1 | Gotowe | 100% | wczoraj |
  | GŻ-405 | Szkic ogłoszenia o przerwie technicznej | Łukasz Dąb | Czeka | — | 2 dni temu |
  | GŻ-398 | Limit zapytań na /api/szukaj | agent · puchacz | Ostrzeżenie | 82% limitu | 3 dni temu |

  Statusy: W toku = info, Do przeglądu = violet, Błąd = danger (z glifem), Gotowe = ok, Czeka = neutralny, Ostrzeżenie = warn.
  Jeden wiersz jest zaznaczony (GŻ-412) i to jego dotyczy panel szczegółów.
- Panel szczegółów GŻ-412: tytuł, status, wykonawca `agent · sójka-2`, zlecił `Łukasz Dąb`, czas `00:12:47`, pasek postępu 64%;
  dziennik przebiegu (wiersze mono z godziną):
  ```
  14:02:11  start       sójka-2 przejęła zadanie
  14:02:40  kopia       zrzut bazy „faktury” (2,1 GB) ✓
  14:06:03  migracja    38/59 tabel
  14:09:55  uwaga       indeks „żądania_idx” przebudowany ręcznie
  14:14:58  migracja    47/59 tabel …
  ```
  Akcje: „Wstrzymaj”, „Przerwij przebieg” (destrukcyjna, otwiera dialog potwierdzenia).

### 6. Arkusz komponentów (każdy z widocznymi stanami)
1. **Przyciski**: główny, drugorzędny, ghost, destrukcyjny, wyłączony; dwa rozmiary; przycisk z `kbd`; przycisk-ikona (glif tekstowy).
2. **Pola**: tekstowe z etykietą i podpowiedzią („Nazwa dziennika”, podpowiedź „Widoczna dla całej pracowni.”); pole z błędem
   („Adres e-mail”, wartość `zofia@zdzblo`, błąd „✕ To nie wygląda na pełny adres.”); pole wyłączone; `textarea` („Opis zadania”);
   select („Wykonawca”: Zofia Żak / Łukasz Dąb / agent · sójka-2 / agent · puchacz); pole szukania.
3. **Wybór**: checkbox („Powiadom mnie o błędach”), radio („Kto może zlecać: Wszyscy / Tylko ludzie / Tylko właściciele”),
   przełącznik („Agenci mogą zamykać zadania”), kontrolka segmentowa (Dzień / Tydzień / Miesiąc).
4. **Zakładki** i **okruszki**.
5. **Plakietki statusów** (wszystkie sześć z listy) i **tagi kategorii** (`baza`, `wyszukiwarka`, `faktury`, `zależności`).
6. **Komunikaty** (alert): info „Przebieg GŻ-412 trwa dłużej niż zwykle.”, sukces „Zapisano zmiany w dzienniku.”,
   ostrzeżenie „Zostało 18% limitu zapytań.”, błąd „✕ Nocny eksport faktur nie powiódł się: brak dostępu do katalogu.”
7. **Akcent vs błąd**: mały blok, który pokazuje obok siebie: element aktywny/zaznaczony akcentem, focus ring, link,
   oraz stan błędu i przycisk destrukcyjny, z podpisem, czym się różnią. To ważne pytanie projektowe; pokaż rozwiązanie czytelnie.
8. **Dialog** potwierdzenia (działający `<dialog>` + statyczny podgląd w arkuszu): „Przerwać przebieg GŻ-412?” /
   „Migracja zatrzyma się na 47 z 59 tabel. Kopia bazy zostanie zachowana.” / „Anuluj”, „✕ Przerwij przebieg”.
9. **Paleta poleceń** (działająca pod `Ctrl+K` + statyczny podgląd): pole „Wpisz polecenie albo szukaj…”, pozycje:
   Nowe zadanie `N` · Przejdź do przebiegów `G` `P` · Wstrzymaj GŻ-412 · Przełącz motyw `Ctrl` `J` · Eksportuj dziennik…
10. **Postęp**: pasek 64%, pasek nieokreślony, wariant znakowy tam, gdzie pasuje do stylu.
11. **Pusty stan**: „Żaden przebieg nie wymaga teraz człowieka.” + akcja „Pokaż wszystkie”.
12. **Tooltip**, **kbd**, **menu rozwijane** (Wstrzymaj · Powiel · Kopiuj odnośnik · ✕ Usuń zadanie), **paginacja** („1–6 z 48”).

### 7. Tokeny wariantu (na końcu strony, zwięźle)
- Próbki koloru: rampa neutralna wariantu, rampa akcentu `--accent-100…900`, siedem kolorów rozszerzonych (tekst / wypełnienie / soft).
  Próbki muszą korzystać ze zmiennych, żeby reagowały na przełącznik motywu i palety.
- Skala pisma (każdy stopień z nazwą, rozmiarem i przykładowym zdaniem z ogonkami).
- Odstępy, radius, grubości linii.
- **Karta wariantu**: 5–7 wierszy: krój(e), geometria, gęstość, rola ASCII, temperatura szarości, „dobre do…”, „ryzyko…”.

### 8. Stopka
`gżegżółka` · Pracownia Źdźbło, Gdańsk · Dokumentacja · Dziennik zmian · Stan usług · `© 2026` + drobny element ASCII właściwy dla wariantu.
