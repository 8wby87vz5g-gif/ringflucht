# RINGFLUCHT – Marktstart in einfachen Schritten

Stand: 18. Dezember 2026. Kurz und einfach.

## Update 18.12.2026 (Launch 2.0)

- **Neue eigene Adresse**: <https://ringflucht.muray-d.de/> (kostenlose Subdomain über Cloudflare Worker `ringflucht-web`). Die Hauptdomain `muray-d.de` wurde nicht verändert.
- **Spiel erweitert**: Tutorial beim ersten Besuch, Wochenlauf mit eigener Bestenliste, 6 Farben (freischaltbar), 10 Erfolge, Deutsch/Englisch, Einstellungen (Ton, Bewegung reduzieren, hoher Kontrast, Sprache), Neon-Effekte, Tages-Challenges.
- **Bestenliste abgesichert**: Spielsitzungen, Plausibilitätsprüfung, Einmalkanung, Namensfilter, Rate-Limiting → siehe `SICHERHEIT.md`.
- **Portal-Pakete fertig**: `dist/portals/ringflucht-crazygames.zip`, `-gamedistribution.zip`, `-gamepix.zip`, `-y8.zip`, `-itch.zip` → siehe `PORTALE.md`.
- **Screenshots und Werbebilder**: `marketing/screenshots/`, `marketing/promo/` → siehe `MARKETINGPAKET.md`.
- **NEXUS-Status**: `NEXUS/ringflucht-status.md` und `.json`.

## Stand nach Browserless-Entfernung (18.12.2026)

- Browserless ist vollständig entfernt: keine `BROWSERLESS_TOKEN`-Variable, kein Cloud-Skript, keine Token-Doku. `.gitignore` schützt `.env*` weiter.
- Browsertests laufen lokal mit Playwright und dem installierten Chrome: `npm run test:browser` (Desktop 1440×900, Smartphone 390×844 mit Touch, dazu alle Portal-Pakete ohne SDK). Letzter Lauf: 119 Prüfungen bestanden, 0 Fehler.
- `scripts/session-check.mjs` prüft Anmeldungen im Chrome-Profil. Chrome sperrt die Cookie-Datei, solange es läuft; deshalb werden geschützte Seiten über das laufende Chrome-Fenster bedient.
- Hauptdomain ist live: <https://ringflucht.muray-d.de/> (Cloudflare Worker mit Assets, `site/`), Bestenlisten-API: `https://ringflucht-api.luedeckemurat.workers.dev`. GitHub Pages bleibt erreichbar.
- Portal-Pakete: `dist/portals/ringflucht-crazygames.zip`, `-gamedistribution.zip`, `-gamepix.zip`, `-y8.zip`, `-itch.zip`; `dist/ringflucht-portal.zip` ist das itch-Paket. Neu: CrazyGames-SDK wird vor dem Spiel geladen, `muteAudio` der SDK wird beachtet, Lade- und Gameplay-Events werden gesendet, `user-select` ist gesperrt.
- Screenshots für Portale: `marketing/screenshots/01-menu-desktop.png` bis `06-gameplay-mobile.png` (1280×720 und Handy-Hochformat).
- Offen und nur persönlich machbar: Auszahlung auf itch.io (Nutzungsbedingungen für Herausgeber akzeptieren, Steuer- und Auszahlungsdaten eingeben), CrazyGames-Konto anlegen/anmelden und Spiel einreichen, AdSense/H5 Games Ads beantragen.

## Was fertig ist

- Spiel live: <https://8wby87vz5g-gif.github.io/ringflucht/>
- **Auf itch.io veröffentlicht**: <https://ringflucht.itch.io/ringflucht>
- itch.io-Seite: Titel, kurze und lange Beschreibung (DE/EN), Genre Action, 9 Tags, Cover-Bild, AI-Hinweis. Eingebettet im Browser mit 1280 × 720, Vollbild-Knopf und Handy-Unterstützung.
- Preis auf itch.io: „Name your own price“ mit Mindestpreis 0 € und Vorschlag 2,99 €. Spenden sind eingerichtet (PayPal verbunden, Auszahlungsmodus „Direkt zu Ihnen“, Währung EUR). Die Spielseite zeigt „Unterstütze dieses Spiel“ → https://ringflucht.itch.io/ringflucht/donate.
- Noch offen: Screenshots auf itch.io (2–4 echte Bilder vom Spiel).
- Tages-Bestenliste läuft (Cloudflare Worker + D1)
- Impressum und Datenschutz sind ausgefüllt
- Werbung ist vorbereitet, aber aus (bis AdSense freigegeben ist)
- Portal-ZIP: `dist/ringflucht-portal.zip`
- Cover für itch.io: `marketing/cover-itch.png` (630 × 500)
- Vorschaubild für geteilte Links: `marketing/og.jpg` (1200 × 630)

Heute schon geändert für Portale:

- Die Bestenliste erlaubt jetzt Anfragen von itch.io, CrazyGames und Poki (dort läuft das Spiel in einem Rahmen).
- Der Teilen-Link zeigt auch auf Portalen auf die öffentliche Seite (`https://8wby87vz5g-gif.github.io/ringflucht/?s=…`), nicht auf die Portal-Adresse.
- Die Spielseite hat Vorschau-Daten (Open Graph), damit Links bei WhatsApp, Discord und Co. ein Bild zeigen.

## Schritt 1: itch.io (erledigt)

1. Konto auf <https://itch.io> anlegen. Der Name wird Teil deiner Adresse, z. B. `muray-ai.itch.io`.
2. Oben auf „Upload new project“ (oder „Create new project“).
3. Titel: **RINGFLUCHT**
4. „Project URL“: z. B. `ringflucht`
5. „Kind of project“: **HTML**
6. „Uploads“: Datei `dist/ringflucht-portal.zip` hochladen.
   - Häkchen bei **„This file will be played in the browser“** setzen.
7. „Embed options“ (erscheint nach dem Häkchen):
   - Viewport: **1280 × 720**
   - **Fullscreen button**: an
   - **Mobile friendly**: an
   - **Automatically start on page load**: aus
   - Scrollbars: aus
8. „Pricing“: **Name your own price** (Spieler können 0 € geben oder freiwillig Geld). Mindestpreis 0 €. Empfohlener Betrag: z. B. 2 €.
9. „Short description“ (kurz, für die Übersicht):

   > Ein Tippen. Zwei Seiten. Kein Ende. Drehe dich um die Ringe, finde die Lücke und überlebe so lange wie möglich. Jeden Tag eine neue Bestenliste.

10. „Classification“:
    - Genre: **Action**
    - Tags: `arcade`, `action`, `2d`, `minimalist`, `neon`, `high-score`, `daily`, `touch`, `mobile`
    - Inputs: **Mouse**, **Touch**, **Keyboard**
    - Platform: **HTML5** (Browser)
11. „Description“ (lang, kopieren):

    > RINGFLUCHT ist ein Ein-Tipp-Spiel: Du kreist um die Mitte. Von außen kommen Ringe mit einer Lücke. Tippe links oder rechts, um die Lücke zu treffen. Die Ringe werden immer schneller und enger. Ein Fehler und die Runde ist vorbei.
    >
    > - **Tageslauf**: Alle spielen heute dieselben Ringe. Deine Zeit kommt automatisch in die Tages-Bestenliste. Schaffst du den ersten Platz?
    > - **Freies Spiel**: Ohne Druck üben.
    > - **Teilen**: Schick deine Zeit als Herausforderung an Freunde.
    > - **Serie**: Spiel jeden Tag, um deine Serie zu halten.
    > - **Sofort spielbar**: Kein Download, kein Konto, eine Runde dauert Sekunden.
    >
    > **Steuerung**: Tippe auf die linke oder rechte Bildschirmhälfte. Am Computer: ← → oder A D.
    >
    > **Tipp**: Bleib ruhig. Die Lücke ist immer da. Du musst nur rechtzeitig drehen.

    Englisch (optional, darunter einfügen):

    > RINGFLUCHT is a one-tap game: you orbit the center. Rings with a gap close in from the outside. Tap left or right to line up with the gap. The rings get faster and tighter. One mistake ends the run.
    >
    > - **Daily run**: everyone plays the same rings today. Your time goes straight to the daily leaderboard.
    > - **Free play**: practice without pressure.
    > - **Share**: send your time to friends as a challenge.
    > - **Streak**: play every day to keep your streak.
    > - **Instant**: no download, no account, a run takes seconds.
    >
    > **Controls**: tap the left or right half of the screen. On desktop: ← → or A D.

12. „Cover image“: `marketing/cover-itch.png` hochladen.
13. „Screenshots“: optional. Mach 2–4 Bilder vom Handy oder PC (Menü, Spielszene, Bestenliste) und lade sie hoch.
14. Sichtbarkeit: **Public**. Speichern und veröffentlichen.
15. Teste die Seite danach selbst im Browser: Menü, Tageslauf, Bestenliste, Teilen-Knopf.

Hinweis: Auf itch.io kannst du später jederzeit Texte ändern, Bilder tauschen und den Preis anpassen.

## Schritt 2: Erste Spieler (kostenlos)

- Schick den Link an Freunde, Familie und in passende Gruppen (z. B. Discord, Reddit, WhatsApp).
- Teilen-Text im Spiel erzeugt einen Herausforderungs-Link mit deiner Zeit.
- Der Tageslauf ist der Grund, jeden Tag wiederzukommen. Zeig die Tages-Bestenliste.

## Schritt 3: Einnahmen (AdSense + H5 Games Ads)

Anleitung steht in `MONETARISIERUNG.md`. Kurz:

1. AdSense-Konto mit `luedeckemurat@gmail.com` anlegen, Seite anmelden.
2. H5 Games Ads beantragen: <https://adsense.google.com/start/h5-beta/>
3. Publisher-ID (`ca-pub-…`) in `index.html` bei `ADS` eintragen.
4. Vorher: Google verlangt meist eine eigene Domain mit etwas Inhalt. Eine einzelne Seite auf `github.io` wird oft abgelehnt. Eine eigene Domain (z. B. `ringflucht.de`) und eine kleine Startseite machen die Freigabe wahrscheinlicher.

## Schritt 4: Mehr Reichweite (CrazyGames, Poki)

- **CrazyGames**: „Basic Launch“ über <https://docs.crazygames.com> ist ohne Einnahmen und ohne Pflicht-SDK möglich. Für Geld braucht man „Full Launch“ mit der CrazyGames-SDK. Dann AdSense im Spiel entfernen.
- **Poki**: Bewerbung über <https://developers.poki.com>. Verlangt meist Web-Exklusivität. Bedingungen genau lesen.
- Sag Bescheid, wenn du dich für ein Portal entscheidest. Dann baue ich die nötige SDK ein.

## Was ich von dir brauche

1. **itch.io-Konto** (oder sag mir, wenn du es angelegt hast). Ich kann den Upload nicht für dich machen, weil ich kein Konto bei itch.io habe.
2. **Entscheidung zum Preis**: nur kostenlos, oder „Name your own price“?
3. **AdSense + H5 Games Ads** beantragen (braucht dein Google-Konto).
4. Später: eigene Domain kaufen (optional, aber gut für AdSense).

## Stand 18.12.2026 (Revenue Mission 3.0)

- Domain live: <https://ringflucht.muray-d.de/>; itch.io mit neuem ZIP und 5 Screenshots aktualisiert; GitHub Pages live.
- Portal-Pakete fertig und gegen echte SDKs getestet (CrazyGames, GameDistribution, GamePix, Y8). Anmeldung und Absenden machen wir zusammen, sobald du bei den Portalen eingeloggt bist.
- itch.io-Auszahlung: Seite `https://itch.io/dashboard/payouts` ist im Browser offen. Konto steht auf „Direkt an Sie“; PayPal-Konto verbinden („Verbinde dein PayPal-Konto“) oder Payoneer („Mit Payoneer verbinden“) – beides braucht deine Anmeldung. Nachteile/Fees stehen auf der Seite.
- AdSense: Antrag für `ringflucht.muray-d.de` braucht dein Google-Konto; H5 Games Ads wird danach im AdSense-Konto beantragt. Werbung bleibt aus, bis Publisher-ID eingetragen und Einwilligung geklärt ist.
- 20 Videos (10 Themen × DE/EN) fertig in `marketing/videos/`.
