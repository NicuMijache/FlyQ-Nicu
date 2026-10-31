# FlyQ — videoclipul de prezentare

Turul complet al aplicației FlyQ în **2:00** (+ 2 s end card), în stilul „de la schiță la sticlă”: fiecare capitol începe ca desen de caiet și devine ecranul real, Liquid Glass. Totul e o pagină HTML animată de un singur `gsap.timeline()`, randată cadru cu cadru (determinist) prin Chrome-ul instalat și codată cu ffmpeg.

## Pentru un coleg nou: cum continui în Claude Code

Pașii de mai jos sunt pentru Windows (proiectul a fost făcut și testat pe Windows 11).

### 1. Accesul și instalările (o singură dată)

1. Acceptă invitația pe GitHub la repo-ul `NicuMijache/FlyQ-Nicu` (e privat; fără invitație vezi 404).
2. Instalează, dacă nu le ai:
   - **Git**: https://git-scm.com
   - **Node.js 22 sau mai nou** (randatorul folosește WebSocket-ul inclus în Node). Verifică cu `node -v`.
   - **Google Chrome** (sau Edge). Randarea se face prin el, fără Playwright.
   - **Claude Code** (aplicația desktop sau CLI-ul `claude`).

### 2. Ia proiectul

```bash
git clone https://github.com/NicuMijache/FlyQ-Nicu.git
cd FlyQ-Nicu
git checkout video-prezentare
cd video-prezentare
```

Nu e nevoie de `npm install`: GSAP e deja în `src/vendor`, fonturile în `assets/fonts`, capturile pregătite în `assets/web`.

### 3. Pune ffmpeg (nu e în git, are ~100 MB)

În PowerShell, din folderul `video-prezentare`:

```powershell
$z = "$env:TEMP\ffmpeg.zip"
Invoke-WebRequest https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip -OutFile $z
(Invoke-WebRequest https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip.sha256 -UseBasicParsing).Content.Trim()
(Get-FileHash $z -Algorithm SHA256).Hash.ToLower()   # trebuie să fie identic cu rândul de mai sus
Expand-Archive $z "$env:TEMP\ffmpeg-x" -Force
New-Item -ItemType Directory -Force tools | Out-Null
Move-Item (Get-ChildItem "$env:TEMP\ffmpeg-x" -Directory | Select-Object -First 1).FullName tools\ffmpeg
tools\ffmpeg\bin\ffmpeg.exe -version
```

La final trebuie să existe `tools/ffmpeg/bin/ffmpeg.exe`.

### 4. Verifică că totul merge

```bash
node render/render.js --stills 0,64.6,121.9
node render/sheet.js
```

Deschide `out/stills/_sheet.png`: trebuie să vezi caietul cu ceasul, globul și logo-ul final. Apoi randează tot filmul (~10 min):

```bash
node render/film.js
```

### 5. Deschide Claude Code în folderul `video-prezentare`

Pornește Claude Code cu folderul `FlyQ-Nicu/video-prezentare` (în aplicația desktop: alegi folderul; în terminal: `cd video-prezentare` și apoi `claude`). Fișierul [CLAUDE.md](CLAUDE.md) se încarcă singur și îi explică lui Claude cum e construit proiectul, ce reguli are și cum se re-randează.

Exemple de cereri:

- „În capitolul Zbor (`src/scenes/s5-zbor.js`) schimbă cuvântul «Offline.» în «Fără internet.», re-randează doar capitolul și arată-mi 3 cadre-cheie.”
- „Fă eticheta de mână din Flo mai mare și mut-o mai sus; verifică pe cadre înainte de randare.”
- „Adaugă o subtitrare nouă în `src/subs.js` la 1:05 și refă subtitrările .srt/.vtt.”

### 6. Bucla de lucru

1. `git pull` înainte să începi.
2. Modifici (tu sau Claude) fișierul capitolului din `src/scenes/`.
3. Verifici pe cadre: `node render/render.js --stills <timpi>` și `node render/sheet.js`, sau live: `node render/serve.js` → http://localhost:5177/src/index.html?play.
4. Re-randezi doar capitolul schimbat: `node render/film.js --chapter <id>` (~3 min, refăcând și filmul final, teaserul și hook-ul). Pentru 9:16: `node render/vertical.js`.
5. `git add` + `git commit` (mesaje în română) + `git push`. Videourile din `out/` nu se comit: le trimiteți separat (Drive / WeTransfer).

Ca să nu vă suprapuneți: fiecare lucrează pe alt capitol (alt fișier din `src/scenes/`) și anunțați-vă înainte să schimbați `src/kit.js`, `src/master.js` sau `src/subs.js`, care sunt comune.

### 7. Capturi noi din aplicație (doar dacă e nevoie)

Ecranele din video sunt în `assets/web` (în git). Pentru capturi noi îți trebuie emulatorul Android cu aplicația pornită (`porneste-aplicatia.bat` din rădăcina repo-ului), apoi:

```bash
node render/adb.js tap Profil , wait 1500 , shot nume-captura
node render/prep-screens.js
```

Capturile brute (PNG) rămân doar local (`assets/screens`, ignorat de git); în video se folosesc cele din `assets/web`.

## Livrabile (`out/`)

| Fișier | Ce e |
|---|---|
| `FlyQ-tur-complet-1080p30.mp4` | filmul principal, 1920×1080, 30 fps, H.264 + AAC, 122 s (−14 LUFS) |
| `FlyQ-tur-complet-1080p30-web.mp4` | același film, fișier mai mic (CRF 23) pentru mesagerie / web |
| `FlyQ-teaser-45s.mp4` | hook + Călătorie + offline/glob + Flo + bilet + final |
| `FlyQ-hook-15s.mp4` | „Fără semnal.” → glob → Flo → logo |
| `FlyQ-*-vertical.mp4` | variantele 9:16 (1080×1920), reîncadrate pe zone (vezi mai jos) |
| `chapters/*.mp4` | fiecare capitol separat (se lipesc fără re-codare) |
| `subtitrari/FlyQ-ro|en.srt|vtt` | subtitrări RO + EN; `vo.placeholder.srt` = timpii pentru o voce viitoare |

Indexul capitolelor: [CAPITOLE.md](CAPITOLE.md). Acoperirea funcțiilor: [FEATURE-COVERAGE.md](FEATURE-COVERAGE.md). Storyboard: [STORYBOARD.md](STORYBOARD.md).

## Re-randare (o singură comandă)

```bash
node render/film.js
```

Face tot: sunetul, cele 9 capitole, filmul final, versiunea web, teaserul, hook-ul și subtitrările (~10 min).

Dacă schimbi un singur capitol (de ex. textul din Zbor), re-randezi doar capitolul acela și reasamblezi:

```bash
node render/film.js --chapter s5-zbor
```

Alte comenzi utile:

```bash
node render/film.js --assemble          # doar lipirea capitolelor + decupajele
node render/vertical.js                 # variantele 9:16 din filmul final
node render/film.js --scale 2           # 4K (lent)
node render/render.js --stills 12,64.6  # cadre-cheie → out/stills
node render/serve.js                    # previzualizare live: http://localhost:5177/src/index.html?play
```

Capitolele (id → interval): `s1-hook` 0–10 · `s2-bilet` 10–28 · `s3-calatorie` 28–46 · `s4-harta` 46–56 · `s5-zbor` 56–82 · `s6-flo` 82–94 · `s7-profil` 94–106 · `s8-toti` 106–116 · `s9-final` 116–122.

## Cum e făcut

- `src/index.html` + `styles.css`: scena 1920×1080 (hârtie, cer, scene, grăunte, vignetă).
- `src/master.js`: compune capitolele într-un timeline oprit și expune `window.__seek(t)`, `__duration`, `__cues`, `__chapters`.
- `src/sketch.js`: linii de mână (PRNG cu seed fix, nimic din `Math.random`), trasare DrawSVG, scris de mână.
- `src/paper.js`: hârtia, grăuntele (10 Hz, ca „line boil”), cerul în zori care se întinde ca o pată de acuarelă, cerul saturat din modul avion.
- `src/brand.js`: semnul FlyQ și loader-ul, după `FlyQLogoAnimated.tsx` / `FlyQLoader.tsx`.
- `src/kit.js`: telefonul cu capturi reale (coordonate în pixelii capturii), zoom, tap, etichete, săgeți, cercuri, bife, contoare deterministe.
- `src/scenes/s1…s9`: capitolele. `src/subs.js`: scriptul vocii RO/EN cu timpi.
- `render/render.js`: Chrome headless prin CDP (WebSocket din Node, fără Playwright). Cadre JPEG 95: de ~6× mai rapid decât PNG (`--png` pentru fără pierderi).
- `render/film.js`: capitole → MP4 → lipire + sunet + decupaje. `render/audio.js`: muzica și efectele, sintetizate local, normalizate la −14 LUFS.
- `render/adb.js`, `render/prep-screens.js`: capturile de pe emulator (bara de stare a emulatorului e înlocuită cu una curată, 10:00).
- `render/vertical.js`: 9:16 compus din zone (titlul capitolului sus, telefonul / globul / grila la mijloc, subtitrări jos) peste un fundal estompat; nu e un simplu crop.

## Sursele materialelor

- **Ecrane:** capturi reale de pe emulatorul `Pixel_8_API_35`, aplicația nemodificată (`assets/screens`, pregătite în `assets/web`). Globul: înregistrare reală a ecranului Zbor (`assets/rec/globe-live.mp4` → `assets/globe`).
- **Reconstruite fidel după cod** (pentru că pe emulator se întâmplă prea repede sau camera e simulată): stările scanării (lanterna, linia, „Cod găsit”, după `ScanScreen.tsx`), animația de pornire (după `FlyQSplashIntro.tsx`), loader-ul animat, instrucțiunile de pe planul schițat și banda „Ai deviat…” (texte reale din `ro.ts`).
- **Marcat „în curând”:** harta desenată a terminalului, filtrele, centrarea pe poziție și vederea 2.5D (există doar ca texte în `ro.ts`, nu în ecrane).

## Licențe

- Fonturi (toate SIL Open Font License, copiate din `skills/skills/canvas-design/canvas-fonts`): Big Shoulders, Bricolage Grotesque, Instrument Serif, Nothing You Could Do, JetBrains Mono. Licențele sunt în `assets/fonts`.
- GSAP 3.15 și pluginurile lui (gratuite de la 3.13), din `AirportApp/node_modules`.
- Muzica și efectele: sintetizate de `render/audio.js`, fără material extern.
- Harta din glob: © OpenStreetMap · OpenMapTiles · Mapzen (atribuirea apare în capturi).
- ffmpeg 9.0.2 „essentials” de pe gyan.dev (portabil, în `tools/`, necomis; SHA256 verificat).

## De știut

- Nu există voce: subtitrările spun povestea. Pe Windows nu e instalată nicio voce TTS românească. Când există o voce înregistrată, se adaugă în mixul din `render/audio.js`, după timpii din `vo.placeholder.srt`.
- `out/`, `tools/` și fișierele video/audio mari nu se comit (vezi `.gitignore`).
