# RINGFLUCHT – Testleitfaden für unabhängige menschliche Tester

Stand: 18. Dezember 2026.

Dieser Test ist die offene Bedingung für die CrazyGames-Einreichung: **Eine andere Person als der Entwickler muss das Spiel einmal von Anfang bis Ende gespielt haben.** Der Entwickler trägt das Ergebnis erst ein, wenn dieser Test wirklich passiert ist.

## Was du brauchst

- Ein Computer mit Chrome, Edge oder Firefox (oder ein Handy mit Chrome/Safari).
- Etwa 10–15 Minuten.
- Internet für die Bestenliste. Das Spiel läuft auch ohne Internet (Freies Spiel).

## Test-Adresse

- Direkt spielen: https://ringflucht.muray-d.de/ (Standardsprache für CrazyGames ist Englisch; im Test reicht Deutsch oder Englisch).
- CrazyGames-Paket (identisches Spiel, englische Standardsprache, Portal-SDK statt eigener Werbung): Datei `dist/portals/ringflucht-crazygames.zip`. Nicht nötig für den Test – die Live-Adresse reicht.

## Ablauf (bitte der Reihe nach)

1. **Start:** Link öffnen. Ladezeit bis zum sichtbaren Menü prüfen. Ziel: unter 20 Sekunden, keine Fehlermeldung.
2. **Sprache:** Oben links auf „EN“ tippen/klicken und prüfen, ob alle Texte auf Englisch sind. Danach wieder auf „DE“ wechseln (bei Bedarf).
3. **Anleitung:** „Anleitung“ starten und den kurzen Hinweisen folgen. Es erscheint ein Bestätigungshinweis, wenn die Anleitung geschafft ist.
4. **Erste Minute:** „Freies Spiel“ starten. Mindestens 3 Runden spielen. Prüfen: Steuerung (links/rechts tippen oder ← → / A D), klare Anzeige von Zeit und Stufe, Ton, kein Absturz.
5. **Tageslauf:** „Tageslauf“ starten, eine Runde spielen. Im Ergebnis prüfen, ob die Zeit an die Bestenliste gesendet wird (Platz oder Fehlermeldung). Danach die Tages-Bestenliste im Menü ansehen (Tab „Heute“).
6. **Wochenlauf:** „Wochenlauf“ starten, eine Runde spielen, Ergebnis und Tab „Diese Woche“ prüfen.
7. **Teilen:** Im Ergebnis „Teilen“ drücken. Prüfen, ob ein Text mit Link erscheint oder kopiert wird.
8. **Farben und Erfolge:** „Farben“ öffnen (8 Farben sichtbar), eine freigeschaltete Farbe wählen. „Erfolge“ öffnen (10 Einträge sichtbar).
9. **Einstellungen:** Ton aus/an, Bewegung reduzieren, hoher Kontrast, Sprache prüfen. Danach wieder zurücksetzen, wenn du willst.
10. **Handy (falls möglich):** Auf dem Handy öffnen und eine Runde mit dem Daumen spielen. Prüfen, ob alles ins Bild passt und der Ton nach dem ersten Tippen startet.
11. **Werbung:** Auf der Webseite ist Werbung **aus** (kein Werbe-Skript). Du musst nichts zur Werbung testen.
12. **Neuladen:** Seite neu laden. Prüfen: Bestzeit, Erfolge und Einstellungen sind noch da.
13. **Fehler:** Falls etwas nicht geht: aufschreiben, was du getan hast, was du erwartet hast und was passiert ist (gerne Screenshot).

## Ergebniskarte (ausfüllen und an den Entwickler schicken)

- Name der testenden Person:
- Datum und Uhrzeit:
- Gerät / Browser (z. B. Windows 11 + Chrome 131, iPhone 15 + Safari):
- Alle Schritte 1–12 ohne Fehler durchgespielt? Ja / Nein
- Wenn Nein: Welcher Schritt, was ist passiert?
- Wie lange hat das Laden bis zum Menü gedauert (Sekunden)?
- Hat sich das Spiel in der ersten Minute selbst erklärt? Ja / Nein
- War die Standardsprache auf der Portal-Version Englisch? (nur relevant, wenn Portal-ZIP getestet wurde) Ja / Nein / nicht getestet
- Eigene Bewertung in einem Satz:

Mit dem Absenden dieser Karte bestätigt die testende Person: „Ich bin nicht der Entwickler und habe das Spiel selbst von Anfang bis Ende gespielt.“

## Erst danach

Der Entwickler hakt im CrazyGames-Portal den Punkt „Someone other than you has tested and played the game start to finish“ an und reicht ein. Das weitere Vorgehen steht in `docs/CRAZYGAMES-EINREICHUNG.md`.
