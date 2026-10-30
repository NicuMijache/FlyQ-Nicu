# PERF-LOG — FlyQ (AirportApp)

Jurnalul optimizărilor: ce s-a schimbat, cifrele înainte → după (emulator, debug; vezi [PERF-BASELINE.md](PERF-BASELINE.md) pentru metodă), ce a mers și ce nu.

## Pas 1 — Zbor în avion: izolare re-randări

**Ipoteză.** `FlightScreen` apela `useFlightMode()` fără selector, deci se re-randa cu tot conținutul la fiecare poziție nouă a tracker-ului (2×/s), iar fiecare re-randare trimitea și date noi către globul din WebView.

**Ce s-a schimbat**
- `store/flightMode.ts`: poziția intră în store cel mult o dată pe secundă (imediat la prima poziție, la schimbarea sursei GPS/estimare și la aterizare).
- `FlightScreen.tsx`: selectori Zustand înguste; poziția o citesc doar componentele care o folosesc (`Tracker`, `GlobeSection`, `InAirStatus`, `DebugSourceLink`); `FlightProgress` și harta sunt `memo`.
- `FlightProgress`: bara și avionul alunecă lin spre poziția nouă cu `withTiming` pe UI thread (1 s, liniar), fără re-randări React.
- `StatTile`: `memo`, se re-randează doar când se schimbă valoarea afișată.

**Rezultate** (Zbor în avion, 3× derulare sus/jos, `dumpsys gfxinfo`)

| | cadre | janky % | p50 | p90 | p95 | p99 |
|---|---|---|---|---|---|---|
| înainte | 232 | 29,31 | 42 ms | 65 ms | 73 ms | 85 ms |
| după (rularea 1) | 527 | 0,95 | 28 ms | 32 ms | 36 ms | 48 ms |
| după (rularea 2) | 529 | 0,57 | 28 ms | 34 ms | 36 ms | 46 ms |

Câștigul e mult peste zgomotul de măsurare (±40 %): cadre întârziate de la 29 % la sub 1 %, p90 de la 65 la 32–34 ms. Verificat vizual: cifrele, bara de progres, avionul pe glob și zona estimată funcționează la fel.

**Notă.** Numărul de cadre s-a dublat (232 → ~528) pentru aceeași derulare: ecranul nu mai pierde cadre. Nu am măsurat numărul de re-randări cu profilul React (se face în Faza 2, dacă e nevoie de cifre pe componentă).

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
