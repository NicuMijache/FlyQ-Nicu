# FlyQ — storyboard „de la schiță la sticlă”

**Format:** 1920×1080, 30 fps, **120,0 s** + 2 s end card fără voce. Variantă 9:16 compusă separat.
**Tempo:** **120 BPM** → o bătaie = 0,5 s, o măsură = 2 s. Toate granițele de capitol cad pe început de măsură (10, 28, 46, 56, 82, 94, 106, 116 s), tăieturile din interior pe bătăi.
**Tagline:** *„Tot drumul tău, într-un singur loc. Și fără semnal.”* · Închidere VO: *„FlyQ. Zbori mai liniștit.”*

## Ce s-a schimbat la producție (față de varianta aprobată)

- **Fără voce:** subtitrările (din `src/subs.js`) și „cuvintele-lovitură” de pe fiecare segment spun povestea.
- **„Niciun zbor activ”** nu apare: după ștergerea datelor ecranul Călătorie intră în buclă (bug, vezi FEATURE-COVERAGE). Capitolul 2 se încheie cu „Poarta s-a închis” (mutat din lightning round).
- **„Zbori deasupra: Viena”** (ce a arătat aplicația la captură), nu Alpii.
- **Scanarea:** pe emulator se termină în < 1 s, așa că lanterna, linia și „Cod găsit” sunt refăcute fidel peste captura reală.
- **Lightning round:** 12 microfuncții reale (lanternă, contor, limba, pastila, reminder, fără scări / GPS-estimare, reia pornirea, pornirea, biletul pe telefon, bilete salvate, PNR mascat). „Hartă de rezervă SVG” și „eroare prietenoasă” au ieșit: nu se pot provoca pe emulator fără a modifica aplicația.
- **Trecerile dintre capitole:** cerul se retrage ca o pată de acuarelă și rămâne pagina de caiet; capitolul nou intră suprapus cu ieșirea celui vechi (fără cadre goale).

## Direcția de artă (pe scurt)

| Element | Alegere |
|---|---|
| Hârtie | crem `#F6F1E7`, grăunte `feTurbulence` cu seed = nr. cadrului, vignetă ușoară |
| Cerneală | indigo FlyQ `#1B2F8F` (brandDeep) pentru linii, creion `#94A3B8` pentru construcții, accente `#2E5BFF`, `#6366F1`, `#8B5CF6`, piersică `#FFDCD2` |
| Sticlă | rețeta din `Glass.tsx`: alb 50–64 %, contur luminos sus-stânga, reflex, umbră `rgba(46,91,255,.10–.18)` |
| Cer | gradient `skyTop #AFC6FF → skyMid #C9D6FF → horizonLav #E4D9FF → horizonPeach #FFDCD2`, soare `#FFF4E0` |
| Titluri-lovitură | **Big Shoulders Bold** (condensat, are ș/ț) |
| Șoapte, subtitluri | *Instrument Serif Italic* (săgețile se desenează în SVG, nu cu „→”) |
| Etichete de mână | Nothing You Could Do (ș/ț compuse: „s/t” + virgulă desenată) |
| Cifre / meta | Bricolage Grotesque Bold, JetBrains Mono pentru coduri (BCBP) |
| Linia | 2 treceri (groasă + fină decalată), DrawSVG, punct de cerneală la capete, tremur cu PRNG seed fix |
| Ease | `power3.out`, `expo.out`, `back.out(1.4)` pe accente, `sine.inOut` pe respirații |

Toate fonturile sunt locale (`skills/skills/canvas-design/canvas-fonts`, licențe OFL incluse).

---

## Cap. 0 — Hook + titlu · 0:00–0:10 (10 s)

| Timp | Imagine | Text pe ecran | Sunet |
|---|---|---|---|
| 0:00.0 | **Cadru-poster**: pagină de caiet, ceas desenat cu creionul, titlul „Aeroportul.” în Big Shoulders | „Aeroportul.” | cameră liniștită, tic |
| 0:00.0–0:02.5 | Acul ceasului fuge; în jur se scriu de mână „Poarta?”, „Securitate?”, „Bagaj?”, „Cât mai am?”; săgeți care se încâlcesc într-un ghem | întrebările | creion pe hârtie, tic-tic accelerat |
| 0:02.5–0:03.3 | Ghemul se strânge (MorphSVG) și devine rama lupei FlyQ | — | whoosh scurt |
| 0:03.3–0:06.3 | **Pornirea reală, reconstruită fidel**: „F-l-y” pe litere, lupa trece peste și mărește literele, aterizează ca „Q”, avionul intră în lentilă, subtitlul; hârtia se colorează în cer de zori (acuarelă) | „Aeroportul Internațional Craiova” | ding pe „Q” |
| 0:06.3–0:08.0 | **Triptic loader**: 3 loadere FlyQ (lentilă + inel radar + arc orbital) | „Verificăm cartea de îmbarcare…” · „Calculăm ruta spre Poarta 3…” · „Pregătim globul…” | 3 tic-uri pe bătăi |
| 0:08.0–0:10.0 | Tagline pe cuvinte (SplitText), a doua jumătate în serif italic | „Tot drumul tău, într-un singur loc.” *„Și fără semnal.”* | respirație |

**VO (17 cuv.):** *„Aeroportul. Ceasul merge mai repede decât tine. Poarta? Securitatea? Bagajul? FlyQ pune totul într-un singur loc.”*

## Cap. 1 — Adaugi biletul · 0:10–0:28 (18 s)

| Timp | Imagine | Etichete de mână |
|---|---|---|
| 0:10.0–0:10.4 | Penița trasează conturul telefonului Android (colțuri mari, fără notch de iPhone) | — |
| 0:10.4–0:12.4 | Telefonul „se aprinde” cu **Adaugă biletul tău**; cele 3 căi încercuite pe rând, insigna „Demo”, subliniat „Biletul rămâne pe telefon.” | „3 căi” |
| 0:12.4–0:15.4 | **Scanare** (înregistrare): colțurile cadrului, linia de scanare, „Cod găsit” | „PDF417 · Aztec · QR” · *cameră simulată în demo* |
| 0:15.4–0:20.4 | **Lipește codul**: textul BCBP se tastează, întâi greșit → insigna „Codul trebuie să înceapă cu „M””, apoi corect → „Cod valid”; panoul **Ce am citit** se umple rând cu rând (Pasager ANDREI POPESCU, PNR, CRA → LTN, W6 3541, Data, 14C, Secvență) | „validare pe loc” · „IATA 792” |
| 0:20.4–0:21.9 | Loader-ul „Verificăm cartea de îmbarcare…” | — |
| 0:21.9–0:26.4 | Un bilet desenat în creion se perforează (linie punctată „ruptă”), se umple cu sticlă și devine **Boarding pass-ul** real; raza trece peste codul de bare; banda „Bilet adăugat · îl găsești și în Profil”; apăsare cu spring pe **„Începe călătoria”** | „ca în Wallet” |
| 0:26.4–0:28.0 | Whip-pan pe Călătorie: **pastila de sus** zboară din bilet și se fixează sus | „mereu la vedere” |

**VO (35 cuv.):** *„Adaugi biletul în trei feluri: îl scanezi, lipești codul sau pornești cu un bilet demo. FlyQ citește codul, îți spune pe loc dacă e valid și îl păstrează doar pe telefonul tău.”*

## Cap. 2 — Călătorie · 0:28–0:46 (18 s)

| Timp | Imagine | Etichete |
|---|---|---|
| 0:28.0–0:31.0 | Cardul **Până la îmbarcare**: cifrele se așază (ScrambleText) pe „1 h 34 min”, insigna „Poarta se închide la 10:20”, aripa se desenează, sub-placa Loc 14C / Poarta 3 / 10:00 | „cât mai ai” |
| 0:31.0–0:36.0 | **Cronologia** se trasează nod cu nod peste captură: ✓ Ajungi la aeroport → Check-in „Sărit” → **Securitate · Acum · ~10 min** (inelul pulsează) → Control pașapoarte (Non-Schengen) → Poarta 3 → Îmbarcare (linie punctată) | „fiecare pas” |
| 0:36.0–0:39.0 | **Pregătește**: rândurile apar cu iconițe schițate (pungă 1 L, laptop în tavă, pașaport, bilet, valiză 20 kg, toaletă) | „ce să pregătești” |
| 0:39.0–0:40.0 | Apăsare pe **„Arată pe hartă”** → previzualizare a hărții care alunecă și revine | — |
| 0:40.0–0:41.2 | **„Gata, am trecut”** → bifa verde se desenează, inelul sare la pasul următor | ✓ |
| 0:41.2–0:42.4 | Ceasul desenat sare înainte → insigna **„Grăbește-te: mai ai ~N min de mers”** | „te grăbește” |
| 0:42.4–0:43.8 | **„Ești la poartă. Zbor plăcut!”** + **„Ia pașii de la capăt”** | — |
| 0:43.8–0:46.0 | **„Niciun zbor activ”** + „Adaugă bilet” (starea goală), apoi pagina se întoarce | „și fără bilet, știi ce faci” |

**VO (36 cuv.):** *„Pe ecranul Călătorie vezi cât mai ai până la îmbarcare și fiecare pas prin aeroport: check-in, securitate, pașapoarte, poartă. Știi ce să pregătești, bifezi ce ai trecut, iar dacă întârzii, FlyQ te grăbește.”*

## Cap. 3 — Hartă și navigație · 0:46–0:56 (10 s)

| Timp | Imagine | Etichete |
|---|---|---|
| 0:46.0–0:47.0 | Se schițează planul terminalului (hală check-in, securitate, duty-free, porți, lift); loader mic „Se încarcă harta terminalului…” | — |
| 0:47.0–0:51.0 | **A\***: nodurile explorate clipesc discret, apoi drumul albastru se trasează (MotionPath), punctul „tu” merge pe el; în sincron, foaia de jos reală schimbă instrucțiunile: „În 49 m, la stânga · spre Securitate” → „Așteaptă la Securitate” → „Urcă la etajul 1 cu liftul” → „Ai ajuns” | „A\* · pas cu pas” |
| 0:51.0–0:53.5 | Foaia de jos: **Distanță rămasă / Timp estimat**; selectorul de etaj 0 → 1; punctul iese de pe traseu → banda „Ai deviat de la rută · recalculez…” → drumul se redesenează | „recalculează singur” |
| 0:53.5–0:56.0 | Peste plan se lipește o **ștampilă „în curând”**: filtre (Toalete, Porți, Magazine, Fumat, Prize), centrare pe poziție, vedere 2.5D, harta desenată | „în curând” |

**VO (18 cuv.):** *„În terminal, ruta se calculează singură și te conduce pas cu pas: la stânga, la lift, ai ajuns.”*

## Cap. 4 — Zbor, offline · 0:56–1:22 (26 s) — momentul „wow”

| Timp | Imagine | Etichete / cuvinte-lovitură |
|---|---|---|
| 0:56.0–0:59.0 | **Zbor pe sol**: Decolare 10:40 / Aterizare 11:50, 3 h 10 min, 1 975 km, A321neo, 14C; cardul „Traseu descărcat · offline” cu săgeata de descărcare încercuită | „descărcat înainte” |
| 0:59.0–1:01.0 | **Liniște** (o măsură fără muzică): barele de semnal desenate cad una câte una, un X le taie | **„Fără semnal.”** |
| 1:01.0–1:02.5 | Comutatorul **„Sunt în avion”** se aprinde (spring); hârtia se scurge în **cerul saturat** | — |
| 1:02.5–1:07.0 | O schiță de glob (cerc + meridiane în creion) se transformă în **posterul globului**, apoi în **globul 3D real** (înregistrare): relief, atmosferă, arcul violet → albastru, pastile cu ore, avionul cu inel pe rută | **„Offline.”** |
| 1:07.0–1:12.0 | **Telemetrie**: Altitudine, Viteză la sol, Timp rămas (ETA ora locală), Distanță rămasă „din 1 975 km”; bara **Progres zbor** cu avionul care alunecă pe ea | „totul în telefon” |
| 1:12.0–1:15.0 | „Apropie-te de geam ca să prindem GPS” → zona estimată (halou) + „Poziție orientativă” → halo-ul se strânge într-un punct: „Sursă: GPS · ±N m” | „GPS sau estimare” |
| 1:15.0–1:17.0 | **„Zbori deasupra: Alpii”** + faptul scurt | — |
| 1:17.0–1:22.0 | **Aterizare**: „Ai aterizat la Londra”, ora locală, „Control la sosire” (Regatul Unit nu e în UE), „Poți opri modul avion”, „Spre Londra · Navetă DART → Luton Airport Parkway”, apăsare pe **„Zbor nou”** | „și după aterizare” |

**VO (52 cuv.):** *„Urci în avion… și semnalul dispare. FlyQ nu. Traseul e deja descărcat. Globul, ruta, altitudinea și ora aterizării sunt toate în telefon. Cu GPS, poziția e exactă; fără, o estimăm din orar. Afli ce survolezi. Iar la aterizare îți spune ce urmează: controlul, ora locală, drumul spre oraș.”*

## Cap. 5 — Flo · 1:22–1:34 (12 s)

| Timp | Imagine | Etichete |
|---|---|---|
| 1:22.0–1:24.0 | Avatarul Flo cu punct verde, „Asistent de călătorie”, insigna **„Offline · pe telefon”**, RO ⌄, cardul de context cu aripa | „Flo” |
| 1:24.0–1:26.0 | Cele 6 întrebări rapide sar ca abțibilduri (`back.out`) | — |
| 1:26.0–1:31.0 | Conversație (înregistrare): „Pot folosi telefonul?” (bulă gradient „Arc”) → indicator de scriere → răspuns în bulă de sticlă; apoi „Ce înseamnă turbulența?” → răspuns | „fără internet” |
| 1:31.0–1:34.0 | **RO ⌄ → EN**: interfața trece live în engleză; disclaimerul subliniat | „RO / EN” |

**VO (22 cuv.):** *„Ai o întrebare? Flo, asistentul de călătorie, îți răspunde despre zbor, telefon sau turbulență. Fără internet, în română sau engleză.”*

## Cap. 6 — Profil și control · 1:34–1:46 (12 s)

| Timp | Imagine | Etichete |
|---|---|---|
| 1:34.0–1:36.0 | Cardul de profil (avatar gradient, nume, zbor activ), Limbă, Bilete salvate (Activ, „Adaugă alt bilet”), La aterizare (Ora locală, Reminder mod avion) | „al tău” |
| 1:36.0–1:39.0 | **„Reduce transparența”**: ecran împărțit cu o linie de creion care glisează — sticlă ↔ opac | „înainte / după” |
| 1:39.0–1:42.0 | **Ceas simulat +30 min** → în colț, cronologia avansează (1 h 34 → 1 h 04); **„Reia animația de pornire”** → mini-splash | „demo” |
| 1:42.0–1:46.0 | **„Șterge toate datele locale”** → dialogul „Ștergi toate datele? … definitiv” → creionul încercuiește „Anulează”; dedesubt „v0.1 · Craiova Hackathon V2.0” și „Datele rămân doar pe acest telefon” subliniat | „tu controlezi” |

**VO (19 cuv.):** *„În Profil controlezi tot: limba, biletele, accesibilitatea. Datele rămân pe telefonul tău, iar cu o atingere le ștergi.”*

## Cap. 7 — Pe orice ecran + lightning round · 1:46–1:56 (10 s)

| Timp | Imagine |
|---|---|
| 1:46.0–1:49.0 | Același ecran Călătorie: **telefon îngust → telefon normal → tabletă** (meniu lateral, două coloane), conturul se redesenează între ele; etichetele comută **RO ↔ EN** |
| 1:49.0–1:50.5 | Macro pe **Liquid Glass**: conturul specular, reflexul, bara de jos plutitoare, apăsare cu spring (scale 0,97) |
| 1:50.5–1:52.5 | **Lightning A** — 6 mini-telefoane simultan, fiecare cu etichetă de mână și bifă: Lanternă · Contor 60 / 60 · Poarta s-a închis · Limba din colț · Pastila se estompează · Hartă de rezervă SVG |
| 1:52.5–1:54.5 | **Lightning B**: Comutator GPS / estimare · Reminder mod avion · Rute fără scări · Estompări la derulare · Eroare prietenoasă · Poster instant glob |
| 1:54.5–1:56.0 | **Tabloul „toate funcțiile”**: 32 de iconițe schițate se aprind cu bifă; insigne *React Native 0.88 · Reanimated 4 · TypeScript · MapLibre offline · teste automate* |

**VO (17 cuv.):** *„Telefoane mici sau mari, tablete, două limbi. Sticlă, mișcare fluidă, construit cu React Native. Fiecare detaliu, gândit.”*

## Cap. 8 — Final · 1:56–2:00 (+ 2 s end card)

| Timp | Imagine |
|---|---|
| 1:56.0–1:58.0 | Caietul se închide (pagina se pliază peste cadru); rămâne cerul în zori cu **logo-ul FlyQ din sticlă** |
| 1:58.0–2:00.0 | Avionul trece cu o dâră de condensare peste titlu; tagline, „Craiova Hackathon V2.0”, numele echipei |
| 2:00.0–2:02.0 | **End card fără voce**: logo + tagline, nemișcat (ultimul cadru e poster) |

**VO (4 cuv.):** *„FlyQ. Zbori mai liniștit.”*

**Total VO: ~220 de cuvinte** (sub plafonul de 290 → loc de respirații și de liniștea dinaintea „Fără semnal.”).

---

## Decupaje

**Teaser 45 s** (`FlyQ-teaser-45s.mp4`): 0:00–0:06 hook + pornire · 0:28–0:36 Călătorie · 0:59–1:15 offline + glob + telemetrie + GPS · 1:26–1:31 Flo · 0:22–0:26 bilet · 1:56–2:02 final = **45 s**.

**Hook 15 s** (`FlyQ-hook-15s.mp4`): 0:59–1:07 „Fără semnal.” → glob (8 s) · 1:28–1:30 răspunsul lui Flo (2 s) · 1:57–2:02 logo + tagline (5 s) = **15 s**.

**9:16** (1080×1920): aceleași scene recompuse, nu decupate — telefonul mare în centru, etichetele de mână deasupra/dedesubt, titlurile-lovitură pe două rânduri; lightning round în grilă 2×3.

## Sunet

- **Muzică:** o compun eu offline (Node → WAV): pad cald + pluck + kick moale la 120 BPM, o măsură de liniște la 0:59, crescendo la glob, cadență finală pe 1:56. Fără nimic descărcat.
- **SFX:** sintetizate tot local (creion = zgomot filtrat, tic, whoosh, ding).
- **VO:** încă nu există. Pe Windows nu e instalată nicio voce TTS românească (doar David/Zira, en-US). Până atunci: subtitrări animate + `vo.placeholder.srt`.
- Subtitrări `.srt` + `.vtt` RO și EN din același script.
