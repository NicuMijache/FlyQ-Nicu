# Videoclipul de prezentare FlyQ — instrucțiuni pentru Claude Code

Vorbește cu utilizatorul **în română, simplu și scurt**. Rulează tu comenzile; nu-i da să copieze.

## Ce e proiectul

Un film de prezentare de **122 s** (120 s + 2 s end card, 1920×1080, 30 fps) pentru aplicația FlyQ (React Native, în `../AirportApp`), în stilul „de la schiță la sticlă”: fiecare capitol începe ca desen de caiet (cerneală indigo pe hârtie crem) și devine ecranul real, Liquid Glass alb-albastru.

Filmul e **o pagină HTML** (`src/index.html`) animată de **un singur `gsap.timeline()` oprit**, căutat cadru cu cadru prin `window.__seek(t)` și capturat prin Chrome-ul instalat (Chrome DevTools Protocol, fără Playwright). Cadrele se codează cu ffmpeg (`tools/ffmpeg/bin/ffmpeg.exe`, necomis).

Documentele de citit întâi: `README.md` (comenzi), `STORYBOARD.md` (ce apare când), `FEATURE-COVERAGE.md` (fiecare funcție → capitol → timp), `CAPITOLE.md` (index).

## Structura

| Fișier | Rol |
|---|---|
| `src/master.js` | lista capitolelor (`SCENES`: id, start, durată), compunerea timeline-ului, `__seek`, `__duration`, `__cues`, `__chapters` |
| `src/scenes/s1-hook.js … s9-final.js` | câte un capitol; fiecare `build(root, meta)` întoarce un timeline cu **timpi absoluți** (`T = meta.start`, apoi `T + 1.2` etc.) |
| `src/kit.js` | trusa: `FQ.phone` (telefon cu capturi reale; coordonate în pixelii capturii 1080×2400; `p.pt(x, y)` → coordonate de cadru; `p.show`, `p.zoom`, `p.tap`, `p.lightUp`, `p.add`), `FQ.label`, `FQ.callout`, `FQ.arrow`, `FQ.ring`, `FQ.tick`, `FQ.underline`, `FQ.counter`, `FQ.punch`, `FQ.beats`, `FQ.chapterTag`, `FQ.chapter`, `FQ.pill`, `FQ.cue` |
| `src/sketch.js` | linii de mână (PRNG cu seed fix), `FQ.ink` + `FQ.drawIn` (DrawSVG), `FQ.writeIn` (scris de mână), `FQ.fixRo` |
| `src/paper.js` | hârtia, grăuntele, cerul (`FQ.paper.revealSky`, `hideSky`, `airSky`) |
| `src/brand.js` | logo-ul FlyQ și loader-ul |
| `src/subs.js` | scriptul vocii RO/EN cu timpi → subtitrările din video și `.srt/.vtt` |
| `src/styles.css` | fonturi locale, paleta (din `../AirportApp/src/theme/tokens.ts`), clasele `.punch`, `.whisper`, `.hand`, `.glass` |
| `render/render.js` | Chrome prin CDP; `--stills t1,t2` pentru cadre-cheie |
| `render/film.js` | capitole → MP4 → lipire + sunet + teaser + hook + subtitrări; `--chapter <id>`, `--assemble`, `--from-chapter <id>` |
| `render/audio.js` | muzica și efectele, sintetizate local pe `__cues`, −14 LUFS |
| `render/vertical.js` | variantele 9:16 compuse pe zone (intervalele din `ZONES` urmează timpii capitolelor) |
| `render/sheet.js` | planșă cu cadrele din `out/stills` (o citești ca imagine ca să verifici) |
| `render/adb.js`, `render/prep-screens.js` | capturi noi de pe emulator → `assets/web` |

Id-urile capitolelor: `s1-hook` 0–10 · `s2-bilet` 10–28 · `s3-calatorie` 28–46 · `s4-harta` 46–56 · `s5-zbor` 56–82 · `s6-flo` 82–94 · `s7-profil` 94–106 · `s8-toti` 106–116 · `s9-final` 116–122.

## Reguli (importante)

1. **Determinism.** Tot ce se mișcă stă în timeline. Fără `Math.random` (folosește `FQ.prng(seed)`), fără `setTimeout`/`requestAnimationFrame` proprii, fără animații sau tranziții CSS, fără `ScrambleText` (e aleator; folosește `FQ.counter`). Ce depinde direct de timp (globul, loader-ul) se calculează într-un renderer: `FQ.renderers.push(t => …)`.
2. **`fromTo` în timeline cu `immediateRender: false`** când elementul trebuie să fie altfel înainte de momentul lui; starea inițială se pune explicit cu `gsap.set`.
3. **Doar funcții reale.** Arată numai ce face aplicația. Harta desenată a terminalului, filtrele hărții, centrarea și vederea 2.5D **nu există** → apar doar sub ștampila „în curând”. Nu inventa cifre: date reale din mock (CRA → LTN, W6 3541, 10:40–11:50, 1 975 km, A321neo, Poarta 3, Loc 14C, Andrei Popescu).
4. **Nu modifica aplicația** (`../AirportApp`). Paginile Hartă și Asistent sunt ale colegilor: le poți doar fotografia.
5. **Stilul:** paleta din `tokens.ts` (fără negru dominant, doar temă luminoasă, doar Android), fonturile locale din `assets/fonts`. Fontul de mână (`.hand`) nu are ș/ț: textele lui trec prin `FQ.fixRo` (`FQ.label` o face deja). Diacritice corecte peste tot (ș, ț cu virgulă).
6. **Duratele capitolelor sunt fixe** (în `SCENES` din `src/master.js`). Dacă schimbi una, se mută tot ce urmează: atunci actualizezi `src/subs.js`, `ZONES` din `render/vertical.js`, decupajele din `render/film.js` (teaser/hook), `CAPITOLE.md`, `FEATURE-COVERAGE.md`, și randezi tot filmul, nu doar un capitol.
7. **Verifică vizual înainte de randarea mare:** `node render/render.js --stills <timpi>` → `node render/sheet.js` → citește `out/stills/_sheet.png`. Caută text tăiat, suprapuneri, cadre goale. Arată-i utilizatorului 2–3 cadre-cheie după fiecare schimbare mare.
8. **Re-randează doar ce s-a schimbat:** `node render/film.js --chapter <id>`. Pentru 9:16, după aceea: `node render/vertical.js`.
9. **Git:** commit-uri mici, mesaje în română. Nu se comit `out/`, `tools/`, video sau wav (vezi `.gitignore`). Push doar când cere utilizatorul.

## Capcane cunoscute (deja rezolvate, nu le reintroduce)

- Paginile headless din fundal nu termină `img.decode()`: `openPage` aduce pagina în prim-plan, iar `master.js` limitează decodarea la 4 s.
- Fiecare pornire de Chrome folosește alt port (o instanță abia oprită poate ține portul vechi).
- Apelurile CDP au timeout; `film.js` reîncearcă un cadru pe o pagină nouă.
- Grăuntele se schimbă la 10 Hz, nu la 30 Hz (altfel MP4-ul are de 3× mai mulți MB).
- Cadrele intermediare sunt JPEG 95 (PNG e de ~6× mai lent din cauza grăuntelui); `--png` doar dacă e nevoie.
- În Git Bash, comenzile `adb` cu căi `/sdcard/...` au nevoie de `MSYS_NO_PATHCONV=1`.

## Stare și probleme găsite în aplicație (de raportat, nu de reparat aici)

- După „Șterge toate datele locale”, `JourneyScreen` intră în buclă și rămâne alb până la repornire → „Niciun zbor activ” nu apare în film.
- În engleză, aterizarea scrie „You landed in Londra Luton”.
- Pe telefon îngust, pastila de sus trunchiază zborul la „W6 …”.
- Nu există voce; subtitrările spun povestea. O voce viitoare se adaugă în mixul din `render/audio.js` după `out/subtitrari/vo.placeholder.srt`.
