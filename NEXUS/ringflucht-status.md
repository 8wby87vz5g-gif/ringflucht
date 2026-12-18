# NEXUS – Projektstatus RINGFLUCHT

Stand: 18. Dezember 2026. Nur tatsächliche Daten. Import-bereit (NEXUS war in dieser Arbeitsumgebung nicht auffindbar; daher als Datei exportiert).

## Projekt
- Name: RINGFLUCHT (Neon-Arcade, HTML5, eine Datei)
- GitHub: https://github.com/8wby87vz5g-gif/ringflucht
- Repo-Commit vor dieser Runde: `19f5218`
- Sicherung: Tag `backup-vor-launch2` (Commit `19f5218`)

## Veröffentlichungen
| Ort | URL | Status |
|---|---|---|
| Eigene Domain (Cloudflare Worker `ringflucht-web`, statische Dateien) | https://ringflucht.muray-d.de/ | live, HTTPS 200 |
| GitHub Pages | https://8wby87vz5g-gif.github.io/ringflucht/ | live |
| itch.io | https://ringflucht.itch.io/ringflucht | live (alter Stand; Update offen) |
| CrazyGames | – | Paket fertig, nicht eingereicht |
| GameDistribution | – | Paket fertig, nicht eingereicht |
| GamePix | – | Paket fertig, nicht eingereicht |
| Y8 | – | Paket fertig, nicht eingereicht |
| Poki | – | nicht begonnen (Exklusivität) |

## API
- Worker: `ringflucht-api` → https://ringflucht-api.luedeckemurat.workers.dev
- D1: `ringflucht-scores` (ID `30005d44-d0b8-43fb-a2d8-82a0a4a4755e`)
- Version: `48bcd5b2-2fe4-424d-a7be-d6aec2c81ea6`
- Endpunkte: `GET /api/board?date=…|?week=…`, `POST /api/session`, `POST /api/score`

## Besucherzahlen / Spielerzahlen / Runden
- **Nicht erfasst.** Es gibt kein Analyse-Tool (kein Analytics, keine Zähler). Vorhanden sind nur Bestenlisten-Einträge (D1-Tabelle `scores`). Nach dem Löschen der Testeinträge: 0 echte Einträge am 18.12.2026.
- Empfehlung: datenschutzfreundliche Zählung (z. B. Cloudflare Web Analytics, kostenlos) erst nach deiner Freigabe einbauen.

## Wiederkehrende Spieler
- Nicht erfasst. Im Spiel gibt es lokal (nur im Browser des Spielers) die „Serie“ (Tage in Folge). Diese Daten gehen nicht an den Server.

## Werbeeinnahmen
- 0 €. AdSense/H5 Games Ads ist nicht beantragt, `ADS.client` ist leer.

## Spenden
- 0 €. itch.io-Seite ist auf „$0 or donate“, aber die Auszahlung ist im itch.io-Konto nicht eingerichtet.

## Fehler
- Keine offenen bekannten Fehler in den geprüften Funktionen.
- Offener Punkt: Portal-Adapter wurden nicht mit echten Portal-SDKs getestet.
- Offener Punkt: `MARKTSTART.md`/`MONETARISIERUNG.md` beschreiben teils noch den alten Stand (GitHub-Pages-URL); die neue Domain gilt.

## Tests (echt ausgeführt am 18.12.2026)
- API lokal (wrangler dev): 16/16 bestanden.
- API live: 16/16 bestanden; Testeinträge danach gelöscht.
- Spiel-Logik headless: 24/24 bestanden.
- Domain: / 200, /robots.txt 200, /marketing/og.jpg 200, /impressum.html → 200 (Weiterleitung auf /impressum), /datenschutz.html → 200; muray-d.de weiter 200.
- Screenshots: 6 echte Aufnahmen der Live-Seite erstellt und gesichtet.

## Offene Aufgaben
1. itch.io: neues ZIP `dist/ringflucht-itch.zip` hochladen, Screenshots hochladen, Auszahlung einrichten.
2. AdSense + H5 Games Ads beantragen (Domain ringflucht.muray-d.de ist jetzt da); Publisher-ID eintragen.
3. Portal-Konten anlegen und Pakete einreichen (CrazyGames zuerst).
4. 10 Gameplay-Videos aufnehmen (Skripte in `MARKETINGPAKET.md`).
5. Social-Konten und Freigabe für Posts.
6. Optional: Cloudflare Web Analytics (kostenlos) für Besucherzahlen.
7. Optional: „Werbung entfernen“/Premium-Skins im Stripe-Testmodus (braucht Stripe-Konto/Testschlüssel).

## Nächste Entscheidungen
- Soll ich die itch.io-Aktualisierung im angemeldeten Browser machen?
- Soll Cloudflare Web Analytics eingebaut werden (kostenlos, datenschutzfreundlich)?
- Welches Portal zuerst: CrazyGames (Basic Launch) oder GameDistribution?
