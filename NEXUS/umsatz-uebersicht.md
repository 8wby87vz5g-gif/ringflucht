# RINGFLUCHT – Gemeinsame Umsatzübersicht (NEXUS)

Stand: 18. Dezember 2026. Nur tatsächliche Daten. Keine Schätzungen.

## Echte Zahlen (Live-Abruf)

Quelle: `GET https://ringflucht-api.luedeckemurat.workers.dev/api/stats` am 18.12.2026 (Tag 2026-12-18).

| Kennzahl | Heute | Gesamt |
|---|---|---|
| Aufrufe (views) | 45 | 45 |
| Spielstarts (starts) | 45 | 45 |
| Abgeschlossene Runden (runs) | 10 | 10 |
| Teilen-Klicks (shares) | 0 | 0 |
| Spieldauer gesamt (runSeconds) | 30,9 s | 30,9 s |
| Ø Runde (avgRunSeconds) | 3,1 s | 3,1 s |
| Installationen (installs) | 0 | 0 |
| Fehler (errors) | 0 | 0 |
| Werbeeinblendungen (adImpressions) | 0 | 0 |
| Belohnte Werbung (rewardedAds) | 0 | 0 |
| Vollbild-Werbung (interstitialAds) | 0 | 0 |
| Käufe (iapCount / iapTest) | 0 / 0 | 0 / 0 |
| IAP-Umsatz (iapRevenueCents) | 0 | 0 |

Weitere Werte: eindeutige Besucher 43, wiederkehrende Besucher 0, Spieler 10.
Werbung nach Plattform: android 0, ios 0, web 0, portal 0.
Hinweis der API: Werbe- und IAP-Umsatz bleiben 0, bis Abrechnungsdaten vorliegen; Zähler sind Ereignisse, kein Geld.

## Umsatz und Kosten

| Posten | Betrag |
|---|---|
| Werbeeinnahmen | 0 € |
| IAP-Umsatz (Shop, Testmodus) | 0 € |
| Spenden (itch.io) | 0 € |
| Einnahmen gesamt | 0 € |
| Kosten | 0 € |
| Gewinn | 0 € |

## Plattformen

| Plattform | Status | Einnahmen | Zahlungskonto |
|---|---|---|---|
| Web/PWA (https://ringflucht.muray-d.de/) | live, installierbar | 0 € (Werbung aus, `ADS.client` leer) | keins nötig; AdSense/H5 Games Ads nicht beantragt |
| itch.io (https://ringflucht.itch.io/ringflucht) | live, Spenden eingerichtet („Name your own price“, Mindestpreis 0 €, Vorschlag 2,99 €) | 0 € | PayPal verbunden (Händler-ID RY536Y7LFNEYQ), Auszahlungsmodus „Direkt zu Ihnen“, Währung EUR |
| CrazyGames | Paket fertig (`dist/portals/ringflucht-crazygames.zip`), SDK-Test bestanden, nicht eingereicht | 0 € | Konto „muray“ angemeldet; Auszahlung noch nicht eingerichtet |
| GameDistribution | Paket fertig (`dist/portals/ringflucht-gamedistribution.zip`), SDK-Test bestanden, nicht eingereicht | 0 € | nicht eingerichtet |
| GamePix | Paket fertig (`dist/portals/ringflucht-gamepix.zip`), SDK-Test bestanden, nicht eingereicht | 0 € | nicht eingerichtet |
| Y8 | Paket fertig (`dist/portals/ringflucht-y8.zip`), SDK-Test bestanden; App-ID/Game-ID fehlen, nicht eingereicht | 0 € | nicht eingerichtet |
| Android (Capacitor 7, `de.muray.games.ringflucht` 4.0.0) | Debug-APK und Release-AAB gebaut, im Emulator getestet, nicht im Play Store | 0 € (nur AdMob-Testanzeigen) | Google Play/AdMob nicht eingerichtet (Entwicklerkonto 25 USD fehlt) |
| iOS | Xcode-Projekt vorbereitet, Build blockiert (kein Mac/Xcode) | 0 € | nicht eingerichtet |

## Zahlungskonten und Auszahlung

- itch.io: PayPal verbunden, Auszahlung direkt an den Verkäufer. Auszahlung ab 0 € Guthaben möglich, aktuell 0 €.
- Google Play / AdMob: kein Konto, keine echten IDs, keine Auszahlung.
- Portale (CrazyGames, GameDistribution, GamePix, Y8): Konten/Auszahlung offen; Auszahlungen laut Bedingungen erst ab Schwellenwerten (z. B. CrazyGames und GameDistribution ab 100 €).
- Web: keine Werbung aktiv, daher keine Auszahlung.

## Offene Punkte

1. Portale einreichen (CrazyGames, GameDistribution, GamePix, Y8) und Auszahlungskonten dort einrichten.
2. Google-Play-Entwicklerkonto, echte AdMob-IDs, Play Billing.
3. AdSense/H5 Games Ads für die Web-Version beantragen.
4. iOS-Build mit Mac/Xcode.
5. Echte Spielerzahlen erfassen, sobald Portale und Stores live sind (weiter über `/api/stats`).
