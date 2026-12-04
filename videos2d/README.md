# „Meistgesucht“ – Die meistgesuchte Person jedes Landes (Format ab 01.12.2026)

Referenz: 3 Videos „Every country's most wanted person“ (Kanal mostwanted_world). Auf Deutsch, Serie mit Teilen pro Land.

## Format-DNA
- Hook 0–2,5 s: Titel oben „JEDES LAND UND SEINE / MEISTGESUCHTE PERSON“ (Anton, weiß/gelb), wehende Flaggen wechseln alle ~0,34 s,
  davor schwarze Silhouette mit goldenem Glow. Dann Globus dreht zum Land (Fadenkreuz) → Karte, Land in Flaggenfarben mit
  Zielrahmen, „TEIL N“ gelb + LANDNAME rot groß.
- Schock-Zahl („2.000.000.000 €“ + Stempel „WEG.“), dann „Verschwunden.“
- Lebenslauf in Stationen: Schreibmaschinen-Label oben links („WIEN · 1980“ / Untertitel), flache Vektor-Szenen
  (Skyline, Turm, Büro, Abflugtafel, Karte mit Fluglinie, Dokumente + Stempel GEFÄLSCHT/GEFEUERT/FALSCH, Fahndungsplakate).
- Wendung „Und dann wird es noch dunkler.“, Ende: Pinnwand „BIS HEUTE GESUCHT“, Globus + „WELCHES LAND KOMMT ALS NÄCHSTES?“ /
  „Der Kommentar mit den meisten Likes entscheidet“ → nächstes Land aus den Kommentaren (Nutzer fragen).
- Untertitel: Anton 60 px, 1–3 Wörter, Schlüsselwörter (Orte, Zahlen, Namen) gelb, ~36 % Höhe. Schnitt alle 1,5–3 s, Whip-Blur.
- Stimme Rob (eleven_v4), EIN Take, Tempo 1.2, ~190–200 Wörter → ~70–75 s.
- Fakten MÜSSEN stimmen: nur gut belegte Fakten; Unbewiesenes mit „Recherchen zufolge“/„soll“ kennzeichnen (echte Personen!).

## Technik
- `engine2d/noir.js`: Canvas-2D-Engine (Hintergründe, Figuren `person`, Requisiten, Flaggen `flag/wavyFlag`, `globe`/`mapView`/
  `countryFlag`/`flight`/`cityDot` via d3-geo + world-atlas (ISO-Nummern, z. B. 276 = DE), Texte `txt/popTxt/stamp/locLabel`,
  `caption`, `compose` (Zoom, Whip, Vignette, Korn)).
- Folge = `videos2d/mXX/video.js`, gerendert über dieselbe Pipeline: `./make3d.sh videos2d/mXX Name` (~4 min).
  make3d.sh exportiert IMMER 1080×1920 (Wunsch des Nutzers), crf 23 / max 5 Mbit/s → ~50 MB (Filmkorn bläht sonst auf → Download scheitert).
  Nur neu exportieren: `SKIP_RENDER=1 ./make3d.sh videos2d/mXX Name`.
- Cover: `window.COVER_SCENE` in video.js + `node engine3d/cover.mjs videos2d/mXX --title "A|B|C" --hl 1 --y 0.04 --font anton`.

## Folgen
- m01 – Teil 1 Deutschland: Jan Marsalek (Wirecard, ~1,9 Mrd. €, Flug Bad Vöslau→Minsk, Moskau, Priester-Tarnidentität,
  Spionagering London verurteilt 2025) – 74 s
- m02 – Teil 2 Schweiz: Walter Stürm, „Ausbrecherkönig“ (Schweiz hat keine öffentliche Most-Wanted-Liste → historischer Fall;
  Goldach 1942, ~8 Ausbrüche, Regensdorf Ostern 1981 „Bin beim Ostereiersuchen“, Hungerstreik 1987 110 Tage, frei 1998,
  stirbt 1999 in U-Haft Frauenfeld, Film 2021) – 73 s
- m03 – Teil 3 Italien: Matteo Messina Denaro (Castelvetrano 1962, Falcone/Borsellino 1992, Bomben 1993, 30 J. Flucht,
  gefasst 16.01.2023 Klinik La Maddalena Palermo als „Andrea Bonafede“, Versteck Campobello di Mazara, †25.09.2023) – 76 s
