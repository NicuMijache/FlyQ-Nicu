# Capturi AirportApp (v3, după audit)

**Data:** 29 octombrie 2026, commit `a9060d3`.
**Dispozitiv:** emulator Pixel 8 (1080 × 2400, 411 dp lățime), Android 15. Limba: română.
**Date:** mock. Zborul demo W6 3541 Craiova → Londra Luton, cu ceasul demo pornit la 08:22.

## Ecrane

| Fișier | Ecran | Ce se vede |
|---|---|---|
| `01-adauga-bilet.png` | Adaugă bilet | Onboarding: Scanează, Lipește codul, Bilet demo |
| `02-lipeste-codul.png` | Lipește codul (gol) | Câmpul BCBP gol și butonul „Folosește codul demo” |
| `02b-lipeste-codul-valid.png` | Lipește codul (valid) | Codul demo citit, cu pozițiile IATA ale câmpurilor |
| `03-scaneaza.png` | Scanează | Cameră simulată, cu cadru și linie de scanare |
| `04-bilet.png` | Biletul tău | Boarding pass după adăugare |
| `05-calatorie.png` | Călătorie (sus) | Banda cu biletul fixată sus, cronometrul porții, pașii |
| `05b-calatorie-jos.png` | Călătorie (derulat) | Pasul curent, cu „Gata, am trecut” și „Arată pe hartă” |
| `06-harta.png` | Hartă | Placeholder pentru harta colegului, selector de etaj, instrucțiunea următoare |
| `07-zbor-la-sol.png` | Zbor, înainte de decolare | Ore, distanță, hartă schematică |
| `08a-zbor-estimare.png` | Zbor în aer, fără GPS | „Apropie-te de geam”, cifre cu „~”, zonă estimată |
| `08b-zbor-gps.png` | Zbor în aer, cu GPS | Cifre exacte, FL370, „Zbori deasupra…” |
| `09-asistent.png` | Asistent | Mesajul de bun venit și sugestiile |
| `09b-asistent-raspuns.png` | Asistent cu răspuns | Răspuns la „Ce loc am?” |
| `10-aterizare.png` | Aterizare | Ora locală, diferența de fus, ce urmează |
| `11-profil.png` | Profil (sus) | Limbă, bilete, remindere |
| `11b-profil-jos.png` | Profil (derulat) | Accesibilitate, ceas demo, ștergerea datelor |
| `12-compact-calatorie.png` | Telefon mic (320 dp) | Călătorie pe un ecran îngust |
| `12b-compact-harta.png` | Telefon mic (320 dp) | Hartă pe un ecran îngust |
| `13-tableta-portret-calatorie.png` | Tabletă portret (800 dp) | Două coloane: pașii și harta |
| `14-tableta-landscape-calatorie.png` | Tabletă landscape (1280 dp) | Meniu lateral, pașii și harta |

**Lipsesc:** Harta și Zborul pe tabletă landscape, separat. Pe tabletă, harta apare deja în captura Călătorie.

## Context pentru cine analizează

- **Stil:** liquid glass, paleta „Alb-albastru” (accent `#2E5BFF`, fundal `#EEF3FF`), doar temă luminoasă. Fonturile sunt cele de sistem.
- **Navigare:** pe telefon, o capsulă de tab-uri jos (Călătorie, Hartă, Zbor, Asistent, Profil); pe tabletă landscape, un meniu lateral.
- **Harta** e intenționat un placeholder: un coleg o integrează separat.
- **Sticla** e „frosted”, fără blur real, pentru că biblioteca de blur nu e compatibilă cu React Native 0.88.
- **Auditul anterior** e deja aplicat (vezi `AUDIT-LARG.md`): contrast AA, două greutăți de font, ținte de 44 pt, umbră doar pe elementele care plutesc.

## Prompt de analiză (de copiat)

> Ești un designer de produs senior, specializat în aplicații mobile pentru călători. Analizează capturile din acest folder, ale aplicației AirportApp: un ghid pentru pasagerii Aeroportului Craiova, de la bilet până la aterizare, construit în React Native la un hackathon de 48 h. Citește întâi secțiunea „Context” din README.md; acolo sunt deciziile deja luate, pe care nu le pune în discuție (stilul liquid glass, tema doar luminoasă, harta ca placeholder).
>
> Pentru fiecare ecran, spune:
> 1. ce funcționează bine;
> 2. ce probleme vezi (ierarhie vizuală, lizibilitate, spațiere, consistență între ecrane, claritatea acțiunii principale, texte confuze sau prea lungi), fiecare cu numele fișierului și zona exactă;
> 3. schimbarea concretă propusă: ce element, ce valoare actuală și ce valoare nouă.
>
> Apoi, la nivelul întregii aplicații: problemele care se repetă, ce ar impresiona juriul într-un demo de 3 minute și ce ar trebui tăiat sau simplificat.
>
> Ordonează toate propunerile după impact, de la mare la mic, și marchează efortul fiecăreia: S (sub 30 min), M (1–2 ore), L (mai mult). Nu propune funcții noi mari; concentrează-te pe ce se poate îmbunătăți în 1–2 zile. Răspunde în română.
