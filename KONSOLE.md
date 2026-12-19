# Konsole sklepowe — co wpisać, skąd wziąć

Instrukcja dla osoby wypełniającej Google Play Console i App Store Connect. Każda wartość poniżej
pochodzi z plików `data/` tego repozytorium (jedyne źródło prawdy; walidowane przez `npm test`),
a ich stan od 2026-12-15 to `RELEASED` (od 2026-12-16 aplikacja jest w obu sklepach we wszystkich
27 państwach UE; bieżąca wersja — „Stan 2026-12-19” niżej). Pozycje
oznaczone **DECYZJA** wymagają rozstrzygnięcia KG PSP (szczegóły: README, „Decyzje przed wysyłką”).

**Stan 2026-12-19 (wieczór):** Google Play: wersja 1.1.13 (versionCode 20) opublikowana 19.12.2026
o 20:56 na ścieżce produkcyjnej (wdrożenie 100%, 27 państw UE) i na ścieżce testu otwartego (od
19.12.2026 też 27 państw UE). App Store: 1.1.13 (build 26), „Waiting for Review”, wydanie ręczne,
27 państw UE; do wydania w sklepie jest 1.1.10; tego samego
dnia 1.1.12 (build 25) wycofano z recenzji (Developer Rejected), a wersję w App Store Connect
przemianowano na 1.1.13. TestFlight: build 26 w grupie „Testy otwarte PL” czeka na Beta App Review.
Wersja 1.1.12: w Google Play produkcja i test otwarty od 19.12.2026 (versionCode 19); w App Store nie
była dostępna. Wersja 1.1.11: w Google Play produkcja od 18.12.2026 (versionCode 18); w App Store
build 24 zatwierdzony, ale jego wydanie anulowano 19.12.2026 (Developer Rejected), a tę samą wersję
w App Store Connect przemianowano na 1.1.12 z buildem 25 — 1.1.11 nie była dostępna w App Store.
Wersja 1.1.10 była w obu sklepach od 17.12.2026. Daty publikacji 1.1.13: README, „Decyzje przed
wysyłką”, poz. 12 (datę App Store dopisuje osobny PR po wydaniu). „Co nowego” 1.1.13: `releaseNotes` w `data/app-store.json`
i `data/google-play.json`, tekst zaakceptowany 19.12.2026. W App Store wysłany po polsku: notatki
1.1.13, pod nimi „Także w tej wersji (z 1.1.12):” i tekst 1.1.12 (926 znaków), bo na iPhonie 1.1.13
zastępuje niewydane 1.1.11 i 1.1.12; en-GB w `data/app-store.json` to tekst en-GB 1.1.13 z Google
Play.

**Stan 2026-12-16:** App Store — wersja 1.1.9 wydana 16.12.2026 o ok. 11:09 czasu polskiego
(2026-12-16T10:09:27Z), dostępna we wszystkich 27 państwach UE i tylko w nich, ocena 4+
(<https://apps.apple.com/pl/app/alarm-soia/id6805916290>). Google Play — wersja 1.1.9
(versionCode 16) w produkcji od 15 grudnia 2026 r.; od 16 grudnia 2026 r. dostępna we wszystkich
27 państwach UE (<https://play.google.com/store/apps/details?id=info.soia.alarm>) — rozszerzenie
z Polski na pozostałe 26 państw UE Google zatwierdził i opublikował 16.12.2026 (ścieżka produkcyjna:
27 krajów/regionów, każdy „Objęty kierowaniem”); `availableIn` w
`data/google-play-declarations.json` = 27 kodów UE. Wcześniej, od 2026-12-15, wersja 1.1.8 była
w obu sklepach tylko w Polsce, a 1.1.9 w Google Play do 16.12.2026 również tylko w Polsce. Opisy wycofania
z 2026-09-25 niżej są historyczne.

**Po publikacji 1.1.13 (do wpisania w konsolach, nie w trakcie recenzji):** Google Play — pełny
opis pl-PL i en-GB z `data/google-play.json` (pasek TEST, współrzędne z adresatem KG PSP, zdanie
o lokalizacji dokładnej albo przybliżonej); wysłać dopiero po zakończeniu sprawdzania 1.1.13, bo
dosłanie zmiany restartuje recenzję. App Store — opis pl-PL i en-GB z `data/app-store.json`
(pasek TEST) i informacje dla recenzenta (`reviewNotes`, pkt 7) wpisuje się razem z następną
wersją, bo opis wersji opublikowanej nie jest edytowalny. Kategorie App Privacy i Data safety bez
zmian. Play Console: formularz uprawnień do lokalizacji nie jest potrzebny (brak lokalizacji w tle).

Adresy publiczne (strona na GitHub Pages, zweryfikowane 2026-09-16):

| Pole | Wartość |
|---|---|
| Polityka prywatności | `https://kgpsp.github.io/alarm-soia-public/polityka-prywatnosci` |
| Pomoc / wsparcie | `https://kgpsp.github.io/alarm-soia-public/pomoc` |
| Strona produktu / marketing | `https://kgpsp.github.io/alarm-soia-public/` |
| E-mail wsparcia | `pomoc@kg.straz.gov.pl` |
| E-mail IOD (tylko polityka) | `iod@kg.straz.gov.pl` |

## A. Google Play Console (`data/google-play.json`, `data/google-play-declarations.json`)

**Stan 2026-09-22 (rano):** wszystko poniżej WPISANE i **10 zmian wysłanych do sprawdzenia**
(wersja produkcyjna 5 (1.0.5) z pełnym wdrożeniem, 27 państw UE, wpis pl-PL z ikoną, grafiką
promocyjną i 5 zrzutami, kategoria Narzędzia, dane kontaktowe z telefonem, polityka, dane
logowania, reklamy, IARC, odbiorcy 18+, aplikacja instytucji państwowej, finanse, zdrowie,
Bezpieczeństwo danych, identyfikator reklamowy). Weryfikacja Google: zwykle do 7 dni.
**2026-09-25 ~10:20: DOSTĘPNOŚĆ APLIKACJI = „WYCOFANE”** (Testuj i publikuj → Ustawienia
zaawansowane → Dostępność aplikacji → Wycofane → Cofnij publikację; „Zmiana została zapisana”, bez
recenzji) — na polecenie właściciela produktu. Przegląd 10 zmian biegnie dalej, ale po zatwierdzeniu
aplikacja nie będzie widoczna; testerzy wewnętrzni zachowują dostęp. Powrót: ta sama strona →
„Opublikowane”.
**2026-09-22, ciąg dalszy:** tłumaczenie **en-GB wpisu zapisane w konsoli** (nazwa, krótki
i pełny opis z `data/google-play.json`; grafiki wspólne z pl-PL) — czeka jako **1 zmiana
niewysłana**. Konsola ostrzega, że wysłanie jej w trakcie trwającego sprawdzania **anuluje bieżącą
recenzję i zaczyna ją od nowa** — dlatego en-GB wysłać dopiero po zakończeniu sprawdzania
10 zmian. Nie wgrano zrzutów tabletów (konsola oznacza je gwiazdką, ale zapis i wysyłka
przeszły bez nich). **Weryfikacja dewelopera** (baner konta, termin Google 30.09.2026):
spełniona — pakiet `info.soia.alarm` „Zarejestrowano”, tożsamość organizacji potwierdzona.
Otwarte: pismo „Government apps” — projekt PL+EN gotowy poza repozytorium (zawiera dane
kontaktowe BIL, których walidator strony nie dopuszcza), do podpisu i wysłania przez
Play Console → Pomoc.

Wpis aplikacji ALARM.SOIA już istnieje (ścieżka wewnętrzna od 1.0.3). Kolejność jak w konsoli.

1. **Wpis w sklepie → Główny wpis** (język domyślny pl-PL, tłumaczenie en-GB): nazwa `appName`,
   krótki opis `shortDescription` (≤80 znaków), pełny opis `fullDescription` (≤4000). Grafiki:
   ikona `site/assets/google-play/icon-512.png` (512×512, 32-bit z alfą), grafika promocyjna
   `site/assets/google-play/feature-graphic.png` (1024×500 — **zaznaczyć etykietę treści AI**,
   tło powstało z generatora), zrzuty telefonu `site/assets/google-play/phone/01–05.png`
   (1080×1920). Zrzuty tabletów: pomijamy (README poz. 7).
2. **Ustawienia sklepu**: kategoria „Narzędzia” (`category: TOOLS`), tagi z listy konsoli
   (`tags.note`), dane kontaktowe: e-mail wsparcia, strona produktu, publiczny numer
   telefonu +48 47 722 31 12 (`developerProfile.phone`, rozstrzygnięte 2026-09-21; pole wymagane
   i widoczne publicznie dla konta organizacji).
3. **Polityka → Zawartość aplikacji**, po kolei:
   - *Polityka prywatności*: adres z tabeli wyżej.
   - *Reklamy*: nie (`ads: false`).
   - *Dostęp do aplikacji*: wszystkie funkcje dostępne bez logowania (`appAccess`).
   - *Ocena treści (IARC)*: kwestionariusz kategorii „Narzędzia / inne”; wszystkie pytania „nie”
     (`contentRating.questionnaire`); pytanie o nieograniczony internet — linki otwierają się
     w przeglądarce systemowej, zaznaczyć zgodnie z tym; oczekiwany wynik PEGI 3.
   - *Docelowi odbiorcy i treści*: 13–15, 16–17 i 18+ (`targetAudience`; od 2026-12-16, wcześniej
     wyłącznie 18+; zmiana wysłana do sprawdzenia przez Google 2026-12-16). Bez grup poniżej 13 lat —
     aplikacja nie jest skierowana do dzieci i nie wchodzi do programu „Rodzina”; Play zastrzega, że
     w części krajów osoby 13–15 mogą być uznane za dzieci (wtedy obowiązują zasady dla aplikacji
     rodzinnych: brak reklam, odpowiednie treści, SDK zgodne z COPPA/RODO). Bez ograniczania dostępu
     nieletnim (`restrictMinorAccess: false`).
   - *Aplikacja informacyjna*: nie. *Aplikacja związana z COVID-19*: nie. *Funkcje finansowe*:
     nie. *Aplikacje zdrowotne*: nie. *Identyfikator reklamowy*: nie.
   - *Aplikacje rządowe*: tak (`governmentApp: true`) — **DECYZJA: pismo KG PSP** na papierze
     firmowym z danymi kontaktowymi do weryfikacji (`governmentAppProof`).
   - *Bezpieczeństwo danych* (`dataSafety`): zbiera dane: tak; udostępnia: nie; szyfrowanie
     w tranzycie: tak; mechanizm żądania usunięcia: tak — opisać „wniosek do IOD
     (iod@kg.straz.gov.pl)”; typy: **Identyfikatory urządzenia lub inne** (token push FCM;
     wymagane, nieudostępniane, cel: funkcje aplikacji) oraz **Aktywność w aplikacji → Inne
     działania** (kody TERYT obszarów i priorytety; jak wyżej) oraz **Lokalizacja → Przybliżona
     lokalizacja** — **opcjonalnie**, nieudostępniana, cel: funkcje aplikacji (od 1.1.7 kod powiatu
     z funkcji „Tu, gdzie jesteś”, powiązany z tokenem urządzenia; ADR-0037, decyzja M5; stan
     publicznej sekcji potwierdzony 2026-12-15; od 1.1.13 bez zmian mimo lokalizacji dokładnej na
     telefonie — decyzja właściciela produktu z 2026-12-19). Wszystkie pozostałe typy: nie zbierane
     (`notCollected`). Niezależny audyt bezpieczeństwa: nie.
4. **Kraje**: 27 państw UE z `countries` (stan 2026-12-16: produkcja 1.1.9 we wszystkich 27 państwach UE;
   rozszerzenie z Polski zatwierdzone i opublikowane przez Google 2026-12-16). **Cena**: bezpłatna.
5. **Informacje o wydaniu** (przy każdej wersji): `releaseNotes` pl-PL i en-GB.
6. **Uprawnienia wrażliwe**: brak formularzy (`sensitivePermissionDeclarations`) — manifest 1.1.13
   (AAB versionCode 20, odczyt 2026-12-19) ma `ACCESS_COARSE_LOCATION` i — od 1.1.13 —
   `ACCESS_FINE_LOCATION`, oba tylko na pierwszym planie, bez
   `ACCESS_BACKGROUND_LOCATION`, `AD_ID`, `USE_FULL_SCREEN_INTENT`, `SCHEDULE_EXACT_ALARM`,
   `FOREGROUND_SERVICE` i `MANAGE_EXTERNAL_STORAGE`. `permissionsInManifest` to rzeczywista lista
   z artefaktu produkcyjnego 1.1.8 (`dumpsys package`, 2026-12-15), dla 1.1.13 z manifestu AAB
   (względem 1.1.12 dochodzi tylko `ACCESS_FINE_LOCATION`); część uprawnień (np. pamięć,
   biometria, `SYSTEM_ALERT_WINDOW`) wnoszą biblioteki. Przed każdą wysyłką porównać listę
   z nowym artefaktem.

## B. App Store Connect (`data/app-store.json`, `data/app-store-declarations.json`)

1. **Informacje o aplikacji**: nazwa `name`, podtytuł `subtitle` (≤30 znaków, pl-PL i en-GB),
   kategoria główna „Narzędzia” (`UTILITIES`), dodatkowa „Pogoda” (`WEATHER`), adres polityki
   prywatności z tabeli wyżej. **DECYZJA: prawa do treści** (`contentRights`) — poradnik PDF
   MSWiA/MON/RCB dystrybuowany w aplikacji; oświadczenie o prawach osób trzecich dopiero po
   potwierdzeniu prawa do dystrybucji.
2. **Ocena wieku** (`ageRating.questionnaire`): wszystkie odpowiedzi „Brak/Nie”, także
   „Informacje medyczne lub o leczeniu” — `None` (rozstrzygnięte 2026-09-21); wynik 4+.
3. **Prywatność aplikacji** (`appPrivacy`): zbiera dane: tak. *Identyfikatory → Identyfikator
   urządzenia* — cel „Funkcje aplikacji”, powiązane z użytkownikiem: tak (wariant „nie” wymaga
   opinii IOD), śledzenie: nie. *Inne dane → Inne typy danych* — jak wyżej (kody TERYT,
   priorytety, platforma, wersja). *Lokalizacja → Lokalizacja przybliżona* — cel „Funkcje
   aplikacji”, powiązane z użytkownikiem: tak, śledzenie: nie (kod powiatu z „Tu, gdzie jesteś”,
   uprawnienie `NSLocationWhenInUseUsageDescription`; ADR-0037, decyzja M5; stan publicznej etykiety
   potwierdzony 2026-12-15; od 1.1.13 bez zmian — decyzja właściciela produktu z 2026-12-19).
   Nie zbierane: dane o użyciu, diagnostyka, dane kontaktowe, treści
   użytkownika. Śledzenie: nie.
4. **Ceny i dostępność**: bezpłatna, 27 państw UE z `countries`, wydanie ręczne
   (`releaseType: MANUAL`), bez wydania etapowego.
5. **Zgodność z DSA (Digital Services Act)**: zadeklarować **non-trader** (`dsa.traderStatus:
   NON_TRADER`, rozstrzygnięte 2026-09-21) — bez tej deklaracji Apple nie dystrybuuje aplikacji
   w UE; przy non-trader dane kontaktowe nie są pokazywane na stronie produktu.
6. **Wersja → Informacje o wersji** (pl-PL i en-GB): tekst promocyjny `promotionalText` (≤170),
   opis `description` (≤4000), słowa kluczowe `keywords` (≤100 bajtów), adres wsparcia
   i marketingu z tabeli wyżej, informacje o wydaniu `releaseNotes`, copyright `copyright`.
   Zrzuty iPhone 6,9" `site/assets/app-store/iphone-6.9/01–06.png` (1320×2868); slot 6,5"
   nie przyjmuje tego wymiaru — dla niego gotowy zestaw `site/assets/app-store/iphone-6.5/01–06.png`
   (1284×2778, ta sama kompozycja). Tylko iPhone (`deviceFamilies`). Stan konsoli 2026-09-21
   wieczorem: **strona wersji gotowa** — wersja 1.0.5, build 11, sześć zrzutów 6,5" bez paska
   w kolejności 01→06, dane kontaktowe do recenzji wpisane, wydanie ręczne. 2026-09-22 rano:
   **Informacje o aplikacji zapisane** (podtytuł „Oficjalne ostrzeżenia KG PSP”, kategorie
   Utilities + Weather) i **ocena wieku zapisana** (wszystkie odpowiedzi None/No, wynik 4+,
   172 kraje). 2026-09-22 rano, ciąg dalszy: **prywatność aplikacji opublikowana** (Device ID
   i Other Data: App Functionality, powiązane z użytkownikiem, bez śledzenia), **ceny i dostępność
   zapisane** (kraj bazowy Polska, 0 zł, dokładnie 27 państw UE dostępnych / 148 niedostępnych;
   dystrybucja na Macach Apple Silicon i Apple Vision Pro wyłączona — aplikacja tylko na iPhone).
   DSA: konto miało już deklarację **non-trader** (Active od 10.09.2026) — bez zmian. Content
   Rights: „zawiera treści osób trzecich, mam prawa” (decyzja 2026-09-22). **2026-09-22 07:13
   (czas lokalny konsoli): wersja 1.0.5 WYSŁANA DO RECENZJI — „Waiting for Review”**, wydanie
   ręczne po zatwierdzeniu. **2026-09-23 ~15:15: zatwierdzona („Pending Developer Release”,
   recenzja ~31 h) i WYDANA na polecenie właściciela produktu — „Ready for Distribution”**,
   27 państw UE; strona produktu `https://apps.apple.com/pl/app/alarm-soia/id6805916290` (żywa od ~16:45).
   **2026-09-25 ~10:30: WYCOFANA ZE SPRZEDAŻY na polecenie właściciela produktu** — Pricing and
   Availability → Manage Availability → Select None → Confirm; „Availability (0 Countries or Regions)”,
   27 krajów „Processing to Not Available” (do 24 h). Odwracalne tą samą ścieżką (Select All → 27 UE).
7. **Informacje do recenzji** (`reviewNotes`): logowanie niewymagane; ścieżka testu przez kreator
   pierwszego uruchomienia; okno czasowe na ostrzeżenie testowe ĆWICZENIE dla wskazanego powiatu
   albo nagranie przepływu; Critical Alerts (entitlement zatwierdzony, wniosek `MPJHKAS7D9`) tylko
   dla P1; kamera tylko latarka. Dane osoby kontaktowej wpisać w konsoli, nie w repozytorium.
8. **Zgodność eksportowa**: aplikacja nie używa niestandardowego szyfrowania
   (`usesNonExemptEncryption: false`).

## C. Co blokuje wysyłkę do recenzji

| # | Decyzja | Gdzie | Pole w `data/` |
|---|---|---|---|
| 1 | ~~Status tradera DSA~~ — **rozstrzygnięte 2026-09-21: non-trader** | App Store Connect | `dsa.traderStatus: NON_TRADER` |
| 2 | ~~Ocena wieku~~ — **rozstrzygnięte 2026-09-21: `None`, wynik 4+** | App Store Connect | `ageRating.questionnaire.medicalOrTreatmentInformation: None` |
| 3 | ~~Publiczny telefon KG PSP~~ — **rozstrzygnięte 2026-09-21: +48 47 722 31 12** | Play Console | `developerProfile.phone` |
| 4 | ~~Akceptacja polityki prywatności przez IOD~~ — **rozstrzygnięte 2026-09-21** (obowiązuje od 21.09.2026, art. 6 ust. 1 lit. e RODO, standardowe klauzule umowne) | strona + obie konsole | polityka na stronie; `status` w `data/` zmienia się przy wysyłce |
| 5 | Pismo „Government apps” (równolegle) | Play Console | `governmentAppProof` |
| 6 | ~~Prawa do poradnika PDF~~ — **rozstrzygnięte 2026-09-22: treści osób trzecich z prawami** | App Store Connect | `contentRights.status` |
| 7 | ~~Lokalizacja w App Privacy / Data safety~~ — **rozstrzygnięte (ADR-0037, M5): przybliżona lokalizacja zbierana opcjonalnie; etykiety sklepów potwierdzone 2026-12-15; 2026-12-19: bez zmian także dla 1.1.13 (lokalizacja dokładna na telefonie, do KG PSP tylko kod powiatu)** | obie konsole | `appPrivacy` / `dataSafety.collected` |
| 8 | Polityka prywatności dla 1.1.8 (serwer `alarm.gov.pl`, lokalizacja, usuwanie z aplikacji, data obowiązywania) i 1.1.9 (pierwsza rejestracja po włączeniu powiadomień w aplikacji, od 16.12.2026) | strona | `site/polityka-prywatnosci.html` |

Po rozstrzygnięciu: wpisać wartości do `data/`, zmienić `status` na zatwierdzony, `npm test`,
commit — dopiero potem przepisać do konsol.
