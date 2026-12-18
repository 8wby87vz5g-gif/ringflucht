# RINGFLUCHT – Gemeinsame Umsatzübersicht (NEXUS)

Stand: 18. Dezember 2026 (Final Release 5.0). Nur tatsächliche Daten. Keine Schätzungen.

## Echte Zahlen (Live-Abruf)

Quelle: `GET https://ringflucht-api.luedeckemurat.workers.dev/api/stats` am 18.12.2026 (Tag 2026-12-18). Werte während der Testläufe abgerufen.

| Kennzahl | Heute | Gesamt |
|---|---|---|
| Aufrufe (views) | 77 | 77 |
| Spielstarts (starts) | 98 | 98 |
| Abgeschlossene Runden (runs) | 22 | 22 |
| Teilen-Klicks (shares) | 0 | 0 |
| Spieldauer gesamt (runSeconds) | 67,7 s | 67,7 s |
| Ø Runde (avgRunSeconds) | 3,1 s | 3,1 s |
| Installationen (installs) | 0 | 0 |
| Fehler (errors) | 0 | 0 |
| Werbeeinblendungen (adImpressions) | 0 | 0 |
| Belohnte Werbung (rewardedAds) | 0 | 0 |
| Vollbild-Werbung (interstitialAds) | 0 | 0 |
| Käufe (iapCount / iapTest) | 0 / 0 | 0 / 0 |
| IAP-Umsatz (iapRevenueCents) | 0 | 0 |

Weitere Werte: eindeutige Besucher 65, wiederkehrende Besucher 0, Spieler 22.
Werbung nach Plattform: android 0, ios 0, web 0, portal 0.
Hinweis der API: Werbe- und IAP-Umsatz bleiben 0, bis Abrechnungsdaten vorliegen; Zähler sind Ereignisse, kein Geld. Die Zahlen enthalten auch eigene Tests und Testanhänge. Die Emulator-Testkäufe und Testanzeigen sind reine Testereignisse (keine Zahlung, kein Umsatz) und wurden nicht als Einnahmen gezählt.

## Umsatz und Kosten

| Posten | Betrag |
|---|---|
| Werbeeinnahmen | 0 € |
| IAP-Umsatz (Shop, Testmodus) | 0 € |
| Spenden (itch.io) | 0 € |
| Einnahmen gesamt | 0 € |
| Kosten | 0 € (JDK, Android SDK 36, Gradle, Capacitor, AdMob-Testanzeigen, Emulator, Python/FFmpeg sind kostenlos) |
| Gewinn | 0 € |

## Plattformen

| Plattform | Status | Einnahmen | Zahlungskonto |
|---|---|---|---|
| Web/PWA (https://ringflucht.muray-d.de/) | live, installierbar, Stand 5.0 | 0 € (Werbung aus, `ADS.client` leer) | keins nötig; AdSense/H5 Games Ads nicht beantragt |
| APK-Download (https://ringflucht.muray-d.de/downloads/ringflucht.apk) | live, Android 5.0.0, 20,6 MB | 0 € | – |
| itch.io (https://ringflucht.itch.io/ringflucht) | live, Spenden eingerichtet („Name your own price“, Mindestpreis 0 €, Vorschlag 2,99 €) | 0 € | PayPal verbunden (Händler-ID RY536Y7LFNEYQ), Auszahlungsmodus „Direkt zu Ihnen“, Währung EUR |
| CrazyGames | Paket fertig, SDK-Test bestanden, nicht eingereicht (unabhängiger Test offen) | 0 € | Konto „muray“ angemeldet; Auszahlung noch nicht eingerichtet |
| GameDistribution | Paket fertig, SDK-Test bestanden, nicht eingereicht | 0 € | nicht eingerichtet |
| GamePix | Paket fertig, SDK-Test bestanden, nicht eingereicht | 0 € | nicht eingerichtet |
| Y8 | Paket fertig, SDK-Test bestanden; App-ID/Game-ID fehlen, nicht eingereicht | 0 € | nicht eingerichtet |
| Android (Capacitor 7, `de.muray.games.ringflucht` 5.0.0, Ziel-API 36) | Release-AAB und Release-APK gebaut und im Emulator geprüft, nicht im Play Store | 0 € (nur AdMob-Testanzeigen, Testkäufe ohne Zahlung) | Google Play/AdMob nicht eingerichtet (Entwicklerkonto 25 USD fehlt) |
| iOS | Xcode-Projekt vorbereitet, Build blockiert (kein Mac/Xcode) | 0 € | nicht eingerichtet |

## Android-Nachweise (18.12.2026, Emulator)
- Belohnte Werbung (offizielle Testanzeige): „Test Ad“ → „Reward granted“ → zweite Chance wurde gewährt. Nachweis: `marketing/screenshots/app-5/rewarded-testad.jpg`.
- Vollbild-Werbung (offizielle Testanzeige) nach der 3. freien Runde, nicht während der Runde. Nachweis: `marketing/screenshots/app-5/interstitial-testad.jpg`.
- Shop-Testkauf „Remove ads“ (keine Zahlung), nach Neustart weiter „Owned“. Nachweis: `marketing/screenshots/app-5/shop-testpurchase-persisted.jpg`.
- „Käufe wiederherstellen“ zeigt im Testmodus: „Test mode: purchases exist only on this device.“ Nachweis: `marketing/screenshots/app-5/shop-restore-testmode.jpg`.

## Zahlungskonten und Auszahlung

- itch.io: PayPal verbunden, Auszahlung direkt an den Verkäufer. Auszahlung ab 0 € Guthaben möglich, aktuell 0 €.
- Google Play / AdMob: kein Konto, keine echten IDs, keine Auszahlung.
- Portale (CrazyGames, GameDistribution, GamePix, Y8): Konten/Auszahlung offen; Auszahlungen laut Bedingungen erst ab Schwellenwerten (z. B. CrazyGames und GameDistribution ab 100 €).
- Web: keine Werbung aktiv, daher keine Auszahlung.

## Offene Punkte

1. Push auf GitHub freigeben (GitHub Pages ist noch älter).
2. Portale einreichen (zuerst unabhängiger Test für CrazyGames) und Auszahlungskonten dort einrichten.
3. Google-Play-Entwicklerkonto, echte AdMob-IDs oder Werbung aus, Play Billing.
4. AdSense/H5 Games Ads für die Web-Version beantragen.
5. iOS-Build mit Mac/Xcode.
6. Echte Spielerzahlen erfassen, sobald Portale und Stores live sind (weiter über `/api/stats`).
