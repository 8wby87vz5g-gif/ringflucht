# RINGFLUCHT – Spieleplattformen: Stand und Bedingungen

Stand: 18. Dezember 2026. Recherche über die offiziellen Anbieter-Seiten/Terms (siehe Quellen unten). Kurz und einfach.

## Übersicht

| Portal | Bewerbung | Kosten | Nicht-exklusiv? | Anteil für dich | SDK | Paket fertig? |
|---|---|---|---|---|---|---|
| **itch.io** | selbst veröffentlichen, keine Prüfung | 0 € | ja | 90 % (10 % an itch.io; bei Spenden frei wählbar 0–100 %) | keins | ja, veröffentlicht |
| **CrazyGames** | Developer Portal; erst „Basic Launch“ (7–21 Tage, 500 Plays), dann „Full Launch“ | 0 € | ja (Standard). Optional +50 % Vergütung für 2 Monate Web-Exklusivität | kein % veröffentlicht; monatliche Vergütung nach Spielern + Werbeleistung; Auszahlung ab 100 € | CrazyGames SDK v3 (Pflicht für Full Launch) | ja (`ringflucht-crazygames.zip`), nicht eingereicht |
| **GameDistribution** (Azerion) | Konto, Spiel anlegen, SDK einbauen, Upload, QA | 0 € | ja (Terms 2.1) | 33 % vom Netto (Terms 3.1); Auszahlung ab 100 € | GameDistribution SDK (Pflicht) | ja (`ringflucht-gamedistribution.zip`), nicht eingereicht |
| **GamePix** | my.gamepix.com, SDK, Testing Toolkit, Review | 0 € | ja | 50 % vom Netto | GamePix SDK v3 | ja (`ringflucht-gamepix.zip`), nicht eingereicht |
| **Y8** | developer.y8.com, Studio + Spiel + Build-Upload, Review | 0 € | ja | 50 % der Werbeeinnahmen (YMP) oder AdSense for Platforms | Y8 SDK | ja (`ringflucht-y8.zip`), nicht eingereicht |
| **Poki** | kuratierte Bewerbung, Playtests | 0 € | **Nein: Exklusiv-Deal** (Standard 5 Jahre Web-Exklusivität) oder Einmal-Lizenzgebühr ohne Umsatzbeteiligung | Exklusiv: 100 % bei Direkt-Traffic, 50/50 bei Poki-Traffic (laut Poki „indikativ“) | Poki SDK v2 | nein – Exklusivität zuerst klären |

**Wichtig:** Bei allen Portalen darf keine eigene Werbung (z. B. AdSense) im Spiel sein, wenn die Portal-SDK genutzt wird. Die Portal-Pakete haben deshalb keine AdSense-Anbindung. Die Datenschutz-/Impressum-Links sind in den Portal-Varianten ausgeblendet, weil mehrere Portale keine externen Links erlauben.

## Was in den Portal-Paketen steckt

- Basis: aktuelle `index.html` (Tutorial, Skins, Erfolge, Tages-/Wochenlauf, DE/EN, Bestenliste mit Sitzungsschutz).
- Davor ein kleiner Adapter `window.RingfluchtPortal`, der die Portal-SDK lädt und aufruft:
  - Lebenszyklus: `gameplayStart`, `gameplayEnd`, `loadingDone`
  - Belohnte Werbung für „Zweite Chance“ (`rewarded`)
  - Vollbild-Werbung (`interstitial`) nach jeder 3. freien Runde
- Dateien: `dist/portals/ringflucht-<portal>.zip` (index.html, impressum.html, datenschutz.html); Quell-Ordner unter `dist/portals/<portal>/`.
- Bauen: `node tools/build-portals.mjs`

## Ehrliche Einschränkung

Die Portal-Adapter sind **nicht gegen die echten SDKs getestet**, weil dafür Developer-Konten und ein Upload nötig sind. Der Code ist so gebaut, dass das Spiel ohne SDK normal läuft (Werbung bleibt dann aus). Nach der ersten Einreichung im Portal muss die Werbung einmal im Portal-Testtool geprüft werden.

## Nächste Schritte für die Portale (kostenlos, nicht-exklusiv)

1. **CrazyGames**: Konto im Developer Portal anlegen, `ringflucht-crazygames.zip` hochladen, „Basic Launch“ starten. Nach 7 Tagen und 500 Plays „Full Launch“ beantragen.
2. **GameDistribution**: Konto anlegen, `ringflucht-gamedistribution.zip` hochladen, QA abwarten (bis ~3 Wochen).
3. **GamePix**: Konto auf my.gamepix.com anlegen, `ringflucht-gamepix.zip` hochladen, Review.
4. **Y8**: Studio auf developer.y8.com anlegen, `ringflucht-y8.zip` hochladen. Die Y8-SDK-URL/API muss beim ersten Test mit der aktuellen Y8-Doku abgeglichen werden.
5. **Poki**: erst bewerben, wenn du Exklusivität (5 Jahre) oder eine Einmalzahlung wirklich willst. Sonst nicht machen.

## Quellen (geprüft am 18.12.2026)

- CrazyGames: <https://docs.crazygames.com/> · <https://docs.crazygames.com/requirements/intro> · <https://docs.crazygames.com/requirements/technical> · <https://files.crazygames.com/documents/developer_terms_20260414.pdf>
- Poki: <https://developers.poki.com/guide/revenue-deal-types> · <https://developers.poki.com/guide/working-with-poki> · <https://developers.poki.com/guide/requirements-quality>
- GameDistribution: <https://static.gamedistribution.com/terms/developer.html> · <https://gamedistribution.com/developers/sdk/html5> · <https://gamedistribution.com/developers/faq/general-questions/do-i-need-to-publish-exclusively-with-gd-or-can-i-publish-on-other-platforms-as-well/>
- GamePix: <https://partners.gamepix.com/faq> · <https://partners.gamepix.com/guidelines/submission> · <https://partners.gamepix.com/sdk/doc/javascript>
- Y8: <https://developer.y8.com/> · <https://docs.y8.com/sdk/intro/>
- itch.io: <https://itch.io/docs/creators/html5> · <https://itch.io/docs/creators/payments>
- Google H5 Games Ads: <https://developers.google.com/ad-placement/docs/signup> · <https://developers.google.com/ad-placement/apis/adbreak> · <https://support.google.com/adsense/answer/12170421>

## Stand 18.12.2026 (Revenue Mission 3.0)

- **SDK-Korrekturen nach offizieller Doku:** GamePix lädt jetzt `https://integration.gamepix.com/sdk/v3/gamepix.sdk.js` (vorher falsche URL, 403) mit `GamePixConfig = { lifecycle: 'manual' }`, `GamePix.lifecycle.loading/loaded/gameStart`, `GamePix.ads.reward()/interstitial()`; Y8 lädt `https://cdn.y8.com/minimal-sdk/2-0/y8.min.js` und wartet auf `y8sdk.ready`, danach `y8.sdk().init({ appId, autoLogin:false }, { gameId, preloadAdBreaks, sound, onReady })`, Anzeigen über `showAd({type:'reward'|'next', ...})`. CrazyGames (`sdk.crazygames.com/crazygames-sdk-v3.js`) und GameDistribution (`html5.api.gamedistribution.com/main.min.js`) waren korrekt.
- **Test gegen echte SDKs:** `node scripts/test-portal-sdks.mjs` lädt jede Portal-Variante in Chrome mit Netzwerk. Ergebnis **24/24 bestanden**: SDK geladen, Adapter aktiv, Footer-Links versteckt, Spiel startet ohne Portal-Konto, Werbeaufruf ohne Bereitschaft stürzt nicht ab, keine JS-Fehler. Nicht getestet: echte Anzeigen (dafür sind Konto/App-ID und Freigabe nötig).
- **Portale neu gebaut** (`node tools/build-portals.mjs`): `dist/portals/ringflucht-*.zip` (5 Stück, je ca. 25 KB).
- **Y8 braucht App-ID und Game-ID** aus dem Developer-Portal (nach Anmeldung). Dann neu bauen: `Y8_APP_ID=... Y8_GAME_ID=... node tools/build-portals.mjs`.
- **Anmeldung nötig (Eigentümer):** CrazyGames, GameDistribution, GamePix, Y8 zeigen im Profil nur Anmelde-/Registrierungsseiten. Danach Einreichung mit den fertigen ZIPs; Vertragsbedingungen vor dem Absenden vorlegen.
- **Poki:** nicht begonnen (Exklusivität).

## Stand 18.12.2026 (Final Release 5.0)

- Portal-Pakete nach dem `overFree`-Fix neu gebaut (`node tools/build-portals.mjs`): `dist/portals/ringflucht-*.zip` (5 Stück, je ca. 33 KB), Standardsprache Englisch, Y8-IDs weiter leer.
- CrazyGames: Einreichung vollständig vorbereitet (`docs/CRAZYGAMES-EINREICHUNG.md`). Der Checklistenpunkt „Jemand anderes hat das Spiel von Anfang bis Ende getestet“ bleibt unbestätigt, bis eine unabhängige Person den Test nach `docs/CRAZYGAMES-TESTLEITFADEN.md` gemacht hat. Hinweis: Neue Einreichungen pausieren 21.12.2026–10.01.2027 für Entwickler ohne gestartetes Spiel.
- Portal-Sitzungen: `node scripts/session-check.mjs` konnte keine angemeldeten Portal-Konten bestätigen (Chrome sperrt die Cookie-Datei; CrazyGames zeigt „Einloggen“). GameDistribution zeigt weiter einen Anwendungsfehler; GamePix und Y8 brauchen eine Anmeldung durch den Eigentümer.
- Keine Pakete eingereicht, keine Verträge abgeschlossen, keine Einnahmen.
