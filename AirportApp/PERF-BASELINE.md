# PERF-BASELINE — FlyQ (AirportApp)

Măsurători de bază, înainte de orice optimizare. Rulează din `AirportApp/`:

```bash
node scripts/perf/measure.js all        # sau: startup | scroll | tabs | globe | memory | idle | size
node scripts/perf/report.js             # tabel Markdown din scripts/perf/last-run.json
node scripts/perf/report.js baseline.json last-run.json   # înainte → după
```

Cifrele brute sunt în [`scripts/perf/baseline.json`](scripts/perf/baseline.json).

**Cum s-a măsurat.** Emulator `sdk_gphone64_x86_64` (Pixel 8, API 35), grafică software, deci **cifrele absolute sunt mai proaste decât pe un telefon real**; contează comparația înainte/după. Build **debug** cu Metro (release nu e încă făcut, vezi Faza 3). Nu era conectat niciun telefon real. Datele de derulare variază cu câțiva ms de la o rulare la alta (Călătorie a ieșit 18 ms într-o măsurătoare anterioară și 32 ms aici), deci un câștig sub ~15 % nu se poate revendica din cifrele de pe emulator.

## Pornire la rece (`am start -W`)

| mediană TotalTime | rulări |
|---|---|
| **2519 ms** | 2857, 2486, 2486, 2519, 2570 |

Atenție: în debug, `TotalTime` ajunge până la prima fereastră (splash), nu până la primul ecran util; JS-ul se încarcă după. Valoarea comparabilă pentru „ecran util” se măsoară în Faza 3, pe release.

## Derulare (3× sus/jos, `dumpsys gfxinfo`)

| ecran | cadre | janky % | p50 | p90 | p95 | p99 |
|---|---|---|---|---|---|---|
| Călătorie | 513 | 5,85 | 32 ms | 46 ms | 48 ms | 81 ms |
| Profil | 257 | 5,06 | 32 ms | 34 ms | 34 ms | 48 ms |
| Asistent | 1 | – | – | – | – | – |
| Hartă (placeholder) | 509 | 4,32 | 26 ms | 32 ms | 34 ms | 44 ms |
| Zbor (la sol, cu glob) | 254 | 7,87 | 34 ms | 44 ms | 48 ms | 53 ms |
| **Zbor (în avion, cu glob)** | 232 | **29,31** | **42 ms** | **65 ms** | **73 ms** | **85 ms** |

Asistent nu are ce derula (chat gol), deci nu se poate măsura așa; se măsoară cu o conversație lungă în Faza 1.

## Tranziții între tab-uri (2 s după atingere)

| către | cadre | janky % | p50 | p90 | p99 |
|---|---|---|---|---|---|
| Zbor (prima vizită, montează globul) | 72 | 26,39 | 34 ms | 48 ms | **300 ms** |
| Hartă | 45 | 22,22 | 28 ms | 65 ms | **250 ms** |
| Asistent | 4 | – | 350 ms | – | 350 ms |
| Profil | 4 | – | 250 ms | – | 250 ms |
| Călătorie | 99 | 10,1 | 28 ms | 32 ms | 150 ms |

Primele vizite pe Zbor și Hartă au câte un cadru de 250–300 ms (montarea ecranului, lazy). Asistent și Profil: 4 cadre în 2 s, dar cu 250–350 ms fiecare, adică ecranul apare cu o pauză vizibilă.

## Idle (cadre desenate în 8 s, fără nicio mișcare)

| ecran | cadre |
|---|---|
| **Călătorie** | **481** (≈ 60 fps constant) |
| Zbor | 0 |
| **Hartă** | **464** (≈ 58 fps constant) |
| Asistent | 0 |
| Profil | 0 |

Pe Călătorie și Hartă există o animație infinită care ține ecranul la 60 fps chiar când nu se întâmplă nimic (inelul pulsant al pasului curent, respectiv loader-ul/placeholder-ul hărții). Zbor, Asistent și Profil: 0 cadre, deci globul și rezerva nu desenează degeaba. Ecranele nefocalizate nu desenează (verificat: cât ești pe Zbor, Călătorie nu consumă cadre).

## Globul (de la montarea componentei la „ready”)

Mediană: **3186 ms** (3673, 3182, 3186).

Marcaje din pagină (ms): start ≈ 400–580 (creare WebView + pagină), lib ≈ 570–700, stil ≈ 830–980, **surse geojson ≈ 1,2–1,6 s, relief ≈ 1,7–2,4 s, etichete ≈ 2,3–2,9 s, tile-uri vectoriale ≈ 2,7–3,1 s**, load ≈ 2,7–3,2 s. Cea mai mare parte e primul randat cu tile-uri și litere (~2 s după stil).

## Memorie (după ~1 min de navigare / după intrarea în Zbor)

| | PSS total | Native heap | Java heap |
|---|---|---|---|
| după navigare | 567 MB | 378 MB | 23 MB |
| în Zbor (glob) | 647 MB | 416 MB | 25 MB |

Globul adaugă ~80 MB PSS. `Graphics` raportează 0 pe emulator (nu e relevant). PSS-ul de 567 MB înainte de glob e mare pentru o aplicație de acest fel (de investigat: GSAP, SVG-uri, fonturi, debug).

## Mărimi

| | |
|---|---|
| APK debug | 74,96 MB (4 ABI) |
| `assets/flightmap` | 5,16 MB |
| APK release | nemăsurat încă (Faza 3) |

## Inventar de cod (relevant pentru plan)

- `boxShadow`: 26 de utilizări în 16 fișiere.
- `react-native-svg`: 10 fișiere; **fiecare `Glass` are un SVG propriu pentru reflex**, iar fiecare ecran are propriul `GlassBackground` (SVG cu 4 gradienți + 10 elipse).
- Animații `withRepeat`/infinite: `StepItem` (pasul curent), `Skeleton`, `ChatBubble` (cursor), `FlightRouteMap` (rezervă), `ScanScreen`, loader GSAP.
- Fără `FlatList`/`FlashList`: Asistent și Journey folosesc `ScrollView`.
- `useNow` (15 s) în Journey și Asistent: un `setInterval` per componentă.
- `FlightScreen` apelează `useFlightMode()` **fără selector**: se re-randează la fiecare tick al tracker-ului (500 ms), cu tot ce conține.

## Observații

1. **Zbor în avion e cel mai slab ecran** (29 % cadre întârziate, p50 42 ms): tracker la 2 Hz + re-randarea întregului ecran + actualizări către globul din WebView.
2. **Călătorie și Hartă țin 60 fps în idle** din cauza animațiilor infinite (baterie și căldură pe telefon).
3. **Primele vizite pe Zbor/Hartă** au un cadru de 250–300 ms (montare lazy).
4. Memoria de bază e mare (≈ 570 MB PSS pe emulator debug).
5. Cifrele de derulare sunt zgomotoase (±40 % între rulări), deci pentru verdict final se repetă de 3× și se ia mediana.

## Plan ordonat (impact × efort, risc)

| # | Pas | Ce schimbă | Fișiere | Măsurare | Risc |
|---|---|---|---|---|---|
| 1 | **Zbor în avion: izolare re-randări** | selectori Zustand înguste, poziția în store la max 1 Hz, `FlightScreen` împărțit în subcomponente `memo`, progres animat cu `withTiming` | `FlightScreen.tsx`, `store/flightMode.ts`, `StatTile.tsx` | janky % și p90 Zbor în avion; numărul de re-randări/tick | mic |
| 2 | **`Glass` fără SVG** | reflexul de sus cu gradient nativ sau cu `View` simplu, în loc de un `Svg` per card | `Glass.tsx` | janky % pe Călătorie/Zbor; nr. de noduri SVG | mic–mediu (aspect: A/B cu capturi) |
| 3 | **Fundal „cer” o singură dată** | un singur `GlassBackground` la rădăcină (sau imagine pre-randată), nu unul per ecran | `GlassBackground.tsx`, `Layout.tsx`, `App.tsx` | cadre la derulare, memorie | mediu |
| 4 | **Idle la 0 cadre** | pulsul din `StepItem` și placeholder-ul hărții doar cât ecranul e focalizat, mai ieftine; opriți când nu sunt vizibile | `StepItem.tsx`, `MapPlaceholder` (doar măsurat, e al colegului) | cadre idle în 8 s | mic |
| 5 | **Buget de umbre** | umbre mai simple pe cardurile din liste; adânci doar pe elementele care plutesc | `Glass.tsx`, ecrane | janky % | mic (A/B vizual) |
| 6 | **Ceas partajat + ecrane înghețate** | un singur `useNow`, `freezeOnBlur` pe tab-uri | `lib/useNow.ts`, `App.tsx` | re-randări pe ecrane nefocalizate | mic |
| 7 | **Liste** | `FlatList` pentru chat și cronologie | `AssistantScreen.tsx` (atenție: fișier al colegului, doar dacă se poate fără restructurare), `JourneyScreen.tsx` | derulare cu 200 de mesaje | mediu |
| 8 | **Pornire și build release** | `inlineRequires`, lazy pe ecranele grele, R8/minify, un singur ABI | `metro.config.js`, `gradle.properties`, `App.tsx` | `am start -W` pe release, mărime APK | mediu |
| 9 | **Globul: poster instant + mai puțină muncă** | imagine statică sub loader, cross-fade; stil/relief mai ușoare | `FlightGlobeMap.tsx`, `assets/flightmap` | timp până la prima imagine, timp până la glob live | mediu |
| 10 | **Micro-interacțiuni** | `PressableScale` cu spring, tranziții între tab-uri | `components/press.ts`, `App.tsx` | cadre la apăsare | mic |

Ordinea respectă regulile: Android only, fără dark mode, offline, designul rămâne. Pașii 2, 3 și 5 pot schimba puțin aspectul, deci pentru fiecare fac înainte/după pe capturi.
