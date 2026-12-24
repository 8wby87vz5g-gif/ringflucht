# GAMEMONETIZE-01 – RINGFLUCHT Upload-Paket

Stand: 24.12.2026. Erzeugt mit `tools/build-gamemonetize.mjs` aus dem Spielstand von `main`.

## Spiel

- Name: RINGFLUCHT
- GameMonetize-Eintrag: Nr. 100890
- Game ID: `pb2k9piqgbbqvqjnteq6cv69tpw3d90i`
- Kategorien: Arcade, Hypercasual
- Mobil: ja
- Anteil: 45 % (nicht exklusiv)

## Paket

`dist/gamemonetize/ringflucht-gamemonetize.zip` (34.002 Bytes)

Inhalt, `index.html` liegt in der ZIP-Wurzel:

- `index.html`
- `impressum.html`
- `datenschutz.html`

SHA-256: `7f5b66891d891700225b0d112baf111da45465f4ed949030b4ca962345b87159`

## SDK

Beim Start wird `https://api.gamemonetize.com/sdk.js` geladen und `window.SDK_OPTIONS` mit der Game ID gesetzt.

- Anzeige beim Spielstart
- Interstitial nach dem Rundenende
- „Zweite Chance“ über `sdk.showBanner()` und `SDK_GAME_START`
- Pause/Mute über `SDK_GAME_PAUSE` und `SDK_GAME_START`

Kein iframe. Keine schwebenden More-Games-Buttons. Keine externen Werbeskripte im Paket; der AdMob-Code läuft nur in der nativen App (Capacitor) und ist im Portal-Build abgeschaltet.

## Store-Bilder

`dist/gamemonetize-store/`

- `ringflucht-512x384.jpg` – SHA-256 `669dfa098ed5c0fd25e5404cd7cbb09ad0e794b95b7e000cff6be4ed101080c8`
- `ringflucht-512x512.jpg` – SHA-256 `f304ccd9f6674dd98213dd57ff6f2113544dec6edb1e7efdedfe47edbaae4c15`
- `ringflucht-512x340.jpg` – SHA-256 `3075a21e9746e29a850fe48610e64de9b369ab4e88f882b27f8bcdedf2eb9d81`

Screenshot 1280x720 liegt in `ringflucht/shots/`.

## Grenzen

Die Live-Seite https://ringflucht.muray-d.de und die Pakete für CrazyGames, itch.io und Y8 bleiben unverändert. Upload, „Verify Game“, „Request Activation“ und Auszahlungseinstellungen macht Murat im Portal.
