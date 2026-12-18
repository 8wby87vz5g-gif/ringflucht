# RINGFLUCHT 5.0 – Google-Play-Veröffentlichung (Vorbereitung)

Stand: 18. Dezember 2026. Nichts ist im Play Store eingereicht. Konto, Gebühr und Identitätsprüfung macht der Eigentümer.

## 1. Build (fertig)

| Punkt | Wert |
|---|---|
| Paket | `de.muray.games.ringflucht` |
| Version | 5.0.0, versionCode 2 |
| AAB (Play-Upload) | `dist/ringflucht-5.0.0-release.aab` (ca. 20,3 MB, signiert mit Upload-Schlüssel `mobile/keystore/ringflucht-upload.jks`) |
| APK (Direktdownload/Test) | `dist/ringflucht-5.0.0-release.apk` (ca. 20,6 MB, signiert) |
| Debug-APK | `dist/ringflucht-5.0.0-debug.apk` |
| Ziel-API | 36 (Android 16), Mindest-API 23 (Android 6.0) |
| Spielstand | aktueller `index.html` (endlose Schwierigkeit, Stufen, Deutsch/Englisch, Shop-Testmodus, AdMob-Test) |
| Rechte | nur INTERNET und VIBRATE, `usesCleartextTraffic=false`, `allowBackup=false` |

Bauen (Git Bash):
```bash
node tools/build-site.mjs
node tools/sync-android.mjs   # cap sync + entfernt site/downloads aus den App-Dateien (sonst steckt die APK in der APK)
export JAVA_HOME="/c/Program Files/Microsoft/jdk-21.0.13.103-hotspot"
export ANDROID_HOME="$HOME/android-dev/sdk"
cd mobile/android && ./gradlew.bat assembleDebug assembleRelease bundleRelease --no-daemon
```

Hinweis: Der Upload-Schlüssel liegt nur lokal in `mobile/keystore/` (nicht im Git). Sicherung aufbewahren: Für jeden späteren Update braucht Play denselben Upload-Schlüssel.

## 2. Aktuelle Voraussetzungen (geprüft 18.12.2026)

Quellen: developer.android.com/google/play/requirements/target-sdk, support.google.com/googleplay/android-developer/answer/14151465, answer/10841920, answer/14316361, developer.android.com/guide/practices/page-sizes.

| Voraussetzung | Stand | Für RINGFLUCHT |
|---|---|---|
| Entwicklerkonto | 25 USD einmalig, ab 18 Jahren, Identitätsprüfung mit Ausweis, **Kredit-/Debitkarte** (keine Prepaidkarte) | offen – nur Eigentümer |
| Geräteprüfung | Neue persönliche Konten: echtes Android-Telefon (Android 10+, nicht gerootet) über die Play-Console-App prüfen | offen |
| App-Format | AAB (seit 2021 Pflicht für neue Apps) | erledigt |
| Ziel-API | **API 36 (Android 16)** seit 31.08.2026 für neue Apps und Updates | erledigt (targetSdk 36) |
| 16-KB-Seitengrößen | Ab 01.02.2027 Pflicht für Updates; gilt für 64-Bit-Geräte bei Apps mit API 35+ | **erledigt (18.12.2026):** Die APK enthält keine nativen `.so`-Dateien; `zipalign -c -P 16 -v 4` meldet „Verification successful“. |
| Geschlossener Test | Persönliche Konten nach 13.11.2023: **12 Tester, 14 Tage durchgehend angemeldet**, danach Produktionsantrag | offen; in Play Console einrichten |
| Datensicherheit | Formular Pflicht (auch für geschlossene Tests) | Vorlage unten |
| Altersfreigabe | IARC-Fragebogen im Play Console | erwartet USK 0 / PEGI 3 (Bestätigung durch IARC) |
| Datenschutz | URL in Store-Eintrag und in der App | https://ringflucht.muray-d.de/datenschutz |
| Support | URL | https://ringflucht.muray-d.de/support |
| Icon | 512 × 512 px, 32-Bit-PNG mit Alpha, max. 1024 KB | `pwa/icons/icon-512.png` (512×512 RGBA) |
| Feature-Grafik | 1024 × 500 px, JPEG oder 24-Bit-PNG ohne Alpha | `marketing/promo/feature-graphic-1024x500.png` (1024×500 RGB) |
| Screenshots | mind. 2, je Seite 320–3840 px | 5 echte Aufnahmen, 1080×1920: `marketing/store/screenshots/01-menu.png` … `05-achievements.png` |
| Werbung | Keine Testanzeigen in der Produktion | **erledigt:** Werbung im App-Build aus (`ADMOB.enabled = false`, keine Einheiten-IDs, AdMob wird nicht gestartet, keine Einwilligungsabfrage). Echte IDs später eintragen. |
| In-App-Käufe | Play-Billing-Bibliothek und Produkte nötig | **erledigt:** im App-Build keine Testkäufe (`IAP_TEST = !NATIVE`); Shop-Button ausgeblendet, die 2 reinen Kauf-Skins (Prisma, Galaxy) ausgeblendet. Web behält den gekennzeichneten Testmodus. |

## 3. Store-Eintrag (fertig zum Einfügen)

- App-Name (max. 30): `RINGFLUCHT: Neon-Arcade` (DE) / `RINGFLUCHT: Neon Arcade` (EN)
- Kurzbeschreibung (max. 80): `Ein Tippen, zwei Seiten. Überlebe die Ringe im Neon-Look!` / `One tap, two sides. Survive the neon rings!`
- Vollständige Beschreibung DE/EN: siehe `STORE.md` (Abschnitt „Vollständige Beschreibung“).
- Weitere 7 Sprachen (ES, FR, IT, PT, TR, JA, KO) nur als Store-Text in `STORE.md` – das Spiel selbst ist Deutsch/Englisch.
- Kategorie: Spiele → Arcade (oder Geschicklichkeit). Keine Gewalt, kein Glücksspiel, keine Chats.
- Preise: kostenlos. In-App-Käufe (kosmetisch, 1,99–4,99 € Vorschlag) erst nach Freigabe und Billing-Einbau.
- Kontakt: luedeckemurat@gmail.com, Datenschutz: https://ringflucht.muray-d.de/datenschutz, Support: https://ringflucht.muray-d.de/support.

Texte in 9 Sprachen: `STORE.md`. Grafiken: `marketing/store/screenshots/`, `marketing/promo/feature-graphic-1024x500.png`, `pwa/icons/icon-512.png`.

## 4. Daten- und Sicherheitsformular (Antwortvorlage)

- Werden Daten erfasst oder geteilt? **Ja** (Bestenliste: freiwilliger Name + geprüfte Zeit; anonyme Zähler: Aufrufe, Starts, Runden, Fehler, Werbeereignisse; Käufe: Bestätigung durch den Store).
- Daten verschlüsselt bei der Übertragung? **Ja** (HTTPS).
- Daten an Dritte? **Ja** – Google AdMob (Werbung, nur mit Einwilligung); Google Play Abrechnung (Käufe); Cloudflare (Hosting/Bestenliste). Kein Verkauf von Daten.
- Löschung möglich? Bestenliste: Zeiten senden nur mit Namen; lokale Daten werden beim Deinstallieren gelöscht. Kontolöschung nicht nötig, weil es keine Konten gibt.
- Werbe-ID: nur über AdMob nach Einwilligung; App speichert keine Werbe-ID selbst.
- Unabhängige Sicherheitsüberprüfung: Nein.
- Familienfreigabe: geeignet (keine Gewalt, keine Chats, Werbung nur mit Einwilligung).

## 5. Ablauf im Play Console (wenn das Konto da ist)

1. Konto anlegen, 25 USD bezahlen, Identität und Gerät prüfen.
2. App erstellen: Name, Sprache DE, Spiel, kostenlos.
3. App-Content ausfüllen: Datenschutz, Datensicherheit, Altersfreigabe (IARC), Werbe-ID (Ja, nur mit Einwilligung), Zielfunktion/Zugriff (keine Sonderrechte).
4. Store-Eintrag ausfüllen (Texte oben, 5 Screenshots, Feature-Grafik, Icon).
5. **Werbung:** Im Upload-Build ist Werbung aus (keine Testanzeigen). Erst wenn ein AdMob-Konto mit echten IDs da ist: echte App-ID in `mobile/android/app/src/main/res/values/strings.xml` (`admob_app_id`) und echte Einheiten in `index.html` (`ADMOB.rewarded`, `ADMOB.interstitial`, `enabled: true`, `test: false`) eintragen, Einwilligung (CMP/UMP) anbinden, neu bauen. Test-IDs (`3940256099942544…`) sind in der Produktion verboten.
6. **Käufe:** Im Upload-Build gibt es keinen Shop (keine Testkäufe). Für echte Käufe: Play-Billing-Plugin, Produkte im Play Console, Service Account für `/api/iap/verify`, `IAP_ENABLED` aktivieren und `realPlugin` anbinden; dann neu bauen.
7. Geschlossenen Test anlegen (Track „Geschlossener Test“), Tester (mind. 12) einladen, AAB hochladen, Test starten.
8. Nach 14 Tagen mit 12 durchgehend angemeldeten Testern: Produktionszugang beantragen.
9. Danach Produktion starten.

## 6. Was noch fehlt (Eigentümer)

1. Google-Play-Entwicklerkonto (25 USD, Karte, Ausweis, Android-Handy).
2. 12 Tester für den 14-tägigen geschlossenen Test.
3. Optional später: AdMob-Konto mit echten IDs (Werbung ist im Build aus, App ist auch ohne Werbung einreichbar) und Play Billing (Shop ist im Build aus).

## 7. Release-Build 18.12.2026 (ohne Testwerbung und Testkäufe)

- `dist/ringflucht-5.0.0-release.aab` und `dist/ringflucht-5.0.0-release.apk` (jeweils ca. 20 MB), signiert mit dem Upload-Schlüssel (SHA-256 `320ea13e…f96bf9`).
- Fehler gefunden und behoben: Durch `cap sync` landete `site/downloads/ringflucht.apk` in den App-Dateien (APK in der APK, ca. 40 MB, Cloudflare-Limit 25 MiB). Neues Tool `tools/sync-android.mjs` entfernt `downloads/` nach dem Sync.
- Geändert in `index.html`: `ADMOB = { rewarded: '', interstitial: '', enabled: false, test: false }`, `IAP_TEST = !NATIVE`, `IAP_AVAILABLE`, AdMob-Listener nur bei aktiver Werbung, Kauf-Skins ohne Shop ausgeblendet.
- Prüfungen: `apksigner verify` OK; `zipalign -c -P 16 -v 4` OK; keine `.so`-Dateien; AAB enthält keinen Test-ID-String; native Simulationstest 8/8; Web-Shop-Test 12/12.
- Emulator Pixel 7/API 35 mit Release-APK: Menü lädt (Bestenliste sichtbar), kein Einwilligungsdialog, kein Shop-Button, Skins zeigen nur die 6 freispielbaren Farben. Nachweise: `marketing/screenshots/app-5/release-menu-no-ads-no-shop.jpg`, `release-skins-free-only.jpg`.
- Hinweis: Die AdMob-Test-App-ID steht noch als `meta-data` in `AndroidManifest.xml`/`strings.xml`, damit das Google-Ads-SDK beim Start nicht abstürzt. Es werden keine Anzeigen angefragt. Vor Aktivierung echter Werbung ersetzen.
