# RINGFLUCHT – Bestenliste: Schutz vor Betrug

Stand: 18. Dezember 2026.

## Problem vorher

Die alte API nahm jede Zeit an (`POST /api/score {day, name, time}`). Jeder konnte mit einem einfachen Skript eine beliebige Zeit eintragen.

## Lösung jetzt (Worker `worker/src/index.js`, D1 `ringflucht-scores`)

1. **Validierte Spielsitzung**: Ein Tages- oder Wochenlauf öffnet beim Start `POST /api/session {mode, day}`. Der Server speichert eine zufällige Sitzungs-ID mit Server-Startzeit und prüft die IP (nur als gesalzener SHA-256-Hash).
2. **Plausibilitätsprüfung**: `POST /api/score` nimmt eine Zeit nur an, wenn sie nicht länger ist als die echte Zeit seit Sitzungsstart (+1 s Toleranz). Eine gemeldete Zeit von 120 s nach 2 s Laufzeit wird abgelehnt (`implausible`).
3. **Schutz vor Mehrfach-Einsendung**: Jede Sitzung ist einmalig. Der Server setzt `used` atomar (`UPDATE ... WHERE used = 0`) und prüft, dass genau eine Zeile geändert wurde. Zweite Einsendung → `409 used`. Alte Sitzungen verfallen nach 3 Stunden.
4. **Schutz vor manipulierten Tagen**: Tag bzw. Woche muss zum aktuellen Zeitraum passen (±1 Tag/Woche für Zeitzonen).
5. **Sitzungsbindung**: Sitzung und Einsendung müssen von derselben IP-Hash kommen.
6. **Rate-Limiting**: neue Sitzung höchstens alle 1,5 s, max. 400 Sitzungen/Tag/IP; Einsendungen höchstens alle 10 s, max. 80/Tag/IP.
7. **Namensfilter**: Steuerzeichen und Sonderzeichen werden entfernt, Länge max. 16. Links (`http`, `www.`, `.de` usw.) werden abgelehnt. Eine Sperrliste (DE/EN, auch mit Zahlen wie `0`→`o`) lehnt beleidigende Namen ab → `400 name`. Der Client zeigt dann eine Meldung.
8. **Missbrauchserkennung**: Jede abgelehnte Anfrage wird in Tabelle `abuse (ts, ip_hash, reason)` gezählt. Es werden keine Klarnamen, keine IP-Adressen und keine Cookies gespeichert.
9. **Wochenlauf**: eigene Spalte `mode` (`daily`/`weekly`) und eigene Bestenliste (`/api/board?week=YYYY-Www`). Tages- und Wochenlisten sind getrennt.
10. **CORS**: nur eigene Seiten (`ringflucht.muray-d.de`, GitHub Pages, localhost) und Portal-Domains (itch.io, crazygames.com, poki.com, gamedistribution.com, gamepix.com, y8.com) dürfen die API aufrufen.

## Grenzen (ehrlich)

- Ein sehr geduldiger Angreifer mit Bot kann eine Sitzung in Echtzeit abwarten und dann eine erfundene Zeit unter der echten Laufzeit senden. Das ist mit einer reinen Browser-API nicht perfekt zu verhindern. Die Hürde ist jetzt aber hoch, und Auffälligkeiten werden gezählt.
- Der Client sendet die Zeit erst nach dem Tod der Runde. Mit „Zweite Chance“ (Werbung) endet die Runde erst nach der zweiten Chance.
- Wenn ein Lauf ohne Server startet (offline), kann die Zeit nicht gesendet werden. Das Spiel zeigt das an.

## Datenbank-Änderung

- `worker/migrations/002_sessions.sql`: Spalte `mode` in `scores`, Tabellen `sessions` und `abuse`, Index `idx_scores_mode_day_time`.
- Remote eingespielt am 18.12.2026. Worker-Version: `48bcd5b2-2fe4-424d-a7be-d6aec2c81ea6`.

## Tests (`worker/test-api.mjs`)

Lokal (`wrangler dev --local`) und live (`https://ringflucht-api.luedeckemurat.workers.dev`) ausgeführt: **16 von 16 bestanden**.

Geprüft: fremde Herkunft 403, neue Domain erlaubt, Sitzung anlegen, gültige Zeit annehmen, Wiederholung ablehnen, zu lange Zeit ablehnen, unbekannte Sitzung ablehnen, falscher Tag abgelehnt, Schimpfwort-Name abgelehnt, Link-Name abgelehnt, Sitzungs-Rate-Limit, falsche Woche abgelehnt, Wochen-Sitzung, Wochen-Zeit annehmen, Wochenliste, Trennung Tages-/Wochenliste.

Die bei den Live-Tests erzeugten Testeinträge wurden danach aus D1 gelöscht.

## Spiel-Tests (`.freebuff/game-smoke.mjs`)

Headless mit DOM-/Canvas-Attrappen: **24 von 24 bestanden** (Start, Bestenliste, Tutorial, Tageslauf mit Sitzung, Einsenden, Rang, Neustart mit neuer Sitzung, Sprache DE/EN, Skins, Erfolge, Einstellungen, Kontrast, reduzierte Bewegung, Wochenliste).

## Stand 18.12.2026 (P6 – serverseitige Nachrechnung)

- Der Server rechnet jeden Tages- und Wochenlauf selbst nach (`worker/src/engine.js`): Ringfolge aus Seed (Tag/Woche), Tipp-Zeitachse vom Client (max. 1500 Ereignisse, 120 Hz, max. 600 s), Überlebenszeit berechnet der Server. Gespeichert wird nur die selbst berechnete Zeit. Abweichung zur gemeldeten Zeit > 0,5 s → `replay` (abgelehnt).
- Sitzung bleibt einmalig, an IP-Hash gebunden und nur für die echte Laufzeit gültig. Gefälschte Zeiten ohne passende Eingaben werden auch mit gültiger Sitzung abgelehnt.
- „Zweite Chance“ gibt es nur im Freien Spiel; Tages-/Wochenläufe sind verifiziert.
- Messung (P4): `/api/event` zählt view/start/run/share mit anonymer Kennung (serverseitig gehasht), `/api/stats` liefert Summen. IP nur als Hash für eine Spam-Bremse (`event_rate`), keine Analytics-Drittanbieter.
- Tests: API lokal 26/26 (inkl. „forged time rejected by server replay“), Browser live 119/119, Portal-SDKs 24/24. Testeinträge (`Pruefbot%`) am 18.12. aus D1 gelöscht.
