# FlyQ — acoperirea funcțiilor în videoclip

Sursa adevărului: `AirportApp/src/i18n/ro.ts` + ecranele din `src/screens/`, verificate pe emulatorul `Pixel_8_API_35` (31.10.2026). Film: **120,0 s** + 2 s end card. Timpii sunt în film (`m:ss`).

**Sursă:** `C` = captură reală (`assets/web/<nume>.jpg`) · `R` = înregistrare reală · `S` = reconstruit fidel după cod / texte reale · `Î` = marcat „în curând” (nu există în aplicație).
**Stare:** toate rândurile sunt **în video** (randat și verificat pe cadre-cheie).

## Ce am verificat în cod și pe emulator

| Găsit | Concluzie pentru video |
|---|---|
| `map.filter.*`, `map.recenter`, `map.tilt` există doar în `ro.ts`, în niciun ecran | filtre, centrare, 2.5D = **ștampilă „în curând”** |
| Harta interioară = `MapPlaceholder` | planul terminalului e schițat și marcat „în curând”; ruta A\*, instrucțiunile, foaia de jos, etajul, devierea sunt **reale** |
| Camera la scanare e simulată și scanarea se termină în < 1 s | stările scanării sunt refăcute după `ScanScreen.tsx` + caption „cameră simulată în versiunea demo” |
| **Bug:** după „Șterge toate datele locale”, `JourneyScreen` intră în buclă („Maximum update depth exceeded”) și rămâne alb până la repornire | starea „Niciun zbor activ” **nu se poate filma**; în video apare ecranul real de după, „Adaugă biletul tău” (0:10) |
| Pe sol, întrebările rapide ale lui Flo sunt altele decât în zbor | turbulența a fost întrebată prin câmpul de text (fără diacritice, prin adb); bula utilizatorului e suprapusă cu textul identic al întrebării rapide „Ce înseamnă turbulența?” |
| „Zbori deasupra” arată Viena la momentul capturii | în video: Viena (nu Alpii, cum scria storyboard-ul) |
| Teste: 35 de cazuri în fișiere (raportul spunea 53) | în video: „teste automate”, fără număr |

## Inventar (32 de grupuri)

| # | Funcție | Capitol | Sursă | Timp | Text pe ecran |
|---|---|---|---|---|---|
| 1 | Animația de pornire | 0 | S (geometria `FlyQLogoAnimated.tsx`, fazele `FlyQSplashIntro.tsx`) + C `splash-real` în grila 7 | 0:03–0:06 | „Aeroportul Internațional Craiova”, „animația de pornire” |
| 2 | Loader-ul FlyQ | 0, 1 | S (după `FlyQLoader.tsx`) + C `loader-b` | 0:06–0:08, 0:20 | 3 mesaje reale + „loader-ul FlyQ” |
| 3 | Adaugă biletul tău: 3 căi, Demo, limba, „Biletul rămâne pe telefon.” | 1 | C `add` | 0:10–0:12 | „Trei căi.”, Scanează / Lipește codul / Bilet demo / RO / EN |
| 4 | Scanare: cadru, PDF417 · Aztec · QR, lanternă, linia, „Cod găsit” | 1 | C `scan` + S | 0:12–0:15 | „Scanezi.”, „lanternă”, „Cod găsit” |
| 5 | Lipește BCBP: contor, validare, eroare, „Ce am citit”, IATA 792 | 1 | C `paste-empty`, `paste-err`, `paste-ok` | 0:15–0:20 | „validare pe loc”, „Cod valid”, cele 7 câmpuri |
| 6 | Verificarea cu loader | 1 | C `loader-b` + loader animat | 0:20–0:22 | „verificăm biletul” |
| 7 | Boarding pass (Wallet): companie, aeronavă, rută, poartă/îmbarcare/loc, pasager/grupă/PNR, perforație, cod de bare, „Bilet adăugat”, „Începe călătoria” | 1 | S (schița) → C `pass-added` | 0:22–0:26 | „Biletul tău.”, „ca în Wallet”, „cod de bare BCBP” |
| 8 | Pastila de sus (+ estompare la derulare) | 1, 7 | C `journey-top-fresh` | 0:26–0:28, 1:50 | „Mereu sus.”, „pastila de sus” |
| 9 | Până la îmbarcare, „Poarta se închide la 10:20”, sub-placa; „Grăbește-te”, „Poarta s-a închis” | 2 | C `journey-top`, `journey-hurry`, `journey-closed` | 0:28–0:31, 0:41, 0:44 | „Cât mai ai.”, „Te grăbește.”, „Poarta s-a închis.” |
| 10 | Cronologia pașilor (Sărit, Acum · ~10 min, inel, linie punctată) | 2 | C + S (schița oglindă, inelul) | 0:31–0:36 | „Fiecare pas.” + cei 6 pași |
| 11 | Pregătește (listele contextuale) | 2 | C zoom + S iconițe | 0:36–0:39 | „Pregătește.”, 6 iconițe, „lista se schimbă la fiecare pas” |
| 12 | Arată pe hartă, Gata am trecut, Ești la poartă, Ia pașii de la capăt | 2 | C `map-route`, `journey-step2`, `journey-done` | 0:39–0:44 | „Bifezi.”, „Zbor plăcut.” |
| 12b | Starea goală „Niciun zbor activ” | — | — | — | **nu apare**: bug la ștergerea datelor (vezi sus); în locul ei, ecranul real „Adaugă biletul tău” |
| 13a | Ruta A\*, instrucțiuni, foaia de jos, etaj, deviere + recalculare, lift | 3 | C `map-route`, `map-arrived` + S (traseul pe planul schițat, texte reale) | 0:46–0:53 | „Pas cu pas.”, „Recalculează.”, instrucțiunile |
| 13b | Harta desenată, filtre, centrare, 2.5D | 3 | **Î** | 0:53–0:56 | ștampila „în curând” |
| 14 | Zbor pe sol + „Traseu descărcat · offline” | 4 | C `flight-ground` | 0:56–0:59 | „Descărcat.” |
| 15 | „Sunt în avion” → cer saturat | 4 | C `flight-inair-a` + S cerul | 1:01–1:02 | „Sunt în avion.” |
| 16 | Globul 3D offline | 4 | R `globe-live` (cadre reale, 15 fps amestecate) | 1:02–1:07 | „Offline.”, arc de cerc mare, ore pe pastile, relief, nume în română |
| 17 | Telemetrie + progres zbor | 4 | C `flight-top-gps` + S contoare | 1:07–1:12 | „Totul în telefon.”, 11 294 m · 851 km/h · 2 h 12 min · 1 371 km |
| 18 | GPS vs estimare (+ comutatorul demo în grila 7) | 4, 7 | C `flight-inair-a`, `flight-top-gps`, `flight-bottom-est` | 1:12–1:15, 1:52 | „GPS sau orar.”, „zonă estimată”, „Sursă: GPS · ±15 m” |
| 19 | Zbori deasupra | 4 | C `flight-top-gps` zoom | 1:15–1:17 | „Zbori deasupra.”, Viena |
| 20 | Aterizarea | 4 | C `landing` | 1:17–1:22 | „Ai aterizat.”, ora locală, control, mod avion, DART, „Zbor nou” |
| 21 | Flo: avatar, Offline · pe telefon, limba, context | 5 | C `flo-top` | 1:22–1:24 | „Flo.” |
| 22 | Întrebări rapide, conversație, scriere, disclaimer, RO/EN | 5 | C `flo-chips-2`, `flo-typing`, `flo-answer-phone`, `flo2-turb`, `flo-en` | 1:24–1:34 | „Întreabă.”, „răspuns generat local”, „RO ⇄ EN.” |
| 23 | Profil, limbă, bilete salvate | 6 | C `profile-top` | 1:34–1:36 | „Al tău.” |
| 24 | La aterizare: ora locală, reminder mod avion | 6, 7 | C `profile-mid` | 1:36–1:37, 1:50 | „la aterizare: ora locală, reminder mod avion” |
| 25 | Accesibilitate: Reduce transparența (înainte/după), rute fără scări | 6, 3, 7 | C `journey-top-fresh` / `journey-opaque`, `profile-a11y-on` | 1:37–1:40 | „Accesibil.”, „sticlă” / „opac” |
| 26 | Zona demo: ceas simulat, reia pornirea, ștergere cu dialog, versiune | 6 | C `profile-demo`, `profile-clear-dialog` | 1:40–1:46 | „Demo.”, „Tu controlezi.”, v0.1 · Craiova Hackathon V2.0 |
| 27 | Offline-first | 4 | S (semnalul cade) + R glob | 0:59–1:07 | „Fără semnal. FlyQ nu.” |
| 28 | Responsive: îngust / telefon / tabletă | 7 | C `resp-narrow`, `resp-phone`, `resp-tablet` (densitate / mărime schimbate temporar pe emulator) | 1:46–1:49 | „Pe orice ecran.” |
| 29 | Liquid Glass (sticlă, cer, bara plutitoare, spring) | 7 + peste tot | C macro + S reflex | 1:49–1:50 | „Liquid Glass.” |
| 30 | Confidențialitate | 1, 6, 7 | C `add`, `profile-top`, `pass-added` (PNR mascat) | 0:12, 1:34, 1:52 | „rămâne doar pe telefon”, „datele rămân pe telefon” |
| 31 | Două limbi, live | 5, 7 | C `flo-en`, `journey-en` | 1:31, 1:48 | „RO ⇄ EN” |
| 32 | Calitate inginerească | 7 | S insigne | 1:54–1:56 | React Native 0.88 · New Architecture · Hermes · Reanimated 4 · TypeScript · glob MapLibre offline · teste automate |

## Lightning round (1:50–1:54)

| Grila | Microfuncții (captură reală, mărită) |
|---|---|
| A (1:50,5) | lanternă · contor 60 / 60 · schimbă limba · pastila se estompează · reminder mod avion · rute fără scări (lift) |
| B (1:52,5) | demo: GPS / estimare · reia animația de pornire · animația de pornire · biletul rămâne pe telefon · bilete salvate · PNR mascat |

## Nu există și NU apar

Verificarea bagajului · mesaj WhatsApp către părinți · dark mode · iOS / iPhone.

## Observații pentru echipă (găsite la filmare, aplicația n-a fost modificată)

1. Bucla din `JourneyScreen` după ștergerea datelor (ecran alb până la repornire).
2. În engleză, aterizarea scrie „You landed in Londra Luton” (numele orașului rămâne în română).
3. Pe telefon îngust (clasa compact), pastila de sus trunchiază zborul la „W6 …”.
