# 3D-Erklärvideos (neues Format ab 29.11.2026)

Referenz: 3 Videos vom Kanal „Mildly Elsewhere“ (stilisierte 3D-Renderings, Problem→Lösung-Kette, Whip-Übergänge, mittige weiße Untertitel).

## Format-DNA
- Hook = erster Satz zeigt sofort ein Problem/etwas Seltsames („Wenn du … baust, hast du ein Problem.“). Kein Intro.
- Kette: „Aber … / Also … / Stattdessen … / Darum …“. Kurze Sätze, Präsens, „du“-Ansprache.
- Ende: Pointe, die den Zuschauer betrifft (kein CTA nötig).
- Bild: ständige Kamerafahrt, harte Schnitte mit Whip-/Zoom-Unschärfe, Querschnitte/Nahaufnahmen der Technik.
- Untertitel: weiß, schlicht (Liberation Sans 40px @720p), Schatten, ~67 % Bildhöhe, 2–4 Wörter.
- 720×1280, 24 fps, ~55–70 s. Stimme Rob (eleven_v4), Tempo 1.0, EIN Take.

## Technik
- `engine3d/world.js`: Three.js-Welt (Licht/Schatten, Himmel, Bausteine box/cyl/tree/car/water/particles), Kamera `camPath`,
  2D-Kompositor `composite` (Whip-Blur, Tönung, Overlays), `subtitle`, `makeChunks`.
- `engine3d/render3d.mjs` (SwiftShader) + `make3d.sh videos3d/eXX Name` (~4 min Render für 56 s).
- Folge = `videos3d/eXX/video.js` mit `shots[]` (t0, setup, cam-Posen, update, tint, overlay). Nahaufnahme-Sets weit weg (x=5000+).

## Folgen
- e01 – Warum Brücken atmen (Dehnungsfuge/Fingerübergang, Lager) – 56 s
