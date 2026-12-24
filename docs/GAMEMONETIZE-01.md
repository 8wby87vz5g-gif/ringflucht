# RINGFLUCHT bei GameMonetize

Stand 24.12.2026. Eintrag 100890, Status „In review“. Aktivierung beantragt am 24.12.2026 gegen 23:00 Uhr MEZ.

## Paket
- Bauen: `node tools/build-gamemonetize.mjs` (andere Portal-Pakete bleiben unberührt)
- Testen: `node scripts/test-gamemonetize.mjs`, Browserpfad über `CHROME_PATH`
- Hochgeladen: `dist/gamemonetize/ringflucht-gamemonetize.zip`, SHA-256 `d447dd7b972fb2b42067b5a599e2044172747ec8e398ecc176ceb58fdc8b2d92`
- Ein neuer Build hat wegen der Zeitstempel im ZIP eine andere Prüfsumme. Maßgeblich ist die eingecheckte Datei.
- Bilder: `dist/gamemonetize-store/`, Prüfsummen in `dist/gamemonetize-store/SHA256SUMS`

## Werbung
- SDK laut https://github.com/MonetizeGame/GameMonetize.com-SDK. Die Game ID ist öffentlich und steht im Paket.
- Werbung kommt nur auf Wunsch für die „Zweite Chance“ oder nach jeder dritten freien Runde, nie beim Laden.
- `SDK_GAME_PAUSE` hält das Spiel an und schaltet es stumm, `SDK_GAME_START` setzt es fort.
- Das SDK meldet keine Belohnung. Die zweite Chance gibt es nur, wenn eine Werbung begonnen hat und beendet wurde.

## Behobene Fehler gegenüber dem vorher hochgeladenen Paket (index.html 27f67d3349547f4d…)
1. „Zweite Chance“ reagierte nicht: `adsAllowed()` verlangte ein eigenes AdSense-Konto.
2. Das Spiel lief während einer Werbung weiter.
3. Meldete der Rahmen beim Start Breite 0, erschienen keine Ringe (2 von 32 Teststarts).

## Getestet
- 80 von 80 Prüfungen mit nachgestelltem SDK: Computer im Rahmen, iPhone 13 und Pixel 7 als Browser-Nachbildung.
- Im Prüffenster von GameMonetize: Spielstart, Testwerbung, Fortsetzung nach der Werbung.
- Nicht getestet: echte bezahlte Werbung, echte Telefone.

## Offen
- Bestenliste: Der Server lehnt Anfragen von GameMonetize ab. Sie ist im Paket ausgeblendet. Die Adressen sind in `worker/src/index.js` vorbereitet, aber nicht ausgerollt. Danach `LEADERBOARD = true` setzen, neu bauen und hochladen.
- Der angepasste Datenschutztext ist ein Entwurf und rechtlich nicht geprüft.
- Die Live-Seite und `main` sind unverändert.
