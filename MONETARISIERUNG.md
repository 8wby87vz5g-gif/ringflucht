# RINGFLUCHT – Geld verdienen: was schon fertig ist und was du noch tun musst

Stand: 18. Dezember 2026. Kurz und einfach. Für den Marktstart siehe auch `MARKTSTART.md`.

## Update 18.12.2026

- Eigene Domain ist da: <https://ringflucht.muray-d.de/>. Damit ist die wichtigste Hürde für AdSense weg.
- Portal-Pakete für CrazyGames, GameDistribution, GamePix und Y8 liegen fertig in `dist/portals/` (ohne AdSense, mit Portal-SDK-Anbindung). Details: `PORTALE.md`.
- Werbung bleibt aus (`ADS.client` ist leer). Es gibt keine erfundenen IDs und keine Einnahmen.
- Bezahlfunktionen („Werbung entfernen“, Premium-Skins, Spenden) sind **noch nicht** technisch gebaut. Nötig wäre ein Stripe-Konto im Testmodus; das braucht deine Zustimmung.
- Sponsoring: möglich als Text/Logo auf der Seite oder als benannter Tageslauf. Noch nichts eingebaut.

## Stand 18.12.2026

- Werbung ist weiterhin aus (`ADS.client` ist leer). Ohne Publisher-ID wird kein Werbe-Skript geladen, kein Werbefenster gezeigt und der „Zweite Chance“-Knopf bleibt verborgen.
- Portal-Builds mit SDK-Werbung sind fertig: CrazyGames (SDK v3 inkl. `muteAudio`, Gameplay-Events, Rewarded- und Midgame-Ads), GameDistribution, GamePix, Y8. Auf Portalen erscheint kein AdSense.
- itch.io: Das Konto „Ringflucht“ ist im Chrome des Nutzers angemeldet. Unter Kontoeinstellungen → HERAUSGEBER → „Los geht's“ muss zuerst die Herausgeber-Vereinbarung (Nutzungsbedingungen) akzeptiert und danach die Auszahlung (Steuerdaten, Bank/PayPal) eingerichtet werden. Das ist eine rechtlich verbindliche persönliche Angabe und wurde deshalb nicht automatisch bestätigt.
- CrazyGames: Das Entwicklerportal ist im Chrome nicht angemeldet. Registrierung/Anmeldung (E-Mail oder Google) und Einreichung von `dist/portals/ringflucht-crazygames.zip` sind der nächste persönliche Schritt. Erfahrungsgemäß startet das Spiel zuerst in „Basic Launch“ (keine Einnahmen), danach „Full Launch“ mit Werbeeinnahmen.
- AdSense/H5 Games Ads: kein Konto angemeldet, keine Publisher-ID vorhanden. Freigabe ist ein persönlicher Antrag.

## Was im Spiel schon eingebaut ist

- **Belohnte Werbung „Zweite Chance“**: Nach dem Tod kann der Spieler einmal pro Runde einen Werbeclip ansehen und weiterspielen. Die Tageslauf-Zeit wird erst gesendet, wenn die Runde wirklich endet.
- **Werbe-Einwilligung**: Das Fenster „Werbe-Einstellungen“ erscheint beim ersten Besuch, sobald Werbung eingeschaltet ist. Ohne „Einverstanden“ wird kein Werbe-Skript geladen. Über „Werbe-Einstellungen“ im Menü kann man die Wahl ändern.
- **Datenschutz-Seite** (`datenschutz.html`) und **Impressum** (`impressum.html`) mit den Daten von MURAY AI Agency / Murat Lüdecke.
- **Werbung ist aus, solange keine Publisher-ID eingetragen ist.** Das Spiel bleibt also jetzt genau so spielbar wie vorher.
- **Fertiges ZIP für Portale**: `dist/ringflucht-portal.zip` (enthalten: `index.html`, `datenschutz.html`, `impressum.html`).

## Was du tun musst (in dieser Reihenfolge)

### 1. Impressum (erledigt)

`impressum.html` und `datenschutz.html` enthalten jetzt die Daten von MURAY AI Agency / Murat Lüdecke. Die Telefonnummer steht nicht im Impressum.

### 2. AdSense-Konto und H5 Games Ads beantragen

1. Konto auf <https://adsense.google.com> anlegen und die Seite `https://8wby87vz5g-gif.github.io/ringflucht/` anmelden.
2. Für Werbung **im Spiel** zusätzlich das Formular für **H5 Games Ads** ausfüllen: <https://adsense.google.com/start/h5-beta/>. Das ist eine Bewerbung. Die Freigabe ist nicht garantiert.
3. Wenn du freigeschaltet bist: Deine Publisher-ID (`ca-pub-…`) in `index.html` eintragen:
   ```js
   const ADS = { client: 'ca-pub-DEINE-ID', test: false, frequencyHint: '30s' };
   ```
   Zum Testen zuerst `test: true` setzen (Google zeigt dann Test-Anzeigen).
4. Datei hochladen (`git push`). Das Werbefenster und der Knopf „Zweite Chance“ erscheinen dann automatisch.

Hinweis: Google prüft, ob die Seite genug eigene Inhalte hat. Eine einzelne Spielseite auf einer `github.io`-Adresse wird oft abgelehnt. Besser ist eine eigene Domain (z. B. `ringflucht.de`) mit einer kleinen Startseite. Das kannst du später machen.

### 3. itch.io (geht sofort, ohne Bewerbung)

1. Konto auf <https://itch.io> anlegen.
2. „New Game“ → „HTML Game“ → `dist/ringflucht-portal.zip` hochladen.
3. Bei „Pricing“ „Name your own price“ wählen (z. B. 0 € oder mehr). Spieler können freiwillig Geld geben; itch.io behält standardmäßig 10 %.

### 4. CrazyGames und Poki (bringen die meisten Spieler)

- **CrazyGames**: <https://docs.crazygames.com> – erst „Basic Launch“ (ohne Geld, SDK freiwillig). Für Einnahmen ist „Full Launch“ mit der CrazyGames-SDK nötig. Die SDK ersetzt dann eigene Werbung. Sag Bescheid, wenn du so weit bist: Dann baue ich die SDK ein und entferne AdSense für diese Version.
- **Poki**: Bewerbung über <https://developers.poki.com>. Poki-Deals verlangen Web-Exklusivität (Standard 5 Jahre). Dann darfst du dasselbe Spiel nicht parallel auf anderen Web-Portalen mit Werbung anbieten. Lies die Bedingungen genau.
- **Wichtig**: Auf Portalen mit eigener SDK darf keine fremde Werbung (AdSense) im Spiel sein.

### 5. Später: „Werbung entfernen“ verkaufen

Dafür braucht man ein Stripe-Konto und einen kleinen Server-Teil (Bezahlung prüfen, Code ausstellen). Das lohnt sich erst, wenn regelmäßig Werbung läuft. Sag Bescheid, dann baue ich es.

## Regeln, die du nicht brechen darfst

- Keine Werbung ohne Einwilligung laden (das macht das Spiel schon richtig).
- Keine künstlichen Klicks auf Anzeigen, nicht selbst klicken, nicht dazu auffordern.
- Keine irreführenden Texte wie „Klicke hier, um zu gewinnen“.
- Der Knopf „Zweite Chance“ muss klar sagen, dass ein Werbeclip kommt.

## Was schon geprüft ist

- Ohne Publisher-ID: kein Werbefenster, kein Werbe-Skript, keine „Zweite Chance“. Tageslauf-Zeit wird sofort gesendet.
- Mit Publisher-ID (Testlauf mit Attrappe): Werbefenster erscheint; ohne Zustimmung lädt kein Skript; nach „Einverstanden“ lädt das Skript, nach „Ablehnen“ nicht; nach angesehenem Clip gibt es genau eine zweite Chance; die Zeit wird erst nach dem endgültigen Ende gesendet; bei Abbruch des Clips oder leerem Clip gibt es keine zweite Chance.
- **Nicht geprüft**: echte Google-Anzeigen (dafür fehlt die Publisher-ID) und das Aussehen der neuen Fenster im Browser.

## Stand 18.12.2026

- Tatsächliche Einnahmen: **0 €** über alle Kanäle (keine Werbung aktiv, keine Verkäufe, keine Auszahlung eingerichtet).
- itch.io-Auszahlung: `https://itch.io/dashboard/payouts` – aktuell Modus „Direkt an Sie“. Optionen: PayPal verbinden oder Payoneer verbinden (beide mit Anmeldung durch den Eigentümer). Für „Collected by itch.io“ später: Steuer-Interview und Auszahlung ab 5 USD, Bearbeitung 7–14 Tage.
- AdSense/H5 Games Ads: Publisher-ID fehlt weiterhin; Antrag nur mit Google-Konto des Eigentümers möglich. Keine Ausgaben.
- Echte Reichweitenzahlen: `GET /api/stats` (aktuell nur eigene Aufrufe/Tests, keine echten Besucherzahlen).
