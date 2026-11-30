# 3D-Erklärvideos (neues Format ab 29.11.2026)

Referenz: 3 Videos vom Kanal „Mildly Elsewhere“ (stilisierte 3D-Renderings, Problem→Lösung-Kette, Whip-Übergänge, mittige weiße Untertitel).

## Format-DNA
- Hook = erster Satz zeigt sofort ein Problem/etwas Seltsames („Wenn du … baust, hast du ein Problem.“). Kein Intro.
- Kette: „Aber … / Also … / Stattdessen … / Darum …“. Kurze Sätze, Präsens, „du“-Ansprache.
- Ende: Pointe, die den Zuschauer betrifft (kein CTA nötig).
- Bild: ständige Kamerafahrt, harte Schnitte mit Whip-/Zoom-Unschärfe, Querschnitte/Nahaufnahmen der Technik.
- Untertitel (ab e02, Wunsch des Nutzers „ansprechender“): `subtitle2` – Montserrat 900, dicke schwarze Kontur, aktives Wort gelb (#ffd93d), Pop-in, max. 3 Wörter.
- **Mindestens 60 s** (Wunsch des Nutzers) → Skript ~185–200 Wörter. **Richard kommt hier NICHT vor** (eigenes Thema).
- Optik nah an den Referenzen: Querschnitte mit Erdschichten, Arbeiter mit Warnweste/Helm, abgerundete Kanten, Tiefenschärfe in Nahaufnahmen, 2D-Labels (Maße/Temperaturen).
- 720×1280, 24 fps. Stimme Rob (eleven_v4), Tempo 1.0, EIN Take.

## Cover (Wunsch des Nutzers: JEDES Video mit Cover)
- `node engine3d/cover.mjs videos3d/eXX --t <Sekunde> --title "ZEILE1|ZEILE2|ZEILE3" --hl 1` → `videos3d/eXX/cover.jpg` (1080×1920).
  Frame ohne Untertitel, oben abgedunkelt, Titel als „Warum …?“-Frage, Schlüsselwort groß in Gelb (`--hl` = Zeilenindex).
- Frame mit klarem Querschnitt/Motiv wählen, ohne 2D-Labels. Cover zusammen mit MP4 + caption.txt schicken und committen.

## Technik
- `engine3d/world.js`: Three.js-Welt (Licht/Schatten, Himmel, Bausteine box/cyl/tree/car/water/particles), Kamera `camPath`,
  2D-Kompositor `composite` (Whip-Blur, Tönung, Overlays), `subtitle`, `makeChunks`.
  v2: `render3d(dof)` (Bokeh+Bloom), `rbox`, `worker`/`animWorker` (walk/dig/idle), `subtitle2`, `makeChunks2`.
- `engine3d/render3d.mjs` (SwiftShader) + `make3d.sh videos3d/eXX Name` (~4 min Render für 56 s).
- Folge = `videos3d/eXX/video.js` mit `shots[]` (t0, setup, cam-Posen, update, tint, overlay). Nahaufnahme-Sets weit weg (x=5000+).

## Folgen
- e01 – Warum Brücken atmen (Dehnungsfuge/Fingerübergang, Lager) – 56 s
- e02 – Warum deine Wasserleitung so tief liegt (Frostgrenze 0,8–1 m, Eis +9 %, 10 m ≈ 10 °C, unter dem Fundament, Absperrventil Gartenhahn) – 73 s
- e03 – Warum liegt Schotter unter den Schienen? (Lastverteilung, Drainage, gebrochenes Gestein 31,5/63 mm, lückenlos verschweißt, bis 60 °C, Gleisverwerfung, Stopfmaschine) – 77 s
