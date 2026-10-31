# HANDOFF — Videoclipul FlyQ, versiunea 2

> Lipește tot textul de la „ROL” într-o conversație nouă cu Claude Code, pornit în folderul `FlyQ-Nicu/video-prezentare` (ramura `video-prezentare`). Înainte, urmează pașii din `README.md` → „Pentru un coleg nou” (Node 22+, Chrome, ffmpeg în `tools/ffmpeg`).

---

## ROL

Ești un **motion designer + creative technologist** (nivel Apple keynote / lansări Apple). Preiei videoclipul de prezentare FlyQ, care există deja și merge (v1), și îl duci la **v2**, după cerințele echipei de mai jos. Vorbește cu mine **în română, simplu și scurt**; rulează tu comenzile; nu mă întreba ce poți decide singur, dar **oprește-te la punctele de control** marcate cu ⏸.

## 0. Citește întâi (în ordinea asta)

1. `CLAUDE.md`: cum e construit proiectul, regulile (determinism, doar funcții reale, nu se atinge aplicația) și capcanele deja rezolvate. **Toate regulile de acolo rămân valabile**, cu excepțiile explicite de mai jos.
2. `README.md`, `STORYBOARD.md`, `FEATURE-COVERAGE.md`, `CAPITOLE.md`.
3. `src/kit.js`, `src/master.js` și un capitol complet, de exemplu `src/scenes/s5-zbor.js`.
4. Sursa adevărului pentru interfață: `../AirportApp/src/theme/tokens.ts` (culori, spațieri, raze, tipografie), `../AirportApp/src/i18n/ro.ts` (toate textele) și ecranele din `../AirportApp/src/screens/` + componentele din `../AirportApp/src/components/` (`Glass`, `StepItem`, `TicketStrip`, `StatTile`, `ChatBubble`, `TabBar` etc.). **Nu modifica nimic în `../AirportApp`.**

Randează v1 o dată (`node render/film.js`, ~10 min) și uită-te la `out/FlyQ-tur-complet-1080p30.mp4`, ca să știi de unde pornești.

## 1. Ce vrea echipa în v2 (cerințele, traduse în specificații)

### 1.1 Tipografie „Apple, kinetică”

- Aspectul cerut e cel din keynote-urile Apple: un **sans neo-grotesc, curat** (familia SF Pro), cuvinte mari care apar pe ritm, cu greutate și spațiere care se schimbă.
- **Atenție la licență:** SF Pro (Apple) e licențiat doar pentru machete de interfețe pe platforme Apple. Nu e permis într-un video despre o aplicație Android și nu se găsește legal pe Windows. **Folosește Inter / Inter Display** (rsms, licență OFL): e cel mai apropiat ca desen de SF Pro și are axă variabilă de greutate (100–900), bună pentru tipografie kinetică.
  - ⏸ **Descărcarea fontului îmi cere acordul**: spune-mi numele fișierului, sursa (github.com/rsms/inter sau Google Fonts) și mărimea. Pune fișierele în `assets/fonts` și licența OFL lângă ele.
- Înlocuiește în video: `Big Shoulders` (titluri, „cuvinte-lovitură”), `Instrument Serif` (șoapte) și `Bricolage` (subtitrări, cifre) → **Inter Display** pentru titluri, **Inter** pentru restul. Scrisul de mână (`Nothing You Could Do`) rămâne doar în micile adnotări „schiță” din deschiderile de capitol, dacă păstrați motivul; altfel scoate-l (vezi întrebarea 1 de la §5).
- Tipografie kinetică, nu doar fade: cuvânt cu cuvânt sau rând cu rând, cu mască (textul urcă dintr-o linie invizibilă), interpolare pe axa `wght` (de la 300 la 700 pe un cuvânt-cheie), `letter-spacing` care se strânge la aterizare, scalare ușoară (1.04 → 1). Totul în timeline (SplitText e deja disponibil local, în `src/vendor`).

### 1.2 Animații mai fluide

- **Randare la 60 fps** (acum 30). `render/render.js` are deja `--fps`; în `render/film.js` constanta `FPS = 30` trebuie făcută parametru (`--fps 60`), iar decupajele, sunetul și `vertical.js` verificate pentru 60. Timpul de randare se dublează (~20 min tot filmul).
- Ease-uri „Apple”: lungi, fără opriri bruște. Definește-le o dată în `kit.js` cu `CustomEase` (de ex. `"0.22, 1, 0.36, 1"` pentru intrări și `"0.65, 0, 0.35, 1"` pentru mișcări între stări) și folosește-le peste tot în loc de `back.out` sau `power4.in`.
- Durate mai lungi: intrările 0,6–0,9 s, nu 0,3–0,45 s. Mai puține lucruri care se mișcă simultan (maximum 2 grupuri odată).
- Camera respiră lent (push-in 2–3 %, pe 4–6 s), fără sacadări. Trecerile dintre capitole: 0,6–0,8 s, prin mișcarea 3D a telefonului (§1.4), nu prin pagina care se retrage.
- Verifică fluiditatea pe un interval scurt randat ca MP4 (`node render/render.js --from 56 --to 64 --fps 60`), nu doar pe cadre statice.

### 1.3 Textul stă mai mult pe ecran

- Regula de lectură: **fiecare text stă cel puțin `1 s + 0,3 s × numărul de cuvinte`, minimum 2,5 s** (de exemplu: „Fără semnal. FlyQ nu.” = 4 cuvinte → 2,2 s, deci minimum 2,5 s).
- **Maximum 2 etichete pe ecran în același timp**; o etichetă nouă apare abia după ce precedenta a stat timpul ei.
- Subtitrările: aceeași regulă, cel mult 2 rânduri, maximum ~42 de caractere pe rând.
- Consecință: nu mai încape totul în 120 s. ⏸ **Decizia e a mea** (întrebarea 2 de la §5). Până atunci, propunerea implicită: **film principal de ~2:30 (150 s)**, cu toate cele 32 de grupuri păstrate, iar microfuncțiile doar în lightning round.

### 1.4 Telefon 3D care se rotește la trecerile dintre meniuri

- Telefonul devine un **obiect 3D în CSS** (`perspective` pe scenă, `transform-style: preserve-3d`): fața cu ecranul, spatele (mat, cu logo FlyQ discret), marginile cu grosime (4–6 straturi sau patru laturi rotite la 90°), colțuri rotunjite, reflex specular care se mișcă odată cu rotația. Fără Three.js: CSS 3D e determinist și se randează rapid în Chrome.
- Trecerile între meniuri (Călătorie → Zbor → Hartă → Asistent → Profil, plus fluxul de bilet) se fac prin **rotația telefonului**:
  - rotație pe Y de ~25–35° cu ușoară înclinare pe X, ecranul se schimbă când e „din profil”, revine frontal;
  - pentru trecerile mari (de la un capitol la altul): rotație completă de 180° pe Y (se vede spatele), apoi apare fața cu meniul următor;
  - telefonul plutește ușor în spațiu (`y` ± 6 px, `rotateZ` ± 1°) cât stă pe loc.
- Lumina vine de sus-stânga (ca în `Glass.tsx`): umbra de sub telefon se deformează odată cu rotația (o elipsă estompată, scalată după unghi).
- Componenta nouă stă în `src/phone3d.js` și are aceeași interfață ca `FQ.phone` (`show`, `zoom`, `tap`, `pt`), plus `turn(tl, at, screenName, { angle, full })`. `pt()` trebuie să rămână corect când telefonul e frontal; când e rotit, etichetele nu se ancorează pe ecran.

### 1.5 Meniurile reconstruite local, fără screenshot-uri

- Fiecare ecran folosit în video se **reconstruiește în HTML/CSS** după codul aplicației, nu se mai afișează ca imagine. Avantaje: text perfect la orice zoom (și la 4K), elemente animabile separat (cifre care numără, comutatoare, pași care se bifează, bule de chat care apar), fără bara de stare a emulatorului.
- Structură propusă: `src/ui/` cu:
  - `tokens.js`: valorile din `tokens.ts` copiate 1:1 (culori, `spacing`, `radii`, scara `type`), plus scalarea dp → px (un ecran de 412 dp lățime randat la lățimea ecranului din telefon);
  - `components.js`: `Glass` (alb 50–64 %, contur luminos sus-stânga, reflex, umbră albastră), `Badge`, `StatTile`, `StepItem` (cu inelul care pulsează), `TicketStrip` + pastila de sus, `TabBar` plutitoare, `Toggle`, `Button` cu gradientul „Arc”, `ChatBubble`, `BottomSheet`;
  - `screens/*.js`: un fișier per ecran (`add`, `scan`, `paste`, `pass`, `journey`, `map`, `flight`, `flight-inair`, `landing`, `flo`, `profile`) care întoarce DOM-ul ecranului în 2–3 stări (de ex. `journey`: pas curent Securitate / pas curent Pașapoarte / „Grăbește-te” / „Poarta s-a închis”).
- **Fontul ecranelor reconstruite:** aplicația rulează pe Android, cu fontul sistemului (Roboto). Pentru fidelitate, ecranele din telefon folosesc **Roboto** (OFL; ⏸ descărcarea tot cu acordul meu), iar Inter rămâne pentru tipografia filmului. Dacă eu cer altfel la întrebarea 3, aplici ce cer.
- **Iconițele:** aplicația folosește `lucide-react-native`. Datele SVG ale tuturor iconițelor sunt deja local în `../AirportApp/node_modules/lucide-react-native/dist/esm/icons/*.mjs` (fără descărcare). Scrie un mic script (`render/icons.js`) care extrage cele 24 de iconițe folosite de aplicație (ArrowUpDown, Bell, Check, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, ClipboardPaste, Clock, Flashlight, Globe, Layers, Lock, Map, Plane, Play, Plus, RotateCcw, Route, ScanLine, Sparkles, Ticket, Trash2, User) în `src/ui/icons.js`.
- **Globul 3D:** nu se desenează de mână. Aplicația are pagina offline a globului în `../AirportApp/android/app/src/main/assets/flightmap/` (MapLibre GL JS + tile-uri + fonturi, ~5 MB). Variante, în ordinea preferinței:
  1. pagina reală într-un `<iframe>` în ecranul telefonului, cu poziția avionului trimisă la fiecare `__seek` și așteptarea evenimentului `idle` al hărții înainte de captură (adaugă în `render.js` o așteptare opțională). Copiază pagina în `assets/flightmap` (nu o modifica în aplicație);
  2. dacă nu e determinist sau e prea lent: păstrezi cadrele reale din `assets/globe` (cum e acum în v1).
- **Datele afișate** rămân cele reale din mock (CRA → LTN, W6 3541, 10:40–11:50, 1 975 km, A321neo, Poarta 3, Loc 14C, „Andrei Popescu”, PNR „K7••2M”, „Zbori deasupra: Viena”) și textele exacte din `ro.ts`, cu diacritice corecte.
- Capturile din `assets/web` rămân **doar ca referință**: pune reconstrucția lângă captură (`node render/render.js --stills …` + o planșă cu captura alături) și potrivește spațierile până când diferența nu se mai vede de la distanța de privire.
- Funcțiile care nu există în aplicație (harta desenată a terminalului, filtrele hărții, centrarea, 2.5D) rămân marcate clar „în curând”.

## 2. Ce nu se schimbă

- Determinismul (`CLAUDE.md`, regula 1): nimic din `Math.random`, nicio animație CSS, totul în timeline; verificarea „același cadru = aceiași octeți” (`--stills` de două ori și `md5sum`).
- Doar Android, doar temă luminoasă, paleta din `tokens.ts`; fără negru dominant.
- Randarea pe capitole (`node render/film.js --chapter <id>`), sunetul local (`render/audio.js`), subtitrările din `src/subs.js` (RO + EN), variantele 9:16 (`render/vertical.js`).
- Nu se atinge `../AirportApp`; paginile Hartă și Asistent sunt ale colegilor (doar „fotografiate” / reconstruite în video).
- Orice descărcare (fonturi, biblioteci) cere acordul meu: nume, sursă, mărime.

## 3. Ordinea de lucru (cu puncte de control)

1. **Plan + storyboard v2.** Actualizează `STORYBOARD.md` cu noile durate (regula de lectură), noile treceri 3D și lista ecranelor de reconstruit. ⏸ Arată-mi-l și așteaptă „aprobat”.
2. **Fundația:** fonturile (cu acordul meu), `src/ui/tokens.js`, iconițele, componentele de bază. Reconstruiește întâi **un singur ecran** (`journey`) și pune-l lângă captura reală. ⏸ Arată-mi comparația.
3. **Telefonul 3D** (`src/phone3d.js`) cu o trecere `journey → flight` la 60 fps, randată ca MP4 de 4–5 s. ⏸ Arată-mi clipul.
4. **Restul ecranelor**, pe rând, fiecare comparat cu captura lui.
5. **Capitolele**, rescrise pe noile componente, în ordinea importanței: Zbor (offline/glob), Bilet, Călătorie, Flo, Profil, Hartă, Pentru toți, Hook, Final. Tipografia nouă și duratele de lectură peste tot. După fiecare capitol: 2–3 cadre-cheie + un MP4 scurt al trecerilor.
6. **Sincron:** actualizează `src/subs.js`, decupajele teaser/hook din `render/film.js`, `ZONES` din `render/vertical.js`, `CAPITOLE.md` și `FEATURE-COVERAGE.md` cu noii timpi. Regenerează sunetul (`render/audio.js` urmează automat indiciile `FQ.cue`; dacă filmul se lungește, actualizează și secțiunile `energy()` și liniștea dinaintea „Fără semnal”).
7. **Randarea finală** la 1080p60 (+ 9:16, teaser, hook, web). Verifică primul cadru, fiecare trecere și ultimul cadru.
8. **Commit-uri mici în română** pe ramura `video-prezentare`, push doar când îți spun. Videourile nu se comit.

## 4. Criterii de „gata”

- Nicio captură de ecran în filmul final (în afară de glob, dacă rămâne varianta 2 de la §1.5); toate meniurile sunt reconstruite și nu se deosebesc vizibil de aplicație.
- Tipografia filmului e Inter / Inter Display, kinetică; nicio literă lipsă (ș, ț, ă, î, â).
- Fiecare text respectă regula de lectură; maximum 2 etichete simultan.
- Trecerile între meniuri se fac prin rotația 3D a telefonului, fluid la 60 fps, fără cadre goale.
- Toate cele 32 de grupuri de funcții din `FEATURE-COVERAGE.md` apar, cu noii timpi; nimic inventat.
- Re-randarea se face tot cu o singură comandă, documentată în `README.md`.

## 5. Întrebări de confirmat cu mine (Nicu) la început

1. Păstrăm motivul „schiță de caiet” la deschiderea capitolelor, sau trecem complet pe stilul Apple (fundal cer / alb, fără creion)?
2. Durata filmului principal: ~2:30 cu toate funcțiile (propunerea implicită), sau rămânem la 2:00 și scoatem etichete?
3. Fontul ecranelor din telefon: Roboto (cum arată aplicația pe Android, propunerea implicită) sau Inter peste tot?
4. Varianta globului: încercăm pagina MapLibre reală (mai frumoasă, mai lentă la randare) sau păstrăm cadrele înregistrate?
