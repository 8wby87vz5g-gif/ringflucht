# NEXUS – Projektstatus RINGFLUCHT

Stand: 18. Dezember 2026 (Revenue Mission 3.0). Nur tatsächliche Daten.

## Projekt
- Name: RINGFLUCHT (Neon-Arcade, HTML5, eine Datei)
- GitHub: https://github.com/8wby87vz5g-gif/ringflucht
- Sicherung vor Launch 2.0: Tag `backup-vor-launch2`

## Veröffentlichungen
| Ort | URL | Status |
|---|---|---|
| Eigene Domain (Cloudflare Worker `ringflucht-web`) | https://ringflucht.muray-d.de/ | live |
| GitHub Pages | https://8wby87vz5g-gif.github.io/ringflucht/ | live |
| itch.io | https://ringflucht.itch.io/ringflucht | live, Stand 18.12.2026 (neues ZIP, 5 Screenshots, Spenden eingerichtet) |
| CrazyGames | Developer Portal | Paket fertig, SDK-Test bestanden, **nicht eingereicht** (Anmeldung nötig) |
| GameDistribution | Developer Portal | Paket fertig, SDK-Test bestanden, **nicht eingereicht** (Anmeldung nötig) |
| GamePix | my.gamepix.com | Paket fertig, SDK-Test bestanden, **nicht eingereicht** (Anmeldung nötig) |
| Y8 | developer.y8.com | Paket fertig, SDK lädt; App-ID/Game-ID fehlen (nach Anmeldung), **nicht eingereicht** |
| Poki | – | nicht begonnen (Exklusivität) |

## API
- Worker: `ringflucht-api` → https://ringflucht-api.luedeckemurat.workers.dev
- D1: `ringflucht-scores`
- Endpunkte: `GET /api/board?date=|week=`, `POST /api/session`, `POST /api/score`, `POST /api/event`, `GET /api/stats`

## Messung (P4) – tatsächlich vorhanden
- Erfasst: Besucher (views), Spielstarts, abgeschlossene Runden, Summe der Spieldauer (Ø pro Runde), Teilen-Klicks, eindeutige Besucher, wiederkehrende Besucher (anonyme lokale Kennung, serverseitig gehasht), keine IP-Speicherung für die Zählung.
- Abruf: `GET /api/stats` (heute + gesamt).
- Herkunft der Besucher: **nicht erfasst** (kein Referrer-Tracking eingebaut).
- Werbeeinnahmen: 0 € (keine Anzeige aktiv). Spenden: 0 € (Spenden auf itch.io eingerichtet: „$0 or donate“, Vorschlag 2,99 €, Mindestpreis 0 €, PayPal verbunden; noch keine Spenden eingegangen).
- Aktuelle echte Zahlen: siehe `GET /api/stats` (werden nicht geschätzt).

## Sicherheit (P6)
- Bestenliste rechnet jeden Tages-/Wochenlauf serverseitig nach: Ringfolge aus dem Seed, Tipp-Folge vom Client, Überlebenszeit berechnet der Server. Gefälschte Zeiten werden abgelehnt (`implausible` / `replay`).
- Sitzung einmalig, an IP-Hash gebunden, Zeit nicht länger als echte Laufzeit.
- „Zweite Chance“ gibt es nur im Freien Spiel, damit die gewertete Zeit prüfbar bleibt.
- Tests: API 26/26 (lokal), Browser 119/119 (live), Portal-SDKs 24/24.

## Videos (P3)
- 10 echte Gameplay-Clips, je DE und EN (20 MP4, 1080×1920, 15–28 s) in `marketing/videos/`.
- Erstellt mit Playwright (echtes Spiel) + FFmpeg (Schnitt, Zoom, Untertitel, Hook, URL, Ton). Nichts veröffentlicht.

## Offene Aufgaben
1. Anmeldung Portal-Konten (CrazyGames, GameDistribution, GamePix, Y8) durch den Eigentümer; danach Einreichung.
2. Y8 App-ID/Game-ID eintragen und Paket neu bauen.
3. itch.io-Auszahlung: erledigt (Auszahlungsmodus „Direkt zu Ihnen“, Währung EUR, PayPal verbunden; Händler-ID RY536Y7LFNEYQ).
4. AdSense-Anmeldung für ringflucht.muray-d.de und H5-Games-Ads-Antrag; Publisher-ID eintragen; CMP/Einwilligung prüfen lassen.
5. Videos freigeben und auf TikTok/Instagram/YouTube-Shorts posten.
6. Optional: Herkunft der Besucher (Referrer) ergänzen.

---

# Mobile Global Launch 4.0 (18.12.2026)

## PWA – live
- https://ringflucht.muray-d.de/ ist installierbar: Manifest, Icons (192/512/maskable/Apple), Splash, Service Worker, Offline-Spiel, Update-Hinweis, Installationshilfe (Android/iOS).
- Tests: `scripts/test-pwa.mjs` lokal 12/12, live 12/12.

## Android – gebaut
- Capacitor-7-Projekt `mobile/`, Package `de.muray.games.ringflucht`, Version 4.0.0.
- Debug-APK `mobile/android/app/build/outputs/apk/debug/app-debug.apk`; Release-AAB `mobile/android/app/build/outputs/bundle/release/app-release.aab` (lokal signiert, Schlüssel nicht im Git).
- Im Emulator (Pixel 7, Android 15) installiert und gestartet: Vollbild, Menü sichtbar, AdMob-Plugin aktiv (Listener registriert), keine Abstürze im Logcat.
- Im Emulator gesehen: Einwilligungsdialog für Werbung, Shop-Button, Offline-Hinweis (Emulator ohne Netz).

## iOS – vorbereitet, blockiert
- `mobile/ios/` erzeugt (Xcode-Projekt, Icons, Splash). Kein Mac/Xcode → kein Build/Test möglich. Schritte in `docs/MOBILE.md`.

## Monetarisierung – Testmodus
- Web: H5 Games Ads nur mit `ADS.client` (weiter leer) + Einwilligung. Portale: nur Portal-SDK. App: nur AdMob-Testanzeigen (Google-Test-IDs) + Einwilligung.
- Shop mit 5 Produkten (Vorschläge 1,99–4,99 €), nur Kosmetik, Testkäufe ohne Zahlung, `/api/iap/verify` bestätigt Testkäufe und lehnt echte ohne Store-Zugangsdaten ab (501). Keine echten Einnahmen, keine Kosten.

## NEXUS-Umsatzüberwachung (echte Zähler)
`GET https://ringflucht-api.luedeckemurat.workers.dev/api/stats` liefert:
views, starts, runs, shares, runSeconds, avgRunSeconds, installs, errors, adImpressions, rewardedAds, interstitialAds, iapCount, iapTest, iapRevenueCents, uniqueVisitors, returningVisitors, players, adsByPlatform, adRevenueEur (0), iapRevenueEur (0).
- Werbeeinnahmen und IAP-Umsatz bleiben 0, bis echte Abrechnungsdaten vorliegen; Zähler sind Ereignisse, kein Geld.
- Kosten: 0 € (JDK, Android SDK, Capacitor, AdMob-Test, Emulator sind kostenlos).

## Spiel-Update 18.12.2026 – Endlose Schwierigkeit und Stufen
- Schwierigkeit steigt ohne Stopp: schneller Anstieg in der ersten Minute, danach langsamer Anstieg bis 2 Stunden (Geschwindigkeit, Lücke, Rotation, Sprungweite).
- Stufen alle 30 Sekunden: HUD „Stufe N“, Aufstiegs-Ton und Hinweis, beste Stufe wird gespeichert, Ergebnis zeigt die Stufe.
- Bestenlisten-Prüfung auf dem Server angepasst (gleiche Formel in `worker/src/engine.js`), max. geprüfte Zeit 4 Stunden, max. 20.000 Eingaben, Session 5 Stunden.
- Live: ringflucht.muray-d.de und ringflucht-api. Tests: Browser 119/119, API 26/26, Portal-SDK 24/24, Shop 12/12, PWA 12/12.
- Portal-Pakete neu gebaut (Standardsprache Englisch auf Portalen).
