// Scriptul vocii (VO) cu timpi, în română și engleză. Sursa unică pentru subtitrările din video
// și pentru fișierele .srt/.vtt (render/subs.js). Până există voce, subtitrările spun povestea.
(function (root) {
  const SUBS = [
    [0.5, 3.0, 'Aeroportul. Ceasul merge mai repede decât tine.', 'The airport. The clock runs faster than you.'],
    [3.1, 5.1, 'Poarta? Securitatea? Bagajul?', 'The gate? Security? Your bag?'],
    [5.3, 9.6, 'FlyQ pune totul într-un singur loc.', 'FlyQ puts it all in one place.'],
    [10.6, 14.8, 'Adaugi biletul în trei feluri: îl scanezi, lipești codul sau pornești cu demo-ul.', 'Add your ticket three ways: scan it, paste the code or start with the demo.'],
    [15.2, 20.2, 'FlyQ citește codul și îți spune pe loc dacă e valid.', 'FlyQ reads the code and tells you right away if it is valid.'],
    [21.2, 27.3, 'Și îl păstrează doar pe telefonul tău.', 'And keeps it on your phone only.'],
    [28.6, 33.6, 'Vezi cât mai ai până la îmbarcare și fiecare pas prin aeroport.', 'See how long until boarding and every step through the airport.'],
    [34.0, 39.0, 'Check-in, securitate, pașapoarte, poartă. Știi ce să pregătești.', 'Check-in, security, passports, gate. You know what to get ready.'],
    [39.4, 45.6, 'Bifezi ce ai trecut, iar dacă întârzii, FlyQ te grăbește.', 'Tick off what you passed, and if you run late, FlyQ hurries you.'],
    [46.6, 51.2, 'În terminal, ruta se calculează singură și te conduce pas cu pas.', 'In the terminal, the route plans itself and guides you step by step.'],
    [51.4, 55.6, 'Dacă o iei pe alt drum, recalculează.', 'Take a wrong turn and it recalculates.'],
    [56.6, 58.8, 'Traseul e deja descărcat.', 'The route is already downloaded.'],
    [59.0, 60.4, 'Urci în avion… și semnalul dispare.', 'You board… and the signal is gone.'],
    [60.4, 62.4, 'FlyQ nu.', 'FlyQ is not.'],
    [62.6, 66.8, 'Globul, ruta și ora aterizării sunt toate în telefon.', 'The globe, the route and the landing time are all on your phone.'],
    [67.0, 71.8, 'Altitudine, viteză, timp rămas — fără internet.', 'Altitude, speed, time left — no internet.'],
    [72.0, 76.8, 'Cu GPS, poziția e exactă; fără, o estimăm din orar. Afli ce survolezi.', 'With GPS the position is exact; without it, we estimate from the schedule. See what you fly over.'],
    [77.0, 81.6, 'La aterizare îți spune ce urmează: controlul, ora locală, drumul spre oraș.', 'On landing it tells you what is next: passport control, local time, the way into town.'],
    [82.6, 87.6, 'Ai o întrebare? Flo, asistentul de călătorie, îți răspunde.', 'Got a question? Flo, your travel assistant, answers.'],
    [88.0, 93.6, 'Despre zbor, telefon sau turbulență. Fără internet, în română sau engleză.', 'About the flight, your phone or turbulence. Offline, in Romanian or English.'],
    [94.6, 99.6, 'În Profil controlezi tot: limba, biletele, accesibilitatea.', 'In Profile you control it all: language, tickets, accessibility.'],
    [100.0, 105.6, 'Datele rămân pe telefonul tău, iar cu o atingere le ștergi.', 'Your data stays on your phone, and one tap erases it.'],
    [106.4, 110.4, 'Telefoane mici sau mari, tablete, două limbi.', 'Small or large phones, tablets, two languages.'],
    [110.6, 115.6, 'Sticlă, mișcare fluidă. Fiecare detaliu, gândit.', 'Glass, fluid motion. Every detail, considered.'],
    [116.4, 119.8, 'FlyQ. Zbori mai liniștit.', 'FlyQ. Fly calmer.'],
  ];
  if (typeof module !== 'undefined' && module.exports) { module.exports = SUBS; return; }

  const FQ = root.FQ;
  /** Subtitrările din video: o pastilă de sticlă jos, pe centru */
  FQ.buildSubs = function (tl, layer) {
    SUBS.forEach(([a, b, ro]) => {
      const el = FQ.div('abs', layer, ro, {
        left: '50%', top: '1004px', transform: 'translateX(-50%)', maxWidth: '1500px', padding: '10px 26px', borderRadius: '24px', whiteSpace: 'nowrap',
        background: 'rgba(255,255,255,.72)', border: '1.5px solid rgba(255,255,255,.95)', boxShadow: '0 10px 30px rgba(46,91,255,.14)',
        fontSize: '30px', fontWeight: 400, color: FQ.C.text, opacity: 0,
      });
      gsap.set(el, { xPercent: -50, x: 0, left: 960, transform: '' });
      tl.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', immediateRender: false }, a);
      tl.to(el, { opacity: 0, duration: 0.2, ease: 'power1.in' }, b - 0.2);
    });
  };
})(this);
