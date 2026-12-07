# Richard 2.0 – YouTube-Langvideos (16:9, 10–15 min)

Neon-Welt aus dem Richard-Finance-Account (`tiktok-videos`), aber Richard mit Gesicht, Gesten und Lippensync.
Canvas 2D (kein WebGL) → ca. 0,1 s/Frame, ein 11-Minuten-Video rendert in 4 Teilen parallel in ~12 min.

## Engine (`engine/`)
- `core.js` – Canvas 1920×1080, Kamera (Zoom/Schwenk pro Szene), UI-Bausteine (text, pill, stamp, panel, bar, arrow, coinFlow, check/cross),
  Untertitel (seit 04.12.2026 AUS – Nutzerwunsch; nur mit `setup({captions: true})`), Timeline, `wi()`-Wortsuche.
- `characters.js` – `actor(kind, {x, s, talk, keys, enter, exit, prop})`. Figuren: richard, finanzamt, nurse, son, daughter, wife, banker, judge, normal.
  Posen: idle, point, pointUp, pointDown, up, hip, hold, shrug, chin, wave, present, count, fist, phone, cross, give.
  Ausdrücke: neutral, smug, happy, laugh, shock, angry, worried, sad, thinking, serious, wink.
  Weiche Übergänge (0,3 s) zwischen Keyframes, Blinzeln automatisch, Mund aus `mouth.json` (nur `talk: true`).
- `sets.js` – Kulissen `SETS.office|finanzamt|villa|bank|court|hospital|living|stage` + Requisiten (building, house, yacht, doc, chartLine,
  gift, hourglass, factory, calendar, scales, etfJar, moneyStack, palm).
- `prep.py` – Kapitel-MP3s + Transkripte → `voice.wav` (Tempo 1,1, Pause 1,8 s vor jedem Kapitel), `words.json`, `chapters.json`, `mouth.json`.
- `audio.py` – ruhige Musik (Akkorde wechseln pro Kapitel), SFX, Ducking → `audio/mix.wav`.
- `render.mjs` – Playwright → ffmpeg. `--stills 1,5,…`, `--from/--to/--out` für Teile, `--sfx-only`.

## Ablauf neue Folge (`epXX/`)
1. `script.json` (Kapitel, Zahlen ausgeschrieben, Richard spricht in Ich-Form), ~1.500–1.700 Wörter ≈ 10–12 min (bewusst nicht länger – ElevenLabs-Credits). Inhaltsdichte wie ep01 beibehalten (mehrere Punkte pro Folge sind gewünscht).
   - Intro kurz: Hook + „Ich bin Richard“ + Ankündigung in max. ~25 s gesprochen, danach sofort das erste Kapitel.
   - „Keine Steuer-/Finanzberatung“ NICHT sprechen – nur als kurze Einblendung im Intro (ca. 4 s, z. B. kleines Panel unten/oben) und in der Beschreibung.
2. ElevenLabs: je Kapitel EIN Take (Rob `5euSC8RarC3AHrZ242sr`, `eleven_v4`) → `audio/cN_raw.mp3`; Transkript → `audio/cN_words.json`.
3. `cd youtube && npm install && python3 engine/prep.py epXX 1.1 1.8`
4. `epXX/video.js` (Vorlage `ep01/video.js`): Szenen in Skript-Reihenfolge, Anker mit `w('Wort')` (Cursor läuft mit).
   - KEINE Untertitel (Nutzerwunsch). Unteren Bildbereich darf die Grafik jetzt mitnutzen.
5. Stills: `node engine/render.mjs epXX --stills …`
6. Render: 4 Teile parallel (`--from/--to/--out epXX/parts/pN.mp4`), dann `./make_yt.sh epXX Titel`.
7. Zu JEDER Folge `epXX/beschreibung.txt`: klickstarker Titel (≤ 60 Zeichen, ergänzt das Thumbnail statt es zu wiederholen, ehrlich – kein falsches Versprechen) + 2 Alternativen, 2–3 Sätze Teaser, Kapitelmarken, Quellen; darunter der feste Block aus `beschreibung_vorlage.txt`. Beides dem Nutzer im Chat mitgeben.
8. Thumbnail: `epXX_thumb/video.js`, `node engine/render.mjs epXX_thumb --stills 0.5`.

## Folgen
- ep01 (28.11.2026) – Warum zahlen Millionäre weniger Steuern als du? (Holding, Lombardkredit, Schenkung alle 10 J., Verschonung Betriebsvermögen + BVerfG 13.10.2026) → nächste: Wirecard
- ep02 (01.12.2026) – Wirecard: Wie 1,9 Milliarden verschwanden (Aufstieg, Warnsignale, Absturz, Marsalek, Prozess/Urteil offen, 5 Warnsignale) → nächste: Familienstiftung (Vermögen über Generationen schützen)
- ep03 (04.12.2026) – Die Familienstiftung (Aldi-Hook, Zusammenhalt, 15,8 % statt 47,5 %, Erbersatzsteuer alle 30 J., Nachteile, 4 Prinzipien) → nächste: Immobilien nach 10 Jahren steuerfrei verkaufen (§ 23 EStG)
- ep04 (07.12.2026) – Immobilien nach 10 Jahren steuerfrei verkaufen (10-Jahres-Regel, AfA-Hinzurechnung 150k→178,8k ≈ 75k Steuer, Eigennutzung 3 Kalenderjahre, Drei-Objekt-Grenze, Erben/Schenken, GmbH vs. privat, beleihen statt verkaufen) → nächste: Cum-Ex (True Crime: größter Steuerraub)

## Zeitplan
- PAUSIERT seit 07.12.2026 (Wunsch des Nutzers): geplante Aufgabe deaktiviert. Beim Fortsetzen: ep05 = Cum-Ex.
- Geplante Aufgabe täglich 13:17 (Berlin): prüft das Datum der letzten Folge oben; erst wenn ≥ 3 Tage vergangen sind (seit 01.12.2026; vorher 4), entsteht die nächste Folge (fertig bis 16 Uhr). Sonst sofort beenden.
- Nach jeder Folge hier unter „Folgen“ mit Datum eintragen (das Datum steuert den 3-Tage-Rhythmus) und „nächste:“ festlegen.
