# NEXUS – Projektstatus RINGFLUCHT

Stand: 18. Dezember 2026 (Final Release 5.0). Nur tatsächliche Daten und Prüfungen.

## Projekt
- Name: RINGFLUCHT (Neon-Arcade, HTML5, eine Datei)
- GitHub: https://github.com/8wby87vz5g-gif/ringflucht
- Sicherung vor Launch 2.0: Tag `backup-vor-launch2`

## Veröffentlichungen
| Ort | URL | Status |
|---|---|---|
| Eigene Domain (Cloudflare Worker `ringflucht-web`) | https://ringflucht.muray-d.de/ | live, Stand 5.0 (inkl. Fix „Freies Spiel“) |
| APK-Download | https://ringflucht.muray-d.de/downloads/ringflucht.apk | live, Android 5.0.0 Release-Build ohne Testwerbung/Testkäufe, per HTTPS |
| GitHub Pages | https://8wby87vz5g-gif.github.io/ringflucht/ | live, aktueller Stand (Push 18.12.2026) |
| itch.io | https://ringflucht.itch.io/ringflucht | live, Spenden eingerichtet |
| CrazyGames | Developer Portal | Paket fertig, SDK-Test bestanden, **nicht eingereicht** (unabhängiger Test fehlt; neue Einreichungen pausieren 21.12.–10.01.) |
| GameDistribution | Developer Portal | Paket fertig, SDK-Test bestanden, **nicht eingereicht** (Anmeldung/Seitenfehler) |
| GamePix | my.gamepix.com | Paket fertig, SDK-Test bestanden, **nicht eingereicht** (Anmeldung nötig) |
| Y8 | developer.y8.com | Paket fertig, SDK lädt; App-ID/Game-ID fehlen, **nicht eingereicht** |
| Poki | – | nicht begonnen (Exklusivität) |

## API
- Worker: `ringflucht-api` → https://ringflucht-api.luedeckemurat.workers.dev
- D1: `ringflucht-scores`
- Endpunkte: `GET /api/board?date=|week=`, `POST /api/session`, `POST /api/score`, `POST /api/event`, `POST /api/iap/verify`, `GET /api/stats`
- Neu 18.12.2026: `Origin: https://localhost` (Capacitor-App) ist erlaubt. Vorher blockierte die CORS-Regel Bestenliste, Zeiten und Zählung in der Android-App. Deployt und geprüft (Antwort 200 mit `Access-Control-Allow-Origin: https://localhost`).

## Mobile Global Launch 4.0 (18.12.2026)
- PWA live und installierbar (Manifest, Icons, Service Worker, Offline-Spiel, Update-Hinweis).
- Android: Capacitor 7, `de.muray.games.ringflucht`; iOS-Projekt vorbereitet, Build blockiert (kein Mac/Xcode).
- AdMob nur Testanzeigen, Shop nur Testmodus, keine echten Einnahmen.

## Final Release 5.0 (18.12.2026)

### Android-App 5.0.0
- Version 5.0.0, versionCode 2, Ziel-API 36 (Android 16, seit 31.08.2026 Play-Pflicht), Mindest-API 23.
- Bisherige 4.0-Builds enthielten den Spielstand vor der endlosen Schwierigkeit (geprüft: alte AAB hatte die neue Formel nicht). 5.0 enthält alles: endlose Schwierigkeit, Stufen, `overFree`-Fix, CORS-Fix.
- Neu gebaut und signiert mit lokalem Upload-Schlüssel (nicht im Git):
  - `dist/ringflucht-5.0.0-release.aab` (ca. 20,3 MB, für Play)
  - `dist/ringflucht-5.0.0-release.apk` (ca. 20,6 MB, Direktdownload)
  - `dist/ringflucht-5.0.0-debug.apk` (ca. 23,3 MB)
  - Alte 4.0-Dateien verschoben nach `dist/archive-4.0/`.
- APK auf dem Desktop: `C:\Users\luede\Desktop\RINGFLUCHT-5.0.0.apk`.
- Android-SDK: `platforms;android-36` und `build-tools;36.0.0` installiert; Android Gradle Plugin 8.10.1, Gradle 8.11.1. Build erfolgreich.
- Im Emulator (Pixel 7, Android 15/API 35) installiert und geprüft:
  - Weißer Streifen oben im Vollbild behoben (dunkler Fensterhintergrund).
  - Menü, Bestenliste und Zählung laden wieder (CORS-Fix).
  - Einwilligungsdialog, Belohnte Werbung mit offizieller Google-Testanzeige: „Test Ad“ → „Reward granted“ → zweite Chance wurde gewährt (Runde lief weiter, Zeit stieg von 2,9 s auf 4,9 s).
  - Vollbild-Testanzeige nach der 3. freien Runde erschien („Test Ad“, „Ad 1 of 2“), danach zurück zur Ergebnisanzeige. Keine Werbung während einer laufenden Runde.
  - Shop-Testkauf „Remove ads“: „Owned“ + Hinweis „Test purchase (no charge)“; nach App-Neustart weiter „Owned“.
  - „Restore purchases“ im Testmodus: Hinweis „Test mode: purchases exist only on this device.“ (echte Wiederherstellung braucht Play Billing/App Store).
- Nachweise (verkleinerte Screenshots): `marketing/screenshots/app-5/` (`rewarded-testad.jpg`, `interstitial-testad.jpg`, `shop-testpurchase-persisted.jpg`, `shop-restore-testmode.jpg`, `menu-app.jpg`).
- Play-Vorbereitung: `docs/PLAY-RELEASE-5.0.md` (Voraussetzungen geprüft, Store-Texte, Daten-Sicherheit-Vorlage, Ablauf).
- Store-Grafiken: 5 echte Screenshots 1080×1920 in `marketing/store/screenshots/`, Feature-Grafik 1024×500 `marketing/promo/feature-graphic-1024x500.png`, Icon 512×512 `pwa/icons/icon-512.png`.
- QR-Codes und QR-Werbegrafiken in `marketing/qr/` (Ziel APK-Download und PWA).

### Google-Play-Voraussetzungen (geprüft 18.12.2026)
- 25 USD einmalig, Identitätsprüfung, Kredit-/Debitkarte, Geräteprüfung mit Android-Telefon.
- AAB Pflicht; Ziel-API 36 seit 31.08.2026 (erfüllt).
- Neue persönliche Konten (nach 13.11.2023): geschlossener Test mit mind. 12 Testern, 14 Tage durchgehend angemeldet, dann Produktionsantrag.
- 16-KB-Seitengrößen: ab 01.02.2027 für Updates Pflicht (vor Produktion prüfen).
- Datensicherheit-Formular und IARC-Altersfreigabe Pflicht; Datenschutz-URL und Support-URL vorhanden.
- Testanzeigen sind in der Produktion verboten: echte AdMob-IDs nötig oder Werbung im Play-Build abschalten.

### Monetarisierung
- AdMob: Test-App-ID und Test-Einheiten (offizielle Google-IDs) sind eingebaut; echte IDs fehlen. Keine Einnahmen.
- Web: H5 Games Ads (`ADS.client`) leer, keine Werbung aktiv. Portale: nur Portal-SDK.
- Shop: 5 kosmetische Produkte, nur Testmodus, keine Zahlung, keine Bestenlisten-Vorteile.
- Keine Live-Zahlungen ohne Freigabe.

### Marketing 5.0 (nichts veröffentlicht)
- 20 Gameplay-Videos (10 Themen DE/EN) in `marketing/videos/`.
- App-Trailer DE/EN: `marketing/videos/trailer-ringflucht-de.mp4`, `-en.mp4` (1920×1080, 25 s, aus echten Szenen).
- QR-Werbegrafiken in `marketing/qr/`; Highscore-Challenges, TikTok/Reels/Shorts-Captions und Werbetexte DE/EN in `docs/MARKETING-5.0.md`.
- PWA-Installationsanleitung DE/EN: `docs/PWA-INSTALLATION.md`.

### CrazyGames
- Testleitfaden für unabhängige Tester: `docs/CRAZYGAMES-TESTLEITFADEN.md`.
- Einreichungsvorbereitung: `docs/CRAZYGAMES-EINREICHUNG.md`.
- Checklistenpunkt „Jemand anderes hat das Spiel von Anfang bis Ende getestet“ bleibt **offen**, bis ein Test tatsächlich passiert ist.
- Selbst gefundener Fehler behoben: Ergebnisanzeige „Freies Spiel“ zeigte „undefined“ (`overFree` fehlte). Jetzt „Freies Spiel · Stufe 1“ / „Free Play · Level 1“.
- Portale neu gebaut (`dist/portals/ringflucht-*.zip`), Y8-IDs weiter leer.

### Release-Build ohne Testwerbung und Testkäufe (18.12.2026)
- `index.html`: Werbung im App-Build aus (`ADMOB = { rewarded: '', interstitial: '', enabled: false, test: false }`; AdMob wird nicht gestartet, keine Einwilligungsabfrage). Kauf-Testmodus nur noch im Web (`IAP_TEST = !NATIVE`); im App-Build Shop-Button aus, Kauf-Skins Prisma/Galaxy ausgeblendet (6 freie Skins bleiben).
- Neu gebaut und signiert: `dist/ringflucht-5.0.0-release.aab` (ca. 20,3 MB), `dist/ringflucht-5.0.0-release.apk` (ca. 20,6 MB, SHA-256 `7c5adf08…8138bd`), `dist/ringflucht-5.0.0-debug.apk`; Desktop-APK, `site/downloads/ringflucht.apk` und Live-Download identisch.
- Fehler gefunden und behoben: Durch `cap sync` landete `site/downloads/ringflucht.apk` in den App-Dateien (APK in der APK, 40,7 MB, Cloudflare-Limit 25 MiB). Neues Tool `tools/sync-android.mjs` (auch `npm run sync:android`) entfernt `downloads/` nach dem Sync; neu gebaut mit 20,6 MB.
- Prüfungen: `apksigner verify` OK (Upload-Zertifikat `320ea13e…f96bf9`); 16-KB-Check `zipalign -c -P 16 -v 4` OK, keine `.so`-Dateien; AAB ohne Test-Ad-IDs; native Simulation 8/8 (kein Consent, kein AdMob-Aufruf, Shop aus, 6 Skins); Web-Shop 12/12.
- Emulator Pixel 7/API 35 mit Release-APK: App startet (Anleitung), Menü mit Bestenliste lädt, kein Einwilligungsdialog, kein Shop-Button, Skins nur frei spielbar. Nachweise: `marketing/screenshots/app-5/release-menu-no-ads-no-shop.jpg`, `release-skins-free-only.jpg`.
- Hinweis: AdMob-Test-App-ID bleibt als `meta-data` in Manifest/`strings.xml` (verhindert Absturz des Ads-SDK beim Start); es werden keine Anzeigen angefragt. Vor echter Werbung ersetzen.

### GitHub und Sicherheit
- Commit `0f60338` am 18.12.2026 auf `origin/main` gepusht (Freigabe des Eigentümers); GitHub Pages verifiziert (Status 200).
- Secret-Prüfung: keine Schlüssel, Tokens, Passwörter oder Keystores in versionierten Dateien; `mobile/keystore/` und `.env*` sind ignoriert. Keystore-Passwörter nur lokal.

## Tests (18.12.2026, Release 5.0)
- API: 26/26 (`cd worker && node test-api.mjs`).
- Browser (live): 119/119 (`node scripts/browser-test.mjs`). Zwei Timing-Rennen im Test behoben (automatische Anleitung nach 500 ms); keine Prüfung entfernt.
- Shop: 12/12. PWA: 12/12. Portal-SDKs: 24/24 (CrazyGames, GameDistribution, GamePix, Y8).
- Android-Build 5.0: erfolgreich; Emulatorprüfungen siehe oben.

## Offene Aufgaben (Eigentümer)
1. Google-Play-Konto (25 USD, Karte, Ausweis, Android-Handy), danach Store-Eintrag, Datensicherheit, IARC und 12-Tester-Test. Der Upload-Build ist fertig (`dist/ringflucht-5.0.0-release.aab`).
2. Optional später: AdMob-Konto mit echten IDs + Einwilligung (CMP/UMP) und Play Billing + Produkte + Service Account; der Release-Build läuft ohne Werbung und ohne Shop.
3. Unabhängige Person spielt das Spiel komplett (Testleitfaden); danach CrazyGames-Checkliste und Einreichung (Termin: vor 21.12. oder ab 11.01.).
4. Anmeldungen GameDistribution/GamePix/Y8; GameDistribution-Seite zeigt Anwendungsfehler; Y8 App-ID/Game-ID eintragen.
5. Videos/Trailer/QR-Grafiken freigeben und posten.
6. iOS: Mac/Xcode nötig.
7. Optional: AdSense/H5 Games Ads für die Web-Version beantragen.
