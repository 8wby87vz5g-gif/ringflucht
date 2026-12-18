# RINGFLUCHT – CrazyGames-Einreichung (Vorbereitung)

Stand: 18. Dezember 2026. Konto „muray“ auf https://developer.crazygames.com ist angemeldet. **Nicht eingereicht.** Der letzte Checklistenpunkt wartet auf einen echten unabhängigen Test.

## Status

- Paket fertig: `dist/portals/ringflucht-crazygames.zip` (index.html, impressum.html, datenschutz.html; ca. 33 KB; Standardsprache Englisch; CrazyGames SDK v3 angebunden; kein AdSense).
- SDK-Test gegen echtes SDK: bestanden (`node scripts/test-portal-sdks.mjs`, 24/24).
- Checkliste „Before you submit“ (6 Punkte):

| Punkt | Status | Grundlage |
|---|---|---|
| Lädt in Chrome in unter 20 Sekunden ohne Fehler | erledigt | Ladezeit und Browser-Tests |
| Auf Mobilgeräten getestet | erledigt | Smartphone-Tests 390×844 mit Touch |
| Standardsprache ist Englisch | erledigt | Portal-Build setzt Englisch |
| Erste Minute ist klar und verständlich | erledigt | Anleitung + Hinweise im Spiel |
| **Jemand anderes hat das Spiel von Anfang bis Ende getestet** | **OFFEN** | wartet auf Testkarte aus `docs/CRAZYGAMES-TESTLEITFADEN.md` |
| Kein Template/Klon, alle Rechte liegen beim Entwickler | erledigt | eigenes Spiel, eigene Grafik, keine fremden Assets |

Der Punkt „Jemand anderes …“ bleibt **unbestätigt**, bis eine andere Person den Test wirklich gemacht und die Ergebniskarte geschickt hat.

## Wichtiger Terminhinweis

Laut Portal pausieren neue Einreichungen vom **21.12.2026 bis 10.01.2027** für Entwickler, die noch kein gestartetes Spiel haben. Heute ist der 18.12.2026. Eine Einreichung ist also nur noch heute/morgen möglich oder wieder ab 11.01.2027. Wenn der unabhängige Test nicht rechtzeitig fertig wird, wird nach dem 10.01. eingereicht.

## Inhalt für das Einreichungsformular

- **Titel:** RINGFLUCHT
- **Kurzbeschreibung EN:** One tap, two sides, no end. Orbit the rings, hit the gap and survive as long as you can.
- **Beschreibung EN:** RINGFLUCHT is a fast neon arcade game with one rule: tap left or right, spin around the rings and always hit the gap. The rings get faster and tighter with every level. One mistake ends the run. Play the daily run (everyone gets the same rings), the weekly run, free play or the short tutorial. 10 achievements, 8 colors, daily leaderboard. Works on desktop and mobile, also offline in free play. Free to play. Ads only with consent and never during a run.
- **Kategorie/Genre:** Arcade / Skill
- **Steuerung:** Maus, Tastatur (← → / A D), Touch (linke/rechte Bildschirmhälfte)
- **Mobil:** ja, Hoch- und Querformat, Touch
- **Sprachen:** Englisch (Standard), Deutsch
- **Größe:** ca. 33 KB (ZIP), eine HTML-Datei
- **Screenshots für die Seite:** `marketing/screenshots/01-menu-desktop.png`, `02-gameplay.png`, `03-game-over.png`, `marketing/store/screenshots/01-menu.png` … `05-achievements.png`
- **Cover/Icon:** `pwa/icons/icon-512.png`
- **Datenschutz:** https://ringflucht.muray-d.de/datenschutz · **Impressum:** https://ringflucht.muray-d.de/impressum

## Ablauf nach dem Test

1. Ergebniskarte der testenden Person prüfen und aufbewahren.
2. Checklistenpunkt 5 im Portal anhaken, „Continue“ wird aktiv.
3. Formular mit den Angaben oben ausfüllen, ZIP und Bilder hochladen.
4. Bedingungen (Developer Terms) anzeigen und vom Eigentümer bestätigen lassen.
5. Absenden. Danach „Basic Launch“ (7–21 Tage, 500 Plays), später „Full Launch“ beantragen.

## Was danach im Portal geprüft werden muss

- Werbeanzeigen (Belohnte „Zweite Chance“ und Vollbild nach jeder 3. freien Runde) im CrazyGames-Testtool einmal auslösen, weil echte Portal-Anzeigen nur dort laufen.
- Die Datenschutz-/Impressum-Links sind im Portal-Build ausgeblendet (Portal-Regel).

## Gemeldete Fehler

- Keine Fehler von Testern gemeldet (es gab noch keinen unabhängigen Test).
- Selbst gefunden und behoben am 18.12.2026: In der Ergebnisanzeige von „Freies Spiel“ stand „undefined · Stufe 1“ (fehlender Textbaustein `overFree`). Jetzt steht dort „Freies Spiel · Stufe 1“ (EN: „Free Play · Level 1“). Gilt für Web, Portale und App.
