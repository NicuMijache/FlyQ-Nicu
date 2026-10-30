# PERF-LOG — FlyQ (AirportApp)

Jurnalul optimizărilor: ce s-a schimbat, cifrele înainte → după (emulator, debug; vezi [PERF-BASELINE.md](PERF-BASELINE.md) pentru metodă), ce a mers și ce nu.

## Pas 1 — Zbor în avion: izolare re-randări

**Ipoteză.** `FlightScreen` apela `useFlightMode()` fără selector, deci se re-randa cu tot conținutul la fiecare poziție nouă a tracker-ului (2×/s), iar fiecare re-randare trimitea și date noi către globul din WebView.

**Ce s-a schimbat**
- `store/flightMode.ts`: poziția intră în store cel mult o dată pe secundă (imediat la prima poziție, la schimbarea sursei GPS/estimare și la aterizare).
- `FlightScreen.tsx`: selectori Zustand înguste; poziția o citesc doar componentele care o folosesc (`Tracker`, `GlobeSection`, `InAirStatus`, `DebugSourceLink`); `FlightProgress` și harta sunt `memo`.
- `FlightProgress`: bara și avionul alunecă lin spre poziția nouă cu `withTiming` pe UI thread (1 s, liniar), fără re-randări React.
- `StatTile`: `memo`, se re-randează doar când se schimbă valoarea afișată.

**Corectură importantă.** Prima versiune a acestui jurnal raporta 29 % → sub 1 % cadre întârziate. **Cifra era greșită**: rularea izolată a scenariului „în avion” nu deschidea mai întâi tab-ul Zbor, deci a măsurat de fapt ecranul Călătorie. Scriptul a fost reparat (`scripts/perf/measure.js` intră acum pe Zbor înainte de comutator) și toate cifrele de mai jos sunt cele corecte.

**Ce s-a schimbat în a doua rundă** (după măsurătoarea corectă, 3 rulări fiecare)
- Bara de progres era animată cu `width`/`left` (layout nou la fiecare cadru, continuu): mutată pe `transform: translateX`.
- Animația liniară de 1 s, repetată la fiecare poziție, ținea ecranul în redesenare permanentă (mediana a urcat la 42–44 ms): acum o alunecare de 250 ms (poziția se mută cu câțiva pixeli pe secundă).
- Experimente respinse: (a) oprirea trimiterii poziției către glob nu a schimbat nimic (22,9 % / 26,4 %), deci actualizările globului nu sunt cauza; (b) scoaterea umbrelor cardurilor nu a ajutat (32–34 %, în zgomot), deci umbrele nu sunt cauza principală; `Glass` a rămas neschimbat.

**Rezultate** (Zbor în avion, 3× derulare sus/jos)

| | cadre | janky % | p50 | p90 | p95 | p99 |
|---|---|---|---|---|---|---|
| înainte (baseline) | 232 | 29,31 | 42 ms | 65 ms | 73 ms | 85 ms |
| după selectori + poziție 1 Hz + memo (3 rulări) | ~400 | 23,6–25,1 | 32–34 ms | 46–48 ms | 48–61 ms | 65–85 ms |
| după și bara pe transform, 250 ms (3 rulări) | ~316 | 14,7–17,0 | 34 ms | 48–53 ms | 61–65 ms | 73–97 ms |

**Concluzie:** cadre întârziate 29 % → ~16 %, p50 42 → 34 ms, p90 65 → ~50 ms. Îmbunătățire reală, dar ecranul în avion rămâne mai greu decât restul (la sol: ~5 %). Cauza rămasă nu e globul, nici umbrele; de investigat cu un profil (Perfetto) pe un telefon real, deoarece pe emulator cu grafică software orice strat translucid mare costă mult.

## Pas 2 — `Glass` și `GradientFill` fără SVG

**Ipoteză.** Fiecare `Glass` (zeci pe ecran) avea un `Svg` propriu doar pentru reflexul de sus, iar `GradientFill` (butoane, bara de progres, cerul de pe glob) era tot SVG și se măsura cu `onLayout` (o re-randare în plus la prima afișare).

**Ce s-a schimbat**
- `Glass.tsx`: reflexul e un `View` cu `backgroundImage: linear-gradient(...)` (stil nativ în RN 0.88), fără `react-native-svg`.
- `GradientFill.tsx`: același lucru, `linear-gradient(to bottom right, ...)` sau `to bottom`; nu mai există `useState`/`onLayout`.
- Aspect: neschimbat în capturi (reflex, butonul „Gata, am trecut”, bara de progres).

**Rezultate** (3× derulare sus/jos)

| ecran | înainte | după (rulări) |
|---|---|---|
| Călătorie, janky % | 5,85 | 1,53 · 3,47 |
| Călătorie, p90 / p99 | 46 / 81 ms | 36 / 48 ms · 38 / 57 ms |
| Zbor la sol, janky % | 7,87 | 4,69 · 5,06 · 7,60 (încă o rulare de 75 % a fost o ieșire din comun a emulatorului, nerepetată în 3 rulări) |
| Zbor la sol, p90 | 44 ms | 36–44 ms |

Călătorie arată o îmbunătățire reală, dar modestă (p90 −20 %, p99 −30 %); Zbor la sol rămâne în zgomotul de măsurare. Câștigul principal e structural: zero `Svg` în carduri, deci mai puține noduri și o re-randare mai puțin la fiecare `GradientFill`.

## Pas 3 — Fundalul „cer” o singură dată

**Ce s-a schimbat.** `SharedBackground` desenează cerul o dată, în spatele celor 5 tab-uri; ecranele din tab-uri nu-și mai desenează `GlassBackground` (doar anunță varianta, `default` sau `sky` în modul avion, cât sunt focalizate). Ecranele din stack-ul de onboarding își desenează fundalul ca înainte.

**Rezultate**

| | înainte | după |
|---|---|---|
| Memorie PSS după navigare | 567 MB | 533 MB (−6 %) |
| Memorie PSS în Zbor (glob) | 647 MB | 571 MB (−12 %) |
| Native heap în Zbor | 416 MB | 342 MB |
| Derulare Călătorie, janky % / p90 | 5,85 % / 46 ms | 2,12 % / 36 ms |
| Derulare Hartă, p50 | 26 ms | 18 ms |
| Derulare Zbor la sol, janky % | 7,87 % | 5,10 % |

Memoria scade cu 34–76 MB. Derularea e mai bună sau neschimbată (în zgomot). Tranzițiile între tab-uri: Asistent 350 → 250 ms, Profil 250 → 150 ms, Hartă p99 250 → 85 ms; la prima intrare în Zbor p99 a ieșit 300 → 450 ms (în zgomotul unui singur cadru de montare a globului). Aspect neschimbat în capturi (modul avion păstrează varianta `sky`, Profilul pe cea normală).

## Pas 4 — Idle la 0 cadre

**Ce s-a schimbat.** `StepItem`/`PulseRing`: inelul pasului curent pulsează două cicluri, apoi stă liniștit și mai pulsează o dată la 20 s (înainte: `withRepeat(..., -1)`, deci o animație continuă). Mișcarea redusă o oprește complet, ca înainte.

**Rezultate** (cadre desenate în 8 s, fără nicio mișcare)

| ecran | înainte | după |
|---|---|---|
| Călătorie | 481 (≈ 60 fps) | **0** |
| Zbor | 0 | 0 |
| Asistent | 0 | 0 |
| Profil | 0 | 0 |
| Hartă | 464 | 466 (neatins) |

**Hartă:** rămâne la ~58 fps în idle. Nu e o animație infinită (în `components/map` nu există `withRepeat`): vine din simularea mock a poziției (`MockIndoorPositionService`, tick la 200 ms) care mută bara de progres și instrucțiunea. Fișierele hărții sunt ale colegului, deci nu le-am atins; când poziția va veni de la harta reală/senzori, comportamentul se schimbă oricum.

## Decizii: ce NU s-a făcut și de ce

- **Pas 5, buget de umbre:** în testul cu `Glass` fără umbră pe ecranul în avion, cifrele n-au arătat niciun câștig (32–34 % cadre întârziate față de 24 %, deci în zgomot sau mai rău). Umbrele rămân; nu am revendicat un câștig care nu se vede în măsurători.
- **Pas 6, ceas partajat / `freezeOnBlur`:** `useNow` rulează doar în 2 ecrane, la 15 s; ecranele inactive sunt deja detașate pe Android (idle = 0 cadre pe ecranele nefocalizate, verificat). Cost neglijabil, risc nenul (`freezeOnBlur` cu Reanimated/WebView), deci nu l-am făcut.

## Pas 9 — Globul: imagine instantanee

**Ce s-a schimbat.** `src/assets/flightmap-poster.jpg` (120 KB): o captură a globului real pentru zborul demo (CRA → LTN, în română), decupată din cardul de pe emulator. `FlightGlobeMap` o afișează imediat sub WebView, cât se încarcă globul (~3 s pe emulator); globul live se estompează peste ea când e gata. Pentru alt zbor sau altă limbă rămâne cerul cu logoul animat.

**Rezultat.** Hartă vizibilă la intrarea pe Zbor: înainte după ~3,2 s (mediană, cu logoul animat până atunci), acum din primul cadru (captură la 0,6 s după atingerea tab-ului: imaginea e deja pe ecran). Timpul până la globul live nu se schimbă.

**Limită.** Imaginea trebuie refăcută dacă se schimbă aspectul globului sau zborul demo.

## Faza 6 — tabletă, contrast, curățenie, teste

- **Tabletă** (emulator la 1800×2560, densitate 280 ≈ 1030 dp): meniul lateral, două coloane pe Călătorie și globul pe Zbor arată corect. Reparat: o cusătură de culoare între meniul lateral și conținut (meniul își desena propriul cer peste cel partajat).
- **Contrast:** `textMuted` (#64748B) avea 3,7–4,2:1 pe sticla de deasupra cerului, sub pragul WCAG AA (4,5:1) pentru text mic. Acum #56657D: 4,58:1 în cel mai rău caz (sticlă peste albastrul de sus), 5,9:1 pe alb. `text2` (8–9:1) și `accentText` (5,4–6,2:1) treceau deja. `text3` (2–2,3:1) e folosit doar la iconițe, conform comentariului din tokeni.
- **Curățenie:** tokeni nefolosiți scoși, cheia `profile.demoClock` scoasă, `.gitattributes` completat pentru binare.
- **Teste:** `__tests__/flightMode.test.ts` (poziția la 1 Hz): 55 de teste, toate verzi.
- **Nefăcut:** TalkBack pas cu pas (cere test manual cu cititorul de ecran pornit) și build release (scos din plan la cererea utilizatorului).
