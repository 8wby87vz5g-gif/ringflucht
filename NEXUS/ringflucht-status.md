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
| itch.io | https://ringflucht.itch.io/ringflucht | live, Stand 18.12.2026 (neues ZIP, 5 Screenshots) |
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
- Werbeeinnahmen: 0 € (keine Anzeige aktiv). Spenden: 0 € (itch.io-Auszahlung nicht eingerichtet).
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
3. itch.io-Auszahlung einrichten (PayPal oder Payoneer).
4. AdSense-Anmeldung für ringflucht.muray-d.de und H5-Games-Ads-Antrag; Publisher-ID eintragen; CMP/Einwilligung prüfen lassen.
5. Videos freigeben und auf TikTok/Instagram/YouTube-Shorts posten.
6. Optional: Herkunft der Besucher (Referrer) ergänzen.
