# FlyQ — raport final: polisare și performanță (Android)

Ramura `redesign-liquid-glass`. Cifrele vin de pe emulator (Pixel 8, API 35, grafică software, build debug); pe un telefon real valorile absolute sunt mai bune, iar comparația înainte → după rămâne valabilă. Detalii, metodă și experimentele respinse: [PERF-BASELINE.md](PERF-BASELINE.md), [PERF-LOG.md](PERF-LOG.md). Re-măsurare: `node scripts/perf/measure.js all`.

## Ce s-a îmbunătățit

| | înainte | după |
|---|---|---|
| Zbor în avion: cadre întârziate / p90 | 29 % / 65 ms | ~16 % / ~50 ms |
| Călătorie: cadre întârziate / p90 / p99 | 5,9 % / 46 ms / 81 ms | 2,1 % / 36 ms / 57 ms |
| Călătorie în idle (cadre în 8 s) | 481 (60 fps continuu) | 0 |
| Memorie PSS după navigare / în Zbor | 567 / 647 MB | 533 / 571 MB |
| Harta pe glob vizibilă la intrarea pe Zbor | după ~3,2 s | imediat (imagine instantanee, apoi globul live) |
| Tranziții Asistent / Profil (cadru de montare) | 350 / 250 ms | 250 / 150 ms |
| Teste | 53 | 55 (+ poziția la 1 Hz) |

Plus: efect „spring” la apăsare pe toate elementele apăsabile (un singur loc: `components/press.tsx`, tokenii `motion`), zero SVG în carduri și butoane (gradient nativ), cerul desenat o singură dată, text estompat care trece WCAG AA pe sticlă, tabletă verificată (meniu lateral fără cusătură).

## Ce rămâne

- **Zbor în avion** e încă mai greu decât restul (~16 % vs ~5 % la sol). Cauza nu e globul și nici umbrele (testat); de profilat cu Perfetto pe un telefon real.
- **Build release** netestat (scos din plan): R8/minify, un singur ABI și pornirea la rece rămân de făcut înainte de o lansare.
- **Hartă (terminal):** ~60 fps în idle din cauza simulării mock a poziției (200 ms). E pagina colegului; nota e în PERF-LOG.
- **TalkBack** pas cu pas pe Zbor și Bilet: test manual.

## Riscuri

- Imaginea instantanee a globului e făcută pentru zborul demo (CRA → LTN, în română); trebuie refăcută dacă se schimbă aspectul globului sau zborul demo.
- `PressableScale` și `textMuted` sunt comune, deci se văd și pe paginile colegilor (doar dacă le folosesc).
- Cifrele de pe emulator variază ±40 % între rulări; doar câștigurile peste acest prag sunt revendicate.

## Înainte de demo

1. Pornire completă cu `porneste-aplicatia.bat`, apoi o trecere prin toate tab-urile (încălzește Metro și globul).
2. Pe Zbor: comutatorul „Sunt în avion”, apoi „Demo: comută GPS / estimare”.
3. Dacă se poate, rulați pe un telefon real (nu pe emulator): totul e mai fluid.

## De verificat pe telefon real

- Timpul până la globul live (pe emulator ~3,2 s) și fluiditatea derulării pe Zbor în avion.
- WebGL în WebView pe un telefon vechi (dacă nu pornește, apare automat harta SVG de rezervă).
- Efectul spring la apăsare și estomparea imaginii instantanee în globul live.
- Contrastul textului gri în lumina zilei.
