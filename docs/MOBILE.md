# RINGFLUCHT Mobile 4.0 – Builds, Tests, offene Schritte

Stand 18.12.2026. Alles hier Beschriebene ist auf diesem Windows-Rechner gebaut und, wo angegeben, getestet.

## Stand Release 5.0 (18.12.2026)

- Version 5.0.0, versionCode 2, Ziel-API 36 (Android 16), Mindest-API 23; AGP 8.10.1, Gradle 8.11.1.
- Neue Builds: `dist/ringflucht-5.0.0-release.aab`, `dist/ringflucht-5.0.0-release.apk`, `dist/ringflucht-5.0.0-debug.apk`; Desktop-Kopie `C:\Users\luede\Desktop\RINGFLUCHT-5.0.0.apk`. Alte 4.0-Dateien in `dist/archive-4.0/`.
- Fehler behoben: fehlender Text `overFree` („undefined“ in Freies Spiel), CORS für `https://localhost` (Bestenliste/Zählung in der App), weißer Streifen im Vollbild (dunkler Fensterhintergrund).
- Im Emulator (Pixel 7, API 35) geprüft: Vollbild, Bestenliste, Einwilligung, Belohnte Testanzeige mit Reward, Vollbild-Testanzeige nach der 3. freien Runde, Testkauf + Persistenz, Wiederherstellen-Hinweis. Nachweise in `marketing/screenshots/app-5/`.
- Play-Vorbereitung: `docs/PLAY-RELEASE-5.0.md`. Echte AdMob-IDs und Play Billing stehen noch aus.

## 1. PWA (Mission 2) – live

- URL: https://ringflucht.muray-d.de/
- Dateien: `pwa/manifest.webmanifest`, `pwa/sw.js`, `pwa/icons/*`, `pwa/splash/*`. Build kopiert sie nach `site/` und stempelt den SW-Cache (`tools/build-site.mjs`).
- Icons: `node tools/make-pwa-assets.mjs` (192, 512, maskable 512, 1024, Apple 180, Favicon 32; Splash 1170×2532, 1290×2796, 1536×2048, 2048×2732).
- Service Worker: App-Shell network-first mit Cache-Fallback, statische Dateien cache-first, fremde Hosts (API, SDKs) nie gecacht. Neue Version wird angeboten („Neue Version – neu laden“, `skipWaiting`).
- Offline: Freies Spiel, Anleitung, Skins/Erfolge, Einstellungen laufen. Bestenliste zeigt Offline-Hinweis; Tages-/Wochenlauf startet offline als Freies Spiel mit Hinweis.
- Installationshinweise: Button 📲 im Menü (nur wenn installierbar oder iOS); Anleitung für Android-Chrome und iOS-Safari. In der App selbst ausgeblendet.
- Tests: `node scripts/test-pwa.mjs` (lokal) **12/12**, `node scripts/test-pwa.mjs https://ringflucht.muray-d.de/` (live) **12/12**.

## 2. Android (Mission 3)

Projekt: `mobile/` (Capacitor 7 + `@capacitor/android` 7, Package `de.muray.games.ringflucht`, Name RINGFLUCHT, Version 4.0.0).

Werkzeuge (kostenlos, installiert): Microsoft OpenJDK 21, Android Command Line Tools + platform-tools + platforms;android-35 + build-tools;35.0.0 + Emulator/System-Image android-35 in `~/android-dev/sdk`.

Native Anpassungen:
- `MainActivity.java`: immersives Vollbild (sticky), Bildschirm bleibt an, erneut bei Fokus/Resume.
- `AndroidManifest.xml`: `allowBackup=false`, `fullBackupContent=false`, `usesCleartextTraffic=false`, Rechte nur INTERNET und VIBRATE, AdMob-App-ID (Google-Test-ID).
- Icons/Splash: `npx capacitor-assets generate --android`.
- Web-Layer: Haptik über `@capacitor/haptics` (leichter Impuls bei Tipp, Fehler-Vibration bei Tod), Lebenszyklus über `appStateChange` (Pause in den Pausenbildschirm) und `backButton` (schließt Panel/Pause/Menü statt App zu beenden), StatusBar transparent.
- Offline: Web-Assets sind im APK; API nur mit Internet.
- Speicherung: Einstellungen/Käufe in lokalen WebView-Daten (keine Geheimnisse, keine Konten).

Bauen (Git Bash):
```bash
export JAVA_HOME="/c/Program Files/Microsoft/jdk-21.0.13.103-hotspot"
export ANDROID_HOME="$HOME/android-dev/sdk"
node tools/sync-android.mjs   # cap sync + entfernt site/downloads aus den App-Dateien (sonst steckt die APK in der APK)
cd android && ./gradlew.bat assembleDebug bundleRelease
```
Artefakte:
- Debug-APK: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`
- Release-AAB: `mobile/android/app/build/outputs/bundle/release/app-release.aab` (signiert mit lokalem Upload-Schlüssel `mobile/keystore/ringflucht-upload.jks`; Keystore und Passwörter sind in `mobile/keystore/` und **nicht** im Git).

Test im Emulator: AVD `ringflucht35` (Pixel 7, Android 15/API 35), `adb install`, Start, Screenshot und Logcat siehe Abschnitt „Testergebnisse“ unten.

## 3. Monetarisierung (Mission 5) und Shop (Mission 6)

Weiche im Spiel (`index.html`):
- **Portal-Builds** (`PORTAL` gesetzt): nur Portal-SDK-Werbung (CrazyGames / GameDistribution / GamePix / Y8). Kein AdMob, kein AdSense, kein Shop-Button.
- **Web/PWA**: nur Google H5 Games Ads (`ADS.client`, weiterhin leer) mit Einwilligung. Kein AdMob.
- **Android/iOS-App (Release-Stand 18.12.2026):** Werbung ist aus (`ADMOB.enabled = false`, keine Einheiten-IDs; AdMob wird nicht gestartet, keine Einwilligungsabfrage). Kein AdSense. Für echte Werbung: echte App-ID in `strings.xml`, echte Einheiten in `ADMOB` eintragen, `enabled: true`, Einwilligung (CMP/UMP) anbinden.
- Werbung nur nach Einwilligung (eigener Dialog). Keine Werbung während einer Runde: Interstitial nur nach dem Rundenende im Freien Spiel, jede 3. Runde; Rewarded nur als „Zweite Chance“ im Freien Spiel. Tages-/Wochenlauf bleiben werbefrei gewertet.
- „Werbung entfernen“ schaltet alle Werbung im Web/App aus (Rewarded-Anzeige entfällt dann, korrekt).

Shop (Produkte und Preise als Vorschlag, noch nicht freigegeben):
| Produkt | Preis | Wirkung |
|---|---|---|
| remove_ads | 2,99 € | keine Anzeigen |
| skins_neon | 1,99 € | Skin „Prisma“ |
| skins_galaxy | 2,99 € | Skin „Galaxy“ |
| fx_gold | 2,99 € | goldene Funken um den Spieler |
| starter | 4,99 € | remove_ads + skins_neon + fx_gold |

- Nur Kosmetik. Keine Vorteile in Bestenlisten oder Wertungen.
- **Testmodus** (`IAP_TEST = !NATIVE`): nur im Web. Kauf wird simuliert (650 ms), an `/api/iap/verify` mit `test:true` gesendet, lokal gutgeschrieben, als „Testkauf (keine Zahlung)“ angezeigt. **Im App-Build ist der Shop aus** (kein Button, keine Testkäufe; die reinen Kauf-Skins Prisma und Galaxy werden nicht angezeigt).
- **Echte Käufe**: brauchen Google-Play-Billing-Plugin + Produkte im Play Console bzw. StoreKit + App-Store-Produkte. Der Server prüft `/api/iap/verify`: Test → `ok`; ohne echte Zugangsdaten → `501 live_not_configured`; Produktliste fest verdrahtet; Testkäufe erhöhen nie den Umsatz (`iap_test` getrennt von `iap_count`/`iap_revenue_cents`).
- Wiederherstellen-Button vorhanden (Testmodus: Hinweis; live: siehe oben).
- Test: `node scripts/test-shop.mjs` → **12/12** (Preise, Kauf, Bundle, Skins, EN, keine JS-Fehler).

## 4. iOS (Mission 4)

- Projekt erzeugt: `mobile/ios/` (`@capacitor/ios` 7, `App.xcodeproj`, `App.xcworkspace`, `Podfile`, Icons + Splash).
- Web-Layer ist identisch; Safe Areas über `viewport-fit=cover` + `env(safe-area-inset-*)`; AdMob-Plugin und Haptik sind Capacitor-Plugins, die auch iOS unterstützen.
- **Blocker:** Kein Mac und kein Xcode auf diesem Windows-Rechner. Build, Signierung, App-Store-Upload und Test auf iPhone/iPad sind hier nicht möglich.
- Schritte auf einem Mac: `cd mobile && npm install && npx cap sync ios && npx cap open ios` → in Xcode Team/Bundle-ID `de.muray.games.ringflucht` wählen, App-ID + Produkte in App Store Connect anlegen, AdMob-iOS-App-ID in `Info.plist`, Datenschutzangaben (App Privacy) ausfüllen, Archive → App Store Connect. Kostenlose Alternative ohne eigenen Mac: GitHub Actions mit `macos-latest` (für öffentliche Repos kostenlos; Freigabe nötig).

## 5. Datenschutz / Sicherheit (Mission 10)

- Keine Konten, keine Namen in der App, keine Standortdaten. Bestenliste speichert Spielername (freiwillig) + geprüfte Zeit.
- Messung first-party (`/api/event`): views, starts, runs, shares, installs, ad impressions (rewarded/interstitial), Testkäufe getrennt, Fehlerzähler ohne Stacktrace. Keine Werbe-IDs gespeichert, keine IP-Klartexte.
- Kein Klartext-HTTP in der App (`usesCleartextTraffic=false`), Backup deaktiviert.
- Play-Datensicherheit: Daten werden übertragen (Bestenliste, Zählung), nicht an Dritte verkauft; Werbung über Google AdMob (mit Einwilligung); Käufe über Google Play. Formular beim Einreichen ausfüllen.
- Altersfreigabe: keine Gewalt, kein Glücksspiel, keine Chats, Werbung nur mit Einwilligung → IARC-Fragebogen beim Einreichen (voraussichtlich USK 0 / PEGI 3, Bestätigung durch IARC).

## 6. Offene Schritte (Eigentümer)

1. Optional: echte AdMob-App-ID + Einheiten anlegen und in `strings.xml` / `ADMOB` eintragen (`enabled: true`, `test: false`), Einwilligung anbinden. Preise freigeben, falls der Shop im App-Build aktiviert werden soll.
2. Google-Play-Entwicklerkonto (25 USD einmalig), Produkte im Play Console, Billing-Plugin aktivieren, `IAP_LIVE` + Service Account für `/api/iap/verify`.
3. Play Console: Data Safety, Content Rating, Store-Eintrag (`STORE.md`), App-Icon/Screenshots/Feature-Grafik, Datenschutz-URL, Support-URL.
4. Mac/Xcode oder freigegebener macOS-CI-Lauf für iOS.
5. Werbe-Einwilligung: AdMob-CMP (UMP) oder eigenes Consent vor Live-Anzeigen; Datenschutzerklärung um AdMob/Käufe ergänzen.
