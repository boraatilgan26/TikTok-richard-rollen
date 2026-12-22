# TikTok-Shop-Videos (ab 22.12.2026)

Der Nutzer schickt Produkte (Screenshots aus TikTok Shop, Affiliate). Pro Produkt mehrere Videos mit **unterschiedlichen Hooks**, 15–30 s.

## Format
- Feste Figuren: **Ben** (Chaot, macht alles falsch) und **Mia** (weiß Bescheid), Gastfiguren je Hook. Richard kommt NICHT vor.
- Hook = Bild 1: Titel steht ab Frame 0, Produkt sofort sichtbar. Ende: `cart()` (Warenkorb unten) + Hinweis.
- Produkt immer als echtes, freigestelltes Foto (`videos_shop/pXX/assets/`), App-Elemente vorher entfernen.
- Nur Aussagen, die auf Produktseite/Etikett lesbar sind. Preis/Bewertungen nicht einbauen (ändern sich, TikTok zeigt sie selbst).
- Nahrungsergänzung: KEINE Wirkversprechen (Stress, Schlaf, Hormone …), auch nicht angedeutet; Warnhinweis einblenden.
- NIE „Anzeige“ ins Video oder Cover schreiben (Wunsch des Nutzers) – das übernimmt TikToks eigene Werbekennzeichnung beim Posten.
- Wichtiges zwischen y=200 und y=1530 halten (TikTok-Oberfläche).

## Technik
- `engine/shop.js`: Figuren, `horse`, `product`, `lens`, `title`, `fact`, `cart`, `disclaimer`, Wort-Untertitel, `setup().at(wort)` (fortlaufende Anker), `run`.
- Stimme Rob, 1 Take, Tempo 1.2, ~60–75 Wörter. Wortzeiten stehen direkt in `creative_get_flow_run_status` (`media[].words`) → keine Transkription nötig.
- `./make.sh videos_shop/p01a Name`; Cover = Standbild aus dem Hook.

## Videos
- p01 PlantDEA Bio-Ashwagandha: a „Geruch des Pferdes“ · b „STOPP! Kauf kein …“ · c „Wetten, du kannst das nicht aussprechen?“
