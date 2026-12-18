# Jaka to melodia? — szkolna wersja

Teleturniej muzyczny w przeglądarce: tablica dla widowni, panel hosta, przyciski zawodników na iPadach i nakładka do OBS / vMix.

Stos: **TypeScript + React + Vite**, stan gry na żywo w **Firebase Realtime Database**, logowanie ról przez **Firebase Authentication**, hosting na **GitHub Pages**.

## Co już działa (wersja 0.11)

- Ekran startowy z wyborem roli: **Zawodnik, Host, Realizator, Tablica, Muzyk, Koordynator** (+ nakładka OBS bez hasła).
- Logowanie hasłem — każda rola ma własne konto w Firebase.
- Wybór stanowiska (1–3) na iPadzie zawodnika, zapamiętywany na urządzeniu.
- **Test przycisków:** zawodnik wciska przycisk, host widzi kolejność i różnicę w milisekundach, tablica podświetla pierwsze stanowisko, nakładka do OBS pokazuje „Zgłasza się”.
- Lista urządzeń online (kto jest podłączony).
- Pełny ekran, blokada wygaszania ekranu (tam, gdzie przeglądarka pozwala).
- **Nazwy klas na stanowiskach** — host wpisuje je w panelu, widać je wszędzie.
- **Runda 1** według zasad TVP (punkty zamiast złotówek, 10 s na odpowiedź zamiast 5 s).
- **Runda 2** z malejącą stawką, eliminacją i dogrywką.
- **Czołówka** z logo szkoły, zgrana z podkładem — host puszcza ją jednym przyciskiem.
- **Runda 3 — licytacja nut** z nowym profilem **Muzyk** (nuty na tablecie przy pianinie).
- **Finał — 7 melodii w 30 sekund** z przyciskiem STOP na iPadzie finalisty.
- **Baza utworów** z folderu na MacBooku: start, refren, hasła, anegdoty, historia zagrań, losowanie edycji.
- **Ranking sezonu** z pokazem na tablicy i na live, **Zakończ rundę / Zakończ edycję**.
- **iPady zgłaszają się przy stanowiskach**, a host przypisuje im stanowisko i klasę.
- **Tablica w stylu teleturnieju:** w rundach 1–3 belki haseł z plakietką punktów (na żywo rośnie / maleje), w finale panel z numerami 1–7 i sześciokątnym zegarem z paskiem czasu, tabliczka finalisty; w OBS ten sam panel na przezroczystym tle (kamera).
- **Sezon i drabinka:** eliminacje → ćwierćfinały → półfinały → finał + finał nauczycieli, kolejne etapy układają się same; pokaz drabinki na tablicy i live, „Rozpocznij sezon” / „Zakończ sezon” z datą, etap w czołówce i intro rund.
- **Przelosowanie utworu w trakcie gry** (↻), **odsłonięcie 7 utworów po finale**, **„Dziękujemy!” na iPadach** po edycji.
- **Koordynator** (`#/koordynator`, tablica multimedialna za sceną): co dzieje się na scenie, kto gra następny, postęp edycji i sezonu, baza utworów, sprzęt; do tego drabinka i ranking pod przyciskami. Koordynator może też **układać drabinkę** (zakładka „Ułóż drabinkę” — to samo co u hosta): sezon, mecze, start / koniec sezonu, pokaz na tablicy i live. Wyniki edycji dostaje od hosta bez wylosowanych utworów, więc odpowiedzi zna tylko host.
- **Plansza edycji:** przed rundą 1 i po „Zakończ edycję” tablica pokazuje 20 s rankingu, potem „Edycja 5 · 4BT VS 2AT VS 4B LO” (+ „zakończona”).

## Runda 3 — licytacja nut

1. Po ogłoszeniu wyników rundy 2 host klika **Rozpocznij rundę 3** — grają dwie klasy, które przeszły dalej.
2. Na tablicy 6 ponumerowanych zagadek. Numery wybiera się **naprzemiennie**, zaczyna klasa z większą liczbą punktów.
3. Po wybraniu numeru widać **wykonawcę**, a host czyta **podpowiedź** (widzi ją w panelu).
4. **Licytacja na iPadach**: zaczyna klasa, która nie wybierała numeru. Od 7 nut w dół — można przebić (mniej nut) albo spasować („Graj, …!”). Zejście do 1 nuty kończy licytację. Host może wpisać ruch za klasę, jeśli licytują na głos.
5. **Muzyk** widzi na swoim tablecie nuty i duży napis „Zagraj 3 nuty”. Gra i klika **Zagrane** — rusza **10 s** na odpowiedź (host ma ten sam przycisk awaryjnie).
6. Trafienie: wygrana zagadka + punkty (200, jedna zagadka 400). Pudło: wygrana i punkty dla rywala.
7. Kto pierwszy wygra **3 zagadki**, przechodzi do finału.

Zagadki losuje aplikacja z folderu `RUNDA 3` (nuty PNG o tej samej nazwie co utwór). Anegdotę dla hosta wpisuje się w zakładce **Baza utworów**. Ostatnia z 6 zagadek jest za 400 pkt.

## Finał — 7 melodii w 30 sekund

1. Po rundzie 3 host klika **Rozpocznij finał**, a potem **Start finału** — rusza pierwsza melodia i zegar 30 s (widać go na tablicy z dziesiątymi sekundy).
2. Finalista ma na iPadzie duży przycisk **STOP**. Wciśnięcie zatrzymuje zegar i muzykę.
3. Zawodnik podaje tytuł (host: **Dobrze**) albo prosi o następną melodię (host: **Dalej**). W obu przypadkach od razu gra kolejna melodia i zegar rusza dalej.
4. Pominięte melodie wracają po przejściu całej siódemki, dopóki jest czas.
5. **250 pkt** za każdą odgadniętą melodię. **Komplet 7/7 = +1000 pkt bonusu** i tytuł **Mistrza edycji**.
6. **Zła odpowiedź kończy finał** — zdobyte punkty zostają.
7. Gdy zegar dojdzie do zera, muzyka staje, a zawodnik ma jeszcze **jedną, ostatnią szansę** na odpowiedź (bez „dalej”). Na odpowiedź jest 10 s.
8. Na koniec tablica odsłania wszystkie tytuły i pokazuje ranking klas.

Melodie finału losuje aplikacja z folderu `FINAŁ`.

## Czołówka

1. Do folderu `SYSTEMOWE` w folderze z muzyką wrzuć podkład z „czołówka” w nazwie (stary sposób — `czolowka.mp3` w folderze głównym — też działa).
2. Po wczytaniu folderu w panelu hosta pojawia się karta „Czołówka” → **▶ Puść czołówkę**.
3. Podkład gra z MacBooka, a animacja jednocześnie pokazuje się na tablicy i w nakładce OBS (`#/stream`).

Animacja jest ułożona pod bity podkładu „Jaka to melodia czołówka intro” (18,8 s, ok. 152 BPM) — czasy są w `src/lib/intro/timeline.ts`. Intro rund: `src/lib/intro/roundTimeline.ts` (6,1 s, numer rundy wskakuje na 1,87 s, podtytuł na 3,92 s). Logo szkoły: `public/logo-szkoly.png`.

## Runda 1 — jak to działa

1. Host wybiera folder z muzyką i losuje edycję (karta „Edycja”). Na kafelkach rundy 1 jest wykonawca.
2. „Rozpocznij rundę 1” — punkty się zerują, na tablicy pojawia się 5 haseł.
3. Zawodnik, który wybiera, wskazuje hasło — host klika kafelek, potem **▶ Graj utwór**.
4. Muzyka gra dokładnie 15 s, a wartość rośnie od **100 do 200 pkt** (co 10 pkt).
5. Pierwszy przycisk zatrzymuje muzykę i licznik; zawodnik ma **10 s** na tytuł.
6. Host klika **✓ Dobrze** — punkty trafiają do klasy, tytuł się odsłania, ta klasa wybiera następne hasło.
   Albo **✗ Źle** — klasa jest zablokowana do końca tej piosenki, muzyka leci od początku dla pozostałych, licznik znów od 100.
7. Jeśli przez 15 s nikt się nie zgłosi (albo wszyscy się pomylą) — host klika **Odsłoń tytuł**.

Wartość punktów liczy serwer (czas od startu muzyki do zgłoszenia), więc opóźnienia Wi‑Fi nie zmieniają wyniku.

## Runda 2 — jak to działa

1. Po rundzie 1 host klika **Rozpocznij rundę 2** — punkty zostają, na tablicy 5 haseł.
2. Pierwsze hasło wybiera klasa z **najmniejszą liczbą punktów** (potem — kto ostatnio odgadł).
3. Wartość **maleje od 200 do 100 pkt** (co 10 pkt, co 1,5 s) — im szybciej, tym więcej.
4. Zła odpowiedź: klasa zablokowana, a muzyka **gra dalej od miejsca zatrzymania** — pozostali walczą o aktualną, już niższą stawkę.
5. Po 5 hasłach odpada klasa z najmniejszą liczbą punktów; host klika **Ogłoś wyniki na tablicy**.
6. **Remis na ostatnim miejscu** → dogrywka (zasady rundy 2, bez punktów). Kategorię wybiera bezpieczna klasa, która sama nie gra. Kto odgadnie, przechodzi dalej. Hasła dogrywki są w liście `dogrywka2`.
7. Gdyby zabrakło haseł dogrywki — „Rozstrzygnij ręcznie” w panelu hosta.

## Baza utworów i edycje

Wszystkie utwory wszystkich edycji leżą w **jednym folderze na MacBooku hosta** (nigdy w repozytorium):

```
Muzyka/
  SYSTEMOWE/Jaka to melodia czołówka intro.mp3
  SYSTEMOWE/Jaka to melodia runda intro.mp3
  RUNDA 1/Takie Tango - Budka Suflera.mp3
  RUNDA 2/…
  RUNDA 3/Takie Tango - Budka Suflera.png   ← nuty (MP3 obok opcjonalnie, na refren)
  FINAŁ/…
```

Nazwa pliku to **„Tytuł - Wykonawca”**. Utwory mogą być całe — start fragmentu ustawia się w aplikacji.

**SYSTEMOWE** — dźwięki gry, rozpoznawane po nazwie: plik z „czołówka” w nazwie to czołówka, z „runda” — intro każdej rundy. Można dać osobne pliki: „runda 1 …”, „runda 2 …”, „runda 3 …”, „finał …” (mają pierwszeństwo przed wspólnym). Intro gra samo po kliknięciu „Rozpocznij rundę…”, a tablica i OBS pokazują w tym czasie zapowiedź rundy.

1. **Gra → Edycja → Wybierz folder z muzyką.** Nowe utwory same trafiają do bazy (Firebase, `/baza`, czyta tylko host).
2. **Baza utworów:** przy każdym utworze **wykres głośności** — klikasz w niego i od razu ustawiasz **start** albo **refren**, bez słuchania (cisza na początku to płaska linia, refren zwykle jest najgłośniejszy; żółte pole to 15 s, które zagrają w rundach 1–2). Do tego „Graj od kreski”, „= teraz” i podgląd 15 s. Runda 2 — **hasło**, runda 3 — **anegdota**. Zmiany zapisują się od razu.
3. **Pobierz CSV / Kopiuj listę** — lista do arkusza albo na czat (np. żeby wymyślić hasła). **Wczytaj CSV** — uzupełnia start, refren, hasła i anegdoty (po kolumnie `id`; czas jako `83,5` albo `1:23,5`). Wpisuje tylko do pustych pól — tego, co ustawiłeś w aplikacji, nigdy nie nadpisze, więc ten sam plik można wczytywać wiele razy.
4. **Nowa edycja — losuj utwory:** 5 × runda 1 (na tablicy wykonawca zamiast hasła), 5 × runda 2 + 2 na dogrywkę, 6 × runda 3, 7 × finał. Losowane są tylko utwory gotowe i jeszcze niegrane; każdy można przelosować (↻).
5. **Zakończ rundę** — przerywa bieżącą rundę (niezagrane hasła są pomijane i wracają do puli). **Zakończ edycję** — wyniki klas idą do rankingu, zagrane utwory dostają wpis w historii (edycja, odgadnięty / nie, przez kogo) i wypadają z losowania. W bazie można je odznaczyć.
**Edycja testowa** (przycisk obok „Nowa edycja”) — do prób przy małej bazie: losuje spośród wszystkich utworów z plikiem, także zagranych i bez ustawionego startu (gra wtedy od początku, hasło = wykonawca). Gdy utworów jest za mało, bierze z innych rund i powtarza. Nie trafia do rankingu i nie oznacza utworów jako zagranych.
**Zastąp bazę z CSV** — cała baza dokładnie taka jak w pliku (puste komórki czyszczą pole, utwory spoza pliku znikają; pliki, nuty i historia zagrań zostają). Przed zapisem pokazuje podsumowanie do potwierdzenia.
6. **Ranking** — wszystkie klasy z zakończonych edycji; przyciski **Pokaż na tablicy** i **Pokaż na live**. Edycję testową usuniesz w Baza utworów → Edycje.

W Chrome i Edge przeglądarka zapamiętuje folder: po odświeżeniu wczytuje się sam albo po kliknięciu „Wczytaj „…”” (przeglądarka może zapytać o zgodę — warto wybrać „Zezwalaj przy każdej wizycie”). W Safari i Firefoksie folder trzeba wybrać ponownie. Edycja, punkty i stan gry zawsze zostają w bazie.

## Sezon i drabinka (zakładka „Drabinka”)

1. **Nowy sezon:** nazwa, lista wszystkich klas (jedna w linii) i 3 drużyny nauczycieli. Aplikacja dzieli klasy na edycje eliminacji po 3 (losowo albo po kolei; gdy się nie dzieli — ostatnie po 2).
2. **Rozpocznij sezon** (z datą) — tablica i live pokazują „Rozpoczynamy · Sezon …”. Edycje rozegrane wcześniej można doliczyć do rankingu sezonu.
3. **Nowa edycja** w zakładce „Gra” ma pola **Data** i **Mecz z drabinki** (domyślnie następny). Po zatwierdzeniu klasy meczu trafiają na stanowiska 1–3, a etap („Ćwierćfinał 2”) pojawia się w czołówce, intrach rund, nagłówkach plansz i na planszy edycji.
4. Po „Zakończ edycję” drabinka uzupełnia się sama (kto wygrał, kto odpadł w rundzie 2 / 3). Gdy etap się skończy, następny układa się sam: **awansują zwycięzcy edycji, a wolne miejsca dostają klasy z największą liczbą punktów w etapie** (ćwierćfinały 12 klas, półfinały 6, finał 3). Rozstawienie według punktów — najlepsze klasy trafiają do różnych edycji.
5. Drabinkę można zmieniać w każdej chwili (nierozegrane mecze): wpisać inne klasy, dodać / usunąć edycję, „Ułóż od nowa według punktów”, podpiąć edycję rozegraną przed założeniem drabinki.
6. **Pokaż drabinkę na tablicy / na live** — jak ranking. **Zakończ sezon** (z datą) — plansza z mistrzem sezonu i zwycięzcami finału nauczycieli. Ranking liczy edycje bieżącego sezonu; finał nauczycieli nie wchodzi do rankingu klas.

Po „Zakończ edycję” iPady pokazują **„Dziękujemy!”**: zwycięzca — „Do zobaczenia!”, pozostali — „Do zobaczenia w następnym sezonie!” (a gdy z etapu ktoś jeszcze wejdzie z rankingu — że o awansie zdecydują punkty). Napis znika, gdy host wpisze na stanowisko inną klasę.

**W trakcie gry** ↻ przy haśle (i „↻ Przelosuj utwór” przy wybranym haśle) losuje inny utwór — np. gdy plik się nie odtwarza. Działa tylko dla utworów, na które nikt jeszcze nie odpowiadał. Po finale: **„Odsłoń 7 utworów finału”** — tablica i live pokazują po kolei wszystkie tytuły z wynikiem.

## iPady na stanowiskach

Zawodnik wciska na iPadzie **„Jestem przy stanowisku”**. Host widzi zgłoszenia po kolei (z kodem iPada), wybiera stanowisko i wpisuje klasę → **Przypisz**. iPad nie ma już przycisku zmiany stanowiska — odpiąć może go tylko host.

## Uruchomienie u siebie (WebStorm)

1. Zainstaluj [Node.js](https://nodejs.org) w wersji 22 lub nowszej.
2. W WebStormie: **File → Open** i wybierz ten folder.
3. W terminalu WebStorma:
   ```bash
   npm install
   npm run dev
   ```
4. Otwórz adres z terminala (zwykle `http://localhost:5173`).

Przydatne komendy:

| Komenda | Co robi |
| --- | --- |
| `npm run dev` | Podgląd na żywo podczas pisania |
| `npm run build` | Sprawdza typy i buduje wersję do publikacji (`dist/`) |
| `npm run preview` | Podgląd zbudowanej wersji |
| `npm run lint` | Szuka typowych błędów w kodzie |
| `npm test` | Testy logiki gry (punktacja, wczytywanie pytań) |

## Jednorazowa konfiguracja Firebase

1. **Reguły bazy** — w konsoli Firebase: Databases & Storage → Realtime Database → zakładka **Rules**. Wklej całą zawartość pliku `database.rules.json` i kliknij **Publish**. Bez tego baza nie wpuści nikogo.
2. **Konta ról** — Security → Authentication → Users. Muszą istnieć dokładnie te adresy (hasła wymyślasz sam):
   - `host@example.com`
   - `zawodnik@example.com`
   - `tech@example.com`
   - `tablica@example.com`
   - `koordynator@cyfroweszkoly.pl` (panel koordynatora za sceną)

## Publikacja na GitHub Pages

1. Utwórz repozytorium na GitHubie (np. `jaka-to-melodia`) i wypchnij ten folder na gałąź `main`.
2. W repozytorium: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Każdy push na `main` sam zbuduje i opublikuje stronę (zakładka **Actions** pokazuje postęp).
4. Adres gry: `https://<twój-login>.github.io/jaka-to-melodia/`

## Adresy widoków

| Widok | Adres (po `…/jaka-to-melodia/`) | Urządzenie |
| --- | --- | --- |
| Ekran startowy | `#/` | wszystkie |
| Host | `#/host` | MacBook |
| Zawodnik | `#/zawodnik` | iPady na stanowiskach |
| Tablica | `#/tablica` | tablica z Androidem |
| Realizator (konto `techsupport@`) | `#/tech` | laptop z OBS: transmisja, overlay, komunikaty |
| Muzyk | `#/muzyk` | tablet przy pianinie (runda 3) |
| Koordynator | `#/koordynator` | tablica multimedialna za sceną |
| Nakładka OBS (bez hasła) | `#/stream` | źródło przeglądarki w OBS / vMix, 1920×1080 |

## Realizator i transmisja (v0.12)

- **Nakładka `#/stream` nie wymaga hasła** — tylko wyświetla. Reguły bazy pozwalają czytać bez logowania `/gra`, `/pokaz`, `/test` i `/live` (stan i overlay); baza utworów, edycje i komunikaty dalej są tylko dla ról.
- **Realizator** (dawny Tech Support, to samo konto i hasło) w `#/tech`:
  - **Transmisja:** „Wchodzimy na live” (odliczanie 5 / 10 / 30 s) → „Na żywo” → „Schodzimy na chwilę” (przerwa) → „Wracamy na live” → „Koniec live”. Prowadzący i koordynator widzą pasek stanu i odliczanie na cały ekran.
  - **Gotowość prowadzącego:** host klika „Zgłaszam gotowość”, realizator i koordynator to widzą; po wejściu na żywo gotowość się zeruje.
  - **Overlay:** podpis (lower third), przewijany pasek informacji, znaczek „NA ŻYWO” w rogu i plansza „Zaraz wracamy” (logo, nazwa teleturnieju, etap, opcjonalny zegar powrotu). W przerwie plansza włącza się sama. Wygląd rund się nie zmienia.
  - **Podgląd overlayu** na żywo w panelu (`#/stream?podglad=1`).
- **Komunikaty do prowadzącego:** realizator i koordynator (zakładka „Komunikaty”) wysyłają gotowe albo własne teksty. Host widzi nadawcę i klika „OK”; nadawca widzi „przeczytane”. Na live nic z tego nie trafia.

## Ważne zasady

- **Muzyka nigdy nie trafia do repozytorium** — repo jest publiczne. Pliki `.mp3` są w `.gitignore`.
- **Hasła nie trafiają do kodu.** Konfiguracja Firebase w `src/lib/firebase.ts` nie jest tajna; przed obcymi chronią hasła i reguły bazy.
- iPady: otwórz stronę w Safari → Udostępnij → **Dodaj do ekranu początkowego**. Gra otworzy się bez paska Safari. Do tego włącz **Dostęp z przewodnikiem** (Ustawienia → Dostępność), żeby zawodnik nie wyszedł z gry.

## Struktura

```
src/
  lib/        Firebase, role, logowanie, obecność urządzeń, pełny ekran, test przycisków
  lib/game/   Zasady i stan gry: punktacja, pytania, akcje hosta i zawodnika, odtwarzacz
  lib/library/ Baza utworów: skan folderu, losowanie, CSV, ranking
  components/ Rama widoków, ochrona tras, panele (host/, board/ — rundy 1–2)
  components/live/ Pasek transmisji, komunikaty, dodatki overlayu
  pages/      Ekran startowy, logowanie i widoki ról
przyklad/pytania.json Stary format edycji (v0.7, już nieużywany w panelu)
database.rules.json   Reguły dostępu do bazy (wklejane w konsoli Firebase)
.github/workflows/    Automatyczna publikacja na GitHub Pages
```
